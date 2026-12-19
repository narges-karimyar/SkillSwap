import { Router } from "express";
import { getMe, getUser, listUsers, reportUser, updateMe } from "../Controllers/userController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.get("/me", getMe);
router.patch("/me", updateMe);
router.get("/", listUsers);
router.get("/:id", getUser);
router.post("/:id/reports", reportUser);

export default router;
