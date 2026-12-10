export const learners = [
  { id: "alex", label: "Alex Morgan", detail: "Grade 10" },
  { id: "jordan", label: "Jordan Lee", detail: "Grade 10" },
  { id: "sam", label: "Sam Rivera", detail: "Grade 10" },
  { id: "maya", label: "Maya Chen", detail: "Grade 10" },
];
export const meetings = [
  { id: "m1", label: "Dec 1", detail: "Source evaluation" },
  { id: "m2", label: "Dec 3", detail: "Fact checking" },
  { id: "m3", label: "Dec 7", detail: "Digital evidence" },
];
/** Demo curriculum associations. Actual resource revisions are resolved from the lesson pins. */
export const assignmentSourceLessons: Readonly<Record<string, readonly string[]>> = {
  a1: ["intro", "practice"],
  a2: ["practice", "intro"],
  a3: ["review", "practice"],
};
export const activities = [
  { id: "a1", label: "Source evaluation", max: 20, detail: "20 points", dueDate: undefined },
  { id: "a2", label: "Fact checking", max: 10, detail: "10 points", dueDate: "2026-12-09" },
  { id: "a3", label: "Evidence reflection", max: 15, detail: "15 points", dueDate: "2026-12-14" },
];
