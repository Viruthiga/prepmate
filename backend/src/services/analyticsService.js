import { supabaseAdmin } from "../config/supabase.js";
import { mapPublicQuestion } from "../utils/mappers.js";
import { percent } from "./scoringService.js";

/**
 * Computes profile completion percentage from real profile fields.
 */
export function calculateProfileCompletion(profile) {
  if (!profile) return 0;
  const fields = [
    profile.full_name,
    profile.email,
    profile.college_name,
    profile.degree,
    profile.department,
    profile.graduation_year,
  ];
  const filled = fields.filter((value) => value !== null && value !== undefined && String(value).trim() !== "").length;
  return percent(filled, fields.length);
}

/**
 * Records an entry in activity_logs without failing the main request if logging errors.
 */
export async function logActivity(userId, activityType, description) {
  try {
    await supabaseAdmin.from("activity_logs").insert({
      user_id: userId,
      activity_type: activityType,
      description,
    });
  } catch (err) {
    console.warn("[activity_logs] Failed to write log:", err?.message ?? err);
  }
}

/**
 * Formats a test_attempts row into the summary expected by ResultsList and DashboardView.
 */
export function formatTestResultSummary(attempt, testTitle) {
  return {
    id: attempt.id,
    testId: attempt.test_slug || attempt.tests?.slug || attempt.test_id,
    title: testTitle || attempt.tests?.title || "Mock test",
    submittedAt: attempt.submitted_at,
    timeTakenSeconds: attempt.time_taken ?? 0,
    total: attempt.total_questions ?? 0,
    attempted: attempt.attempted_count ?? 0,
    correct: attempt.correct_count ?? 0,
    incorrect: attempt.incorrect_count ?? 0,
    unanswered: attempt.unanswered_count ?? 0,
    marksObtained: Number(attempt.score ?? 0),
    totalMarks: Number(attempt.total_marks ?? attempt.total_questions ?? 0),
    scorePercent: Math.round(Number(attempt.score_percent ?? 0)),
    accuracyPercent: Math.round(Number(attempt.accuracy ?? 0)),
  };
}

/**
 * Builds the last 7 calendar days (oldest first) of solved question counts.
 */
function buildWeeklyActivity(practiceRows) {
  const counts = new Map();
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(today);
    day.setUTCDate(today.getUTCDate() - offset);
    counts.set(day.toISOString().slice(0, 10), 0);
  }

  for (const row of practiceRows) {
    const dateKey = new Date(row.updated_at || row.created_at).toISOString().slice(0, 10);
    if (counts.has(dateKey)) {
      counts.set(dateKey, counts.get(dateKey) + 1);
    }
  }

  return [...counts.entries()].map(([date, solved]) => ({ date, solved }));
}

/**
 * Computes deterministic daily challenge (same aptitude question all day for all users).
 */
async function getDailyChallenge() {
  const { data: questions, error } = await supabaseAdmin
    .from("public_questions")
    .select("*")
    .neq("category", "technical")
    .order("slug", { ascending: true });

  if (error || !questions?.length) return null;
  const dayNumber = Math.floor(Date.now() / (24 * 60 * 60 * 1000));
  const picked = questions[dayNumber % questions.length];
  return mapPublicQuestion(picked);
}

/**
 * Aggregates complete student dashboard data purely from real database records.
 */
export async function buildStudentDashboard(userProfile) {
  const userId = userProfile.id;

  const [practiceRes, attemptsRes, activitiesRes, dailyChallenge] = await Promise.all([
    supabaseAdmin
      .from("practice_attempts")
      .select("is_correct, seconds_taken, created_at, updated_at, questions(category, topic)")
      .eq("user_id", userId),
    supabaseAdmin
      .from("test_attempts")
      .select("*, tests(slug, title)")
      .eq("user_id", userId)
      .eq("status", "submitted")
      .order("submitted_at", { ascending: false })
      .limit(25),
    supabaseAdmin
      .from("activity_logs")
      .select("id, activity_type, description, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(10),
    getDailyChallenge(),
  ]);

  const practiceRows = practiceRes.data ?? [];
  const attemptRows = attemptsRes.data ?? [];
  const recentActivities = activitiesRes.data ?? [];

  // Aggregate topicStats strictly from actual practice_attempts rows.
  const topicMap = new Map();
  for (const row of practiceRows) {
    const category = row.questions?.category;
    const topic = row.questions?.topic;
    if (!category || !topic) continue;
    const key = `${category}::${topic}`;
    if (!topicMap.has(key)) {
      topicMap.set(key, { topic, category, solved: 0, correct: 0 });
    }
    const entry = topicMap.get(key);
    entry.solved += 1;
    if (row.is_correct) entry.correct += 1;
  }

  const topicStats = [...topicMap.values()];
  const testResults = attemptRows.map((row) => formatTestResultSummary(row));
  const dailyActivity = buildWeeklyActivity(practiceRows);

  const totalMarksScored = Number(
    attemptRows.reduce((sum, row) => sum + Number(row.score ?? 0), 0).toFixed(2),
  );
  const totalSolved = practiceRows.length;
  const totalCorrect = practiceRows.filter((row) => row.is_correct).length;

  return {
    topicStats,
    testResults,
    dailyActivity,
    dailyChallenge,
    summary: {
      profileCompletion: calculateProfileCompletion(userProfile),
      totalQuestionsAttempted: totalSolved,
      totalMockTestsCompleted: attemptRows.length,
      averageAccuracy: percent(totalCorrect, totalSolved),
      totalMarksScored,
      recentActivities: recentActivities.map((item) => ({
        id: item.id,
        type: item.activity_type,
        description: item.description,
        createdAt: item.created_at,
      })),
    },
  };
}
