import mongoose from "mongoose";

const courseMessageSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  body: { type: String, required: true, trim: true, maxlength: 5000 },
  readAt: { type: Date, default: null },
}, { timestamps: true });

courseMessageSchema.index({ course: 1, createdAt: 1 });
export default mongoose.model("CourseMessage", courseMessageSchema);
