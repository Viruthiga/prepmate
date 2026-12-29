import { request } from "./apiClient";
import { isBackendConnected } from "./config";
import { sampleApi } from "./sample/sampleApi";

export const interviewService = {
  /** filters: { type, topic, search, company } */
  getQuestions: (filters) =>
    isBackendConnected
      ? request("/interview-questions", { params: filters })
      : sampleApi.getInterviewQuestions(filters),

  /** Returns an array of saved question ids. */
  getSaved: () =>
    isBackendConnected ? request("/interview-questions/saved") : sampleApi.getSavedQuestions(),

  setSaved: (questionId, saved) =>
    isBackendConnected
      ? request(`/interview-questions/saved/${encodeURIComponent(questionId)}`, {
          method: saved ? "PUT" : "DELETE",
        })
      : sampleApi.setQuestionSaved(questionId, saved),
};
