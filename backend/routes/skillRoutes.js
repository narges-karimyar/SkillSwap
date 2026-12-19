import { Router } from "express";
import { createSkillCategory, listSkillCategories, updateSkillCategory } from "../Controllers/skillController.js";
import { protect, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.get("/categories", listSkillCategories);
router.post("/categories", protect, requireAdmin, createSkillCategory);
router.patch("/categories/:id", protect, requireAdmin, updateSkillCategory);
export default router;
