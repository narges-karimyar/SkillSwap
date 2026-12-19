import mongoose from "mongoose";

const instructorPayoutSchema = new mongoose.Schema({
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  amount: { type: Number, required: true, min: 0.01 },
  currency: { type: String, required: true, uppercase: true, minlength: 3, maxlength: 3 },
  payoutStatus: { type: String, enum: ["pending", "processing", "paid", "rejected", "failed"], default: "pending", index: true },
  paymentReference: { type: String, default: "", maxlength: 200 },
  adminFeedback: { type: String, default: "", maxlength: 1000 },
  requestedAt: { type: Date, default: Date.now },
  paidAt: { type: Date, default: null },
}, { timestamps: true });

export default mongoose.model("InstructorPayout", instructorPayoutSchema);
