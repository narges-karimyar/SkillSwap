import mongoose from "mongoose";

const learningSessionSchema = new mongoose.Schema({
  exchange: { type: mongoose.Schema.Types.ObjectId, ref: "Exchange", required: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
  title: { type: String, required: true, trim: true, maxlength: 160 },
  scheduledAt: { type: Date, required: true, index: true },
  durationMinutes: { type: Number, min: 15, max: 480, default: 60 },
  meetingUrl: { type: String, default: "", maxlength: 2048 },
  status: { type: String, enum: ["scheduled", "completed", "cancelled"], default: "scheduled", index: true },
}, { timestamps: true });

export default mongoose.model("LearningSession", learningSessionSchema);
