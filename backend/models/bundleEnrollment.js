import mongoose from "mongoose";

const bundleEnrollmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  bundle: { type: mongoose.Schema.Types.ObjectId, ref: "CourseBundle", required: true },
  paymentStatus: { type: String, enum: ["free", "pending", "paid", "refunded", "failed"], required: true },
  enrolledAt: { type: Date, default: Date.now },
}, { timestamps: true });

bundleEnrollmentSchema.index({ student: 1, bundle: 1 }, { unique: true });
export default mongoose.model("BundleEnrollment", bundleEnrollmentSchema);
