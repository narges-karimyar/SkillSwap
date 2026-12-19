import mongoose from "mongoose";

const skillCategorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  slug: { type: String, required: true, lowercase: true, unique: true, trim: true },
  skills: { type: [String], default: [] },
  active: { type: Boolean, default: true, index: true },
}, { timestamps: true });

export default mongoose.model("SkillCategory", skillCategorySchema);
