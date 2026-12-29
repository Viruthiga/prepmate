// Accounts always need the real backend. There is no sample login.
import { request } from "./apiClient";

export const authService = {
  /** Returns { token, user } */
  login: ({ email, password }) =>
    request("/auth/login", { method: "POST", body: { email, password } }),

  /** Returns { token, user } */
  register: ({ fullName, email, password, college, degree, graduationYear }) =>
    request("/auth/register", {
      method: "POST",
      body: { fullName, email, password, college, degree, graduationYear },
    }),

  requestPasswordReset: ({ email }) =>
    request("/auth/forgot-password", { method: "POST", body: { email } }),

  resetPassword: ({ accessToken, newPassword }) =>
    request("/auth/reset-password", { method: "POST", body: { accessToken, newPassword } }),

  logout: () => request("/auth/logout", { method: "POST" }),

  /** Returns the current user, or fails with 401 when the session has ended. */
  getCurrentUser: () => request("/auth/me"),
};
