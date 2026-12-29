import { Router } from "express";
import { z } from "zod";
import * as aiController from "../controllers/aiController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimitMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { asyncHandler } from "../utils/response.js";

const router = Router();

const aptitudeHelpSchema = z.object({
  questionId: z.string().trim().optional(),
  questionText: z.string().trim().max(2000).optional(),
  userPrompt: z.string().trim().max(1000).optional(),
  mode: z.enum(["hint", "explain"]).optional().default("hint"),
});

const resumeReviewSchema = z.object({
  resume: z.record(z.string(), z.any()),
  targetRole: z.string().trim().max(120).optional().default("Graduate Software Engineer"),
});

const interviewCoachSchema = z.object({
  question: z.string().trim().min(3, "Provide an interview question").max(1000),
  studentAnswer: z.string().trim().max(3000).optional().default(""),
  category: z.enum(["technical", "hr", "programming"]).optional().default("technical"),
  company: z.string().trim().max(80).optional().default(""),
});

router.use("/ai", requireAuth, aiLimiter);

router.post(
  "/ai/aptitude-help",
  validate(aptitudeHelpSchema),
  asyncHandler(aiController.aptitudeHelp),
);
router.post(
  "/ai/resume-review",
  validate(resumeReviewSchema),
  asyncHandler(aiController.resumeReview),
);
router.post(
  "/ai/interview-coach",
  validate(interviewCoachSchema),
  asyncHandler(aiController.interviewCoach),
);

export default router;
