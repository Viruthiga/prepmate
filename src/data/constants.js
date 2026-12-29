// App configuration shared by every screen. This is not sample data.
import { BookOpenText, Brain, Calculator, ChartColumn, Code } from "lucide-react";

export const QUESTION_CATEGORIES = [
  { id: "quantitative", label: "Quantitative aptitude", short: "Quantitative", icon: Calculator },
  { id: "logical", label: "Logical reasoning", short: "Logical", icon: Brain },
  { id: "verbal", label: "Verbal ability", short: "Verbal", icon: BookOpenText },
  { id: "data-interpretation", label: "Data interpretation", short: "Data", icon: ChartColumn },
];

export const TECHNICAL_CATEGORY = {
  id: "technical",
  label: "Technical",
  short: "Technical",
  icon: Code,
};

export const ALL_CATEGORIES = [...QUESTION_CATEGORIES, TECHNICAL_CATEGORY];

export const DIFFICULTIES = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
];

export const TEST_CATEGORIES = [
  { id: "aptitude", label: "Aptitude" },
  { id: "technical", label: "Technical" },
  { id: "company", label: "Company" },
  { id: "full-length", label: "Full length" },
];

export const INTERVIEW_TYPES = [
  { id: "technical", label: "Technical interview" },
  { id: "hr", label: "HR interview" },
  { id: "programming", label: "Programming interview" },
];

export const DEGREES = [
  "B.E.",
  "B.Tech",
  "B.Sc.",
  "BCA",
  "MCA",
  "M.Sc.",
  "M.E.",
  "M.Tech",
  "MBA",
  "Other",
];

/** Targets behind the dashboard's preparation progress. */
export const PREPARATION_GOALS = { questions: 200, tests: 10 };

export function categoryLabel(id) {
  return ALL_CATEGORIES.find((category) => category.id === id)?.label ?? id;
}

export function labelFor(list, id) {
  return list.find((item) => item.id === id)?.label ?? id;
}
