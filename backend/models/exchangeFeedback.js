import mongoose from "mongoose";

const exchangeFeedbackSchema = new mongoose.Schema({
  exchange: { type: mongoose.Schema.Types.ObjectId, ref: "Exchange", required: true, index: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  reviewedUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: "", trim: true, maxlength: 1500 },
}, { timestamps: true });

exchangeFeedbackSchema.index({ exchange: 1, reviewer: 1 }, { unique: true });
export default mongoose.model("ExchangeFeedback", exchangeFeedbackSchema);
