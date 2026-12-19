import mongoose from "mongoose";

const courseLiveClassSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  startsAt: { type: Date, required: true, index: true },
  durationMinutes: { type: Number, min: 15, max: 480, default: 60 },
  meetingUrl: { type: String, required: true, maxlength: 2048 },
  status: { type: String, enum: ["scheduled", "completed", "cancelled"], default: "scheduled", index: true },
}, { timestamps: true });

export default mongoose.model("CourseLiveClass", courseLiveClassSchema);
