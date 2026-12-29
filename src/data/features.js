import {
  Building2,
  ClipboardList,
  FileText,
  LayoutDashboard,
  MessagesSquare,
  PencilLine,
} from "lucide-react";

export const features = [
  {
    to: "/aptitude",
    icon: PencilLine,
    title: "Aptitude practice",
    summary: "Quantitative, logical, verbal and data questions with a worked explanation for each.",
    points: [
      "Filter by area, difficulty and topic",
      "Timer you can pause or reset",
      "Explanation after every answer",
    ],
    action: "Practise aptitude",
  },
  {
    to: "/mock-tests",
    icon: ClipboardList,
    title: "Mock tests",
    summary: "Timed tests with a question palette, just like the real screening round.",
    points: [
      "Mark questions to review later",
      "Submits by itself when time runs out",
      "Score, accuracy and full review",
    ],
    action: "Take a mock test",
  },
  {
    to: "/companies",
    icon: Building2,
    title: "Company preparation",
    summary: "Rounds, roles and practice for TCS, Infosys, Wipro, Accenture and Cognizant.",
    points: [
      "Hiring rounds explained",
      "Aptitude, technical and HR questions",
      "A practice mock for each company",
    ],
    action: "Choose a company",
  },
  {
    to: "/interview",
    icon: MessagesSquare,
    title: "Interview preparation",
    summary: "Technical, HR and programming questions with model answers and tips.",
    points: ["Browse by topic", "Code solutions with complexity", "Save questions for revision"],
    action: "Prepare for interviews",
  },
  {
    to: "/resume",
    icon: FileText,
    title: "Resume builder",
    summary: "Fill in your details once and see a finished resume as you type.",
    points: ["Three professional templates", "Live A4 preview", "Download as PDF"],
    action: "Build your resume",
  },
  {
    to: "/dashboard",
    icon: LayoutDashboard,
    title: "Student dashboard",
    summary: "Your progress, accuracy and weakest topics together in one place.",
    points: ["Overall preparation progress", "Daily challenge", "Topics to work on next"],
    action: "Open your dashboard",
  },
];
