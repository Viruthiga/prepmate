import { supabaseAdmin } from "../config/supabase.js";
import { logActivity } from "../services/analyticsService.js";
import { mapPublicQuestion } from "../utils/mappers.js";
import { HttpError, isUuid, sendNoContent } from "../utils/response.js";

async function findQuestionByIdOrSlug(identifier, includeAnswers = false) {
  const table = includeAnswers ? "questions" : "public_questions";
  const column = isUuid(identifier) ? "id" : "slug";
  const { data, error } = await supabaseAdmin
    .from(table)
    .select("*")
    .eq(column, identifier)
    .maybeSingle();

  if (error || !data) {
    throw new HttpError(404, "Question not found.", { code: "NOT_FOUND" });
  }
  return data;
}

/**
 * GET /api/v1/questions?category&topic&difficulty&search&company
 * Uses `public_questions` view so correct_answer and explanation are NEVER leaked.
 */
export async function listQuestions(req, res) {
  const { category, topic, difficulty, search, company } = req.query;

  let query = supabaseAdmin.from("public_questions").select("*").order("slug", { ascending: true });

  if (category) {
    query = query.eq("category", String(category));
  } else {
    // Match existing frontend contract: without category, return the 4 aptitude areas.
    query = query.neq("category", "technical");
  }

  if (topic) query = query.ilike("topic", String(topic));
  if (difficulty) query = query.eq("difficulty", String(difficulty));
  if (company) query = query.contains("company_slugs", [String(company)]);

  const { data, error } = await query;
  if (error) {
    throw new HttpError(500, "Could not load questions.", { code: "DB_ERROR" });
  }

  let rows = data ?? [];
  if (search && String(search).trim()) {
    const term = String(search).trim().toLowerCase();
    rows = rows.filter((row) =>
      `${row.question_text} ${row.topic} ${row.category}`.toLowerCase().includes(term),
    );
  }

  return res.json(rows.map(mapPublicQuestion));
}

/**
 * GET /api/v1/questions/categories
 * Returns available question categories with active question counts.
 */
export async function getCategories(_req, res) {
  const { data, error } = await supabaseAdmin
    .from("public_questions")
    .select("category");

  if (error) {
    throw new HttpError(500, "Could not load question categories.", { code: "DB_ERROR" });
  }

  const counts = new Map();
  for (const row of data ?? []) {
    counts.set(row.category, (counts.get(row.category) ?? 0) + 1);
  }

  const labels = {
    quantitative: "Quantitative Aptitude",
    logical: "Logical Reasoning",
    verbal: "Verbal Ability",
    "data-interpretation": "Data Interpretation",
    technical: "Technical",
  };

  return res.json(
    Object.entries(labels).map(([id, name]) => ({
      id,
      name,
      count: counts.get(id) ?? 0,
    })),
  );
}

/**
 * GET /api/v1/questions/:id
 * Returns one question WITHOUT correct_answer or explanation.
 */
export async function getQuestion(req, res) {
  const question = await findQuestionByIdOrSlug(req.params.id, false);
  return res.json(mapPublicQuestion(question));
}

/**
 * GET /api/v1/practice/attempts
 * Returns { [questionSlug]: { selected, correct, correctIndex, explanation, secondsTaken } }.
 * Returns empty object for anonymous visitors so public practice pages load smoothly.
 */
export async function getPracticeAttempts(req, res) {
  if (!req.user) return res.json({});

  const { data, error } = await supabaseAdmin
    .from("practice_attempts")
    .select("selected_option, is_correct, seconds_taken, questions(slug, correct_answer, explanation)")
    .eq("user_id", req.user.id);

  if (error) {
    throw new HttpError(500, "Could not load practice attempts.", { code: "DB_ERROR" });
  }

  const attempts = {};
  for (const row of data ?? []) {
    const q = row.questions;
    if (!q?.slug) continue;
    attempts[q.slug] = {
      selected: row.selected_option,
      correct: row.is_correct,
      correctIndex: q.correct_answer,
      explanation: q.explanation,
      secondsTaken: row.seconds_taken ?? 0,
    };
  }
  return res.json(attempts);
}

/**
 * PUT /api/v1/practice/attempts/:questionId
 * Checks answer on the server and returns feedback + step-by-step explanation.
 */
export async function submitPracticeAttempt(req, res) {
  const { questionId } = req.params;
  const { selected, secondsTaken = 0 } = req.body;

  const question = await findQuestionByIdOrSlug(questionId, true);
  if (selected < 0 || selected >= (question.options?.length ?? 0)) {
    throw new HttpError(400, "Selected option is out of range.", { code: "INVALID_OPTION" });
  }

  const isCorrect = selected === question.correct_answer;

  if (req.user) {
    const { error } = await supabaseAdmin.from("practice_attempts").upsert(
      {
        user_id: req.user.id,
        question_id: question.id,
        selected_option: selected,
        is_correct: isCorrect,
        seconds_taken: Math.max(0, Math.round(secondsTaken)),
      },
      { onConflict: "user_id,question_id" },
    );

    if (error) {
      throw new HttpError(500, "Could not save practice attempt.", { code: "DB_ERROR" });
    }

    await logActivity(
      req.user.id,
      "practice_attempt",
      `${isCorrect ? "Solved" : "Attempted"} a ${question.topic} question`,
    );
  }

  return res.json({
    selected,
    secondsTaken: Math.max(0, Math.round(secondsTaken)),
    correct: isCorrect,
    correctIndex: question.correct_answer,
    explanation: question.explanation,
  });
}

/**
 * DELETE /api/v1/practice/attempts/:questionId
 */
export async function clearPracticeAttempt(req, res) {
  if (!req.user) return sendNoContent(res);

  const question = await findQuestionByIdOrSlug(req.params.questionId, false);
  await supabaseAdmin
    .from("practice_attempts")
    .delete()
    .eq("user_id", req.user.id)
    .eq("question_id", question.id);

  return sendNoContent(res);
}

/**
 * GET /api/v1/bookmarks
 * Returns bookmarked aptitude question slugs/IDs for the authenticated user.
 */
export async function getBookmarks(req, res) {
  if (!req.user) return res.json([]);

  const { data, error } = await supabaseAdmin
    .from("bookmarks")
    .select("questions(slug)")
    .eq("user_id", req.user.id)
    .not("question_id", "is", null);

  if (error) {
    throw new HttpError(500, "Could not load bookmarks.", { code: "DB_ERROR" });
  }

  return res.json((data ?? []).map((row) => row.questions?.slug).filter(Boolean));
}

/**
 * PUT /api/v1/bookmarks/:questionId
 */
export async function addBookmark(req, res) {
  const question = await findQuestionByIdOrSlug(req.params.questionId, false);

  const { data: existing } = await supabaseAdmin
    .from("bookmarks")
    .select("id")
    .eq("user_id", req.user.id)
    .eq("question_id", question.id)
    .maybeSingle();

  if (!existing) {
    const { error } = await supabaseAdmin.from("bookmarks").insert({
      user_id: req.user.id,
      question_id: question.id,
    });
    if (error && error.code !== "23505") {
      throw new HttpError(500, "Could not bookmark question.", { code: "DB_ERROR" });
    }
  }

  return res.json({ questionId: question.slug, saved: true });
}

/**
 * DELETE /api/v1/bookmarks/:questionId
 */
export async function removeBookmark(req, res) {
  const question = await findQuestionByIdOrSlug(req.params.questionId, false);

  await supabaseAdmin
    .from("bookmarks")
    .delete()
    .eq("user_id", req.user.id)
    .eq("question_id", question.id);

  return sendNoContent(res);
}
