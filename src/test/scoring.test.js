import { gradeTest } from "@/lib/scoring";

const questions = [
  { id: "a", answer: 1 },
  { id: "b", answer: 0 },
  { id: "c", answer: 3 },
  { id: "d", answer: 2 },
];

it("scores correct answers, measures accuracy on attempted ones and keeps skipped ones apart", () => {
  const result = gradeTest(questions, { a: 1, b: 2 });
  expect(result).toMatchObject({
    total: 4,
    attempted: 2,
    correct: 1,
    scorePercent: 25,
    accuracyPercent: 50,
  });
  expect(result.review[2]).toMatchObject({ selected: null, correct: false });
});
