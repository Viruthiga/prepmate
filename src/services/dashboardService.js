// The student dashboard always needs a real login, so it has no sample version.
import { request } from "./apiClient";

export const dashboardService = {
  /** Returns { topicStats, testResults, dailyActivity, dailyChallenge } */
  getDashboard: () => request("/dashboard"),
};
