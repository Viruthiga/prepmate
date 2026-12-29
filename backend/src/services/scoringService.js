import { mapAdminQuestion } from "../utils/mappers.js";

export function percent(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

/**
 * Server-side grading engine for mock tests.
 * Supports per-question marks and optional negative marking.
 * Returns both legacy frontend fields (total, attempted, correct, scorePercent, accuracyPercent, review)
 * and extended marks breakdown (marksObtained, totalMarks, incorrect, unanswered, negativeMarks).
 */
export function gradeTestSubmission({ orderedItems, answersByKey, negativeMarks = 0 }) {
  const penalty = Math.max(0, Number(negativeMarks) || 0);
  let totalMarks = 0;
  let marksObtained = 0;
  let attempted = 0;
  let correct = 0;
  let incorrect = 0;

  const answerRows = [];
  const review = orderedItems.map(({ question, marks }) => {
    const qMarks = Number(marks ?? question.marks ?? 1);
    totalMarks += qMarks;

    const rawSelection =
      answersByKey[question.slug] !== undefined
        ? answersByKey[question.slug]
        : answersByKey[question.id];
    const hasAnswer = rawSelection !== undefined && rawSelection !== null && rawSelection !== "";
    const selected = hasAnswer ? Number(rawSelection) : null;
    const validSelection =
      selected !== null &&
      Number.isInteger(selected) &&
      selected >= 0 &&
      selected < (question.options?.length ?? 0)
        ? selected
        : null;

    let isCorrect = false;
    let awarded = 0;

    if (validSelection !== null) {
      attempted += 1;
      isCorrect = validSelection === question.correct_answer;
      if (isCorrect) {
        correct += 1;
        awarded = qMarks;
      } else {
        incorrect += 1;
        awarded = penalty > 0 ? -penalty : 0;
      }
      marksObtained += awarded;
    }

    answerRows.push({
      question_id: question.id,
      selected_option: validSelection,
      is_correct: isCorrect,
      marks_awarded: awarded,
    });

    return {
      question: mapAdminQuestion(question),
      selected: validSelection,
      correct: isCorrect,
      marksAwarded: awarded,
    };
  });

  const total = orderedItems.length;
  const unanswered = total - attempted;
  const clampedMarks = Math.max(0, Number(marksObtained.toFixed(2)));
  const scorePercent = totalMarks > 0 ? percent(clampedMarks, totalMarks) : percent(correct, total);
  const accuracyPercent = percent(correct, attempted);

  return {
    total,
    attempted,
    correct,
    incorrect,
    unanswered,
    totalMarks: Number(totalMarks.toFixed(2)),
    marksObtained: clampedMarks,
    negativeMarks: penalty,
    scorePercent,
    accuracyPercent,
    review,
    answerRows,
  };
}
