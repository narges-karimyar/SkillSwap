import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },
    tokenVersion: { type: Number, default: 0, min: 0 },
    profileImage: { type: String, default: "", maxlength: 2_000_000 },
    bio: { type: String, default: "", maxlength: 1000 },
    location: { type: String, default: "", maxlength: 120 },
    profession: { type: String, default: "", maxlength: 120 },
    skillsOffered: { type: [String], default: [] },
    skillsWanted: { type: [String], default: [] },
    experience: { type: [{ role: String, place: String }], default: [] },
    portfolio: { type: [{ title: String, url: String }], default: [] },
    role: { type: String, enum: ["member", "admin"], default: "member", index: true },
    memberStatus: { type: String, enum: ["free", "verified", "pro"], default: "free", index: true },
    instructorStatus: { type: String, enum: ["none", "pending", "approved", "rejected"], default: "none", index: true },
    verifiedAt: { type: Date, default: null },
    suspendedAt: { type: Date, default: null },
    suspensionReason: { type: String, default: "", maxlength: 500 },
    notificationPreferences: {
      swapRequests: { type: Boolean, default: true },
      newMessages: { type: Boolean, default: true },
      newReviews: { type: Boolean, default: true },
      emailAlerts: { type: Boolean, default: false },
    },
  },
  { timestamps: true },
);

userSchema.index({ name: "text", email: "text", skillsOffered: "text", skillsWanted: "text" });

const User = mongoose.model("User", userSchema);

export default User;
