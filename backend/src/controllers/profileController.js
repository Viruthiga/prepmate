import { supabaseAdmin } from "../config/supabase.js";
import { calculateProfileCompletion, logActivity } from "../services/analyticsService.js";
import { mapProfile } from "../utils/mappers.js";
import { HttpError } from "../utils/response.js";

/**
 * GET /api/v1/profile
 */
export async function getProfile(req, res) {
  return res.json({
    ...mapProfile(req.user),
    profileCompletion: calculateProfileCompletion(req.user),
  });
}

/**
 * PATCH /api/v1/profile
 * Explicitly allowlists editable student fields so role/status/email cannot be tampered with.
 */
export async function updateProfile(req, res) {
  const updates = {};
  if (req.body.fullName !== undefined) updates.full_name = req.body.fullName.trim();
  if (req.body.college !== undefined) updates.college_name = req.body.college.trim();
  if (req.body.collegeName !== undefined) updates.college_name = req.body.collegeName.trim();
  if (req.body.degree !== undefined) updates.degree = req.body.degree.trim();
  if (req.body.department !== undefined) updates.department = req.body.department.trim();
  if (req.body.phone !== undefined) updates.phone = req.body.phone.trim();
  if (req.body.avatarUrl !== undefined) updates.avatar_url = req.body.avatarUrl;
  if (req.body.graduationYear !== undefined) {
    updates.graduation_year = Number(req.body.graduationYear);
  }

  if (Object.keys(updates).length === 0) {
    return res.json({
      ...mapProfile(req.user),
      profileCompletion: calculateProfileCompletion(req.user),
    });
  }

  const { data, error } = await supabaseAdmin
    .from("profiles")
    .update(updates)
    .eq("id", req.user.id)
    .select("*")
    .single();

  if (error || !data) {
    throw new HttpError(400, "Could not update profile.", { code: "UPDATE_FAILED" });
  }

  await logActivity(req.user.id, "profile_update", "Updated profile information");

  return res.json({
    ...mapProfile(data),
    profileCompletion: calculateProfileCompletion(data),
  });
}
