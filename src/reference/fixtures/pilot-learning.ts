export const pilotLessons = [
  { id: "intro", title: "Introduction to AI", detail: "Session 1" },
  { id: "practice", title: "Working with AI", detail: "Session 2" },
  { id: "apply", title: "Digital productivity", detail: "Session 3" },
  { id: "review", title: "Putting it into practice", detail: "Session 4" },
];

export const pilotClass = {
  id: "digital",
  title: "AI & Digital Skills",
  description: "Four-session community learning program",
  instructor: { id: "teacher", name: "Jordan Williams", detail: "Lead instructor" },
  dates: "Dec 7–21",
  delivery: "Facilitated",
};

/** Original instructional examples for the fictional pilot, not a publisher transcript. */
export const pilotLessonContent: Record<string, { introduction: string; objectives: string[]; practice: string }> = {
  intro: {
    introduction:
      "Artificial intelligence tools can generate text and identify patterns, but their outputs can be incomplete or incorrect.",
    objectives: ["Recognize common AI uses", "Distinguish a generated answer from verified information"],
    practice: "Ask an AI tool to explain a familiar topic. Compare the answer with a trusted source.",
  },
  practice: {
    introduction:
      "Give an AI tool a clear goal, useful context and a specific request. Review its answer before relying on it.",
    objectives: ["Write a clear prompt", "Evaluate the response against an independent source"],
    practice: "Draft two prompts for the same task. Compare specificity, accuracy and usefulness of the responses.",
  },
  apply: {
    introduction:
      "Use digital tools to organize information and reduce routine work while keeping sensitive data private.",
    objectives: ["Choose an appropriate digital tool", "Identify information that should not be shared"],
    practice: "Create a simple checklist for a recurring task. Review it for accuracy and privacy.",
  },
  review: {
    introduction:
      "Apply the habits you have practiced: set a goal, choose an appropriate tool, verify the output and reflect on the result.",
    objectives: ["Combine prompting and verification", "Explain how you would improve your workflow"],
    practice: "Select a real everyday task and document your approach without sharing private information.",
  },
};
