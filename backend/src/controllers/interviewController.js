import { supabaseAdmin } from "../config/supabase.js";
import { mapInterviewQuestion } from "../utils/mappers.js";
import { HttpError, isUuid, sendNoContent } from "../utils/response.js";

async function findInterviewQuestion(identifier) {
  const column = isUuid(identifier) ? "id" : "slug";
  const { data, error } = await supabaseAdmin
    .from("interview_questions")
    .select("*")
    .eq(column, identifier)
    .maybeSingle();

  if (error || !data) {
    throw new HttpError(404, "Interview question not found.", { code: "NOT_FOUND" });
  }
  return data;
}

/**
 * GET /api/v1/interview-questions?type&topic&difficulty&search&company
 */
export async function listInterviewQuestions(req, res) {
  const { type, category, topic, difficulty, search, company } = req.query;
  const resolvedCategory = type || category;

  let query = supabaseAdmin
    .from("interview_questions")
    .select("*")
    .order("slug", { ascending: true });

  if (resolvedCategory) query = query.eq("category", String(resolvedCategory));
  if (topic) query = query.ilike("topic", String(topic));
  if (difficulty) query = query.eq("difficulty", String(difficulty));
  if (company) query = query.contains("company_slugs", [String(company)]);

  const { data, error } = await query;
  if (error) {
    throw new HttpError(500, "Could not load interview questions.", { code: "DB_ERROR" });
  }

  let rows = data ?? [];
  if (search && String(search).trim()) {
    const term = String(search).trim().toLowerCase();
    rows = rows.filter((row) =>
      `${row.question} ${row.topic} ${row.sample_answer}`.toLowerCase().includes(term),
    );
  }

  return res.json(rows.map(mapInterviewQuestion));
}

/**
 * GET /api/v1/interviews/:id
 */
export async function getInterviewQuestion(req, res) {
  const item = await findInterviewQuestion(req.params.id);
  return res.json(mapInterviewQuestion(item));
}

/**
 * GET /api/v1/interview-questions/saved
 */
export async function getSavedInterviewQuestions(req, res) {
  if (!req.user) return res.json([]);

  const { data, error } = await supabaseAdmin
    .from("bookmarks")
    .select("interview_questions(slug)")
    .eq("user_id", req.user.id)
    .not("interview_question_id", "is", null);

  if (error) {
    throw new HttpError(500, "Could not load saved questions.", { code: "DB_ERROR" });
  }

  return res.json((data ?? []).map((row) => row.interview_questions?.slug).filter(Boolean));
}

/**
 * PUT /api/v1/interview-questions/saved/:id
 */
export async function saveInterviewQuestion(req, res) {
  const item = await findInterviewQuestion(req.params.id);

  const { data: existing } = await supabaseAdmin
    .from("bookmarks")
    .select("id")
    .eq("user_id", req.user.id)
    .eq("interview_question_id", item.id)
    .maybeSingle();

  if (!existing) {
    const { error } = await supabaseAdmin.from("bookmarks").insert({
      user_id: req.user.id,
      interview_question_id: item.id,
    });
    if (error && error.code !== "23505") {
      throw new HttpError(500, "Could not save interview question.", { code: "DB_ERROR" });
    }
  }

  return res.json({ id: item.slug, saved: true });
}

/**
 * DELETE /api/v1/interview-questions/saved/:id
 */
export async function removeSavedInterviewQuestion(req, res) {
  const item = await findInterviewQuestion(req.params.id);

  await supabaseAdmin
    .from("bookmarks")
    .delete()
    .eq("user_id", req.user.id)
    .eq("interview_question_id", item.id);

  return sendNoContent(res);
}
