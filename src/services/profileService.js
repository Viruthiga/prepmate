import { request } from "./apiClient";

export const profileService = {
  getProfile: () => request("/profile"),
  updateProfile: (changes) => request("/profile", { method: "PATCH", body: changes }),
};
