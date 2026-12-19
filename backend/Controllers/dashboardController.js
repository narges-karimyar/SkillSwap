import Exchange from "../models/exchange.js";
import ExchangeFeedback from "../models/exchangeFeedback.js";
import InstructorApplication from "../models/instructorApplication.js";
import LearningSession from "../models/learningSession.js";
import Notification from "../models/notification.js";
import User from "../models/user.js";
import CourseEnrollment from "../models/courseEnrollment.js";
import CourseLiveClass from "../models/courseLiveClass.js";
import { publicMember, publicUser } from "../lib/http.js";

export async function getDashboard(req, res) {
  const userId = req.user._id;
  const participantFilter = { $or: [{ requester: userId }, { receiver: userId }] };
  const [pendingReceived, pendingSent, activeExchanges, completedExchanges, trust, nextSessions, notifications, latestApplication, enrolledCourseIds] = await Promise.all([
    Exchange.countDocuments({ receiver: userId, status: "pending" }),
    Exchange.countDocuments({ requester: userId, status: "pending" }),
    Exchange.countDocuments({ ...participantFilter, status: { $in: ["accepted", "completion_pending"] } }),
    Exchange.countDocuments({ ...participantFilter, status: "completed" }),
    ExchangeFeedback.aggregate([{ $match: { reviewedUser: userId } }, { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } }]),
    LearningSession.find({ participants: userId, status: "scheduled", scheduledAt: { $gte: new Date() } }).populate("participants", "name profileImage").populate("exchange", "skillOffered skillWanted").sort({ scheduledAt: 1 }).limit(5),
    Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(8),
    InstructorApplication.findOne({ user: userId }).sort({ submittedAt: -1 }),
    CourseEnrollment.find({ student: userId, paymentStatus: { $in: ["free", "paid"] } }).distinct("course"),
  ]);
  const courseSessions = await CourseLiveClass.find({ status: "scheduled", startsAt: { $gte: new Date() }, $or: [{ instructor: userId }, { course: { $in: enrolledCourseIds } }] }).populate("course", "title slug").populate("instructor", "name profileImage").sort({ startsAt: 1 }).limit(5);
  const upcomingSessions = [
    ...nextSessions.map((session) => ({ ...session.toObject(), sessionType: "skill_exchange" })),
    ...courseSessions.map((session) => ({ ...session.toObject(), sessionType: "live_class" })),
  ].sort((a, b) => new Date(a.scheduledAt || a.startsAt) - new Date(b.scheduledAt || b.startsAt)).slice(0, 8);
  const qualified = await Exchange.aggregate([
    { $match: { status: "completed", $or: [{ requester: userId }, { receiver: userId }] } },
    { $lookup: { from: "exchangefeedbacks", localField: "_id", foreignField: "exchange", as: "feedback" } },
    { $match: { $expr: { $gte: [{ $size: "$feedback" }, 2] } } },
    { $count: "count" },
  ]);
  const qualifyingExchanges = qualified[0]?.count || 0;
  const offering = req.user.skillsOffered || [];
  const wanting = req.user.skillsWanted || [];
  const matchConditions = [];
  if (wanting.length) matchConditions.push({ skillsOffered: { $in: wanting } });
  if (offering.length) matchConditions.push({ skillsWanted: { $in: offering } });
  const recommendations = matchConditions.length ? await User.find({ _id: { $ne: userId }, suspendedAt: null, $or: matchConditions }).select("name profileImage bio location profession skillsOffered skillsWanted memberStatus instructorStatus").limit(6) : [];
  const applications = latestApplication ? { status: latestApplication.status, submittedAt: latestApplication.submittedAt, reviewedAt: latestApplication.reviewedAt, adminFeedback: latestApplication.adminFeedback } : null;
  return res.json({
    user: publicUser(req.user),
    stats: { activeExchanges, pendingReceived, pendingSent, completedExchanges, trustScore: trust[0]?.average || null, feedbackCount: trust[0]?.count || 0 },
    learningAndTeaching: { skillsOffered: offering, skillsWanted: wanting },
    upcomingSessions,
    recentActivity: notifications,
    recommendedPeople: recommendations.map(publicMember),
    instructorJourney: { memberStatus: req.user.memberStatus, instructorStatus: req.user.instructorStatus, qualifyingExchanges, exchangesRequired: 2, feedbackComplete: qualifyingExchanges >= 2, eligibleToApply: req.user.memberStatus === "verified", application: applications },
  });
}
