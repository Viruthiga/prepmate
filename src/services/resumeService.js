import { request } from "./apiClient";
import { isBackendConnected } from "./config";
import { sampleApi } from "./sample/sampleApi";

export const resumeService = {
  /** Returns the saved resume, or null when there is none. */
  getResume: () => (isBackendConnected ? request("/resume") : sampleApi.getResume()),

  saveResume: (resume) =>
    isBackendConnected
      ? request("/resume", { method: "PUT", body: resume })
      : sampleApi.saveResume(resume),

  /** Multi-resume CRUD when connected to the backend. */
  listResumes: () => (isBackendConnected ? request("/resumes") : Promise.resolve([])),
  createResume: (resume) => request("/resumes", { method: "POST", body: resume }),
  updateResume: (id, resume) =>
    request(`/resumes/${encodeURIComponent(id)}`, { method: "PUT", body: resume }),
  deleteResume: (id) => request(`/resumes/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
