import User from "../models/user.js";
import Exchange from "../models/exchange.js";
import ExchangeFeedback from "../models/exchangeFeedback.js";
import InstructorApplication from "../models/instructorApplication.js";
import Course from "../models/course.js";
import CourseCategory from "../models/courseCategory.js";
import CourseReview from "../models/courseReview.js";
import CourseEnrollment from "../models/courseEnrollment.js";
import Transaction from "../models/transaction.js";
import InstructorPayout from "../models/instructorPayout.js";
import UserReport from "../models/userReport.js";
import AdminAuditLog from "../models/adminAuditLog.js";
import { createNotification } from "../lib/notifications.js";
import { slugify } from "../lib/http.js";

async function logAdminAction(admin, action, targetType, targetId, details = {}) {
  await AdminAuditLog.create({ admin: admin._id, action, targetType, targetId: String(targetId), details });
}

export async function dashboardStats(_req, res) {
  const [users, free, verified, pro, exchanges, courses, applications, openReports, transactions, payouts] = await Promise.all([
    User.countDocuments(), User.countDocuments({ memberStatus: "free" }), User.countDocuments({ memberStatus: "verified" }), User.countDocuments({ instructorStatus: "approved" }),
    Exchange.countDocuments(), Course.countDocuments(), InstructorApplication.countDocuments({ status: "pending" }), UserReport.countDocuments({ status: "open" }),
    Transaction.find({ paymentStatus: "succeeded" }).select("totalAmount platformCommission currency"), InstructorPayout.countDocuments({ payoutStatus: "pending" }),
  ]);
  const platformRevenue = transactions.reduce((sum, item) => sum + item.platformCommission, 0);
  return res.json({ stats: { users, freeMembers: free, verifiedMembers: verified, proInstructors: pro, exchanges, courses, pendingApplications: applications, openReports, pendingPayouts: payouts, successfulSales: transactions.length, platformRevenue } });
}

export async function listUsersAdmin(req, res) {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
  const filter = {};
  if (["free", "verified", "pro"].includes(req.query.memberStatus)) filter.memberStatus = req.query.memberStatus;
  if (["none", "pending", "approved", "rejected"].includes(req.query.instructorStatus)) filter.instructorStatus = req.query.instructorStatus;
  if (req.query.suspended === "true") filter.suspendedAt = { $ne: null };
  if (req.query.suspended === "false") filter.suspendedAt = null;
  const query = String(req.query.q || "").trim();
  if (query) filter.$text = { $search: query.slice(0, 100) };
  const [users, total] = await Promise.all([User.find(filter).select("name email profileImage location profession memberStatus instructorStatus role verifiedAt suspendedAt suspensionReason createdAt").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit), User.countDocuments(filter)]);
  return res.json({ users, page, limit, total, pages: Math.ceil(total / limit) });
}

export async function setUserSuspension(req, res) {
  const { suspended, reason = "" } = req.body || {};
  if (typeof suspended !== "boolean" || typeof reason !== "string" || reason.length > 500) return res.status(400).json({ message: "Provide a suspended boolean and reason of up to 500 characters." });
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found." });
  if (String(user._id) === String(req.user._id)) return res.status(400).json({ message: "You cannot suspend your own admin account." });
  user.suspendedAt = suspended ? new Date() : null;
  user.suspensionReason = suspended ? reason.trim() : "";
  user.tokenVersion += 1;
  await user.save();
  if (suspended && user.instructorStatus === "approved") await Course.updateMany({ instructor: user._id, status: "published" }, { $set: { status: "archived" } });
  if (suspended) await createNotification({ user: user._id, type: "account_suspended", message: "Your account has been suspended. Contact SkillSwap support for information." });
  await logAdminAction(req.user, suspended ? "user_suspended" : "user_reactivated", "user", user._id, { reason: user.suspensionReason });
  return res.json({ user: { id: user._id, name: user.name, suspendedAt: user.suspendedAt, suspensionReason: user.suspensionReason } });
}

export async function listApplications(req, res) {
  const filter = {};
  if (["pending", "approved", "rejected"].includes(req.query.status)) filter.status = req.query.status;
  const applications = await InstructorApplication.find(filter).populate("user", "name email profileImage memberStatus instructorStatus skillsOffered experience portfolio").populate("reviewedBy", "name email").sort({ submittedAt: -1 }).limit(200);
  return res.json({ applications });
}

export async function reviewApplication(req, res) {
  const { decision, feedback = "" } = req.body || {};
  if (!["approved", "rejected"].includes(decision) || typeof feedback !== "string" || feedback.length > 2000) return res.status(400).json({ message: "Decision must be approved or rejected with feedback up to 2,000 characters." });
  if (decision === "rejected" && !feedback.trim()) return res.status(400).json({ message: "Add a rejection reason so the applicant can improve and reapply." });
  const application = await InstructorApplication.findOne({ _id: req.params.id, status: "pending" });
  if (!application) return res.status(404).json({ message: "Pending instructor application not found." });
  const applicant = await User.findById(application.user);
  if (!applicant) return res.status(404).json({ message: "Applicant account not found." });
  if (applicant.suspendedAt) return res.status(403).json({ message: "Suspended accounts cannot be approved as Pro Instructors." });
  if (decision === "approved" && (applicant.memberStatus !== "verified" || !application.commissionAgreement)) return res.status(400).json({ message: "Applicant must be verified and have accepted the commission agreement." });
  application.status = decision;
  application.adminFeedback = feedback.trim();
  application.reviewedAt = new Date();
  application.reviewedBy = req.user._id;
  await application.save();
  applicant.instructorStatus = decision;
  applicant.memberStatus = decision === "approved" ? "pro" : "verified";
  await applicant.save();
  await logAdminAction(req.user, `instructor_application_${decision}`, "instructor_application", application._id, { applicant: String(applicant._id), feedback: feedback.trim() });
  await createNotification({ user: applicant._id, type: `instructor_application_${decision}`, message: decision === "approved" ? "Your Pro Instructor application was approved. You can now create and publish courses." : `Your Pro Instructor application was not approved: ${feedback.trim()}`, resourceType: "instructorApplication", resourceId: application._id });
  return res.json({ application, message: `Application ${decision}.` });
}

export async function listCoursesAdmin(req, res) {
  const filter = {};
  if (["draft", "pending_review", "published", "archived", "rejected"].includes(req.query.status)) filter.status = req.query.status;
  const courses = await Course.find(filter).populate("instructor", "name email memberStatus instructorStatus").populate("category", "name slug").sort({ updatedAt: -1 }).limit(250);
  return res.json({ courses });
}

export async function listCourseReviewsAdmin(req, res) {
  const filter = {};
  if (["published", "hidden"].includes(req.query.status)) filter.status = req.query.status;
  const reviews = await CourseReview.find(filter).populate("student", "name email").populate("course", "title instructor").sort({ createdAt: -1 }).limit(500);
  return res.json({ reviews });
}

export async function moderateCourseReview(req, res) {
  const { status } = req.body || {};
  if (!["published", "hidden"].includes(status)) return res.status(400).json({ message: "Review status must be published or hidden." });
  const review = await CourseReview.findByIdAndUpdate(req.params.id, { $set: { status } }, { new: true });
  if (!review) return res.status(404).json({ message: "Course review not found." });
  await logAdminAction(req.user, "course_review_moderated", "course_review", review._id, { status });
  return res.json({ review });
}

export async function moderateCourse(req, res) {
  const { decision, feedback = "" } = req.body || {};
  if (!["published", "rejected"].includes(decision) || typeof feedback !== "string" || feedback.length > 2000) return res.status(400).json({ message: "Decision must be published or rejected." });
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });
  if (process.env.COURSE_MODERATION_REQUIRED === "true" && course.status !== "pending_review") return res.status(400).json({ message: "Only courses awaiting moderation can be approved or rejected." });
  if (decision === "published") {
    const instructor = await User.findById(course.instructor);
    const application = await InstructorApplication.findOne({ user: course.instructor, status: "approved", commissionAgreement: true });
    if (!instructor || instructor.instructorStatus !== "approved" || !application) return res.status(400).json({ message: "Only approved Pro Instructors can publish courses." });
    course.publishedAt = new Date();
  }
  course.status = decision;
  course.moderationFeedback = feedback.trim();
  await course.save();
  await logAdminAction(req.user, `course_${decision}`, "course", course._id, { title: course.title, feedback: feedback.trim() });
  await createNotification({ user: course.instructor, type: `course_${decision}`, message: decision === "published" ? `Your course “${course.title}” was approved.` : `Your course “${course.title}” was rejected: ${feedback.trim()}`, resourceType: "course", resourceId: course._id });
  return res.json({ course });
}

export async function createCategory(req, res) {
  const { name, description = "" } = req.body || {};
  if (typeof name !== "string" || !name.trim() || name.length > 80 || typeof description !== "string" || description.length > 500) return res.status(400).json({ message: "Provide a category name and optional description." });
  try {
    const category = await CourseCategory.create({ name: name.trim(), slug: slugify(name), description: description.trim() });
    await logAdminAction(req.user, "course_category_created", "course_category", category._id, { name: category.name });
    return res.status(201).json({ category });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "A category with that name already exists." });
    throw error;
  }
}

export async function updateCategory(req, res) {
  const { name, description, active } = req.body || {};
  const category = await CourseCategory.findById(req.params.id);
  if (!category) return res.status(404).json({ message: "Category not found." });
  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim() || name.length > 80) return res.status(400).json({ message: "Enter a valid category name." });
    category.name = name.trim();
    category.slug = slugify(name);
  }
  if (description !== undefined) {
    if (typeof description !== "string" || description.length > 500) return res.status(400).json({ message: "Description is too long." });
    category.description = description.trim();
  }
  if (active !== undefined) {
    if (typeof active !== "boolean") return res.status(400).json({ message: "Active must be true or false." });
    category.active = active;
  }
  await category.save();
  await logAdminAction(req.user, "course_category_updated", "course_category", category._id, { name: category.name, active: category.active });
  return res.json({ category });
}

export async function listReports(req, res) {
  const filter = {};
  if (["open", "reviewing", "resolved", "dismissed"].includes(req.query.status)) filter.status = req.query.status;
  const reports = await UserReport.find(filter).populate("reporter reportedUser resolvedBy", "name email profileImage role").sort({ createdAt: -1 }).limit(300);
  return res.json({ reports });
}

export async function updateReport(req, res) {
  const { status, adminNotes = "" } = req.body || {};
  if (!["reviewing", "resolved", "dismissed"].includes(status) || typeof adminNotes !== "string" || adminNotes.length > 2000) return res.status(400).json({ message: "Choose a valid report status and notes up to 2,000 characters." });
  const report = await UserReport.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found." });
  report.status = status;
  report.adminNotes = adminNotes.trim();
  report.resolvedBy = req.user._id;
  report.resolvedAt = ["resolved", "dismissed"].includes(status) ? new Date() : null;
  await report.save();
  await logAdminAction(req.user, "report_updated", "report", report._id, { status, adminNotes: adminNotes.trim() });
  return res.json({ report });
}

export async function listTransactions(_req, res) {
  const transactions = await Transaction.find().populate("student instructor course", "name email title").sort({ createdAt: -1 }).limit(500);
  const successful = transactions.filter((item) => item.paymentStatus === "succeeded");
  return res.json({ transactions, totals: { count: transactions.length, platformCommission: successful.reduce((sum, item) => sum + item.platformCommission, 0), netSales: successful.reduce((sum, item) => sum + item.totalAmount - item.refundedAmount, 0), instructorEarnings: successful.reduce((sum, item) => sum + item.instructorAmount, 0) } });
}

export async function listPayoutRequests(_req, res) {
  return res.json({ payouts: await InstructorPayout.find().populate("instructor", "name email").sort({ requestedAt: -1 }).limit(500), paymentsConfigured: false });
}

export async function updatePayoutRequest(req, res) {
  const { status, feedback = "" } = req.body || {};
  if (!["rejected"].includes(status)) return res.status(503).json({ message: "Payout execution is disabled until a payment provider is configured. Admins cannot mark a payout as paid manually." });
  if (typeof feedback !== "string" || !feedback.trim() || feedback.length > 1000) return res.status(400).json({ message: "Provide a reason for rejecting this payout request." });
  const payout = await InstructorPayout.findOneAndUpdate({ _id: req.params.id, payoutStatus: "pending" }, { $set: { payoutStatus: "rejected", adminFeedback: feedback.trim() } }, { new: true });
  if (!payout) return res.status(404).json({ message: "Pending payout not found." });
  await logAdminAction(req.user, "payout_rejected", "payout", payout._id, { feedback: feedback.trim() });
  return res.json({ payout });
}

export async function platformStats(req, res) {
  const [feedback, enrollments] = await Promise.all([
    ExchangeFeedback.aggregate([{ $group: { _id: null, averageRating: { $avg: "$rating" }, count: { $sum: 1 } } }]),
    CourseEnrollment.countDocuments({ paymentStatus: { $in: ["free", "paid"] } }),
  ]);
  return res.json({ stats: { averageExchangeRating: feedback[0]?.averageRating || null, exchangeFeedback: feedback[0]?.count || 0, courseEnrollments: enrollments } });
}

export async function getUserDetailsAdmin(req, res) {
  const user = await User.findById(req.params.id).select("name email profileImage bio location profession skillsOffered skillsWanted experience portfolio role memberStatus instructorStatus verifiedAt suspendedAt suspensionReason createdAt");
  if (!user) return res.status(404).json({ message: "User not found." });
  const [exchanges, feedback, courses, applications] = await Promise.all([
    Exchange.find({ $or: [{ requester: user._id }, { receiver: user._id }] }).populate("requester receiver", "name email profileImage").sort({ createdAt: -1 }).limit(100),
    ExchangeFeedback.find({ reviewedUser: user._id }).populate("reviewer", "name email").sort({ createdAt: -1 }).limit(100),
    Course.find({ instructor: user._id }).select("title courseType price status createdAt publishedAt").sort({ createdAt: -1 }).limit(100),
    InstructorApplication.find({ user: user._id }).sort({ submittedAt: -1 }).limit(30),
  ]);
  return res.json({ user, exchanges, feedback, courses, applications });
}

export async function listExchangesAdmin(req, res) {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
  const filter = {};
  if (["pending", "accepted", "declined", "cancelled", "completion_pending", "completed"].includes(req.query.status)) filter.status = req.query.status;
  const query = String(req.query.q || "").trim().slice(0, 100);
  if (query) {
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matchingUsers = await User.find({ $or: [{ name: new RegExp(escapedQuery, "i") }, { email: new RegExp(escapedQuery, "i") }] }).select("_id");
    const ids = matchingUsers.map((user) => user._id);
    filter.$or = [{ skillOffered: new RegExp(escapedQuery, "i") }, { skillWanted: new RegExp(escapedQuery, "i") }, { requester: { $in: ids } }, { receiver: { $in: ids } }];
  }
  const [exchanges, total] = await Promise.all([
    Exchange.find(filter).populate("requester receiver", "name email profileImage memberStatus").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Exchange.countDocuments(filter),
  ]);
  return res.json({ exchanges, page, limit, total, pages: Math.ceil(total / limit) });
}

export async function adminAnalytics(_req, res) {
  const start = new Date();
  start.setUTCDate(1);
  start.setUTCMonth(start.getUTCMonth() - 11);
  start.setUTCHours(0, 0, 0, 0);
  const monthBuckets = (Model, match = {}) => Model.aggregate([
    { $match: { ...match, createdAt: { $gte: start } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt", timezone: "UTC" } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  const [registrations, exchanges, courses, successfulSales, activeReports] = await Promise.all([
    monthBuckets(User), monthBuckets(Exchange), monthBuckets(Course),
    Transaction.aggregate([{ $match: { paymentStatus: "succeeded", createdAt: { $gte: start } } }, { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt", timezone: "UTC" } }, sales: { $sum: 1 }, revenue: { $sum: "$totalAmount" }, platformCommission: { $sum: "$platformCommission" }, instructorEarnings: { $sum: "$instructorAmount" } } }, { $sort: { _id: 1 } }]),
    UserReport.countDocuments({ status: { $in: ["open", "reviewing"] } }),
  ]);
  return res.json({ periodStart: start, registrations, exchanges, courses, successfulSales, activeReports });
}

export async function listAdminAuditLogs(req, res) {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
  const [logs, total] = await Promise.all([
    AdminAuditLog.find().populate("admin", "name email").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    AdminAuditLog.countDocuments(),
  ]);
  return res.json({ logs, page, limit, total, pages: Math.ceil(total / limit) });
}
