import { supabaseAdmin } from "../config/supabase.js";
import { logActivity } from "../services/analyticsService.js";
import { gradeTestSubmission } from "../services/scoringService.js";
import { mapPublicQuestion, mapTestSummary } from "../utils/mappers.js";
import { HttpError, isUuid } from "../utils/response.js";

async function findTestByIdOrSlug(identifier) {
  const column = isUuid(identifier) ? "id" : "slug";
  const { data, error } = await supabaseAdmin
    .from("tests")
    .select("*, companies(slug)")
    .eq(column, identifier)
    .maybeSingle();

  if (error || !data || !data.is_active) {
    throw new HttpError(404, "Mock test not found.", { code: "NOT_FOUND" });
  }
  return data;
}

async function fetchOrderedTestQuestions(testUuid, includeAnswers = false) {
  const { data: links, error } = await supabaseAdmin
    .from("test_questions")
    .select("question_id, question_order, marks")
    .eq("test_id", testUuid)
    .order("question_order", { ascending: true });

  if (error) {
    throw new HttpError(500, "Could not load test questions.", { code: "DB_ERROR" });
  }
  if (!links?.length) return [];

  const questionIds = links.map((link) => link.question_id);
  const table = includeAnswers ? "questions" : "public_questions";
  const { data: questions, error: qError } = await supabaseAdmin
    .from(table)
    .select("*")
    .in("id", questionIds);

  if (qError) {
    throw new HttpError(500, "Could not load test questions.", { code: "DB_ERROR" });
  }

  const byId = new Map((questions ?? []).map((q) => [q.id, q]));
  return links
    .map((link) => ({ question: byId.get(link.question_id), marks: link.marks }))
    .filter((item) => Boolean(item.question));
}

/**
 * GET /api/v1/tests
 */
export async function listTests(_req, res) {
  const { data, error } = await supabaseAdmin
    .from("tests")
    .select("*, companies(slug)")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error) {
    throw new HttpError(500, "Could not load mock tests.", { code: "DB_ERROR" });
  }

  return res.json((data ?? []).map((row) => mapTestSummary(row, row.companies?.slug)));
}

/**
 * GET /api/v1/tests/:id
 * Returns test metadata + ordered questions WITHOUT correct_answer or explanation.
 */
export async function getTest(req, res) {
  const test = await findTestByIdOrSlug(req.params.id);
  const items = await fetchOrderedTestQuestions(test.id, false);

  return res.json({
    ...mapTestSummary(test, test.companies?.slug),
    questionCount: items.length,
    questions: items.map(({ question }) => mapPublicQuestion(question)),
  });
}

/**
 * POST /api/v1/tests/:id/attempts
 * Creates a server-tracked mock test attempt with server-enforced start & expiry timestamps.
 */
export async function startTestAttempt(req, res) {
  const test = await findTestByIdOrSlug(req.params.id);
  const items = await fetchOrderedTestQuestions(test.id, false);
  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + test.duration_minutes * 60_000);
  const totalMarks = items.reduce((sum, item) => sum + Number(item.marks ?? 1), 0);

  const { data: attempt, error } = await supabaseAdmin
    .from("test_attempts")
    .insert({
      user_id: req.user.id,
      test_id: test.id,
      status: "in_progress",
      started_at: startedAt.toISOString(),
      expires_at: expiresAt.toISOString(),
      total_questions: items.length,
      total_marks: totalMarks,
    })
    .select("*")
    .single();

  if (error || !attempt) {
    throw new HttpError(500, "Could not start mock test attempt.", { code: "DB_ERROR" });
  }

  return res.status(201).json({
    attemptId: attempt.id,
    testId: test.slug,
    startedAt: attempt.started_at,
    expiresAt: attempt.expires_at,
    durationMinutes: test.duration_minutes,
  });
}

/**
 * POST /api/v1/tests/:id/submissions
 * Validates ownership, prevents duplicate submission, enforces server timing,
 * grades entirely on the server, and persists result + test_answers.
 */
export async function submitTest(req, res) {
  const test = await findTestByIdOrSlug(req.params.id);
  const { answers = {}, timeTakenSeconds = 0, attemptId } = req.body;
  const now = new Date();

  let existingAttempt = null;
  if (attemptId) {
    const { data, error } = await supabaseAdmin
      .from("test_attempts")
      .select("*")
      .eq("id", attemptId)
      .maybeSingle();

    if (error || !data) {
      throw new HttpError(404, "Test attempt not found.", { code: "ATTEMPT_NOT_FOUND" });
    }
    if (data.user_id !== req.user.id) {
      throw new HttpError(403, "You do not own this test attempt.", { code: "FORBIDDEN" });
    }
    if (data.test_id !== test.id) {
      throw new HttpError(400, "Test attempt does not match this mock test.", {
        code: "ATTEMPT_MISMATCH",
      });
    }
    if (data.status === "submitted") {
      throw new HttpError(409, "This test attempt has already been submitted.", {
        code: "ALREADY_SUBMITTED",
      });
    }
    existingAttempt = data;
  }

  // Server-enforced elapsed time (allows 15-second grace for network latency on auto-submit).
  const maxDurationSeconds = test.duration_minutes * 60;
  let serverTimeTaken = Math.min(Math.max(0, Math.round(timeTakenSeconds)), maxDurationSeconds);
  if (existingAttempt?.started_at) {
    const elapsedMs = now.getTime() - new Date(existingAttempt.started_at).getTime();
    const graceMs = 15_000;
    if (elapsedMs > (maxDurationSeconds * 1000) + graceMs) {
      serverTimeTaken = maxDurationSeconds;
    } else {
      serverTimeTaken = Math.min(Math.max(0, Math.round(elapsedMs / 1000)), maxDurationSeconds);
    }
  }

  const orderedItems = await fetchOrderedTestQuestions(test.id, true);
  if (!orderedItems.length) {
    throw new HttpError(400, "This mock test has no questions configured.", { code: "EMPTY_TEST" });
  }

  const graded = gradeTestSubmission({
    orderedItems,
    answersByKey: answers,
    negativeMarks: test.negative_marks,
  });

  const attemptPayload = {
    status: "submitted",
    submitted_at: now.toISOString(),
    score: graded.marksObtained,
    total_marks: graded.totalMarks,
    total_questions: graded.total,
    attempted_count: graded.attempted,
    correct_count: graded.correct,
    incorrect_count: graded.incorrect,
    unanswered_count: graded.unanswered,
    score_percent: graded.scorePercent,
    accuracy: graded.accuracyPercent,
    time_taken: serverTimeTaken,
  };

  let savedAttempt;
  if (existingAttempt) {
    const { data, error } = await supabaseAdmin
      .from("test_attempts")
      .update(attemptPayload)
      .eq("id", existingAttempt.id)
      .eq("status", "in_progress")
      .select("*")
      .maybeSingle();

    if (error || !data) {
      throw new HttpError(409, "This test attempt has already been submitted.", {
        code: "ALREADY_SUBMITTED",
      });
    }
    savedAttempt = data;
  } else {
    const startedAt = new Date(now.getTime() - serverTimeTaken * 1000);
    const { data, error } = await supabaseAdmin
      .from("test_attempts")
      .insert({
        user_id: req.user.id,
        test_id: test.id,
        started_at: startedAt.toISOString(),
        expires_at: new Date(startedAt.getTime() + maxDurationSeconds * 1000).toISOString(),
        ...attemptPayload,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new HttpError(500, "Could not save test result.", { code: "DB_ERROR" });
    }
    savedAttempt = data;
  }

  // Persist individual answers
  const answerRows = graded.answerRows.map((row) => ({
    ...row,
    attempt_id: savedAttempt.id,
  }));
  await supabaseAdmin.from("test_answers").insert(answerRows);

  await logActivity(
    req.user.id,
    "test_submitted",
    `Completed "${test.title}" (${graded.correct}/${graded.total}, ${graded.accuracyPercent}% accuracy)`,
  );

  return res.status(201).json({
    id: savedAttempt.id,
    testId: test.slug,
    title: test.title,
    submittedAt: savedAttempt.submitted_at,
    timeTakenSeconds: savedAttempt.time_taken,
    total: graded.total,
    attempted: graded.attempted,
    correct: graded.correct,
    incorrect: graded.incorrect,
    unanswered: graded.unanswered,
    marksObtained: graded.marksObtained,
    totalMarks: graded.totalMarks,
    negativeMarks: graded.negativeMarks,
    scorePercent: graded.scorePercent,
    accuracyPercent: graded.accuracyPercent,
    review: graded.review,
  });
}

/**
 * GET /api/v1/attempts/:id
 * Returns in-progress attempt state + questions (without correct answers).
 */
export async function getAttempt(req, res) {
  const { id } = req.params;
  if (!isUuid(id)) {
    throw new HttpError(404, "Test attempt not found.", { code: "NOT_FOUND" });
  }

  const { data: attempt, error } = await supabaseAdmin
    .from("test_attempts")
    .select("*, tests(*, companies(slug))")
    .eq("id", id)
    .maybeSingle();

  if (error || !attempt) {
    throw new HttpError(404, "Test attempt not found.", { code: "NOT_FOUND" });
  }
  if (attempt.user_id !== req.user.id && req.user.role !== "admin") {
    throw new HttpError(403, "You do not own this test attempt.", { code: "FORBIDDEN" });
  }

  const items = await fetchOrderedTestQuestions(attempt.test_id, false);
  const nowMs = Date.now();
  const expiresMs = attempt.expires_at ? new Date(attempt.expires_at).getTime() : nowMs;
  const remainingSeconds = Math.max(0, Math.floor((expiresMs - nowMs) / 1000));

  return res.json({
    attemptId: attempt.id,
    status: attempt.status,
    startedAt: attempt.started_at,
    expiresAt: attempt.expires_at,
    remainingSeconds,
    answers: attempt.draft_answers ?? {},
    test: mapTestSummary(attempt.tests, attempt.tests?.companies?.slug),
    questions: items.map(({ question }) => mapPublicQuestion(question)),
  });
}

/**
 * PUT /api/v1/attempts/:id/answers
 * Saves draft answers for an in-progress attempt owned by the authenticated student.
 */
export async function saveAttemptAnswers(req, res) {
  const { id } = req.params;
  if (!isUuid(id)) {
    throw new HttpError(404, "Test attempt not found.", { code: "NOT_FOUND" });
  }

  const { data: attempt, error } = await supabaseAdmin
    .from("test_attempts")
    .select("id, user_id, status, expires_at")
    .eq("id", id)
    .maybeSingle();

  if (error || !attempt) {
    throw new HttpError(404, "Test attempt not found.", { code: "NOT_FOUND" });
  }
  if (attempt.user_id !== req.user.id) {
    throw new HttpError(403, "You do not own this test attempt.", { code: "FORBIDDEN" });
  }
  if (attempt.status !== "in_progress") {
    throw new HttpError(409, "Cannot modify a submitted test attempt.", {
      code: "ALREADY_SUBMITTED",
    });
  }

  const { answers = {} } = req.body;
  const { data: updated, error: updateError } = await supabaseAdmin
    .from("test_attempts")
    .update({ draft_answers: answers })
    .eq("id", attempt.id)
    .eq("status", "in_progress")
    .select("id, draft_answers")
    .maybeSingle();

  if (updateError || !updated) {
    throw new HttpError(409, "Could not save draft answers.", { code: "SAVE_FAILED" });
  }

  return res.json({
    attemptId: updated.id,
    saved: true,
    answers: updated.draft_answers ?? {},
  });
}

/**
 * POST /api/v1/attempts/:id/submit
 * Submits an attempt directly by attemptId.
 */
export async function submitAttemptById(req, res) {
  const { id } = req.params;
  if (!isUuid(id)) {
    throw new HttpError(404, "Test attempt not found.", { code: "NOT_FOUND" });
  }

  const { data: attempt, error } = await supabaseAdmin
    .from("test_attempts")
    .select("id, test_id, draft_answers")
    .eq("id", id)
    .maybeSingle();

  if (error || !attempt) {
    throw new HttpError(404, "Test attempt not found.", { code: "NOT_FOUND" });
  }

  req.params.id = attempt.test_id;
  req.body = {
    ...req.body,
    attemptId: attempt.id,
    answers:
      req.body.answers && Object.keys(req.body.answers).length > 0
        ? req.body.answers
        : (attempt.draft_answers ?? {}),
  };
  return submitTest(req, res);
}
