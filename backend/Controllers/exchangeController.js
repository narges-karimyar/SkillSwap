import Exchange from "../models/exchange.js";
import ExchangeFeedback from "../models/exchangeFeedback.js";
import User from "../models/user.js";
import LearningSession from "../models/learningSession.js";
import { createNotification } from "../lib/notifications.js";

const populatedExchange = (query) => query.populate("requester", "name profileImage memberStatus").populate("receiver", "name profileImage memberStatus");

export async function createExchange(req, res) {
  const { receiverId, skillOffered, skillWanted, message = "" } = req.body || {};
  if (!receiverId || !/^[a-f\d]{24}$/i.test(String(receiverId))) return res.status(400).json({ message: "A valid recipient is required." });
  if (String(receiverId) === String(req.user._id)) return res.status(400).json({ message: "You cannot send an exchange request to yourself." });
  if (typeof skillOffered !== "string" || !skillOffered.trim() || skillOffered.trim().length > 80 || typeof skillWanted !== "string" || !skillWanted.trim() || skillWanted.trim().length > 80) return res.status(400).json({ message: "Choose one skill to offer and one to learn." });
  if (typeof message !== "string" || message.length > 1000) return res.status(400).json({ message: "Message must be 1,000 characters or fewer." });
  const receiver = await User.findById(receiverId);
  if (!receiver || receiver.suspendedAt) return res.status(404).json({ message: "Member not found." });
  const exchange = await Exchange.create({ requester: req.user._id, receiver: receiver._id, skillOffered: skillOffered.trim(), skillWanted: skillWanted.trim(), message: message.trim() });
  await createNotification({ user: receiver._id, type: "exchange_request", message: `${req.user.name} sent you a skill exchange request.`, resourceType: "exchange", resourceId: exchange._id });
  return res.status(201).json({ exchange: await populatedExchange(Exchange.findById(exchange._id)) });
}

export async function listExchanges(req, res) {
  const filter = { $or: [{ requester: req.user._id }, { receiver: req.user._id }] };
  if (req.query.status) filter.status = String(req.query.status);
  const exchanges = await populatedExchange(Exchange.find(filter).sort({ updatedAt: -1 }).limit(100));
  return res.json({ exchanges });
}

export async function getExchange(req, res) {
  const exchange = await populatedExchange(Exchange.findOne({ _id: req.params.id, $or: [{ requester: req.user._id }, { receiver: req.user._id }] }));
  if (!exchange) return res.status(404).json({ message: "Exchange not found." });
  const feedback = await ExchangeFeedback.find({ exchange: exchange._id }).populate("reviewer reviewedUser", "name profileImage");
  return res.json({ exchange, feedback });
}

export async function updateExchangeStatus(req, res) {
  const { status } = req.body || {};
  let exchange = await Exchange.findById(req.params.id);
  if (!exchange) return res.status(404).json({ message: "Exchange not found." });
  const requester = String(exchange.requester) === String(req.user._id);
  const receiver = String(exchange.receiver) === String(req.user._id);
  if (!requester && !receiver) return res.status(403).json({ message: "Only exchange participants can update it." });

  let allowedFilter;
  if (exchange.status === "pending" && receiver && ["accepted", "declined"].includes(status)) allowedFilter = { status: "pending", receiver: req.user._id };
  if (exchange.status === "pending" && requester && status === "cancelled") allowedFilter = { status: "pending", requester: req.user._id };
  if (exchange.status === "accepted" && [requester, receiver].some(Boolean) && status === "cancelled") allowedFilter = { status: "accepted", $or: [{ requester: req.user._id }, { receiver: req.user._id }] };
  if (!allowedFilter) return res.status(400).json({ message: "That status change is not allowed." });
  exchange = await Exchange.findOneAndUpdate({ _id: req.params.id, ...allowedFilter }, { $set: { status } }, { new: true });
  if (!exchange) return res.status(409).json({ message: "Exchange status changed. Refresh and try again." });
  if (status === "cancelled") await LearningSession.updateMany({ exchange: exchange._id, status: "scheduled" }, { $set: { status: "cancelled" } });
  const otherUser = requester ? exchange.receiver : exchange.requester;
  await createNotification({ user: otherUser, type: `exchange_${status}`, message: `${req.user.name} ${status} the skill exchange request.`, resourceType: "exchange", resourceId: exchange._id });
  return res.json({ exchange: await populatedExchange(Exchange.findById(exchange._id)) });
}

export async function confirmExchangeCompletion(req, res) {
  let exchange = await Exchange.findById(req.params.id);
  if (!exchange) return res.status(404).json({ message: "Exchange not found." });
  const participant = [String(exchange.requester), String(exchange.receiver)].includes(String(req.user._id));
  if (!participant) return res.status(403).json({ message: "Only exchange participants can confirm completion." });
  if (!["accepted", "completion_pending"].includes(exchange.status)) return res.status(400).json({ message: "Only accepted exchanges can be marked complete." });

  exchange = await Exchange.findOneAndUpdate({ _id: exchange._id, status: { $in: ["accepted", "completion_pending"] } }, { $addToSet: { completionConfirmedBy: req.user._id }, $set: { status: "completion_pending" } }, { new: true });
  if (!exchange) return res.status(409).json({ message: "Exchange status changed. Refresh and try again." });
  const bothConfirmed = [exchange.requester, exchange.receiver].every((id) => exchange.completionConfirmedBy.some((confirmed) => String(confirmed) === String(id)));
  if (bothConfirmed) {
    await Exchange.updateOne({ _id: exchange._id, status: "completion_pending", completedAt: null, completionConfirmedBy: { $all: [exchange.requester, exchange.receiver] } }, { $set: { status: "completed", completedAt: new Date() } });
  }
  exchange = await Exchange.findById(exchange._id);
  const completed = exchange.status === "completed";
  const otherUser = String(exchange.requester) === String(req.user._id) ? exchange.receiver : exchange.requester;
  await createNotification({ user: otherUser, type: "exchange_completion", message: completed ? "Your exchange is complete. Please leave feedback for your partner." : `${req.user.name} confirmed your exchange is complete. Please confirm to finish it.`, resourceType: "exchange", resourceId: exchange._id });
  return res.json({ exchange: await populatedExchange(Exchange.findById(exchange._id)), message: completed ? "Exchange completed. Both participants can now leave feedback." : "Completion saved. Waiting for your partner to confirm." });
}

async function refreshVerification(userId) {
  const completed = await Exchange.aggregate([
    { $match: { status: "completed", $or: [{ requester: userId }, { receiver: userId }] } },
    { $lookup: { from: "exchangefeedbacks", localField: "_id", foreignField: "exchange", as: "feedback" } },
    { $match: { $expr: { $gte: [{ $size: "$feedback" }, 2] } } },
    { $count: "qualifyingExchanges" },
  ]);
  if ((completed[0]?.qualifyingExchanges || 0) < 2) return false;
  const user = await User.findById(userId);
  if (!user || user.memberStatus === "pro" || user.memberStatus === "verified") return false;
  user.memberStatus = "verified";
  user.verifiedAt = new Date();
  await user.save();
  await createNotification({ user: user._id, type: "account_verified", message: "You are now a Verified Member. You can apply to become a Pro Instructor." });
  return true;
}

export async function submitExchangeFeedback(req, res) {
  const { rating, comment = "" } = req.body || {};
  if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) return res.status(400).json({ message: "Rating must be a whole number from 1 to 5." });
  if (typeof comment !== "string" || comment.length > 1500) return res.status(400).json({ message: "Feedback must be 1,500 characters or fewer." });
  const exchange = await Exchange.findById(req.params.id);
  if (!exchange || exchange.status !== "completed") return res.status(404).json({ message: "Completed exchange not found." });
  const requester = String(exchange.requester) === String(req.user._id);
  const receiver = String(exchange.receiver) === String(req.user._id);
  if (!requester && !receiver) return res.status(403).json({ message: "Only exchange participants can leave feedback." });
  const reviewedUser = requester ? exchange.receiver : exchange.requester;
  try {
    const feedback = await ExchangeFeedback.create({ exchange: exchange._id, reviewer: req.user._id, reviewedUser, rating: Number(rating), comment: comment.trim() });
    await createNotification({ user: reviewedUser, type: "exchange_feedback", message: `${req.user.name} left feedback after your exchange.`, resourceType: "exchange", resourceId: exchange._id });
    await refreshVerification(req.user._id);
    await refreshVerification(reviewedUser);
    return res.status(201).json({ feedback });
  } catch (error) {
    if (error.code === 11000) {
      await refreshVerification(req.user._id);
      await refreshVerification(reviewedUser);
      return res.status(409).json({ message: "You already left feedback for this exchange." });
    }
    throw error;
  }
}
