import { Router } from "express";
import { createSession, listSessions, updateSession } from "../Controllers/collaborationController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.get("/", listSessions);
router.post("/", createSession);
router.patch("/:id", updateSession);
export default router;
