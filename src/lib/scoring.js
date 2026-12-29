const percent = (part, whole) => (whole === 0 ? 0 : Math.round((part / whole) * 100));

/**
 * Grades a test. One mark for each correct answer and no negative marking.
 * Score is out of all questions; accuracy is out of attempted questions only.
 */
export function gradeTest(questions, answers) {
  const review = questions.map((question) => {
    const selected = answers[question.id] ?? null;
    return { question, selected, correct: selected === question.answer };
  });
  const attempted = review.filter((item) => item.selected !== null).length;
  const correct = review.filter((item) => item.correct).length;
  return {
    total: questions.length,
    attempted,
    correct,
    scorePercent: percent(correct, questions.length),
    accuracyPercent: percent(correct, attempted),
    review,
  };
}

export { percent };
