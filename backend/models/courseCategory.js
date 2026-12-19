import mongoose from "mongoose";

const courseCategorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
  description: { type: String, default: "", maxlength: 500 },
  active: { type: Boolean, default: true, index: true },
}, { timestamps: true });

export default mongoose.model("CourseCategory", courseCategorySchema);
