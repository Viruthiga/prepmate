// The admin area always needs a real admin login. The backend must check the role on every call.
import { request } from "./apiClient";

const item = (collection, id) => `/admin/${collection}/${encodeURIComponent(id)}`;

export const adminService = {
  /** Returns { totalStudents, totalQuestions, totalTests, registrations: [{ month, count }] } */
  getSummary: () => request("/admin/summary"),

  getUsers: () => request("/admin/users"),
  updateUser: (id, changes) => request(item("users", id), { method: "PATCH", body: changes }),
  deleteUser: (id) => request(item("users", id), { method: "DELETE" }),

  getQuestions: () => request("/admin/questions"),
  saveQuestion: ({ id, ...question }) =>
    id
      ? request(item("questions", id), { method: "PUT", body: question })
      : request("/admin/questions", { method: "POST", body: question }),
  deleteQuestion: (id) => request(item("questions", id), { method: "DELETE" }),

  getTests: () => request("/admin/tests"),
  saveTest: ({ id, ...test }) =>
    id
      ? request(item("tests", id), { method: "PUT", body: test })
      : request("/admin/tests", { method: "POST", body: test }),
  deleteTest: (id) => request(item("tests", id), { method: "DELETE" }),
};
