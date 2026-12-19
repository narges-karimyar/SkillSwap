import mongoose from "mongoose";

const instructorApplicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  teachingSkills: { type: [String], default: [] },
  teachingExperience: { type: String, required: true, trim: true, maxlength: 5000 },
  sampleLesson: { type: String, required: true, trim: true, maxlength: 2048 },
  portfolioUrl: { type: String, required: true, trim: true, maxlength: 2048 },
  instructorBio: { type: String, default: "", trim: true, maxlength: 2000 },
  commissionAgreement: { type: Boolean, required: true, validate: { validator: Boolean, message: "The 20% commission agreement is required." } },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
  adminFeedback: { type: String, default: "", maxlength: 2000 },
  submittedAt: { type: Date, default: Date.now },
  reviewedAt: { type: Date, default: null },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
}, { timestamps: true });

instructorApplicationSchema.index({ user: 1, status: 1 });
export default mongoose.model("InstructorApplication", instructorApplicationSchema);
