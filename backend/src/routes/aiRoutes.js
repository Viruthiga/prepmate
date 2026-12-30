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

const studyPlanSchema = z.object({
  weakTopics: z.array(z.string().trim().min(1)).max(15).optional().default([]),
  targetRole: z.string().trim().max(120).optional().default("Software Engineer"),
  hoursPerDay: z.coerce.number().min(0.5).max(16).optional().default(2),
  goal: z.string().trim().max(500).optional().default(""),
});

router.use("/ai", requireAuth, aiLimiter);

router.post(
  "/ai/aptitude-help",
  validate(aptitudeHelpSchema),
  asyncHandler(aiController.aptitudeHelp),
);
router.post(
  "/ai/aptitude-assistant",
  validate(aptitudeHelpSchema),
  asyncHandler(aiController.aptitudeHelp),
);
router.post(
  "/ai/resume-review",
  validate(resumeReviewSchema),
  asyncHandler(aiController.resumeReview),
);
router.post(
  "/ai/resume-analysis",
  validate(resumeReviewSchema),
  asyncHandler(aiController.resumeReview),
);
router.post(
  "/ai/interview-coach",
  validate(interviewCoachSchema),
  asyncHandler(aiController.interviewCoach),
);
router.post(
  "/ai/interview-assistant",
  validate(interviewCoachSchema),
  asyncHandler(aiController.interviewCoach),
);
router.post(
  "/ai/study-plan",
  validate(studyPlanSchema),
  asyncHandler(aiController.studyPlan),
);
router.get("/ai/conversations", asyncHandler(aiController.listConversations));
router.get("/ai/conversations/:id", asyncHandler(aiController.getConversation));

export default router;
