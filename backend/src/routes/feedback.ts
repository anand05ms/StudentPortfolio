// src/routes/feedback.ts
import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { giveFeedback, getFeedbackForProject } from "../controllers/feedbackController";

const router = Router();

router.post("/", authenticate, giveFeedback);
router.get("/:projectId", authenticate, getFeedbackForProject);

export { router as feedbackRouter };
