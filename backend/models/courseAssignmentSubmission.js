import mongoose from "mongoose";

const courseAssignmentSubmissionSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  assignment: { type: mongoose.Schema.Types.ObjectId, required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  response: { type: String, required: true, trim: true, maxlength: 10000 },
  attachmentUrl: { type: String, default: "", maxlength: 2048 },
  status: { type: String, enum: ["submitted", "reviewed"], default: "submitted", index: true },
  grade: { type: Number, min: 0, max: 100, default: null },
  instructorFeedback: { type: String, default: "", maxlength: 5000 },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  reviewedAt: { type: Date, default: null },
}, { timestamps: true });

courseAssignmentSubmissionSchema.index({ course: 1, assignment: 1, student: 1 }, { unique: true });
export default mongoose.model("CourseAssignmentSubmission", courseAssignmentSubmissionSchema);
