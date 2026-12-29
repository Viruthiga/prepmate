import { request } from "./apiClient";

export const contactService = {
  /** message: { name, email, message } */
  sendMessage: (message) => request("/contact", { method: "POST", body: message }),
};
