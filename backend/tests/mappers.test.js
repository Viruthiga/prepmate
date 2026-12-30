import test from "node:test";
import assert from "node:assert/strict";
import {
  mapAdminQuestion,
  mapProfile,
  mapPublicQuestion,
  mapResumeRow,
} from "../src/utils/mappers.js";

test("mapPublicQuestion never leaks correct_answer or explanation", () => {
  const row = {
    id: "11111111-1111-1111-1111-111111111111",
    slug: "q-sample",
    category: "quantitative",
    topic: "Percentages",
    difficulty: "medium",
    question_text: "What is 10% of 200?",
    options: ["10", "20", "30", "40"],
    correct_answer: 1,
    explanation: "0.10 * 200 = 20",
    marks: 1,
    company_slugs: ["tcs"],
    is_illustrative: true,
    is_active: true,
  };

  const pub = mapPublicQuestion(row);
  assert.equal(pub.id, "q-sample");
  assert.equal("answer" in pub, false);
  assert.equal("correct_answer" in pub, false);
  assert.equal("explanation" in pub, false);

  const admin = mapAdminQuestion(row);
  assert.equal(admin.answer, 1);
  assert.equal(admin.explanation, "0.10 * 200 = 20");
});

test("mapProfile maps snake_case database columns to frontend shape", () => {
  const mapped = mapProfile({
    id: "user-1",
    role: "student",
    full_name: "Asha",
    email: "asha@example.edu",
    college_name: "Anna University",
    degree: "B.E.",
    department: "CSE",
    graduation_year: 2026,
    phone: "9876543210",
    avatar_url: null,
    status: "active",
  });

  assert.equal(mapped.fullName, "Asha");
  assert.equal(mapped.college, "Anna University");
  assert.equal(mapped.graduationYear, 2026);
  assert.equal(mapped.phone, "9876543210");
});

test("mapResumeRow defaults missing sections cleanly", () => {
  const mapped = mapResumeRow({
    id: "res-1",
    title: "Placement Resume",
    template_name: "classic",
    resume_data: { personal: { fullName: "Asha" } },
  });

  assert.equal(mapped.template, "classic");
  assert.equal(mapped.personal.fullName, "Asha");
  assert.deepEqual(mapped.education, []);
  assert.deepEqual(mapped.skills, []);
  assert.deepEqual(mapped.languages, []);
});
