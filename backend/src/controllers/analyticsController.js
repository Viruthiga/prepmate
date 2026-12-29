import { buildStudentDashboard } from "../services/analyticsService.js";

/**
 * GET /api/v1/dashboard
 * Exact payload expected by the existing DashboardView component + extended summary.
 */
export async function getDashboard(req, res) {
  const dashboard = await buildStudentDashboard(req.user);
  return res.json(dashboard);
}

/**
 * GET /api/v1/analytics/overview
 */
export async function getAnalyticsOverview(req, res) {
  const dashboard = await buildStudentDashboard(req.user);
  return res.json(dashboard.summary);
}

/**
 * GET /api/v1/analytics/topics
 */
export async function getAnalyticsTopics(req, res) {
  const dashboard = await buildStudentDashboard(req.user);
  return res.json(dashboard.topicStats);
}

/**
 * GET /api/v1/analytics/weekly
 */
export async function getAnalyticsWeekly(req, res) {
  const dashboard = await buildStudentDashboard(req.user);
  return res.json(dashboard.dailyActivity);
}

/**
 * GET /api/v1/analytics/activities
 */
export async function getAnalyticsActivities(req, res) {
  const dashboard = await buildStudentDashboard(req.user);
  return res.json(dashboard.summary.recentActivities);
}
