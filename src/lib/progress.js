import { PREPARATION_GOALS, QUESTION_CATEGORIES } from "@/data/constants";
import { percent } from "./scoring";

const sum = (items, key) => items.reduce((total, item) => total + item[key], 0);

/** Turns the raw numbers from the backend into what the dashboard shows. */
export function buildDashboardMetrics({ topicStats, testResults }) {
  const solved = sum(topicStats, "solved");
  const correct = sum(topicStats, "correct");
  const questionShare = Math.min(solved / PREPARATION_GOALS.questions, 1);
  const testShare = Math.min(testResults.length / PREPARATION_GOALS.tests, 1);

  return {
    questionsSolved: solved,
    testsCompleted: testResults.length,
    averageAccuracy: percent(correct, solved),
    // Questions count for 60% of preparation progress and mock tests for 40%.
    overallProgress: Math.round(questionShare * 60 + testShare * 40),
    categoryAccuracy: QUESTION_CATEGORIES.map((category) => {
      const topics = topicStats.filter((item) => item.category === category.id);
      return {
        id: category.id,
        label: category.short,
        accuracy: percent(sum(topics, "correct"), sum(topics, "solved")),
      };
    }),
    recommendedTopics: topicStats
      .filter((item) => item.solved > 0)
      .map((item) => ({ ...item, accuracy: percent(item.correct, item.solved) }))
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 3),
  };
}
