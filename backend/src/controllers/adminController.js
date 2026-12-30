import crypto from "node:crypto";
import { supabaseAdmin } from "../config/supabase.js";
import {
  mapAdminQuestion,
  mapCompany,
  mapInterviewQuestion,
  mapProfile,
} from "../utils/mappers.js";
import { HttpError, isUuid, sendNoContent } from "../utils/response.js";

function makeSlug(prefix, text = "") {
  const clean = String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
  const suffix = crypto.randomBytes(3).toString("hex");
  return `${prefix}-${clean || "item"}-${suffix}`;
}

async function resolveQuestionUuid(identifier) {
  const column = isUuid(identifier) ? "id" : "slug";
  const { data } = await supabaseAdmin
    .from("questions")
    .select("id")
    .eq(column, identifier)
    .maybeSingle();
  return data?.id ?? null;
}

async function resolveTestRow(identifier) {
  const column = isUuid(identifier) ? "id" : "slug";
  const { data } = await supabaseAdmin
    .from("tests")
    .select("*")
    .eq(column, identifier)
    .maybeSingle();
  return data ?? null;
}

async function syncTestQuestions(testId, questionIdentifiers = []) {
  await supabaseAdmin.from("test_questions").delete().eq("test_id", testId);

  const uniqueKeys = [...new Set(questionIdentifiers.filter(Boolean))];
  const rows = [];
  let totalMarks = 0;

  for (let i = 0; i < uniqueKeys.length; i += 1) {
    const key = uniqueKeys[i];
    const column = isUuid(key) ? "id" : "slug";
    const { data: q } = await supabaseAdmin
      .from("questions")
      .select("id, marks")
      .eq(column, key)
      .maybeSingle();
    if (!q) continue;
    const qMarks = Number(q.marks ?? 1);
    totalMarks += qMarks;
    rows.push({
      test_id: testId,
      question_id: q.id,
      question_order: rows.length,
      marks: qMarks,
    });
  }

  if (rows.length > 0) {
    await supabaseAdmin.from("test_questions").insert(rows);
  }

  await supabaseAdmin
    .from("tests")
    .update({ total_questions: rows.length, total_marks: totalMarks })
    .eq("id", testId);
}

// =============================================================================
// SUMMARY
// =============================================================================

export async function getSummary(_req, res) {
  const [studentsRes, questionsRes, testsRes, companiesRes, attemptsRes, profilesRes] =
    await Promise.all([
      supabaseAdmin
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "student"),
      supabaseAdmin.from("questions").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("tests").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("companies").select("id", { count: "exact", head: true }),
      supabaseAdmin
        .from("test_attempts")
        .select("id", { count: "exact", head: true })
        .eq("status", "submitted"),
      supabaseAdmin
        .from("profiles")
        .select("created_at")
        .eq("role", "student")
        .order("created_at", { ascending: true }),
    ]);

  const monthFmt = new Intl.DateTimeFormat("en-IN", { month: "short", year: "2-digit" });
  const buckets = new Map();
  for (const row of profilesRes.data ?? []) {
    const label = monthFmt.format(new Date(row.created_at));
    buckets.set(label, (buckets.get(label) ?? 0) + 1);
  }

  return res.json({
    totalStudents: studentsRes.count ?? 0,
    totalQuestions: questionsRes.count ?? 0,
    totalTests: testsRes.count ?? 0,
    totalCompanies: companiesRes.count ?? 0,
    totalAttempts: attemptsRes.count ?? 0,
    registrations: [...buckets.entries()].map(([month, count]) => ({ month, count })),
  });
}

// =============================================================================
// USERS
// =============================================================================

export async function listUsers(_req, res) {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("*")
    .eq("role", "student")
    .order("created_at", { ascending: false });

  if (error) throw new HttpError(500, "Could not load students.", { code: "DB_ERROR" });
  return res.json((data ?? []).map(mapProfile));
}

export async function updateUser(req, res) {
  const { id } = req.params;
  if (!isUuid(id)) throw new HttpError(404, "Student not found.", { code: "NOT_FOUND" });

  const updates = {};
  if (req.body.status !== undefined) updates.status = req.body.status;
  if (req.body.fullName !== undefined) updates.full_name = req.body.fullName.trim();
  if (req.body.college !== undefined) updates.college_name = req.body.college.trim();
  if (req.body.degree !== undefined) updates.degree = req.body.degree.trim();
  if (req.body.graduationYear !== undefined) updates.graduation_year = Number(req.body.graduationYear);

  const { data, error } = await supabaseAdmin
    .from("profiles")
    .update(updates)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error || !data) throw new HttpError(404, "Student not found.", { code: "NOT_FOUND" });
  return res.json(mapProfile(data));
}

export async function deleteUser(req, res) {
  const { id } = req.params;
  if (!isUuid(id)) throw new HttpError(404, "Student not found.", { code: "NOT_FOUND" });
  if (id === req.user.id) {
    throw new HttpError(400, "Administrators cannot delete their own active account.", {
      code: "CANNOT_DELETE_SELF",
    });
  }

  const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
  if (error) {
    throw new HttpError(400, error.message || "Could not delete student account.", {
      code: "DELETE_FAILED",
    });
  }
  return sendNoContent(res);
}

// =============================================================================
// QUESTIONS
// =============================================================================

export async function listQuestions(_req, res) {
  const { data, error } = await supabaseAdmin
    .from("questions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new HttpError(500, "Could not load questions.", { code: "DB_ERROR" });
  return res.json((data ?? []).map(mapAdminQuestion));
}

export async function createQuestion(req, res) {
  const body = req.body;
  const slug = makeSlug(body.category?.slice(0, 4) || "q", body.topic);

  const { data, error } = await supabaseAdmin
    .from("questions")
    .insert({
      slug,
      question_text: body.text.trim(),
      options: body.options,
      correct_answer: Number(body.answer),
      explanation: body.explanation.trim(),
      category: body.category,
      topic: body.topic.trim(),
      difficulty: body.difficulty,
      marks: Number(body.marks ?? 1),
      company_slugs: Array.isArray(body.companies) ? body.companies : [],
      data_table: body.table ?? null,
      is_illustrative: body.isIllustrative ?? true,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new HttpError(400, error?.message || "Could not create question.", {
      code: "CREATE_FAILED",
    });
  }
  return res.status(201).json(mapAdminQuestion(data));
}

export async function bulkImportQuestions(req, res) {
  const items = req.body.questions ?? [];
  const rows = items.map((body) => ({
    slug: makeSlug("q", body.topic),
    question_text: body.text.trim(),
    options: body.options,
    correct_answer: Number(body.answer),
    explanation: body.explanation.trim(),
    category: body.category,
    topic: body.topic.trim(),
    difficulty: body.difficulty,
    marks: Number(body.marks ?? 1),
    company_slugs: body.companies ?? [],
    data_table: body.table ?? null,
    is_illustrative: body.isIllustrative ?? true,
    is_active: true,
  }));

  const { data, error } = await supabaseAdmin.from("questions").insert(rows).select("*");
  if (error) {
    throw new HttpError(400, error.message || "Could not bulk import questions.", {
      code: "BULK_IMPORT_FAILED",
    });
  }

  return res.status(201).json({
    importedCount: (data ?? []).length,
    questions: (data ?? []).map(mapAdminQuestion),
  });
}

export async function updateQuestion(req, res) {
  const uuid = await resolveQuestionUuid(req.params.id);
  if (!uuid) throw new HttpError(404, "Question not found.", { code: "NOT_FOUND" });

  const body = req.body;
  const updates = {};
  if (body.text !== undefined) updates.question_text = body.text.trim();
  if (body.options !== undefined) updates.options = body.options;
  if (body.answer !== undefined) updates.correct_answer = Number(body.answer);
  if (body.explanation !== undefined) updates.explanation = body.explanation.trim();
  if (body.category !== undefined) updates.category = body.category;
  if (body.topic !== undefined) updates.topic = body.topic.trim();
  if (body.difficulty !== undefined) updates.difficulty = body.difficulty;
  if (body.marks !== undefined) updates.marks = Number(body.marks);
  if (body.companies !== undefined) updates.company_slugs = body.companies;
  if (body.table !== undefined) updates.data_table = body.table;
  if (body.isIllustrative !== undefined) updates.is_illustrative = body.isIllustrative;

  const { data, error } = await supabaseAdmin
    .from("questions")
    .update(updates)
    .eq("id", uuid)
    .select("*")
    .single();

  if (error || !data) {
    throw new HttpError(400, "Could not update question.", { code: "UPDATE_FAILED" });
  }
  return res.json(mapAdminQuestion(data));
}

export async function deleteQuestion(req, res) {
  const uuid = await resolveQuestionUuid(req.params.id);
  if (!uuid) throw new HttpError(404, "Question not found.", { code: "NOT_FOUND" });

  await supabaseAdmin.from("questions").delete().eq("id", uuid);
  return sendNoContent(res);
}

// =============================================================================
// TESTS
// =============================================================================

export async function listTests(_req, res) {
  const [testsRes, linksRes] = await Promise.all([
    supabaseAdmin
      .from("tests")
      .select("*, companies(slug)")
      .order("created_at", { ascending: false }),
    supabaseAdmin
      .from("test_questions")
      .select("test_id, question_order, questions(slug)")
      .order("question_order", { ascending: true }),
  ]);

  if (testsRes.error) throw new HttpError(500, "Could not load tests.", { code: "DB_ERROR" });

  const questionIdsByTest = new Map();
  for (const link of linksRes.data ?? []) {
    const qSlug = link.questions?.slug;
    if (!qSlug) continue;
    if (!questionIdsByTest.has(link.test_id)) questionIdsByTest.set(link.test_id, []);
    questionIdsByTest.get(link.test_id).push(qSlug);
  }

  return res.json(
    (testsRes.data ?? []).map((row) => ({
      id: row.slug,
      uuid: row.id,
      title: row.title,
      category: row.category,
      difficulty: row.difficulty,
      durationMinutes: row.duration_minutes,
      negativeMarks: Number(row.negative_marks ?? 0),
      description: row.description,
      companyId: row.companies?.slug ?? undefined,
      isActive: row.is_active,
      questionIds: questionIdsByTest.get(row.id) ?? [],
    })),
  );
}

export async function createTest(req, res) {
  const body = req.body;
  const slug = makeSlug("test", body.title);

  let companyId = null;
  if (body.companyId) {
    const column = isUuid(body.companyId) ? "id" : "slug";
    const { data: comp } = await supabaseAdmin
      .from("companies")
      .select("id")
      .eq(column, body.companyId)
      .maybeSingle();
    companyId = comp?.id ?? null;
  }

  const { data: test, error } = await supabaseAdmin
    .from("tests")
    .insert({
      slug,
      title: body.title.trim(),
      description: body.description.trim(),
      category: body.category,
      difficulty: body.difficulty,
      company_id: companyId,
      duration_minutes: Number(body.durationMinutes),
      negative_marks: Number(body.negativeMarks ?? 0),
      is_active: body.isActive ?? true,
    })
    .select("*")
    .single();

  if (error || !test) {
    throw new HttpError(400, error?.message || "Could not create mock test.", {
      code: "CREATE_FAILED",
    });
  }

  await syncTestQuestions(test.id, body.questionIds ?? []);

  return res.status(201).json({
    id: test.slug,
    uuid: test.id,
    title: test.title,
    category: test.category,
    difficulty: test.difficulty,
    durationMinutes: test.duration_minutes,
    negativeMarks: Number(test.negative_marks ?? 0),
    description: test.description,
    questionIds: body.questionIds ?? [],
  });
}

export async function updateTest(req, res) {
  const existing = await resolveTestRow(req.params.id);
  if (!existing) throw new HttpError(404, "Mock test not found.", { code: "NOT_FOUND" });

  const body = req.body;
  const updates = {};
  if (body.title !== undefined) updates.title = body.title.trim();
  if (body.description !== undefined) updates.description = body.description.trim();
  if (body.category !== undefined) updates.category = body.category;
  if (body.difficulty !== undefined) updates.difficulty = body.difficulty;
  if (body.durationMinutes !== undefined) updates.duration_minutes = Number(body.durationMinutes);
  if (body.negativeMarks !== undefined) updates.negative_marks = Number(body.negativeMarks);
  if (body.isActive !== undefined) updates.is_active = Boolean(body.isActive);

  const { data: test, error } = await supabaseAdmin
    .from("tests")
    .update(updates)
    .eq("id", existing.id)
    .select("*")
    .single();

  if (error || !test) {
    throw new HttpError(400, "Could not update mock test.", { code: "UPDATE_FAILED" });
  }

  if (Array.isArray(body.questionIds)) {
    await syncTestQuestions(test.id, body.questionIds);
  }

  return res.json({
    id: test.slug,
    uuid: test.id,
    title: test.title,
    category: test.category,
    difficulty: test.difficulty,
    durationMinutes: test.duration_minutes,
    negativeMarks: Number(test.negative_marks ?? 0),
    description: test.description,
    questionIds: body.questionIds ?? [],
  });
}

export async function deleteTest(req, res) {
  const existing = await resolveTestRow(req.params.id);
  if (!existing) throw new HttpError(404, "Mock test not found.", { code: "NOT_FOUND" });

  await supabaseAdmin.from("tests").delete().eq("id", existing.id);
  return sendNoContent(res);
}

// =============================================================================
// COMPANIES
// =============================================================================

export async function createCompany(req, res) {
  const body = req.body;
  const slug = body.slug || makeSlug("comp", body.name).replace(/^comp-/, "");

  const { data, error } = await supabaseAdmin
    .from("companies")
    .insert({
      slug,
      name: body.name.trim(),
      full_name: (body.fullName ?? body.name).trim(),
      headquarters: body.headquarters ?? "",
      founded: body.founded ?? null,
      description: body.description ?? body.summary ?? "",
      selection_process: body.rounds ?? body.selectionProcess ?? [],
      roles: body.roles ?? [],
      skills: body.skills ?? [],
      focus_topics: body.focus ?? body.focusTopics ?? [],
      logo_url: body.logoUrl ?? null,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new HttpError(400, error?.message || "Could not create company.", {
      code: "CREATE_FAILED",
    });
  }
  return res.status(201).json(mapCompany(data));
}

export async function updateCompany(req, res) {
  const column = isUuid(req.params.id) ? "id" : "slug";
  const body = req.body;
  const updates = {};
  if (body.name !== undefined) updates.name = body.name.trim();
  if (body.fullName !== undefined) updates.full_name = body.fullName.trim();
  if (body.headquarters !== undefined) updates.headquarters = body.headquarters;
  if (body.founded !== undefined) updates.founded = body.founded;
  if (body.description !== undefined || body.summary !== undefined) {
    updates.description = body.description ?? body.summary;
  }
  if (body.rounds !== undefined || body.selectionProcess !== undefined) {
    updates.selection_process = body.rounds ?? body.selectionProcess;
  }
  if (body.roles !== undefined) updates.roles = body.roles;
  if (body.skills !== undefined) updates.skills = body.skills;
  if (body.focus !== undefined || body.focusTopics !== undefined) {
    updates.focus_topics = body.focus ?? body.focusTopics;
  }
  if (body.logoUrl !== undefined) updates.logo_url = body.logoUrl;

  const { data, error } = await supabaseAdmin
    .from("companies")
    .update(updates)
    .eq(column, req.params.id)
    .select("*")
    .maybeSingle();

  if (error || !data) throw new HttpError(404, "Company not found.", { code: "NOT_FOUND" });
  return res.json(mapCompany(data));
}

export async function deleteCompany(req, res) {
  const column = isUuid(req.params.id) ? "id" : "slug";
  await supabaseAdmin.from("companies").delete().eq(column, req.params.id);
  return sendNoContent(res);
}

// =============================================================================
// INTERVIEW QUESTIONS
// =============================================================================

export async function createInterviewQuestion(req, res) {
  const body = req.body;
  const slug = makeSlug("int", body.topic);
  const { data, error } = await supabaseAdmin
    .from("interview_questions")
    .insert({
      slug,
      question: body.question.trim(),
      sample_answer: body.answer.trim(),
      code_snippet: body.code ?? null,
      tips: body.tips ?? [],
      category: body.type || body.category,
      topic: body.topic.trim(),
      difficulty: body.difficulty,
      company_slugs: body.companies ?? [],
      is_illustrative: body.isIllustrative ?? true,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new HttpError(400, error?.message || "Could not create interview question.", {
      code: "CREATE_FAILED",
    });
  }
  return res.status(201).json(mapInterviewQuestion(data));
}

export async function updateInterviewQuestion(req, res) {
  const column = isUuid(req.params.id) ? "id" : "slug";
  const body = req.body;
  const updates = {};
  if (body.question !== undefined) updates.question = body.question.trim();
  if (body.answer !== undefined) updates.sample_answer = body.answer.trim();
  if (body.code !== undefined) updates.code_snippet = body.code;
  if (body.tips !== undefined) updates.tips = body.tips;
  if (body.type !== undefined || body.category !== undefined) {
    updates.category = body.type || body.category;
  }
  if (body.topic !== undefined) updates.topic = body.topic.trim();
  if (body.difficulty !== undefined) updates.difficulty = body.difficulty;
  if (body.companies !== undefined) updates.company_slugs = body.companies;

  const { data, error } = await supabaseAdmin
    .from("interview_questions")
    .update(updates)
    .eq(column, req.params.id)
    .select("*")
    .maybeSingle();

  if (error || !data) {
    throw new HttpError(404, "Interview question not found.", { code: "NOT_FOUND" });
  }
  return res.json(mapInterviewQuestion(data));
}

export async function deleteInterviewQuestion(req, res) {
  const column = isUuid(req.params.id) ? "id" : "slug";
  await supabaseAdmin.from("interview_questions").delete().eq(column, req.params.id);
  return sendNoContent(res);
}
