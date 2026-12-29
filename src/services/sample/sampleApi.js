// Stands in for the public practice endpoints while no backend is connected.
// It returns the same shapes the Express backend should return. Accounts, the student
// dashboard and the admin area have no sample version on purpose: they need a real login.
import { sampleCompanies } from "@/data/sample/companies";
import { sampleInterviewQuestions } from "@/data/sample/interviewQuestions";
import { sampleQuestions } from "@/data/sample/questions";
import { sampleTests } from "@/data/sample/tests";
import { gradeTest } from "@/lib/scoring";
import { ApiError } from "../apiClient";
import { sampleProgress } from "./sampleProgress";

const wait = () => new Promise((resolve) => setTimeout(resolve, 300));

const notFound = (what) =>
  new ApiError(`We couldn't find that ${what}.`, { status: 404, code: "NOT_FOUND" });

/** Answers stay out of question lists, as they should with a real backend. */
function withoutAnswer({ answer, explanation, ...question }) {
  return question;
}

function matchesText(text, query) {
  return text.toLowerCase().includes(query.trim().toLowerCase());
}

function summariseTest({ questionIds, ...test }) {
  return { ...test, questionCount: questionIds.length };
}

export const sampleApi = {
  async getQuestions({ category, difficulty, search, company } = {}) {
    await wait();
    return sampleQuestions
      .filter(
        (question) =>
          (category ? question.category === category : question.category !== "technical") &&
          (!difficulty || question.difficulty === difficulty) &&
          (!company || question.companies.includes(company)) &&
          (!search || matchesText(`${question.text} ${question.topic}`, search)),
      )
      .map(withoutAnswer);
  },

  async getAttempts() {
    return sampleProgress.get().attempts;
  },

  async submitAttempt(questionId, { selected, secondsTaken }) {
    await wait();
    const question = sampleQuestions.find((item) => item.id === questionId);
    if (!question) throw notFound("question");
    const attempt = {
      selected,
      secondsTaken,
      correct: selected === question.answer,
      correctIndex: question.answer,
      explanation: question.explanation,
    };
    sampleProgress.set((state) => ({
      ...state,
      attempts: { ...state.attempts, [questionId]: attempt },
    }));
    return attempt;
  },

  async clearAttempt(questionId) {
    sampleProgress.set((state) => {
      const { [questionId]: _removed, ...attempts } = state.attempts;
      return { ...state, attempts };
    });
    return null;
  },

  async getCompanies() {
    await wait();
    return sampleCompanies;
  },

  async getCompany(companyId) {
    await wait();
    const company = sampleCompanies.find((item) => item.id === companyId);
    if (!company) throw notFound("company");
    return company;
  },

  async getTests() {
    await wait();
    return sampleTests.map(summariseTest);
  },

  async getTest(testId) {
    await wait();
    const test = sampleTests.find((item) => item.id === testId);
    if (!test) throw notFound("mock test");
    return {
      ...summariseTest(test),
      questions: test.questionIds.map((id) =>
        withoutAnswer(sampleQuestions.find((question) => question.id === id)),
      ),
    };
  },

  async submitTest(testId, { answers, timeTakenSeconds }) {
    await wait();
    const test = sampleTests.find((item) => item.id === testId);
    if (!test) throw notFound("mock test");
    const questions = test.questionIds.map((id) =>
      sampleQuestions.find((question) => question.id === id),
    );
    const result = {
      id: crypto.randomUUID(),
      testId,
      title: test.title,
      submittedAt: new Date().toISOString(),
      timeTakenSeconds,
      ...gradeTest(questions, answers),
    };
    sampleProgress.set((state) => ({
      ...state,
      testResults: [result, ...state.testResults].slice(0, 20),
    }));
    return result;
  },

  async getTestResults() {
    return sampleProgress.get().testResults;
  },

  async getTestResult(resultId) {
    const result = sampleProgress.get().testResults.find((item) => item.id === resultId);
    if (!result) throw notFound("result");
    return result;
  },

  async getInterviewQuestions({ type, topic, search, company } = {}) {
    await wait();
    return sampleInterviewQuestions.filter(
      (item) =>
        (!type || item.type === type) &&
        (!topic || item.topic === topic) &&
        (!company || item.companies.includes(company)) &&
        (!search || matchesText(`${item.question} ${item.topic}`, search)),
    );
  },

  async getSavedQuestions() {
    return sampleProgress.get().savedQuestions;
  },

  async setQuestionSaved(questionId, saved) {
    sampleProgress.set((state) => {
      const others = state.savedQuestions.filter((id) => id !== questionId);
      return { ...state, savedQuestions: saved ? [...others, questionId] : others };
    });
    return sampleProgress.get().savedQuestions;
  },

  async getResume() {
    return sampleProgress.get().resume;
  },

  async saveResume(resume) {
    sampleProgress.set((state) => ({ ...state, resume }));
    return resume;
  },
};
