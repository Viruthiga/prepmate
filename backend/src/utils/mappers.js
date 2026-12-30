/**
 * Maps PostgreSQL rows (snake_case) to the exact JSON shapes expected by the PrepMate frontend.
 */

export function mapProfile(row) {
  if (!row) return null;
  return {
    id: row.id,
    role: row.role,
    fullName: row.full_name,
    email: row.email,
    college: row.college_name,
    collegeName: row.college_name,
    degree: row.degree,
    department: row.department ?? "",
    graduationYear: row.graduation_year,
    phone: row.phone ?? "",
    avatarUrl: row.avatar_url ?? null,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapPublicQuestion(row) {
  return {
    id: row.slug || row.id,
    uuid: row.id,
    category: row.category,
    topic: row.topic,
    difficulty: row.difficulty,
    text: row.question_text,
    options: row.options ?? [],
    marks: Number(row.marks ?? 1),
    companies: row.company_slugs ?? [],
    ...(row.data_table ? { table: row.data_table } : {}),
    isIllustrative: row.is_illustrative ?? true,
    isActive: row.is_active ?? true,
  };
}

export function mapAdminQuestion(row) {
  return {
    ...mapPublicQuestion(row),
    answer: row.correct_answer,
    explanation: row.explanation,
  };
}

export function mapCompany(row) {
  return {
    id: row.slug || row.id,
    uuid: row.id,
    name: row.name,
    fullName: row.full_name || row.name,
    headquarters: row.headquarters || "",
    founded: row.founded,
    summary: row.description,
    description: row.description,
    rounds: row.selection_process ?? [],
    roles: row.roles ?? [],
    skills: row.skills ?? [],
    focus: row.focus_topics ?? [],
    logoUrl: row.logo_url ?? null,
    website: row.website ?? "",
    isActive: row.is_active ?? true,
  };
}

export function mapTestSummary(row, companySlug = null) {
  return {
    id: row.slug || row.id,
    uuid: row.id,
    title: row.title,
    category: row.category,
    ...(companySlug ? { companyId: companySlug } : {}),
    companyUuid: row.company_id ?? null,
    difficulty: row.difficulty ?? "medium",
    description: row.description,
    durationMinutes: row.duration_minutes,
    negativeMarks: Number(row.negative_marks ?? 0),
    questionCount: row.total_questions ?? 0,
    totalMarks: Number(row.total_marks ?? row.total_questions ?? 0),
    isActive: row.is_active ?? true,
  };
}

export function mapInterviewQuestion(row) {
  return {
    id: row.slug || row.id,
    uuid: row.id,
    type: row.category,
    category: row.category,
    topic: row.topic,
    difficulty: row.difficulty,
    question: row.question,
    answer: row.sample_answer,
    ...(row.code_snippet ? { code: row.code_snippet } : {}),
    tips: row.tips ?? [],
    companies: row.company_slugs ?? [],
    isIllustrative: row.is_illustrative ?? true,
  };
}

export function mapResumeRow(row) {
  if (!row) return null;
  const data = row.resume_data ?? {};
  return {
    id: row.id,
    title: row.title,
    template: row.template_name || data.template || "modern",
    personal: data.personal ?? {
      fullName: "",
      headline: "",
      email: "",
      phone: "",
      location: "",
      linkedin: "",
      github: "",
      summary: "",
    },
    education: data.education ?? [],
    skills: data.skills ?? [],
    projects: data.projects ?? [],
    experience: data.experience ?? [],
    certifications: data.certifications ?? [],
    achievements: data.achievements ?? [],
    languages: data.languages ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
