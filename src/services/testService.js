import { request } from "./apiClient";
import { isBackendConnected } from "./config";
import { sampleApi } from "./sample/sampleApi";

export const testService = {
  getTests: () => (isBackendConnected ? request("/tests") : sampleApi.getTests()),

  getTest: (testId) =>
    isBackendConnected
      ? request(`/tests/${encodeURIComponent(testId)}`)
      : sampleApi.getTest(testId),

  /** Creates a server-tracked attempt with enforced start/expiry timing. */
  startAttempt: (testId) =>
    isBackendConnected
      ? request(`/tests/${encodeURIComponent(testId)}/attempts`, { method: "POST" })
      : Promise.resolve(null),

  /** submission: { answers: { [questionId]: optionIndex }, timeTakenSeconds, attemptId? } */
  submitTest: (testId, submission) =>
    isBackendConnected
      ? request(`/tests/${encodeURIComponent(testId)}/submissions`, {
          method: "POST",
          body: submission,
        })
      : sampleApi.submitTest(testId, submission),

  getResults: () => (isBackendConnected ? request("/results") : sampleApi.getTestResults()),

  getResult: (resultId) =>
    isBackendConnected
      ? request(`/results/${encodeURIComponent(resultId)}`)
      : sampleApi.getTestResult(resultId),
};
