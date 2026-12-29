import { Router } from "express";
import { z } from "zod";
import * as resultController from "../controllers/resultController.js";
import * as testController from "../controllers/testController.js";
import { optionalAuth, requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { asyncHandler } from "../utils/response.js";

const router = Router();

const submissionSchema = z.object({
  answers: z.record(z.string(), z.union([z.number().int().min(0).max(10), z.null()])).default({}),
  timeTakenSeconds: z.coerce.number().min(0).max(86400).optional().default(0),
  attemptId: z.string().uuid().optional().nullable(),
});

router.get("/tests", asyncHandler(testController.listTests));
router.get("/tests/:id", asyncHandler(testController.getTest));
router.post("/tests/:id/attempts", requireAuth, asyncHandler(testController.startTestAttempt));
router.post(
  "/tests/:id/submissions",
  requireAuth,
  validate(submissionSchema),
  asyncHandler(testController.submitTest),
);

router.get("/results", optionalAuth, asyncHandler(resultController.listResults));
router.get("/results/:id", requireAuth, asyncHandler(resultController.getResult));

export default router;
