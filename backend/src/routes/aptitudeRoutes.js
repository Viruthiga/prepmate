import { Router } from "express";
import { z } from "zod";
import * as aptitudeController from "../controllers/aptitudeController.js";
import { optionalAuth, requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { asyncHandler } from "../utils/response.js";

const router = Router();

const submitAttemptSchema = z.object({
  selected: z.coerce.number().int().min(0).max(10),
  secondsTaken: z.coerce.number().min(0).max(86400).optional().default(0),
});

router.get("/questions", asyncHandler(aptitudeController.listQuestions));
router.get("/questions/categories", asyncHandler(aptitudeController.getCategories));
router.get("/questions/:id", asyncHandler(aptitudeController.getQuestion));
router.post(
  "/questions/:questionId/answer",
  optionalAuth,
  validate(submitAttemptSchema),
  asyncHandler(aptitudeController.submitPracticeAttempt),
);
router.get("/practice/attempts", optionalAuth, asyncHandler(aptitudeController.getPracticeAttempts));
router.put(
  "/practice/attempts/:questionId",
  optionalAuth,
  validate(submitAttemptSchema),
  asyncHandler(aptitudeController.submitPracticeAttempt),
);
router.delete(
  "/practice/attempts/:questionId",
  optionalAuth,
  asyncHandler(aptitudeController.clearPracticeAttempt),
);

router.get("/bookmarks", optionalAuth, asyncHandler(aptitudeController.getBookmarks));
router.put("/bookmarks/:questionId", requireAuth, asyncHandler(aptitudeController.addBookmark));
router.delete(
  "/bookmarks/:questionId",
  requireAuth,
  asyncHandler(aptitudeController.removeBookmark),
);

export default router;
