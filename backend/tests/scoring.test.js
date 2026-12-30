import test from "node:test";
import assert from "node:assert/strict";
import { gradeTestSubmission, percent } from "../src/services/scoringService.js";

test("percent handles zero denominator safely", () => {
  assert.equal(percent(5, 0), 0);
  assert.equal(percent(3, 4), 75);
});

test("gradeTestSubmission calculates marks, negative marking, and accuracy", () => {
  const orderedItems = [
    {
      marks: 2,
      question: {
        id: "uuid-1",
        slug: "q-1",
        question_text: "2 + 2?",
        options: ["3", "4", "5", "6"],
        correct_answer: 1,
        explanation: "2 + 2 = 4",
        category: "quantitative",
        topic: "Arithmetic",
        difficulty: "easy",
        marks: 2,
      },
    },
    {
      marks: 2,
      question: {
        id: "uuid-2",
        slug: "q-2",
        question_text: "3 * 3?",
        options: ["6", "9", "12", "15"],
        correct_answer: 1,
        explanation: "3 * 3 = 9",
        category: "quantitative",
        topic: "Arithmetic",
        difficulty: "easy",
        marks: 2,
      },
    },
    {
      marks: 2,
      question: {
        id: "uuid-3",
        slug: "q-3",
        question_text: "10 - 3?",
        options: ["5", "6", "7", "8"],
        correct_answer: 2,
        explanation: "10 - 3 = 7",
        category: "quantitative",
        topic: "Arithmetic",
        difficulty: "easy",
        marks: 2,
      },
    },
  ];

  const result = gradeTestSubmission({
    orderedItems,
    answersByKey: {
      "q-1": 1, // correct (+2)
      "q-2": 0, // incorrect (-0.5)
      // q-3 unanswered (0)
    },
    negativeMarks: 0.5,
  });

  assert.equal(result.total, 3);
  assert.equal(result.attempted, 2);
  assert.equal(result.correct, 1);
  assert.equal(result.incorrect, 1);
  assert.equal(result.unanswered, 1);
  assert.equal(result.totalMarks, 6);
  assert.equal(result.marksObtained, 1.5);
  assert.equal(result.scorePercent, 25);
  assert.equal(result.accuracyPercent, 50);
  assert.equal(result.answerRows.length, 3);
  assert.equal(result.answerRows[2].selected_option, null);
});

test("gradeTestSubmission clamps negative total marks to zero and ignores out-of-range options", () => {
  const orderedItems = [
    {
      marks: 1,
      question: {
        id: "uuid-1",
        slug: "q-1",
        question_text: "Sample?",
        options: ["A", "B"],
        correct_answer: 0,
        explanation: "A",
        category: "logical",
        topic: "Logic",
        difficulty: "easy",
        marks: 1,
      },
    },
  ];

  const wrong = gradeTestSubmission({
    orderedItems,
    answersByKey: { "q-1": 1 },
    negativeMarks: 2,
  });
  assert.equal(wrong.marksObtained, 0);

  const outOfRange = gradeTestSubmission({
    orderedItems,
    answersByKey: { "q-1": 99 },
    negativeMarks: 0,
  });
  assert.equal(outOfRange.attempted, 0);
  assert.equal(outOfRange.unanswered, 1);
});
