import { Router } from "express";
import { confirmExchangeCompletion, createExchange, getExchange, listExchanges, submitExchangeFeedback, updateExchangeStatus } from "../Controllers/exchangeController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.get("/", listExchanges);
router.post("/", createExchange);
router.get("/:id", getExchange);
router.patch("/:id/status", updateExchangeStatus);
router.post("/:id/confirm-completion", confirmExchangeCompletion);
router.post("/:id/feedback", submitExchangeFeedback);

export default router;
