import { Router } from "express";
import { changePassword, login, register } from "../Controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";

const router = Router();

router.post("/register", rateLimit({ max: 8, message: "Too many registration attempts. Please try again later." }), register);
router.post("/login", rateLimit({ max: 15, message: "Too many login attempts. Please try again later." }), login);
router.patch("/password", protect, changePassword);

export default router;
