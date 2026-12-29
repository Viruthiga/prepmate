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
