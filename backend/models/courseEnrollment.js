import mongoose from "mongoose";

const courseEnrollmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  paymentStatus: { type: String, enum: ["free", "pending", "paid", "refunded", "failed"], required: true },
  progress: { type: Number, min: 0, max: 100, default: 0 },
  completedLessons: [{ type: mongoose.Schema.Types.ObjectId }],
  completedAt: { type: Date, default: null },
  enrolledAt: { type: Date, default: Date.now },
}, { timestamps: true });

courseEnrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
export default mongoose.model("CourseEnrollment", courseEnrollmentSchema);
