import InstructorApplication from "../models/instructorApplication.js";
import Course from "../models/course.js";
import CourseEnrollment from "../models/courseEnrollment.js";
import CourseReview from "../models/courseReview.js";
import Transaction from "../models/transaction.js";
import InstructorPayout from "../models/instructorPayout.js";
import { createNotification } from "../lib/notifications.js";

export async function getMyApplication(req, res) {
  const applications = await InstructorApplication.find({ user: req.user._id }).sort({ submittedAt: -1 }).limit(20);
  return res.json({ applications, status: req.user.instructorStatus });
}

export async function applyForInstructor(req, res) {
  if (req.user.memberStatus !== "verified") return res.status(403).json({ message: "A Verified Member account is required to apply." });
  if (req.user.instructorStatus === "approved") return res.status(409).json({ message: "You are already an approved Pro Instructor." });
  const { teachingSkills = [], teachingExperience, sampleLesson, portfolioUrl, instructorBio = "", commissionAgreement } = req.body || {};
  if (!Array.isArray(teachingSkills) || !teachingSkills.length || teachingSkills.length > 20 || teachingSkills.some((skill) => typeof skill !== "string" || !skill.trim() || skill.length > 80)) return res.status(400).json({ message: "Add between 1 and 20 valid teaching skills." });
  if (typeof teachingExperience !== "string" || teachingExperience.trim().length < 20 || teachingExperience.length > 5000) return res.status(400).json({ message: "Describe at least 20 characters of teaching experience." });
  for (const [label, value] of [["Sample lesson", sampleLesson], ["Portfolio URL", portfolioUrl]]) {
    if (typeof value !== "string" || !/^https?:\/\//i.test(value) || value.length > 2048) return res.status(400).json({ message: `${label} must be a valid HTTP or HTTPS URL.` });
  }
  if (commissionAgreement !== true) return res.status(400).json({ message: "Accept the 20% SkillSwap commission and instructor agreement to apply." });
  const pending = await InstructorApplication.findOne({ user: req.user._id, status: "pending" });
  if (pending) return res.status(409).json({ message: "You already have an application awaiting review." });
  const application = await InstructorApplication.create({ user: req.user._id, teachingSkills: teachingSkills.map((skill) => skill.trim()), teachingExperience: teachingExperience.trim(), sampleLesson, portfolioUrl, instructorBio: String(instructorBio).trim().slice(0, 2000), commissionAgreement: true });
  req.user.instructorStatus = "pending";
  await req.user.save();
  return res.status(201).json({ application, message: "Your application has been submitted for admin review." });
}

export async function getStudioSummary(req, res) {
  const [courses, enrollmentStats, reviewStats, transactions, payouts] = await Promise.all([
    Course.find({ instructor: req.user._id }).select("title status courseType price viewCount createdAt publishedAt").sort({ createdAt: -1 }),
    CourseEnrollment.aggregate([{ $match: { paymentStatus: { $in: ["free", "paid"] } } }, { $lookup: { from: "courses", localField: "course", foreignField: "_id", as: "course" } }, { $unwind: "$course" }, { $match: { "course.instructor": req.user._id } }, { $group: { _id: null, students: { $addToSet: "$student" }, completedStudents: { $sum: { $cond: [{ $eq: ["$progress", 100] }, 1, 0] } } } }]),
    CourseReview.aggregate([{ $match: { status: "published" } }, { $lookup: { from: "courses", localField: "course", foreignField: "_id", as: "course" } }, { $unwind: "$course" }, { $match: { "course.instructor": req.user._id } }, { $group: { _id: null, averageRating: { $avg: "$rating" }, reviewCount: { $sum: 1 } } }]),
    Transaction.find({ instructor: req.user._id, paymentStatus: { $in: ["succeeded", "refunded", "disputed"] } }).select("totalAmount instructorAmount platformCommission currency paymentStatus refundedAmount course createdAt"),
    InstructorPayout.find({ instructor: req.user._id }).sort({ requestedAt: -1 }).limit(50),
  ]);
  const earned = transactions.filter((item) => item.paymentStatus === "succeeded").reduce((sum, item) => sum + item.instructorAmount, 0);
  const paidOut = payouts.filter((item) => ["processing", "paid"].includes(item.payoutStatus)).reduce((sum, item) => sum + item.amount, 0);
  const monthlyEarnings = await Transaction.aggregate([
    { $match: { instructor: req.user._id, paymentStatus: "succeeded" } },
    { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt", timezone: "UTC" } }, sales: { $sum: 1 }, earnings: { $sum: "$instructorAmount" } } },
    { $sort: { _id: 1 } },
  ]);
  const salesByCourse = await Transaction.aggregate([
    { $match: { instructor: req.user._id, paymentStatus: "succeeded" } },
    { $group: { _id: "$course", sales: { $sum: 1 }, earnings: { $sum: "$instructorAmount" } } },
    { $lookup: { from: "courses", localField: "_id", foreignField: "_id", as: "course" } },
    { $unwind: "$course" },
    { $project: { courseId: "$_id", title: "$course.title", sales: 1, earnings: 1 } },
  ]);
  return res.json({ courses, totalViews: courses.reduce((sum, course) => sum + (course.viewCount || 0), 0), students: enrollmentStats[0]?.students.length || 0, completedStudents: enrollmentStats[0]?.completedStudents || 0, averageRating: reviewStats[0]?.averageRating || null, reviewCount: reviewStats[0]?.reviewCount || 0, totalSales: transactions.filter((item) => item.paymentStatus === "succeeded").length, earningsBalance: Math.max(0, Math.round((earned - paidOut) * 100) / 100), monthlyEarnings, salesByCourse, transactions, payouts });
}

export async function listStudents(req, res) {
  const courses = await Course.find({ instructor: req.user._id }).select("_id title");
  const enrollments = await CourseEnrollment.find({ course: { $in: courses.map((course) => course._id) }, paymentStatus: { $in: ["free", "paid"] } }).populate("student", "name profileImage").populate("course", "title courseType").sort({ enrolledAt: -1 }).limit(500);
  return res.json({ enrollments });
}

export async function listEarnings(req, res) {
  const transactions = await Transaction.find({ instructor: req.user._id }).populate("student", "name").populate("course", "title").sort({ createdAt: -1 }).limit(500);
  const payouts = await InstructorPayout.find({ instructor: req.user._id }).sort({ requestedAt: -1 }).limit(100);
  return res.json({ transactions, payouts });
}

export async function requestPayout(req, res) {
  return res.status(503).json({ message: "Payouts are unavailable until a supported payment provider and payout configuration are set up." });
}

export async function createEnrollment(req, res) {
  const course = await Course.findOne({ _id: req.params.courseId, status: "published" });
  if (!course) return res.status(404).json({ message: "Published course not found." });
  if (String(course.instructor) === String(req.user._id)) return res.status(400).json({ message: "You cannot enroll in your own course." });
  if (course.price > 0) return res.status(503).json({ message: "Paid course enrollment is unavailable until a supported payment provider is configured. No payment was taken." });
  try {
    const enrollment = await CourseEnrollment.create({ student: req.user._id, course: course._id, paymentStatus: "free" });
    await createNotification({ user: course.instructor, type: "course_enrollment", message: `${req.user.name} enrolled in your course ${course.title}.`, resourceType: "course", resourceId: course._id });
    return res.status(201).json({ enrollment });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "You are already enrolled in this course." });
    throw error;
  }
}

export async function listMyLearning(req, res) {
  const enrollments = await CourseEnrollment.find({ student: req.user._id }).populate({ path: "course", select: "title slug description thumbnail price currency courseType status instructor", populate: { path: "instructor", select: "name profileImage memberStatus instructorStatus" } }).sort({ enrolledAt: -1 });
  return res.json({ enrollments });
}

export async function updateLearningProgress(req, res) {
  const enrollment = await CourseEnrollment.findOne({ _id: req.params.enrollmentId, student: req.user._id, paymentStatus: { $in: ["free", "paid"] } });
  if (!enrollment) return res.status(404).json({ message: "Active course enrollment not found." });
  const course = await Course.findOne({ _id: enrollment.course, status: "published" }).select("lessons");
  if (!course?.lessons.length) return res.status(400).json({ message: "This course has no lessons available." });
  const lessonId = String(req.body?.lessonId || "");
  if (!course.lessons.some((lesson) => String(lesson._id) === lessonId)) return res.status(400).json({ message: "Lesson is not part of this course." });
  if (!enrollment.completedLessons.some((id) => String(id) === lessonId)) enrollment.completedLessons.push(lessonId);
  enrollment.progress = Math.round((enrollment.completedLessons.length / course.lessons.length) * 100);
  if (enrollment.progress === 100) enrollment.completedAt = enrollment.completedAt || new Date();
  await enrollment.save();
  return res.json({ enrollment });
}

export async function submitCourseReview(req, res) {
  const { rating, comment = "" } = req.body || {};
  if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5 || typeof comment !== "string" || comment.length > 1500) return res.status(400).json({ message: "Provide a rating from 1 to 5 and a comment of up to 1,500 characters." });
  const enrollment = await CourseEnrollment.findOne({ student: req.user._id, course: req.params.courseId, paymentStatus: { $in: ["free", "paid"] }, progress: 100 });
  if (!enrollment) return res.status(403).json({ message: "Complete the course before leaving a review." });
  try {
    const review = await CourseReview.create({ course: req.params.courseId, student: req.user._id, rating: Number(rating), comment: comment.trim() });
    return res.status(201).json({ review });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "You have already reviewed this course." });
    throw error;
  }
}

export async function listCourseReviews(req, res) {
  const reviews = await CourseReview.find({ course: req.params.courseId }).populate("student", "name profileImage").sort({ createdAt: -1 }).limit(100);
  return res.json({ reviews });
}
