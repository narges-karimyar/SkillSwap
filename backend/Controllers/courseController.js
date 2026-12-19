import Course from "../models/course.js";
import CourseCategory from "../models/courseCategory.js";
import CourseEnrollment from "../models/courseEnrollment.js";
import CourseReview from "../models/courseReview.js";
import CourseMessage from "../models/courseMessage.js";
import CourseQuizAttempt from "../models/courseQuizAttempt.js";
import CourseAssignmentSubmission from "../models/courseAssignmentSubmission.js";
import User from "../models/user.js";
import InstructorApplication from "../models/instructorApplication.js";
import { isValidHttpUrl, slugify } from "../lib/http.js";
import { createNotification } from "../lib/notifications.js";

async function uniqueSlug(title, excludeId = null) {
  const base = slugify(title) || "course";
  let slug = base;
  let suffix = 1;
  while (await Course.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) slug = `${base}-${suffix++}`;
  return slug;
}

function cleanLessons(lessons) {
  if (!Array.isArray(lessons) || lessons.length > 200) return null;
  const cleaned = [];
  for (const [index, lesson] of lessons.entries()) {
    if (typeof lesson?.title !== "string" || !lesson.title.trim() || lesson.title.length > 160) return null;
    if (lesson.contentUrl && !isValidHttpUrl(lesson.contentUrl)) return null;
    cleaned.push({ title: lesson.title.trim(), description: String(lesson.description || "").slice(0, 2000), contentUrl: lesson.contentUrl || "", preview: lesson.preview === true, order: index });
  }
  return cleaned;
}

export async function listCategories(_req, res) {
  return res.json({ categories: await CourseCategory.find({ active: true }).sort({ name: 1 }).select("name slug description") });
}

export async function listCourses(req, res) {
  const filter = { status: "published" };
  if (req.query.category) {
    const category = await CourseCategory.findOne({ slug: String(req.query.category).toLowerCase(), active: true });
    if (!category) return res.json({ courses: [] });
    filter.category = category._id;
  }
  if (["recorded", "live"].includes(req.query.type)) filter.courseType = req.query.type;
  if (req.query.minPrice !== undefined || req.query.maxPrice !== undefined) {
    filter.price = {};
    if (Number.isFinite(Number(req.query.minPrice))) filter.price.$gte = Math.max(0, Number(req.query.minPrice));
    if (Number.isFinite(Number(req.query.maxPrice))) filter.price.$lte = Math.max(0, Number(req.query.maxPrice));
  }
  const query = String(req.query.q || "").trim().slice(0, 100);
  if (query) filter.$text = { $search: query };
  let courses = await Course.find(filter).select("title slug description category thumbnail price currency courseType status instructor publishedAt createdAt")
    .populate("instructor", "name profileImage memberStatus instructorStatus")
    .populate("category", "name slug").sort(query ? { score: { $meta: "textScore" } } : { publishedAt: -1, createdAt: -1 }).limit(100);
  const ids = courses.map((course) => course._id);
  const ratings = await CourseReview.aggregate([{ $match: { course: { $in: ids }, status: "published" } }, { $group: { _id: "$course", average: { $avg: "$rating" }, count: { $sum: 1 } } }]);
  const ratingMap = new Map(ratings.map((row) => [String(row._id), row]));
  if (req.query.minRating !== undefined) {
    const minRating = Number(req.query.minRating);
    if (Number.isFinite(minRating)) courses = courses.filter((course) => (ratingMap.get(String(course._id))?.average || 0) >= minRating);
  }
  return res.json({ courses: courses.map((course) => ({ ...course.toObject(), rating: ratingMap.get(String(course._id))?.average || null, reviewCount: ratingMap.get(String(course._id))?.count || 0 })) });
}

export async function listMyCourses(req, res) {
  const courses = await Course.find({ instructor: req.user._id }).populate("category", "name slug").sort({ updatedAt: -1 });
  return res.json({ courses });
}

export async function createCourse(req, res) {
  const { title, description, categoryId, thumbnail = "", price = 0, currency = "USD", courseType, lessons = [], quizzes = [], assignments = [] } = req.body || {};
  if (typeof title !== "string" || !title.trim() || title.length > 160 || typeof description !== "string" || description.trim().length < 20 || description.length > 10000) return res.status(400).json({ message: "Course title and a description of at least 20 characters are required." });
  if (!["recorded", "live"].includes(courseType)) return res.status(400).json({ message: "Course type must be recorded or live." });
  const amount = Number(price);
  if (!Number.isFinite(amount) || amount < 0 || amount > 100000 || !/^[A-Z]{3}$/i.test(currency)) return res.status(400).json({ message: "Enter a valid price and three-letter currency code." });
  if (thumbnail && !isValidHttpUrl(thumbnail)) return res.status(400).json({ message: "Thumbnail must be an HTTP or HTTPS URL." });
  if (categoryId && !(await CourseCategory.exists({ _id: categoryId, active: true }))) return res.status(400).json({ message: "Course category not found." });
  const cleanedLessons = cleanLessons(lessons);
  if (!cleanedLessons) return res.status(400).json({ message: "Each lesson needs a title and valid optional HTTP or HTTPS content link." });
  if (!Array.isArray(quizzes) || quizzes.length > 100 || !Array.isArray(assignments) || assignments.length > 100) return res.status(400).json({ message: "Course supports up to 100 quizzes and assignments each." });
  const course = await Course.create({ instructor: req.user._id, title: title.trim(), slug: await uniqueSlug(title), description: description.trim(), category: categoryId || null, thumbnail, price: Math.round(amount * 100) / 100, currency: currency.toUpperCase(), courseType, lessons: cleanedLessons, quizzes, assignments, status: "draft" });
  return res.status(201).json({ course });
}

export async function getCourse(req, res) {
  const course = await Course.findOneAndUpdate({ slug: req.params.slug, status: "published" }, { $inc: { viewCount: 1 } }, { new: true }).populate("instructor", "name profileImage bio profession memberStatus instructorStatus").populate("category", "name slug");
  if (!course) return res.status(404).json({ message: "Published course not found." });
  const lessons = course.lessons.filter((lesson) => lesson.preview || course.price === 0).map((lesson) => ({ ...lesson.toObject(), contentUrl: lesson.contentUrl }));
  const [rating, enrollment] = await Promise.all([
    CourseReview.aggregate([{ $match: { course: course._id, status: "published" } }, { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } }]),
    req.user ? CourseEnrollment.findOne({ course: course._id, student: req.user._id, paymentStatus: { $in: ["free", "paid"] } }) : null,
  ]);
  const courseData = course.toObject();
  delete courseData.quizzes;
  delete courseData.assignments;
  return res.json({ course: { ...courseData, lessons, rating: rating[0]?.average || null, reviewCount: rating[0]?.count || 0, enrolled: Boolean(enrollment) } });
}

export async function updateCourse(req, res) {
  const course = await Course.findOne({ _id: req.params.id, instructor: req.user._id });
  if (!course) return res.status(404).json({ message: "Course not found." });
  const allowed = ["title", "description", "categoryId", "thumbnail", "price", "currency", "courseType", "lessons", "quizzes", "assignments"];
  const patch = req.body || {};
  if (course.status !== "draft" && Object.keys(patch).some((key) => allowed.includes(key))) course.status = "draft";
  if (Object.hasOwn(patch, "title")) {
    if (typeof patch.title !== "string" || !patch.title.trim() || patch.title.length > 160) return res.status(400).json({ message: "Enter a valid course title." });
    course.title = patch.title.trim();
    course.slug = await uniqueSlug(course.title, course._id);
  }
  if (Object.hasOwn(patch, "description")) {
    if (typeof patch.description !== "string" || patch.description.trim().length < 20 || patch.description.length > 10000) return res.status(400).json({ message: "Description must be between 20 and 10,000 characters." });
    course.description = patch.description.trim();
  }
  if (Object.hasOwn(patch, "categoryId")) {
    if (patch.categoryId && !(await CourseCategory.exists({ _id: patch.categoryId, active: true }))) return res.status(400).json({ message: "Course category not found." });
    course.category = patch.categoryId || null;
  }
  if (Object.hasOwn(patch, "thumbnail")) {
    if (patch.thumbnail && !isValidHttpUrl(patch.thumbnail)) return res.status(400).json({ message: "Thumbnail must be an HTTP or HTTPS URL." });
    course.thumbnail = patch.thumbnail;
  }
  if (Object.hasOwn(patch, "price")) {
    const price = Number(patch.price);
    if (!Number.isFinite(price) || price < 0 || price > 100000) return res.status(400).json({ message: "Enter a valid course price." });
    course.price = Math.round(price * 100) / 100;
  }
  if (Object.hasOwn(patch, "currency")) {
    if (!/^[A-Z]{3}$/i.test(patch.currency)) return res.status(400).json({ message: "Currency must use a three-letter code." });
    course.currency = patch.currency.toUpperCase();
  }
  if (Object.hasOwn(patch, "courseType")) {
    if (!["recorded", "live"].includes(patch.courseType)) return res.status(400).json({ message: "Course type must be recorded or live." });
    course.courseType = patch.courseType;
  }
  for (const field of ["lessons", "quizzes", "assignments"]) {
    if (Object.hasOwn(patch, field)) {
      if (!Array.isArray(patch[field]) || patch[field].length > 200) return res.status(400).json({ message: `${field} must be a list of no more than 200 items.` });
      if (field === "lessons") {
        const cleaned = cleanLessons(patch.lessons);
        if (!cleaned) return res.status(400).json({ message: "Each lesson needs a title and valid optional HTTP or HTTPS content link." });
        course.lessons = cleaned;
      } else course[field] = patch[field];
    }
  }
  await course.save();
  return res.json({ course });
}

export async function publishCourse(req, res) {
  const course = await Course.findOne({ _id: req.params.id, instructor: req.user._id });
  if (!course) return res.status(404).json({ message: "Course not found." });
  if (req.body?.published === false) {
    course.status = "draft";
    course.publishedAt = null;
    await course.save();
    return res.json({ course, message: "Course unpublished." });
  }
  const approvedApplication = await InstructorApplication.findOne({ user: req.user._id, status: "approved", commissionAgreement: true });
  if (!approvedApplication || req.user.memberStatus !== "pro" || req.user.instructorStatus !== "approved") return res.status(403).json({ message: "Only an approved Pro Instructor who accepted the commission agreement can publish courses." });
  if (!course.lessons.length) return res.status(400).json({ message: "Add at least one lesson before publishing." });
  if (course.courseType === "recorded" && !course.lessons.some((lesson) => lesson.contentUrl)) return res.status(400).json({ message: "Add a lesson content link before publishing this recorded course." });
  if (process.env.COURSE_MODERATION_REQUIRED === "true") {
    course.status = "pending_review";
    course.publishedAt = null;
    await course.save();
    return res.json({ course, message: "Course submitted for admin review." });
  }
  course.status = "published";
  course.publishedAt = new Date();
  await course.save();
  return res.json({ course, message: "Course published." });
}

export async function archiveCourse(req, res) {
  const course = await Course.findOneAndUpdate({ _id: req.params.id, instructor: req.user._id }, { $set: { status: "archived" } }, { new: true });
  if (!course) return res.status(404).json({ message: "Course not found." });
  return res.json({ course, message: "Course archived." });
}

export async function getCourseContent(req, res) {
  const course = await Course.findOne({ _id: req.params.id, status: "published" }).select("instructor price lessons quizzes assignments");
  if (!course) return res.status(404).json({ message: "Published course not found." });
  if (String(course.instructor) !== String(req.user._id) && course.price > 0) {
    const enrollment = await CourseEnrollment.exists({ student: req.user._id, course: course._id, paymentStatus: "paid" });
    if (!enrollment) return res.status(403).json({ message: "An active paid enrollment is required to access this course content." });
  }
  const quizzes = course.quizzes.map((quiz) => ({ ...quiz.toObject(), questions: quiz.questions.map((question) => {
    const data = question.toObject();
    delete data.answerIndex;
    return data;
  }) }));
  return res.json({ lessons: course.lessons, quizzes, assignments: course.assignments });
}

export async function deleteCourse(req, res) {
  return archiveCourse(req, res);
}

export async function listCourseMessages(req, res) {
  const course = await Course.findById(req.params.id).select("instructor");
  if (!course) return res.status(404).json({ message: "Course not found." });
  const isInstructor = String(course.instructor) === String(req.user._id);
  if (isInstructor && req.user.instructorStatus !== "approved") return res.status(403).json({ message: "Only the approved course instructor can view student messages." });
  const enrollment = await CourseEnrollment.findOne({ course: course._id, student: req.user._id, paymentStatus: { $in: ["free", "paid"] } });
  if (!isInstructor && !enrollment) return res.status(403).json({ message: "An active course enrollment is required to message the instructor." });
  const filter = { course: course._id, $or: [{ sender: req.user._id }, { recipient: req.user._id }] };
  if (isInstructor && req.query.studentId) filter.$or = [{ sender: req.query.studentId, recipient: req.user._id }, { sender: req.user._id, recipient: req.query.studentId }];
  const messages = await CourseMessage.find(filter).populate("sender recipient", "name profileImage").sort({ createdAt: 1 }).limit(500);
  await CourseMessage.updateMany({ course: course._id, recipient: req.user._id, readAt: null }, { $set: { readAt: new Date() } });
  return res.json({ messages });
}

export async function sendCourseMessage(req, res) {
  const { body, studentId } = req.body || {};
  if (typeof body !== "string" || !body.trim() || body.trim().length > 5000) return res.status(400).json({ message: "Message is required and must be 5,000 characters or fewer." });
  const course = await Course.findById(req.params.id).select("instructor title");
  if (!course) return res.status(404).json({ message: "Course not found." });
  const isInstructor = String(course.instructor) === String(req.user._id);
  if (isInstructor && req.user.instructorStatus !== "approved") return res.status(403).json({ message: "Only the approved course instructor can message enrolled students." });
  let recipientId;
  if (isInstructor) {
    if (req.user.instructorStatus !== "approved" || !studentId) return res.status(400).json({ message: "Choose an enrolled student to message." });
    const enrollment = await CourseEnrollment.exists({ course: course._id, student: studentId, paymentStatus: { $in: ["free", "paid"] } });
    if (!enrollment) return res.status(404).json({ message: "Enrolled student not found." });
    recipientId = studentId;
  } else {
    const enrollment = await CourseEnrollment.exists({ course: course._id, student: req.user._id, paymentStatus: { $in: ["free", "paid"] } });
    if (!enrollment) return res.status(403).json({ message: "An active course enrollment is required to message the instructor." });
    recipientId = course.instructor;
  }
  const recipient = await User.findOne({ _id: recipientId, suspendedAt: null }).select("_id");
  if (!recipient) return res.status(404).json({ message: "Recipient not found." });
  const message = await CourseMessage.create({ course: course._id, sender: req.user._id, recipient: recipient._id, body: body.trim() });
  await createNotification({ user: recipient._id, type: "new_message", message: `${req.user.name} sent you a course message about ${course.title}.`, resourceType: "course", resourceId: course._id });
  return res.status(201).json({ message });
}

export async function listCourseReviews(req, res) {
  const course = await Course.findOne({ _id: req.params.id, status: "published" }).select("_id");
  if (!course) return res.status(404).json({ message: "Published course not found." });
  const reviews = await CourseReview.find({ course: course._id, status: "published" }).populate("student", "name profileImage").sort({ createdAt: -1 }).limit(100);
  return res.json({ reviews });
}

async function enrolledCourse(course, userId) {
  return CourseEnrollment.exists({ course: course._id, student: userId, paymentStatus: { $in: ["free", "paid"] } });
}

export async function submitQuizAttempt(req, res) {
  const course = await Course.findOne({ _id: req.params.id, status: "published" }).select("instructor price quizzes");
  if (!course) return res.status(404).json({ message: "Published course not found." });
  const isInstructor = String(course.instructor) === String(req.user._id);
  if (!isInstructor && !(await enrolledCourse(course, req.user._id))) return res.status(403).json({ message: "Enroll in this course before attempting a quiz." });
  const quiz = course.quizzes.id(req.params.quizId);
  if (!quiz || !quiz.questions.length) return res.status(404).json({ message: "Quiz not found or has no questions." });
  const submitted = req.body?.answers;
  if (!Array.isArray(submitted) || submitted.length !== quiz.questions.length) return res.status(400).json({ message: "Submit one answer for each quiz question." });
  const answers = [];
  let correctCount = 0;
  for (const question of quiz.questions) {
    const answer = submitted.find((item) => String(item?.questionId) === String(question._id));
    if (!answer || !Number.isInteger(answer.selectedIndex) || answer.selectedIndex < 0 || answer.selectedIndex >= question.options.length) return res.status(400).json({ message: "Each answer must select a valid option for its question." });
    if (question.answerIndex === undefined || question.answerIndex === null) return res.status(409).json({ message: "This quiz is not configured with answer keys." });
    if (answer.selectedIndex === question.answerIndex) correctCount += 1;
    answers.push({ question: question._id, selectedIndex: answer.selectedIndex });
  }
  const attempt = await CourseQuizAttempt.create({ course: course._id, quiz: quiz._id, student: req.user._id, answers, correctCount, questionCount: quiz.questions.length, score: Math.round((correctCount / quiz.questions.length) * 100) });
  return res.status(201).json({ attempt: { id: attempt._id, score: attempt.score, correctCount, questionCount: attempt.questionCount, createdAt: attempt.createdAt } });
}

export async function listQuizAttempts(req, res) {
  const course = await Course.findOne({ _id: req.params.id, status: "published" }).select("instructor quizzes");
  if (!course) return res.status(404).json({ message: "Published course not found." });
  if (!course.quizzes.id(req.params.quizId)) return res.status(404).json({ message: "Quiz not found." });
  const isInstructor = String(course.instructor) === String(req.user._id);
  if (!isInstructor && !(await enrolledCourse(course, req.user._id))) return res.status(403).json({ message: "Enroll in this course to view quiz attempts." });
  const attempts = await CourseQuizAttempt.find({ course: course._id, quiz: req.params.quizId, student: req.user._id }).sort({ createdAt: -1 }).limit(100).select("score correctCount questionCount createdAt");
  return res.json({ attempts });
}

export async function submitAssignment(req, res) {
  const course = await Course.findOne({ _id: req.params.id, status: "published" }).select("instructor assignments");
  if (!course) return res.status(404).json({ message: "Published course not found." });
  if (String(course.instructor) === String(req.user._id)) return res.status(403).json({ message: "Instructors cannot submit assignments to their own course." });
  if (!(await enrolledCourse(course, req.user._id))) return res.status(403).json({ message: "Enroll in this course before submitting an assignment." });
  const assignment = course.assignments.id(req.params.assignmentId);
  if (!assignment) return res.status(404).json({ message: "Assignment not found." });
  const { response, attachmentUrl = "" } = req.body || {};
  if (typeof response !== "string" || !response.trim() || response.length > 10000) return res.status(400).json({ message: "Assignment response is required and must be 10,000 characters or fewer." });
  if (attachmentUrl && !isValidHttpUrl(attachmentUrl)) return res.status(400).json({ message: "Attachment must be an HTTP or HTTPS URL." });
  const submission = await CourseAssignmentSubmission.findOneAndUpdate(
    { course: course._id, assignment: assignment._id, student: req.user._id },
    { $set: { response: response.trim(), attachmentUrl, status: "submitted", grade: null, instructorFeedback: "", reviewedBy: null, reviewedAt: null } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  return res.status(201).json({ submission });
}

export async function listAssignmentSubmissions(req, res) {
  const course = await Course.findOne({ _id: req.params.id, instructor: req.user._id }).select("assignments");
  if (!course || req.user.instructorStatus !== "approved") return res.status(404).json({ message: "Course not found." });
  if (!course.assignments.id(req.params.assignmentId)) return res.status(404).json({ message: "Assignment not found." });
  const submissions = await CourseAssignmentSubmission.find({ course: course._id, assignment: req.params.assignmentId }).populate("student", "name profileImage").sort({ updatedAt: -1 }).limit(500);
  return res.json({ submissions });
}

export async function reviewAssignmentSubmission(req, res) {
  const course = await Course.findOne({ _id: req.params.id, instructor: req.user._id }).select("assignments");
  if (!course || req.user.instructorStatus !== "approved") return res.status(404).json({ message: "Course not found." });
  if (!course.assignments.id(req.params.assignmentId)) return res.status(404).json({ message: "Assignment not found." });
  const grade = Number(req.body?.grade);
  const feedback = req.body?.instructorFeedback ?? "";
  if (!Number.isFinite(grade) || grade < 0 || grade > 100 || typeof feedback !== "string" || feedback.length > 5000) return res.status(400).json({ message: "Grade must be from 0 to 100 and feedback must be 5,000 characters or fewer." });
  const submission = await CourseAssignmentSubmission.findOneAndUpdate(
    { _id: req.params.submissionId, course: course._id, assignment: req.params.assignmentId },
    { $set: { grade, instructorFeedback: feedback.trim(), status: "reviewed", reviewedBy: req.user._id, reviewedAt: new Date() } },
    { new: true, runValidators: true },
  ).populate("student", "name profileImage");
  if (!submission) return res.status(404).json({ message: "Assignment submission not found." });
  return res.json({ submission });
}

