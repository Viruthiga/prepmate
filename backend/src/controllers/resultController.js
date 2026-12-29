import { supabaseAdmin } from "../config/supabase.js";
import { formatTestResultSummary } from "../services/analyticsService.js";
import { mapAdminQuestion } from "../utils/mappers.js";
import { HttpError, isUuid } from "../utils/response.js";

/**
 * GET /api/v1/results
 * Returns submitted test results strictly for the authenticated user.
 */
export async function listResults(req, res) {
  if (!req.user) return res.json([]);

  const { data, error } = await supabaseAdmin
    .from("test_attempts")
    .select("*, tests(slug, title)")
    .eq("user_id", req.user.id)
    .eq("status", "submitted")
    .order("submitted_at", { ascending: false })
    .limit(50);

  if (error) {
    throw new HttpError(500, "Could not load test results.", { code: "DB_ERROR" });
  }

  return res.json((data ?? []).map((row) => formatTestResultSummary(row)));
}

/**
 * GET /api/v1/results/:id
 * Returns full graded review for one attempt owned by the authenticated user.
 */
export async function getResult(req, res) {
  const { id } = req.params;
  if (!isUuid(id)) {
    throw new HttpError(404, "Result not found.", { code: "NOT_FOUND" });
  }

  const { data: attempt, error } = await supabaseAdmin
    .from("test_attempts")
    .select("*, tests(slug, title, negative_marks)")
    .eq("id", id)
    .maybeSingle();

  if (error || !attempt || attempt.status !== "submitted") {
    throw new HttpError(404, "Test result not found.", { code: "NOT_FOUND" });
  }

  // Strictly enforce ownership (or admin)
  if (attempt.user_id !== req.user.id && req.user.role !== "admin") {
    throw new HttpError(403, "You do not have permission to view this result.", {
      code: "FORBIDDEN",
    });
  }

  const [linksRes, answersRes] = await Promise.all([
    supabaseAdmin
      .from("test_questions")
      .select("question_id, question_order, marks")
      .eq("test_id", attempt.test_id)
      .order("question_order", { ascending: true }),
    supabaseAdmin
      .from("test_answers")
      .select("question_id, selected_option, is_correct, marks_awarded")
      .eq("attempt_id", attempt.id),
  ]);

  const answerByQ = new Map((answersRes.data ?? []).map((a) => [a.question_id, a]));
  const questionIds = (linksRes.data ?? []).map((l) => l.question_id);

  let questions = [];
  if (questionIds.length > 0) {
    const { data: qData } = await supabaseAdmin
      .from("questions")
      .select("*")
      .in("id", questionIds);
    questions = qData ?? [];
  }
  const qById = new Map(questions.map((q) => [q.id, q]));

  const review = (linksRes.data ?? [])
    .map((link) => {
      const q = qById.get(link.question_id);
      if (!q) return null;
      const ans = answerByQ.get(link.question_id);
      return {
        question: mapAdminQuestion(q),
        selected: ans?.selected_option ?? null,
        correct: Boolean(ans?.is_correct),
        marksAwarded: Number(ans?.marks_awarded ?? 0),
      };
    })
    .filter(Boolean);

  return res.json({
    ...formatTestResultSummary(attempt),
    negativeMarks: Number(attempt.tests?.negative_marks ?? 0),
    review,
  });
}
