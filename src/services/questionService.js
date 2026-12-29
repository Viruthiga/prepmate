import { request } from "./apiClient";
import { isBackendConnected } from "./config";
import { sampleApi } from "./sample/sampleApi";

export const questionService = {
  /** filters: { category, difficulty, search, company } */
  getQuestions: (filters) =>
    isBackendConnected
      ? request("/questions", { params: filters })
      : sampleApi.getQuestions(filters),

  /** Returns { [questionId]: { selected, correct, correctIndex, explanation, secondsTaken } } */
  getAttempts: () => (isBackendConnected ? request("/practice/attempts") : sampleApi.getAttempts()),

  submitAttempt: (questionId, attempt) =>
    isBackendConnected
      ? request(`/practice/attempts/${encodeURIComponent(questionId)}`, {
          method: "PUT",
          body: attempt,
        })
      : sampleApi.submitAttempt(questionId, attempt),

  clearAttempt: (questionId) =>
    isBackendConnected
      ? request(`/practice/attempts/${encodeURIComponent(questionId)}`, { method: "DELETE" })
      : sampleApi.clearAttempt(questionId),

  getBookmarks: () => (isBackendConnected ? request("/bookmarks") : Promise.resolve([])),

  setBookmarked: (questionId, saved) =>
    isBackendConnected
      ? request(`/bookmarks/${encodeURIComponent(questionId)}`, {
          method: saved ? "PUT" : "DELETE",
        })
      : Promise.resolve(null),
};
