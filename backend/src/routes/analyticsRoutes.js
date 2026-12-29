import { Router } from "express";
import * as analyticsController from "../controllers/analyticsController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../utils/response.js";

const router = Router();

router.get("/dashboard", requireAuth, asyncHandler(analyticsController.getDashboard));
router.get("/analytics/overview", requireAuth, asyncHandler(analyticsController.getAnalyticsOverview));
router.get("/analytics/topics", requireAuth, asyncHandler(analyticsController.getAnalyticsTopics));
router.get("/analytics/weekly", requireAuth, asyncHandler(analyticsController.getAnalyticsWeekly));
router.get(
  "/analytics/activities",
  requireAuth,
  asyncHandler(analyticsController.getAnalyticsActivities),
);

export default router;
