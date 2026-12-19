import User from "../models/user.js";
import Exchange from "../models/exchange.js";
import ExchangeFeedback from "../models/exchangeFeedback.js";
import UserReport from "../models/userReport.js";
import { publicMember, publicUser, asId } from "../lib/http.js";

function cleanStrings(value, max = 30, itemMax = 80) {
  if (!Array.isArray(value)) return null;
  return [...new Set(value.filter((item) => typeof item === "string").map((item) => item.trim().slice(0, itemMax)).filter(Boolean))].slice(0, max);
}

export async function getMe(req, res) {
  const feedbackCount = await ExchangeFeedback.countDocuments({ reviewedUser: req.user._id });
  const exchangeHistory = await Exchange.find({ status: "completed", $or: [{ requester: req.user._id }, { receiver: req.user._id }] })
    .populate("requester", "name profileImage")
    .populate("receiver", "name profileImage")
    .sort({ completedAt: -1 }).limit(50);
  res.json({ user: publicUser(req.user), stats: { completedExchanges: exchangeHistory.length, feedbackReceived: feedbackCount }, exchanges: exchangeHistory });
}

export async function updateMe(req, res) {
  const allowed = ["name", "bio", "location", "profession", "profileImage", "skillsOffered", "skillsWanted", "experience", "portfolio", "notificationPreferences"];
  const updates = {};
  for (const field of allowed) if (Object.hasOwn(req.body || {}, field)) updates[field] = req.body[field];

  if (Object.hasOwn(updates, "name")) {
    if (typeof updates.name !== "string" || !updates.name.trim() || updates.name.trim().length > 80) return res.status(400).json({ message: "Name is required and must be 80 characters or fewer." });
    updates.name = updates.name.trim();
  }
  for (const field of ["bio", "location", "profession"]) {
    if (Object.hasOwn(updates, field)) {
      if (typeof updates[field] !== "string") return res.status(400).json({ message: `${field} must be text.` });
      updates[field] = updates[field].trim();
    }
  }
  for (const [field, limit] of [["bio", 1000], ["location", 120], ["profession", 120]]) {
    if ((updates[field] || "").length > limit) return res.status(400).json({ message: `${field} must be ${limit} characters or fewer.` });
  }
  for (const field of ["skillsOffered", "skillsWanted"]) {
    if (Object.hasOwn(updates, field)) {
      const value = cleanStrings(updates[field], 30, 80);
      if (!value) return res.status(400).json({ message: `${field} must be a list of skill names.` });
      updates[field] = value;
    }
  }
  if (Object.hasOwn(updates, "experience")) {
    if (!Array.isArray(updates.experience) || updates.experience.length > 30) return res.status(400).json({ message: "Experience must be a list of up to 30 entries." });
    updates.experience = updates.experience.map((entry) => ({ role: String(entry?.role || "").trim().slice(0, 120), place: String(entry?.place || "").trim().slice(0, 120) })).filter((entry) => entry.role);
  }
  if (Object.hasOwn(updates, "portfolio")) {
    if (!Array.isArray(updates.portfolio) || updates.portfolio.length > 50) return res.status(400).json({ message: "Portfolio must be a list of up to 50 entries." });
    updates.portfolio = updates.portfolio.map((entry) => ({ title: String(entry?.title || "").trim().slice(0, 120), url: String(entry?.url || "").trim().slice(0, 2048) })).filter((entry) => entry.title && /^https?:\/\//i.test(entry.url));
  }
  if (Object.hasOwn(updates, "profileImage")) {
    if (typeof updates.profileImage !== "string" || updates.profileImage.length > 1_900_000 || (updates.profileImage && !/^https?:\/\//i.test(updates.profileImage) && !/^data:image\/(png|jpeg|webp|gif);base64,/i.test(updates.profileImage))) return res.status(400).json({ message: "Profile image must be an image URL or a supported image under 1.4 MB." });
  }
  if (Object.hasOwn(updates, "notificationPreferences")) {
    const values = updates.notificationPreferences;
    if (!values || typeof values !== "object" || Array.isArray(values)) return res.status(400).json({ message: "Notification preferences must be an object." });
    const existing = req.user.notificationPreferences?.toObject?.() || req.user.notificationPreferences || {};
    updates.notificationPreferences = { ...existing };
    for (const key of ["swapRequests", "newMessages", "newReviews", "emailAlerts"]) {
      if (Object.hasOwn(values, key)) {
        if (typeof values[key] !== "boolean") return res.status(400).json({ message: `${key} must be true or false.` });
        updates.notificationPreferences[key] = values[key];
      }
    }
  }

  Object.assign(req.user, updates);
  await req.user.save();
  return res.json({ user: publicUser(req.user) });
}

export async function listUsers(req, res) {
  const query = String(req.query.q || "").trim().slice(0, 100);
  const filter = { suspendedAt: null };
  if (query) filter.$text = { $search: query };
  const users = await User.find(filter).select("name profileImage bio location profession skillsOffered skillsWanted memberStatus instructorStatus verifiedAt createdAt")
    .sort(query ? { score: { $meta: "textScore" } } : { createdAt: -1 }).limit(50);
  const ids = users.map((user) => user._id);
  const ratings = await ExchangeFeedback.aggregate([{ $match: { reviewedUser: { $in: ids } } }, { $group: { _id: "$reviewedUser", averageRating: { $avg: "$rating" }, reviewCount: { $sum: 1 } } }]);
  const ratingById = new Map(ratings.map((item) => [asId(item._id), item]));
  return res.json({ users: users.map((user) => ({ ...publicMember(user), rating: ratingById.get(asId(user._id))?.averageRating || null, reviewCount: ratingById.get(asId(user._id))?.reviewCount || 0 })) });
}

export async function getUser(req, res) {
  const user = await User.findOne({ _id: req.params.id, suspendedAt: null }).select("name profileImage bio location profession skillsOffered skillsWanted experience portfolio memberStatus instructorStatus verifiedAt createdAt");
  if (!user) return res.status(404).json({ message: "Member not found." });
  const feedback = await ExchangeFeedback.find({ reviewedUser: user._id }).populate("reviewer", "name profileImage").sort({ createdAt: -1 }).limit(20);
  const completedExchanges = await Exchange.find({ status: "completed", $or: [{ requester: user._id }, { receiver: user._id }] }).populate("requester receiver", "name profileImage").sort({ completedAt: -1 }).limit(30);
  return res.json({ user: publicMember(user), feedback, completedExchanges });
}

export async function reportUser(req, res) {
  const { reason, details = "" } = req.body || {};
  if (String(req.params.id) === String(req.user._id)) return res.status(400).json({ message: "You cannot report your own account." });
  if (typeof reason !== "string" || !reason.trim() || reason.length > 120 || typeof details !== "string" || details.length > 3000) return res.status(400).json({ message: "Choose a report reason and provide details of up to 3,000 characters." });
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ message: "Member not found." });
  const report = await UserReport.create({ reporter: req.user._id, reportedUser: target._id, reason: reason.trim(), details: details.trim() });
  return res.status(201).json({ report, message: "Your report was sent to the moderation team." });
}
