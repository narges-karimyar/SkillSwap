import Exchange from "../models/exchange.js";
import LearningSession from "../models/learningSession.js";
import Message from "../models/message.js";
import Notification from "../models/notification.js";
import { createNotification } from "../lib/notifications.js";

async function getParticipantExchange(exchangeId, userId) {
  return Exchange.findOne({ _id: exchangeId, $or: [{ requester: userId }, { receiver: userId }] });
}

export async function listSessions(req, res) {
  const sessions = await LearningSession.find({ participants: req.user._id }).populate("participants", "name profileImage").populate("exchange", "skillOffered skillWanted status").sort({ scheduledAt: 1 }).limit(100);
  return res.json({ sessions });
}

export async function createSession(req, res) {
  const { exchangeId, title, scheduledAt, durationMinutes = 60, meetingUrl = "" } = req.body || {};
  const exchange = await getParticipantExchange(exchangeId, req.user._id);
  if (!exchange || !["accepted", "completion_pending"].includes(exchange.status)) return res.status(404).json({ message: "An active exchange is required to schedule a learning session." });
  if (typeof title !== "string" || !title.trim() || title.trim().length > 160) return res.status(400).json({ message: "Session title is required and must be 160 characters or fewer." });
  const when = new Date(scheduledAt);
  if (!scheduledAt || Number.isNaN(when.getTime()) || when <= new Date()) return res.status(400).json({ message: "Choose a future session date and time." });
  if (!Number.isInteger(Number(durationMinutes)) || Number(durationMinutes) < 15 || Number(durationMinutes) > 480) return res.status(400).json({ message: "Session duration must be between 15 and 480 minutes." });
  if (typeof meetingUrl !== "string" || (meetingUrl && !/^https?:\/\//i.test(meetingUrl))) return res.status(400).json({ message: "Meeting link must be an HTTP or HTTPS URL." });
  const participants = [exchange.requester, exchange.receiver];
  const session = await LearningSession.create({ exchange: exchange._id, createdBy: req.user._id, participants, title: title.trim(), scheduledAt: when, durationMinutes: Number(durationMinutes), meetingUrl: meetingUrl.trim() });
  const otherUser = String(exchange.requester) === String(req.user._id) ? exchange.receiver : exchange.requester;
  await createNotification({ user: otherUser, type: "session_scheduled", message: `${req.user.name} scheduled a learning session.`, resourceType: "session", resourceId: session._id });
  return res.status(201).json({ session });
}

export async function updateSession(req, res) {
  const session = await LearningSession.findOne({ _id: req.params.id, participants: req.user._id });
  if (!session) return res.status(404).json({ message: "Session not found." });
  const { status } = req.body || {};
  if (!["completed", "cancelled"].includes(status)) return res.status(400).json({ message: "Session status must be completed or cancelled." });
  if (session.status !== "scheduled") return res.status(400).json({ message: "Only scheduled sessions can be updated." });
  session.status = status;
  await session.save();
  for (const participant of session.participants) {
    if (String(participant) !== String(req.user._id)) await createNotification({ user: participant, type: `session_${status}`, message: `A learning session was ${status}.`, resourceType: "session", resourceId: session._id });
  }
  return res.json({ session });
}

export async function listMessages(req, res) {
  const exchange = await getParticipantExchange(req.params.exchangeId, req.user._id);
  if (!exchange) return res.status(404).json({ message: "Exchange not found." });
  const messages = await Message.find({ exchange: exchange._id }).populate("sender recipient", "name profileImage").sort({ createdAt: 1 }).limit(500);
  await Message.updateMany({ exchange: exchange._id, recipient: req.user._id, readAt: null }, { $set: { readAt: new Date() } });
  return res.json({ messages });
}

export async function sendMessage(req, res) {
  const { body } = req.body || {};
  if (typeof body !== "string" || !body.trim() || body.trim().length > 5000) return res.status(400).json({ message: "Message is required and must be 5,000 characters or fewer." });
  const exchange = await getParticipantExchange(req.params.exchangeId, req.user._id);
  if (!exchange || !["accepted", "completion_pending", "completed"].includes(exchange.status)) return res.status(404).json({ message: "Messaging is available to accepted exchange participants." });
  const recipient = String(exchange.requester) === String(req.user._id) ? exchange.receiver : exchange.requester;
  const message = await Message.create({ exchange: exchange._id, sender: req.user._id, recipient, body: body.trim() });
  await createNotification({ user: recipient, type: "new_message", message: `${req.user.name} sent you a message.`, resourceType: "exchange", resourceId: exchange._id });
  return res.status(201).json({ message });
}

export async function listNotifications(req, res) {
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100);
  return res.json({ notifications, unreadCount: await Notification.countDocuments({ user: req.user._id, readAt: null }) });
}

export async function markNotificationRead(req, res) {
  const notification = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { $set: { readAt: new Date() } }, { new: true });
  if (!notification) return res.status(404).json({ message: "Notification not found." });
  return res.json({ notification });
}

export async function markAllNotificationsRead(req, res) {
  await Notification.updateMany({ user: req.user._id, readAt: null }, { $set: { readAt: new Date() } });
  return res.json({ message: "Notifications marked as read." });
}
