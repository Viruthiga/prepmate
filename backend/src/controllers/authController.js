import { env } from "../config/env.js";
import { supabaseAdmin, supabasePublic } from "../config/supabase.js";
import { logActivity } from "../services/analyticsService.js";
import { mapProfile } from "../utils/mappers.js";
import { HttpError, sendNoContent } from "../utils/response.js";

/**
 * POST /api/v1/auth/register
 * Uses Supabase Auth exclusively — never stores custom password hashes.
 */
export async function register(req, res) {
  const { fullName, email, password, college, degree, department, graduationYear } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const { data, error } = await supabasePublic.auth.signUp({
    email: normalizedEmail,
    password,
    options: {
      emailRedirectTo: `${env.allowedOrigins[0]}/login`,
      data: {
        full_name: fullName.trim(),
        college_name: college.trim(),
        degree: degree.trim(),
        department: (department ?? "").trim(),
        graduation_year: Number(graduationYear),
      },
    },
  });

  if (error) {
    const msg = error.message?.toLowerCase() ?? "";
    if (msg.includes("already registered") || msg.includes("already exists")) {
      throw new HttpError(409, "An account with this email already exists.", {
        code: "EMAIL_EXISTS",
        fields: { email: "Already registered" },
      });
    }
    throw new HttpError(400, error.message || "Could not create your account.", {
      code: "REGISTER_FAILED",
    });
  }

  const authUser = data?.user;
  if (!authUser) {
    throw new HttpError(400, "Could not create your account.", { code: "REGISTER_FAILED" });
  }

  // Ensure profile row exists with student role even if trigger was delayed.
  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .upsert(
      {
        id: authUser.id,
        full_name: fullName.trim(),
        email: normalizedEmail,
        college_name: college.trim(),
        degree: degree.trim(),
        department: (department ?? "").trim(),
        graduation_year: Number(graduationYear),
        role: "student",
        status: "active",
      },
      { onConflict: "id" },
    )
    .select("*")
    .single();

  await logActivity(authUser.id, "register", "Created a PrepMate student account");

  const token = data.session?.access_token ?? null;
  if (!token) {
    return res.status(201).json({
      token: null,
      user: mapProfile(profile),
      requiresVerification: true,
      message: "Account created. Please check your email to verify your account before logging in.",
    });
  }

  return res.status(201).json({
    token,
    user: mapProfile(profile),
    requiresVerification: false,
  });
}

/**
 * POST /api/v1/auth/login
 */
export async function login(req, res) {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const { data, error } = await supabasePublic.auth.signInWithPassword({
    email: normalizedEmail,
    password,
  });

  if (error || !data?.session?.access_token || !data?.user) {
    const msg = error?.message?.toLowerCase() ?? "";
    if (msg.includes("email not confirmed")) {
      throw new HttpError(403, "Please verify your email address before logging in.", {
        code: "EMAIL_NOT_VERIFIED",
      });
    }
    throw new HttpError(401, "Invalid email or password.", { code: "INVALID_CREDENTIALS" });
  }

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("*")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError || !profile) {
    throw new HttpError(404, "Student profile not found.", { code: "PROFILE_MISSING" });
  }

  if (profile.status !== "active") {
    throw new HttpError(403, "This account has been suspended. Contact an administrator.", {
      code: "ACCOUNT_SUSPENDED",
    });
  }

  return res.json({
    token: data.session.access_token,
    refreshToken: data.session.refresh_token,
    user: mapProfile(profile),
  });
}

/**
 * POST /api/v1/auth/logout
 */
export async function logout(req, res) {
  if (req.accessToken) {
    await supabaseAdmin.auth.admin.signOut(req.accessToken).catch(() => null);
  }
  return sendNoContent(res);
}

/**
 * POST /api/v1/auth/forgot-password
 * Always returns 204 so account existence is never leaked.
 */
export async function forgotPassword(req, res) {
  const { email } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const redirectTo = `${env.allowedOrigins[0]}/forgot-password`;

  await supabasePublic.auth.resetPasswordForEmail(normalizedEmail, { redirectTo }).catch(() => null);
  return sendNoContent(res);
}

/**
 * POST /api/v1/auth/reset-password
 * Requires the recovery access token sent by Supabase in the password reset email link.
 */
export async function resetPassword(req, res) {
  const { accessToken, newPassword } = req.body;

  const { data: authData, error: userError } = await supabaseAdmin.auth.getUser(accessToken);
  if (userError || !authData?.user) {
    throw new HttpError(401, "This reset link is invalid or has expired. Request a new one.", {
      code: "INVALID_RESET_TOKEN",
    });
  }

  const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(authData.user.id, {
    password: newPassword,
  });

  if (updateError) {
    throw new HttpError(400, updateError.message || "Could not reset password.", {
      code: "RESET_FAILED",
    });
  }

  await logActivity(authData.user.id, "password_reset", "Reset account password");
  return res.json({ message: "Your password has been updated. You can now log in." });
}

/**
 * GET /api/v1/auth/me
 */
export async function getCurrentUser(req, res) {
  return res.json(mapProfile(req.user));
}
