import { supabaseAdmin } from "../config/supabase.js";
import { generateWithGemini } from "../services/geminiService.js";
import { HttpError, isUuid } from "../utils/response.js";

/**
 * POST /api/v1/ai/aptitude-help
 * Provides step-by-step guidance or hints on an aptitude question without spoiling an active mock test.
 */
export async function aptitudeHelp(req, res) {
  const { questionId, questionText, userPrompt, mode = "hint" } = req.body;

  let resolvedQuestion = questionText ?? "";
  let topicContext = "";

  if (questionId) {
    const column = isUuid(questionId) ? "id" : "slug";
    const { data: q } = await supabaseAdmin
      .from("public_questions")
      .select("question_text, options, topic, category, difficulty")
      .eq(column, questionId)
      .maybeSingle();

    if (q) {
      resolvedQuestion = `${q.question_text}\nOptions: ${(q.options ?? [])
        .map((opt, idx) => `${String.fromCharCode(65 + idx)}. ${opt}`)
        .join(" | ")}`;
      topicContext = `Category: ${q.category}, Topic: ${q.topic}, Difficulty: ${q.difficulty}.`;
    }
  }

  if (!resolvedQuestion && !userPrompt) {
    throw new HttpError(400, "Provide a question or a prompt for the AI aptitude assistant.", {
      code: "VALIDATION_ERROR",
    });
  }

  const systemInstruction =
    mode === "hint"
      ? "You are PrepMate's friendly aptitude tutor for college placement preparation. Give ONE concise conceptual hint and the formula/method to approach the problem, WITHOUT revealing the final letter answer directly. Keep it under 150 words and use clear plain text."
      : "You are PrepMate's aptitude tutor for college placement preparation. Explain the concept and show a clear, numbered step-by-step solution so a student understands the reasoning. Be concise, encouraging, and mathematically accurate.";

  const prompt = [
    topicContext,
    resolvedQuestion ? `Question:\n${resolvedQuestion}` : "",
    userPrompt ? `Student's question:\n${userPrompt}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const reply = await generateWithGemini({
    systemInstruction,
    prompt,
    userId: req.user.id,
    feature: "aptitude_assistant",
  });

  return res.json({ reply, mode });
}

/**
 * POST /api/v1/ai/resume-review
 * Analyzes the student's actual resume data and offers concrete, honest improvements.
 * Strictly instructed NOT to invent qualifications, projects, metrics, or experience.
 */
export async function resumeReview(req, res) {
  const { resume, targetRole = "Graduate Software Engineer" } = req.body;

  const systemInstruction = [
    "You are PrepMate's career resume reviewer for fresh college graduates.",
    "STRICT RULE: Never invent, fabricate, or suggest adding fake qualifications, internships, metrics, technologies, or experience the student did not provide.",
    "Only review and suggest stronger phrasing/structure for the information actually present in the resume JSON.",
    "Structure your response into 4 concise sections:",
    "1. Strengths",
    "2. Gaps or Missing Basics",
    "3. Bullet Point & Clarity Suggestions (using only real facts provided)",
    "4. ATS Readiness Tips",
  ].join("\n");

  const prompt = `Target role: ${targetRole}\n\nStudent Resume Data (JSON):\n${JSON.stringify(resume, null, 2)}`;

  const reply = await generateWithGemini({
    systemInstruction,
    prompt,
    userId: req.user.id,
    feature: "resume_review",
  });

  return res.json({ reply });
}

/**
 * POST /api/v1/ai/interview-coach
 * Evaluates a student's draft interview answer or suggests how to prepare for a topic.
 */
export async function interviewCoach(req, res) {
  const { question, studentAnswer, category = "technical", company = "" } = req.body;

  const systemInstruction = [
    "You are PrepMate's campus placement interview coach.",
    "Give constructive, encouraging, specific feedback suitable for a college student.",
    "Do NOT invent fake achievements for the student.",
    "If a student answer is provided, structure feedback as:",
    "1. What worked well",
    "2. What to improve or add",
    "3. One likely follow-up question the interviewer may ask",
    "If no draft answer is provided, outline a clear speaking framework and key points to cover.",
  ].join("\n");

  const prompt = [
    `Interview type: ${category}`,
    company ? `Target company: ${company}` : "",
    `Question: ${question}`,
    studentAnswer ? `Student's draft answer:\n${studentAnswer}` : "Student asked for a speaking framework.",
  ]
    .filter(Boolean)
    .join("\n\n");

  const reply = await generateWithGemini({
    systemInstruction,
    prompt,
    userId: req.user.id,
    feature: "interview_coach",
  });

  return res.json({ reply });
}

/**
 * POST /api/v1/ai/study-plan
 * Creates a weekly placement preparation plan based on student weak topics & target role.
 */
export async function studyPlan(req, res) {
  const { weakTopics = [], targetRole = "Software Engineer", hoursPerDay = 2, goal = "" } = req.body;

  const systemInstruction = [
    "You are PrepMate's placement study planner for college students.",
    "Create a realistic, actionable 7-day study plan tailored to the student's weak topics and available daily hours.",
    "Never guarantee job offers or placement outcomes.",
    "Format clearly with Day 1 through Day 7, key topics, and practice milestones.",
  ].join("\n");

  const prompt = [
    `Target role: ${targetRole}`,
    `Available study time: ${hoursPerDay} hours/day`,
    weakTopics.length ? `Weak topics to prioritize: ${weakTopics.join(", ")}` : "",
    goal ? `Student goal: ${goal}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const reply = await generateWithGemini({
    systemInstruction,
    prompt,
    userId: req.user.id,
    feature: "study_plan",
    title: `Study Plan: ${targetRole}`,
  });

  return res.json({ reply });
}

/**
 * GET /api/v1/ai/conversations
 */
export async function listConversations(req, res) {
  const { data, error } = await supabaseAdmin
    .from("ai_conversations")
    .select("id, feature, title, created_at, updated_at")
    .eq("user_id", req.user.id)
    .order("updated_at", { ascending: false })
    .limit(20);

  if (error) {
    throw new HttpError(500, "Could not load AI conversations.", { code: "DB_ERROR" });
  }
  return res.json(data ?? []);
}

/**
 * GET /api/v1/ai/conversations/:id
 */
export async function getConversation(req, res) {
  const { id } = req.params;
  if (!isUuid(id)) {
    throw new HttpError(404, "Conversation not found.", { code: "NOT_FOUND" });
  }

  const { data: conv, error } = await supabaseAdmin
    .from("ai_conversations")
    .select("*")
    .eq("id", id)
    .eq("user_id", req.user.id)
    .maybeSingle();

  if (error || !conv) {
    throw new HttpError(404, "Conversation not found.", { code: "NOT_FOUND" });
  }

  const { data: messages } = await supabaseAdmin
    .from("ai_messages")
    .select("id, role, message, created_at")
    .eq("conversation_id", conv.id)
    .eq("user_id", req.user.id)
    .order("created_at", { ascending: true });

  return res.json({
    ...conv,
    messages: messages ?? [],
  });
}
