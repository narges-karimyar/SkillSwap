import mongoose from "mongoose";

const userReportSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  reportedUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  reason: { type: String, required: true, trim: true, maxlength: 120 },
  details: { type: String, default: "", trim: true, maxlength: 3000 },
  status: { type: String, enum: ["open", "reviewing", "resolved", "dismissed"], default: "open", index: true },
  adminNotes: { type: String, default: "", maxlength: 2000 },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  resolvedAt: { type: Date, default: null },
}, { timestamps: true });

export default mongoose.model("UserReport", userReportSchema);
