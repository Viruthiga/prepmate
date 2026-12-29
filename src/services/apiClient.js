import { API_BASE_URL, isBackendConnected } from "./config";
import { sessionStore } from "./sessionStore";

const TIMEOUT_MS = 15000;

export class ApiError extends Error {
  constructor(message, { status = 0, code = "UNKNOWN", fields = {} } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    /** Errors for single form fields, for example { email: "Already registered" }. */
    this.fields = fields;
  }
}

function buildUrl(path, params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  }
  const query = search.toString();
  return `${API_BASE_URL}${path}${query ? `?${query}` : ""}`;
}

/** The single place where the app talks to the Express backend. */
export async function request(path, { method = "GET", body, params } = {}) {
  if (!isBackendConnected) {
    throw new ApiError("The PrepMate server is not connected yet.", {
      code: "BACKEND_NOT_CONNECTED",
    });
  }

  const token = sessionStore.get()?.token;
  let response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError(
      "We couldn't reach the PrepMate server. Check your connection and try again.",
      {
        code: "NETWORK",
      },
    );
  }

  if (response.status === 204) return null;
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    // An expired or revoked token ends the session. A failed login does not have one.
    if (response.status === 401 && token) sessionStore.set(null);
    throw new ApiError(payload?.message ?? "Something went wrong. Please try again.", {
      status: response.status,
      code: payload?.code ?? "HTTP_ERROR",
      fields: payload?.fields ?? {},
    });
  }
  return payload;
}
