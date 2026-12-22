import mongoose from "mongoose";

const adminAuditLogSchema = new mongoose.Schema({
  admin: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  action: { type: String, required: true, trim: true, maxlength: 80, index: true },
  targetType: { type: String, required: true, trim: true, maxlength: 80, index: true },
  targetId: { type: String, required: true, trim: true, maxlength: 100, index: true },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

adminAuditLogSchema.index({ createdAt: -1 });
export default mongoose.model("AdminAuditLog", adminAuditLogSchema);
