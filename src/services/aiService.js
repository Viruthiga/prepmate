import { request } from "./apiClient";

export const aiService = {
  /** Asks Gemini for a hint or step-by-step explanation for an aptitude question. */
  aptitudeHelp: ({ questionId, questionText, userPrompt, mode = "hint" }) =>
    request("/ai/aptitude-help", {
      method: "POST",
      body: { questionId, questionText, userPrompt, mode },
    }),

  /** Reviews the student's actual resume data without inventing qualifications or experience. */
  reviewResume: ({ resume, targetRole = "Graduate Software Engineer" }) =>
    request("/ai/resume-review", {
      method: "POST",
      body: { resume, targetRole },
    }),

  /** Evaluates a student's draft interview answer or provides a speaking framework. */
  coachInterview: ({ question, studentAnswer, category = "technical", company = "" }) =>
    request("/ai/interview-coach", {
      method: "POST",
      body: { question, studentAnswer, category, company },
    }),
};
