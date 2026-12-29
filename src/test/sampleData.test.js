import { sampleCompanies } from "@/data/sample/companies";
import { sampleQuestions } from "@/data/sample/questions";
import { sampleTests } from "@/data/sample/tests";

it("gives every company a mock test and every test real questions", () => {
  const ids = new Set(sampleQuestions.map((question) => question.id));
  for (const test of sampleTests) {
    expect(test.questionIds.filter((id) => !ids.has(id))).toEqual([]);
    expect(new Set(test.questionIds).size).toBe(test.questionIds.length);
  }
  for (const company of sampleCompanies) {
    expect(sampleTests.some((test) => test.companyId === company.id)).toBe(true);
  }
});
