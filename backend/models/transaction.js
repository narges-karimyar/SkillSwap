import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
  provider: { type: String, required: true },
  providerReference: { type: String, required: true, unique: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  totalAmount: { type: Number, required: true, min: 0 },
  instructorAmount: { type: Number, required: true, min: 0 },
  platformCommission: { type: Number, required: true, min: 0 },
  currency: { type: String, required: true, uppercase: true, minlength: 3, maxlength: 3 },
  paymentStatus: { type: String, enum: ["pending", "succeeded", "refunded", "disputed", "failed"], default: "pending", index: true },
  refundedAmount: { type: Number, default: 0, min: 0 },
  refundEvents: [{ refundReference: { type: String, required: true }, amount: { type: Number, required: true, min: 0.01 }, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true });

export default mongoose.model("Transaction", transactionSchema);
