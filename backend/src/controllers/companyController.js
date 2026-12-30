import { supabaseAdmin } from "../config/supabase.js";
import {
  mapCompany,
  mapInterviewQuestion,
  mapPublicQuestion,
  mapTestSummary,
} from "../utils/mappers.js";
import { HttpError, isUuid } from "../utils/response.js";

/**
 * GET /api/v1/companies
 */
export async function listCompanies(_req, res) {
  const { data, error } = await supabaseAdmin
    .from("companies")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new HttpError(500, "Could not load companies.", { code: "DB_ERROR" });
  }
  return res.json((data ?? []).map(mapCompany));
}

/**
 * GET /api/v1/companies/:id
 */
export async function getCompany(req, res) {
  const identifier = req.params.id;
  const column = isUuid(identifier) ? "id" : "slug";

  const { data, error } = await supabaseAdmin
    .from("companies")
    .select("*")
    .eq(column, identifier)
    .maybeSingle();

  if (error || !data) {
    throw new HttpError(404, "Company not found.", { code: "NOT_FOUND" });
  }
  return res.json(mapCompany(data));
}

/**
 * GET /api/v1/companies/:id/questions
 * Returns company details + aptitude, technical, interview questions, and mock tests for that company.
 * Correct answers are NEVER exposed in practice/test question lists.
 */
export async function getCompanyQuestions(req, res) {
  const identifier = req.params.id;
  const column = isUuid(identifier) ? "id" : "slug";

  const { data: company, error } = await supabaseAdmin
    .from("companies")
    .select("*")
    .eq(column, identifier)
    .maybeSingle();

  if (error || !company) {
    throw new HttpError(404, "Company not found.", { code: "NOT_FOUND" });
  }

  const [questionsRes, interviewsRes, testsRes] = await Promise.all([
    supabaseAdmin
      .from("public_questions")
      .select("*")
      .contains("company_slugs", [company.slug])
      .order("slug", { ascending: true }),
    supabaseAdmin
      .from("interview_questions")
      .select("*")
      .contains("company_slugs", [company.slug])
      .order("slug", { ascending: true }),
    supabaseAdmin
      .from("tests")
      .select("*")
      .eq("company_id", company.id)
      .eq("is_active", true)
      .order("created_at", { ascending: true }),
  ]);

  const allQuestions = (questionsRes.data ?? []).map(mapPublicQuestion);
  return res.json({
    company: mapCompany(company),
    aptitudeQuestions: allQuestions.filter((q) => q.category !== "technical"),
    technicalQuestions: allQuestions.filter((q) => q.category === "technical"),
    interviewQuestions: (interviewsRes.data ?? []).map(mapInterviewQuestion),
    tests: (testsRes.data ?? []).map((t) => mapTestSummary(t, company.slug)),
  });
}
