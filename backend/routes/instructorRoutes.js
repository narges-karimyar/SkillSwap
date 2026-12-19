import { Router } from "express";
import { applyForInstructor, createEnrollment, getMyApplication, getStudioSummary, listEarnings, listMyLearning, listStudents, requestPayout, submitCourseReview, updateLearningProgress } from "../Controllers/instructorController.js";
import { protect, requirePro, requireVerified } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.get("/application", getMyApplication);
router.post("/application", requireVerified, applyForInstructor);
router.get("/studio", requirePro, getStudioSummary);
router.get("/studio/students", requirePro, listStudents);
router.get("/studio/earnings", requirePro, listEarnings);
router.post("/studio/payouts", requirePro, requestPayout);
router.get("/learning", listMyLearning);
router.patch("/learning/:enrollmentId/progress", updateLearningProgress);
router.post("/courses/:courseId/enroll", createEnrollment);
router.post("/courses/:courseId/reviews", submitCourseReview);
export default router;
