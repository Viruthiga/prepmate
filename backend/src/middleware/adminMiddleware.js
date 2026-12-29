import { supabaseAdmin } from "../config/supabase.js";
import { HttpError } from "../utils/response.js";

/**
 * Independently verifies the authenticated user holds an active `admin` role in PostgreSQL.
 * Must always run after `requireAuth`.
 */
export async function requireAdmin(req, _res, next) {
  try {
    if (!req.user?.id) {
      throw new HttpError(401, "Authentication is required.", { code: "UNAUTHORIZED" });
    }

    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("role, status")
      .eq("id", req.user.id)
      .maybeSingle();

    if (error || !profile || profile.status !== "active" || profile.role !== "admin") {
      throw new HttpError(403, "Administrator access is required for this action.", {
        code: "FORBIDDEN",
      });
    }

    next();
  } catch (error) {
    next(error);
  }
}
