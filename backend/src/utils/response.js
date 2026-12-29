export class HttpError extends Error {
  constructor(status, message, { code = "HTTP_ERROR", fields = {} } = {}) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function sendError(res, status, message, { code = "HTTP_ERROR", fields = {} } = {}) {
  return res.status(status).json({ message, code, fields });
}

export function sendNoContent(res) {
  return res.status(204).end();
}

export function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(value ?? ""),
  );
}
