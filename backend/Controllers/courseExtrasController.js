import Course from "../models/course.js";
import CourseBundle from "../models/courseBundle.js";
import BundleEnrollment from "../models/bundleEnrollment.js";
import CourseEnrollment from "../models/courseEnrollment.js";
import CourseLiveClass from "../models/courseLiveClass.js";
import InstructorApplication from "../models/instructorApplication.js";
import { isValidHttpUrl, slugify } from "../lib/http.js";

async function uniqueBundleSlug(title, excludeId = null) {
  const base = slugify(title) || "bundle";
  let slug = base;
  for (let index = 1; await CourseBundle.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) }); index += 1) slug = `${base}-${index}`;
  return slug;
}

export async function listBundles(_req, res) {
  const bundles = await CourseBundle.find({ status: "published" }).populate("instructor", "name profileImage memberStatus instructorStatus").populate("courses", "title slug thumbnail price currency courseType").sort({ createdAt: -1 }).limit(100);
  return res.json({ bundles });
}

export async function createBundle(req, res) {
  const { title, description, courseIds, price, currency = "USD" } = req.body || {};
  if (typeof title !== "string" || !title.trim() || title.length > 160 || typeof description !== "string" || description.trim().length < 20 || description.length > 5000) return res.status(400).json({ message: "Bundle title and a description of at least 20 characters are required." });
  if (!Array.isArray(courseIds) || courseIds.length < 2 || new Set(courseIds.map(String)).size !== courseIds.length) return res.status(400).json({ message: "A bundle must contain at least two different courses." });
  const courses = await Course.find({ _id: { $in: courseIds }, instructor: req.user._id, status: "published" }).select("_id");
  if (courses.length !== courseIds.length) return res.status(400).json({ message: "Bundles can include only your published courses." });
  const amount = Number(price);
  if (!Number.isFinite(amount) || amount < 0 || amount > 100000 || !/^[A-Z]{3}$/i.test(currency)) return res.status(400).json({ message: "Enter a valid bundle price and currency." });
  const bundle = await CourseBundle.create({ instructor: req.user._id, title: title.trim(), slug: await uniqueBundleSlug(title), description: description.trim(), courses: courseIds, price: Math.round(amount * 100) / 100, currency: currency.toUpperCase() });
  return res.status(201).json({ bundle });
}

export async function listMyBundles(req, res) {
  const bundles = await CourseBundle.find({ instructor: req.user._id }).populate("courses", "title slug price currency courseType status").sort({ updatedAt: -1 });
  return res.json({ bundles });
}

export async function updateBundle(req, res) {
  const bundle = await CourseBundle.findOne({ _id: req.params.id, instructor: req.user._id });
  if (!bundle) return res.status(404).json({ message: "Bundle not found." });
  const { title, description, courseIds, price, currency } = req.body || {};
  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim() || title.length > 160) return res.status(400).json({ message: "Enter a valid bundle title." });
    bundle.title = title.trim();
    bundle.slug = await uniqueBundleSlug(bundle.title, bundle._id);
  }
  if (description !== undefined) {
    if (typeof description !== "string" || description.trim().length < 20 || description.length > 5000) return res.status(400).json({ message: "Description must be between 20 and 5,000 characters." });
    bundle.description = description.trim();
  }
  if (courseIds !== undefined) {
    if (!Array.isArray(courseIds) || courseIds.length < 2 || new Set(courseIds.map(String)).size !== courseIds.length) return res.status(400).json({ message: "A bundle must contain at least two different courses." });
    const courses = await Course.find({ _id: { $in: courseIds }, instructor: req.user._id, status: "published" }).select("_id");
    if (courses.length !== courseIds.length) return res.status(400).json({ message: "Bundles can include only your published courses." });
    bundle.courses = courseIds;
  }
  if (price !== undefined) {
    if (!Number.isFinite(Number(price)) || Number(price) < 0 || Number(price) > 100000) return res.status(400).json({ message: "Enter a valid bundle price." });
    bundle.price = Math.round(Number(price) * 100) / 100;
  }
  if (currency !== undefined) {
    if (typeof currency !== "string" || !/^[A-Z]{3}$/i.test(currency)) return res.status(400).json({ message: "Currency must use a three-letter code." });
    bundle.currency = currency.toUpperCase();
  }
  if (bundle.status === "published") bundle.status = "draft";
  await bundle.save();
  return res.json({ bundle });
}

export async function archiveBundle(req, res) {
  const bundle = await CourseBundle.findOneAndUpdate({ _id: req.params.id, instructor: req.user._id }, { $set: { status: "archived" } }, { new: true });
  if (!bundle) return res.status(404).json({ message: "Bundle not found." });
  return res.json({ bundle });
}

export async function publishBundle(req, res) {
  const bundle = await CourseBundle.findOne({ _id: req.params.id, instructor: req.user._id }).populate("courses", "status");
  if (!bundle) return res.status(404).json({ message: "Bundle not found." });
  if (req.body?.published === false) bundle.status = "draft";
  else {
    const approved = await InstructorApplication.exists({ user: req.user._id, status: "approved", commissionAgreement: true });
    if (!approved || bundle.courses.length < 2 || bundle.courses.some((course) => course.status !== "published")) return res.status(400).json({ message: "An approved Pro Instructor and at least two published courses are required." });
    bundle.status = "published";
  }
  await bundle.save();
  return res.json({ bundle });
}

export async function enrollInBundle(req, res) {
  const bundle = await CourseBundle.findOne({ _id: req.params.id, status: "published" });
  if (!bundle) return res.status(404).json({ message: "Published bundle not found." });
  if (String(bundle.instructor) === String(req.user._id)) return res.status(400).json({ message: "You cannot enroll in your own bundle." });
  if (bundle.price > 0) return res.status(503).json({ message: "Paid bundle enrollment is unavailable until a supported payment provider is configured. No payment was taken." });
  const courses = await Course.find({ _id: { $in: bundle.courses }, status: "published" }).select("_id price");
  if (courses.length !== bundle.courses.length || courses.some((course) => course.price > 0)) return res.status(503).json({ message: "This bundle includes paid courses and cannot be enrolled in until a payment provider is configured." });
  try {
    const enrollment = await BundleEnrollment.create({ student: req.user._id, bundle: bundle._id, paymentStatus: "free" });
    for (const course of courses) await CourseEnrollment.updateOne({ student: req.user._id, course: course._id }, { $setOnInsert: { paymentStatus: "free" } }, { upsert: true });
    return res.status(201).json({ enrollment, message: "You are enrolled in the bundle courses." });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "You are already enrolled in this bundle." });
    throw error;
  }
}

export async function listLiveClasses(req, res) {
  const filter = { status: "scheduled", startsAt: { $gte: new Date() } };
  if (req.query.courseId) filter.course = req.query.courseId;
  if (req.user?.instructorStatus === "approved") filter.$or = [{ instructor: req.user._id }, { course: { $in: await CourseEnrollment.find({ student: req.user._id, paymentStatus: { $in: ["free", "paid"] } }).distinct("course") } }];
  let classes = await CourseLiveClass.find(filter).populate("course", "title slug price currency status").populate("instructor", "name profileImage").sort({ startsAt: 1 }).limit(100);
  if (req.user) {
    const entitledCourses = new Set(await CourseEnrollment.find({ student: req.user._id, paymentStatus: { $in: ["free", "paid"] } }).distinct("course").then((ids) => ids.map(String)));
    classes = classes.map((item) => {
      const data = item.toObject();
      if (String(data.instructor?._id) !== String(req.user._id) && !entitledCourses.has(String(data.course?._id))) data.meetingUrl = "";
      return data;
    });
  } else classes = classes.map((item) => ({ ...item.toObject(), meetingUrl: "" }));
  return res.json({ classes });
}

export async function createLiveClass(req, res) {
  const { title, startsAt, durationMinutes = 60, meetingUrl } = req.body || {};
  const course = await Course.findOne({ _id: req.params.courseId, instructor: req.user._id, courseType: "live" });
  if (!course) return res.status(404).json({ message: "Your live-class course was not found." });
  const start = new Date(startsAt);
  if (typeof title !== "string" || !title.trim() || title.length > 160 || !startsAt || Number.isNaN(start.getTime()) || start <= new Date()) return res.status(400).json({ message: "Enter a title and future class date." });
  if (!Number.isInteger(Number(durationMinutes)) || durationMinutes < 15 || durationMinutes > 480 || !isValidHttpUrl(meetingUrl)) return res.status(400).json({ message: "Provide a duration from 15 to 480 minutes and a valid meeting URL." });
  const liveClass = await CourseLiveClass.create({ course: course._id, instructor: req.user._id, title: title.trim(), startsAt: start, durationMinutes: Number(durationMinutes), meetingUrl });
  return res.status(201).json({ liveClass });
}

export async function updateLiveClass(req, res) {
  const liveClass = await CourseLiveClass.findOne({ _id: req.params.id, instructor: req.user._id });
  if (!liveClass) return res.status(404).json({ message: "Live class not found." });
  if (!["completed", "cancelled"].includes(req.body?.status)) return res.status(400).json({ message: "Class status must be completed or cancelled." });
  if (liveClass.status !== "scheduled") return res.status(400).json({ message: "Only scheduled classes can be updated." });
  liveClass.status = req.body.status;
  await liveClass.save();
  return res.json({ liveClass });
}
