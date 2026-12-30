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

/**
 * GET /api/v1/analytics/performance
 */
export async function getAnalyticsPerformance(req, res) {
  const dashboard = await buildStudentDashboard(req.user);
  return res.json({
    summary: dashboard.summary,
    testResults: dashboard.testResults,
    dailyActivity: dashboard.dailyActivity,
  });
}

/**
 * GET /api/v1/analytics/weak-topics
 */
export async function getWeakTopics(req, res) {
  const dashboard = await buildStudentDashboard(req.user);
  const weakTopics = (dashboard.topicStats ?? [])
    .map((t) => ({
      ...t,
      accuracy: t.solved > 0 ? Math.round((t.correct / t.solved) * 100) : 0,
    }))
    .filter((t) => t.solved > 0 && t.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy);

  return res.json(weakTopics);
}
