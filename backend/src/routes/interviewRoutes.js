import { Router } from "express";
import * as interviewController from "../controllers/interviewController.js";
import { optionalAuth, requireAuth } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../utils/response.js";

const router = Router();

router.get("/interview-questions", asyncHandler(interviewController.listInterviewQuestions));
router.get(
  "/interview-questions/saved",
  optionalAuth,
  asyncHandler(interviewController.getSavedInterviewQuestions),
);
router.put(
  "/interview-questions/saved/:id",
  requireAuth,
  asyncHandler(interviewController.saveInterviewQuestion),
);
router.delete(
  "/interview-questions/saved/:id",
  requireAuth,
  asyncHandler(interviewController.removeSavedInterviewQuestion),
);

// RESTful aliases
router.get("/interviews", asyncHandler(interviewController.listInterviewQuestions));
router.get(
  "/interviews/bookmarks",
  optionalAuth,
  asyncHandler(interviewController.getSavedInterviewQuestions),
);
router.get("/interviews/:id", asyncHandler(interviewController.getInterviewQuestion));
router.post(
  "/interviews/:id/bookmark",
  requireAuth,
  asyncHandler(interviewController.saveInterviewQuestion),
);
router.delete(
  "/interviews/:id/bookmark",
  requireAuth,
  asyncHandler(interviewController.removeSavedInterviewQuestion),
);

export default router;
