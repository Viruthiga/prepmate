import { HttpError } from "../utils/response.js";

/**
 * Validates req[source] against a Zod schema and attaches the parsed data back to req[source].
 */
export function validate(schema, source = "body") {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const fields = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!fields[key]) fields[key] = issue.message;
      }
      const firstMessage = result.error.issues[0]?.message ?? "Please check your input.";
      return next(
        new HttpError(400, firstMessage, {
          code: "VALIDATION_ERROR",
          fields,
        }),
      );
    }
    req[source] = result.data;
    next();
  };
}
