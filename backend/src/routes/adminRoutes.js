import { Router } from "express";
import { z } from "zod";
import * as adminController from "../controllers/adminController.js";
import { requireAdmin } from "../middleware/adminMiddleware.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { asyncHandler } from "../utils/response.js";

const router = Router();

// Every single /admin endpoint independently enforces Auth + DB-verified admin role.
router.use("/admin", requireAuth, requireAdmin);

const updateUserSchema = z.object({
  status: z.enum(["active", "suspended"]).optional(),
  fullName: z.string().trim().min(2).optional(),
  college: z.string().trim().min(2).optional(),
  degree: z.string().trim().min(1).optional(),
  graduationYear: z.coerce.number().int().min(1990).max(2100).optional(),
});

const questionSchema = z.object({
  text: z.string().trim().min(10, "Write the full question"),
  category: z.enum(["quantitative", "logical", "verbal", "data-interpretation", "technical"]),
  topic: z.string().trim().min(2, "Enter a topic"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  options: z.array(z.string().trim().min(1)).min(2).max(6),
  answer: z.coerce.number().int().min(0).max(5),
  explanation: z.string().trim().min(5, "Explain the answer"),
  marks: z.coerce.number().positive().optional().default(1),
  companies: z.array(z.string()).optional().default([]),
  table: z.any().optional().nullable(),
  isIllustrative: z.boolean().optional().default(true),
});

const testSchema = z.object({
  title: z.string().trim().min(3, "Enter a title"),
  category: z.enum(["aptitude", "technical", "company", "full-length"]),
  difficulty: z.enum(["easy", "medium", "hard"]),
  durationMinutes: z.coerce.number().int().min(1).max(240),
  negativeMarks: z.coerce.number().min(0).max(10).optional().default(0),
  description: z.string().trim().min(5, "Describe the test"),
  companyId: z.string().optional().nullable(),
  isActive: z.boolean().optional().default(true),
  questionIds: z.array(z.string()).min(1, "Choose at least one question"),
});

const companySchema = z.object({
  slug: z.string().trim().optional(),
  name: z.string().trim().min(1),
  fullName: z.string().trim().optional(),
  headquarters: z.string().trim().optional(),
  founded: z.coerce.number().int().optional().nullable(),
  summary: z.string().trim().optional(),
  description: z.string().trim().optional(),
  rounds: z.array(z.record(z.string(), z.any())).optional(),
  selectionProcess: z.array(z.record(z.string(), z.any())).optional(),
  roles: z.array(z.string()).optional(),
  skills: z.array(z.string()).optional(),
  focus: z.array(z.string()).optional(),
  focusTopics: z.array(z.string()).optional(),
  logoUrl: z.string().url().optional().nullable(),
});

const interviewSchema = z.object({
  question: z.string().trim().min(5),
  answer: z.string().trim().min(5),
  type: z.enum(["technical", "hr", "programming"]).optional(),
  category: z.enum(["technical", "hr", "programming"]).optional(),
  topic: z.string().trim().min(2),
  difficulty: z.enum(["easy", "medium", "hard"]),
  code: z.string().optional().nullable(),
  tips: z.array(z.string()).optional(),
  companies: z.array(z.string()).optional(),
  isIllustrative: z.boolean().optional().default(true),
});

// Overview & Students
router.get("/admin/summary", asyncHandler(adminController.getSummary));
router.get("/admin/dashboard", asyncHandler(adminController.getSummary));
router.get("/admin/users", asyncHandler(adminController.listUsers));
router.patch(
  "/admin/users/:id",
  validate(updateUserSchema),
  asyncHandler(adminController.updateUser),
);
router.delete("/admin/users/:id", asyncHandler(adminController.deleteUser));

// Question bank
router.get("/admin/questions", asyncHandler(adminController.listQuestions));
router.post(
  "/admin/questions",
  validate(questionSchema),
  asyncHandler(adminController.createQuestion),
);
router.post(
  "/admin/questions/bulk",
  validate(z.object({ questions: z.array(questionSchema).min(1).max(100) })),
  asyncHandler(adminController.bulkImportQuestions),
);
router.put(
  "/admin/questions/:id",
  validate(questionSchema.partial()),
  asyncHandler(adminController.updateQuestion),
);
router.delete("/admin/questions/:id", asyncHandler(adminController.deleteQuestion));

// Mock tests
router.get("/admin/tests", asyncHandler(adminController.listTests));
router.post("/admin/tests", validate(testSchema), asyncHandler(adminController.createTest));
router.put(
  "/admin/tests/:id",
  validate(testSchema.partial()),
  asyncHandler(adminController.updateTest),
);
router.delete("/admin/tests/:id", asyncHandler(adminController.deleteTest));

// Companies
router.post(
  "/admin/companies",
  validate(companySchema),
  asyncHandler(adminController.createCompany),
);
router.put(
  "/admin/companies/:id",
  validate(companySchema.partial()),
  asyncHandler(adminController.updateCompany),
);
router.delete("/admin/companies/:id", asyncHandler(adminController.deleteCompany));

// Interview questions
router.post(
  "/admin/interview-questions",
  validate(interviewSchema),
  asyncHandler(adminController.createInterviewQuestion),
);
router.put(
  "/admin/interview-questions/:id",
  validate(interviewSchema.partial()),
  asyncHandler(adminController.updateInterviewQuestion),
);
router.delete(
  "/admin/interview-questions/:id",
  asyncHandler(adminController.deleteInterviewQuestion),
);

export default router;
