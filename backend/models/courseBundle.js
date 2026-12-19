import mongoose from "mongoose";

const courseBundleSchema = new mongoose.Schema({
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  courses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true }],
  price: { type: Number, required: true, min: 0, max: 100000 },
  currency: { type: String, default: "USD", uppercase: true, minlength: 3, maxlength: 3 },
  status: { type: String, enum: ["draft", "published", "archived"], default: "draft", index: true },
}, { timestamps: true });

courseBundleSchema.index({ instructor: 1, status: 1 });
export default mongoose.model("CourseBundle", courseBundleSchema);
