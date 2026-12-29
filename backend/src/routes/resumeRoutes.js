import { Router } from "express";
import { z } from "zod";
import * as resumeController from "../controllers/resumeController.js";
import { optionalAuth, requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { asyncHandler } from "../utils/response.js";

const router = Router();

const resumeSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().max(120).optional(),
  template: z.enum(["classic", "modern", "sidebar"]).optional(),
  templateName: z.enum(["classic", "modern", "sidebar"]).optional(),
  personal: z.record(z.string(), z.any()).optional(),
  education: z.array(z.record(z.string(), z.any())).optional(),
  skills: z.array(z.record(z.string(), z.any())).optional(),
  projects: z.array(z.record(z.string(), z.any())).optional(),
  experience: z.array(z.record(z.string(), z.any())).optional(),
  certifications: z.array(z.record(z.string(), z.any())).optional(),
  achievements: z.array(z.record(z.string(), z.any())).optional(),
  languages: z.array(z.record(z.string(), z.any())).optional(),
});

// Backward-compatible single active resume endpoints
router.get("/resume", optionalAuth, asyncHandler(resumeController.getActiveResume));
router.put(
  "/resume",
  requireAuth,
  validate(resumeSchema),
  asyncHandler(resumeController.saveActiveResume),
);

// Full multi-resume CRUD endpoints
router.get("/resumes", requireAuth, asyncHandler(resumeController.listResumes));
router.post(
  "/resumes",
  requireAuth,
  validate(resumeSchema),
  asyncHandler(resumeController.createResume),
);
router.get("/resumes/:id", requireAuth, asyncHandler(resumeController.getResumeById));
router.put(
  "/resumes/:id",
  requireAuth,
  validate(resumeSchema),
  asyncHandler(resumeController.updateResume),
);
router.delete("/resumes/:id", requireAuth, asyncHandler(resumeController.deleteResume));

export default router;
