import { supabaseAdmin } from "../config/supabase.js";
import { logActivity } from "../services/analyticsService.js";
import { mapResumeRow } from "../utils/mappers.js";
import { HttpError, isUuid, sendNoContent } from "../utils/response.js";

function extractResumePayload(body) {
  const template = ["classic", "modern", "sidebar"].includes(body.template)
    ? body.template
    : ["classic", "modern", "sidebar"].includes(body.templateName)
      ? body.templateName
      : "modern";

  const fullName = body.personal?.fullName?.trim();
  const title =
    body.title?.trim() || (fullName ? `${fullName} - Resume` : "My Placement Resume");

  const resumeData = {
    template,
    personal: body.personal ?? {},
    education: Array.isArray(body.education) ? body.education : [],
    skills: Array.isArray(body.skills) ? body.skills : [],
    projects: Array.isArray(body.projects) ? body.projects : [],
    experience: Array.isArray(body.experience) ? body.experience : [],
    certifications: Array.isArray(body.certifications) ? body.certifications : [],
    achievements: Array.isArray(body.achievements) ? body.achievements : [],
    languages: Array.isArray(body.languages) ? body.languages : [],
  };

  return { title, template, resumeData };
}

/**
 * GET /api/v1/resume (backward-compatible single active resume endpoint)
 */
export async function getActiveResume(req, res) {
  if (!req.user) return res.json(null);

  const { data, error } = await supabaseAdmin
    .from("resumes")
    .select("*")
    .eq("user_id", req.user.id)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new HttpError(500, "Could not load resume.", { code: "DB_ERROR" });
  }
  return res.json(mapResumeRow(data));
}

/**
 * PUT /api/v1/resume (updates active resume or creates one for the authenticated user)
 */
export async function saveActiveResume(req, res) {
  const { title, template, resumeData } = extractResumePayload(req.body);
  const targetId = req.body.id && isUuid(req.body.id) ? req.body.id : null;

  let existingId = null;
  if (targetId) {
    const { data: owned } = await supabaseAdmin
      .from("resumes")
      .select("id")
      .eq("id", targetId)
      .eq("user_id", req.user.id)
      .maybeSingle();
    if (owned) existingId = owned.id;
  } else {
    const { data: latest } = await supabaseAdmin
      .from("resumes")
      .select("id")
      .eq("user_id", req.user.id)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (latest) existingId = latest.id;
  }

  let saved;
  if (existingId) {
    const { data, error } = await supabaseAdmin
      .from("resumes")
      .update({
        title,
        template_name: template,
        resume_data: resumeData,
      })
      .eq("id", existingId)
      .eq("user_id", req.user.id)
      .select("*")
      .single();

    if (error || !data) {
      throw new HttpError(500, "Could not save resume.", { code: "DB_ERROR" });
    }
    saved = data;
  } else {
    const { data, error } = await supabaseAdmin
      .from("resumes")
      .insert({
        user_id: req.user.id,
        title,
        template_name: template,
        resume_data: resumeData,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new HttpError(500, "Could not create resume.", { code: "DB_ERROR" });
    }
    saved = data;
    await logActivity(req.user.id, "resume_created", `Created resume "${title}"`);
  }

  return res.json(mapResumeRow(saved));
}

/**
 * GET /api/v1/resumes (multi-resume list for authenticated student)
 */
export async function listResumes(req, res) {
  const { data, error } = await supabaseAdmin
    .from("resumes")
    .select("*")
    .eq("user_id", req.user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new HttpError(500, "Could not load resumes.", { code: "DB_ERROR" });
  }
  return res.json((data ?? []).map(mapResumeRow));
}

/**
 * GET /api/v1/resumes/:id
 */
export async function getResumeById(req, res) {
  if (!isUuid(req.params.id)) {
    throw new HttpError(404, "Resume not found.", { code: "NOT_FOUND" });
  }
  const { data, error } = await supabaseAdmin
    .from("resumes")
    .select("*")
    .eq("id", req.params.id)
    .eq("user_id", req.user.id)
    .maybeSingle();

  if (error || !data) {
    throw new HttpError(404, "Resume not found.", { code: "NOT_FOUND" });
  }
  return res.json(mapResumeRow(data));
}

/**
 * POST /api/v1/resumes
 */
export async function createResume(req, res) {
  const { title, template, resumeData } = extractResumePayload(req.body);
  const { data, error } = await supabaseAdmin
    .from("resumes")
    .insert({
      user_id: req.user.id,
      title,
      template_name: template,
      resume_data: resumeData,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new HttpError(500, "Could not create resume.", { code: "DB_ERROR" });
  }

  await logActivity(req.user.id, "resume_created", `Created resume "${title}"`);
  return res.status(201).json(mapResumeRow(data));
}

/**
 * PUT /api/v1/resumes/:id
 */
export async function updateResume(req, res) {
  if (!isUuid(req.params.id)) {
    throw new HttpError(404, "Resume not found.", { code: "NOT_FOUND" });
  }
  const { title, template, resumeData } = extractResumePayload(req.body);

  const { data, error } = await supabaseAdmin
    .from("resumes")
    .update({
      title,
      template_name: template,
      resume_data: resumeData,
    })
    .eq("id", req.params.id)
    .eq("user_id", req.user.id)
    .select("*")
    .maybeSingle();

  if (error || !data) {
    throw new HttpError(404, "Resume not found.", { code: "NOT_FOUND" });
  }
  return res.json(mapResumeRow(data));
}

/**
 * DELETE /api/v1/resumes/:id
 */
export async function deleteResume(req, res) {
  if (!isUuid(req.params.id)) {
    throw new HttpError(404, "Resume not found.", { code: "NOT_FOUND" });
  }

  const { data, error } = await supabaseAdmin
    .from("resumes")
    .delete()
    .eq("id", req.params.id)
    .eq("user_id", req.user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    throw new HttpError(404, "Resume not found.", { code: "NOT_FOUND" });
  }

  return sendNoContent(res);
}
