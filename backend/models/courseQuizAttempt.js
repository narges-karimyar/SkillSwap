import mongoose from "mongoose";

const courseQuizAttemptSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  quiz: { type: mongoose.Schema.Types.ObjectId, required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  answers: [{ question: { type: mongoose.Schema.Types.ObjectId, required: true }, selectedIndex: { type: Number, required: true, min: 0 } }],
  score: { type: Number, required: true, min: 0, max: 100 },
  correctCount: { type: Number, required: true, min: 0 },
  questionCount: { type: Number, required: true, min: 1 },
}, { timestamps: true });

courseQuizAttemptSchema.index({ course: 1, quiz: 1, student: 1, createdAt: -1 });
export default mongoose.model("CourseQuizAttempt", courseQuizAttemptSchema);
