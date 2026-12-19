import SkillCategory from "../models/skillCategory.js";
import { slugify } from "../lib/http.js";

export async function listSkillCategories(_req, res) {
  const categories = await SkillCategory.find({ active: true }).sort({ name: 1 }).select("name slug skills");
  return res.json({ categories });
}

export async function createSkillCategory(req, res) {
  const { name, skills = [] } = req.body || {};
  if (typeof name !== "string" || !name.trim() || name.length > 80 || !Array.isArray(skills) || skills.length > 100 || skills.some((skill) => typeof skill !== "string" || !skill.trim() || skill.length > 80)) return res.status(400).json({ message: "Provide a category name and up to 100 valid skill names." });
  try {
    const category = await SkillCategory.create({ name: name.trim(), slug: slugify(name), skills: [...new Set(skills.map((skill) => skill.trim()))] });
    return res.status(201).json({ category });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "A skill category with that name already exists." });
    throw error;
  }
}

export async function updateSkillCategory(req, res) {
  const category = await SkillCategory.findById(req.params.id);
  if (!category) return res.status(404).json({ message: "Skill category not found." });
  const { name, skills, active } = req.body || {};
  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim() || name.length > 80) return res.status(400).json({ message: "Enter a valid category name." });
    category.name = name.trim();
    category.slug = slugify(name);
  }
  if (skills !== undefined) {
    if (!Array.isArray(skills) || skills.length > 100 || skills.some((skill) => typeof skill !== "string" || !skill.trim() || skill.length > 80)) return res.status(400).json({ message: "Provide up to 100 valid skill names." });
    category.skills = [...new Set(skills.map((skill) => skill.trim()))];
  }
  if (active !== undefined) {
    if (typeof active !== "boolean") return res.status(400).json({ message: "Active must be true or false." });
    category.active = active;
  }
  await category.save();
  return res.json({ category });
}
