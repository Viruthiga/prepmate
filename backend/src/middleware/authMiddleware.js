import { createUserSupabaseClient, supabaseAdmin } from "../config/supabase.js";
import { HttpError } from "../utils/response.js";

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  return token || null;
}

async function resolveAuthenticatedUser(token) {
  const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !authData?.user) {
    throw new HttpError(401, "Your session has expired. Please log in again.", {
      code: "UNAUTHORIZED",
    });
  }

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("*")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (profileError || !profile) {
    throw new HttpError(401, "Account profile could not be found.", { code: "PROFILE_MISSING" });
  }

  if (profile.status !== "active") {
    throw new HttpError(403, "This account has been suspended. Contact an administrator.", {
      code: "ACCOUNT_SUSPENDED",
    });
  }

  return {
    authUser: authData.user,
    profile,
    accessToken: token,
    userClient: createUserSupabaseClient(token),
  };
}

/**
 * Requires a valid Supabase Auth Bearer token.
 * Attaches verified `req.user` (profile), `req.accessToken`, and `req.supabase` (RLS-scoped client).
 * Never trusts user IDs supplied by the client body/query/params.
 */
export async function requireAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new HttpError(401, "Authentication is required.", { code: "UNAUTHORIZED" });
    }
    const resolved = await resolveAuthenticatedUser(token);
    req.authUser = resolved.authUser;
    req.user = resolved.profile;
    req.accessToken = resolved.accessToken;
    req.supabase = resolved.userClient;
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Attaches user info if a valid Bearer token is present, otherwise proceeds anonymously.
 * Used for endpoints that work publicly (e.g., browsing questions) but personalize when signed in.
 */
export async function optionalAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) return next();
    const resolved = await resolveAuthenticatedUser(token);
    req.authUser = resolved.authUser;
    req.user = resolved.profile;
    req.accessToken = resolved.accessToken;
    req.supabase = resolved.userClient;
    next();
  } catch {
    next();
  }
}
