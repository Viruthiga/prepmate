import { HttpError } from "../utils/response.js";

export function notFoundHandler(req, _res, next) {
  next(new HttpError(404, `Endpoint not found: ${req.method} ${req.originalUrl}`, { code: "NOT_FOUND" }));
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      message: err.message,
      code: err.code,
      fields: err.fields ?? {},
    });
  }

  // Handle malformed JSON bodies cleanly
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Invalid JSON payload.",
      code: "INVALID_JSON",
      fields: {},
    });
  }

  console.error("[PrepMate API Error]", err?.message ?? err);
  return res.status(500).json({
    message: "Something went wrong on the server. Please try again.",
    code: "INTERNAL_ERROR",
    fields: {},
  });
}
