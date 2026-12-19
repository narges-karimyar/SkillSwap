import { Router } from "express";
import { listMessages, sendMessage } from "../Controllers/collaborationController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.get("/:exchangeId", listMessages);
router.post("/:exchangeId", sendMessage);
export default router;
