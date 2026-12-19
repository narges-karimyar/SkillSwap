import mongoose from "mongoose";

const exchangeSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  skillOffered: { type: String, required: true, trim: true, maxlength: 80 },
  skillWanted: { type: String, required: true, trim: true, maxlength: 80 },
  message: { type: String, default: "", trim: true, maxlength: 1000 },
  status: { type: String, enum: ["pending", "accepted", "declined", "cancelled", "completion_pending", "completed"], default: "pending", index: true },
  completionConfirmedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  completedAt: { type: Date, default: null },
}, { timestamps: true });

exchangeSchema.index({ requester: 1, receiver: 1, status: 1 });
export default mongoose.model("Exchange", exchangeSchema);
