import { buildDashboardMetrics } from "@/lib/progress";

it("adds up practice and recommends the weakest topics first", () => {
  const metrics = buildDashboardMetrics({
    topicStats: [
      { topic: "Percentages", category: "quantitative", solved: 80, correct: 72 },
      { topic: "Syllogisms", category: "logical", solved: 20, correct: 8 },
    ],
    testResults: Array.from({ length: 5 }, (_, id) => ({ id })),
  });
  expect(metrics).toMatchObject({ questionsSolved: 100, testsCompleted: 5, averageAccuracy: 80 });
  expect(metrics.overallProgress).toBe(50);
  expect(metrics.recommendedTopics.map((item) => item.topic)).toEqual([
    "Syllogisms",
    "Percentages",
  ]);
});
