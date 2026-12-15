import {
  createThread,
  markThreadRead,
  postThread,
  type ConversationScope,
  type MessageWorkspace,
} from "./message-state.ts";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning.ts";
import {
  beginResourceUpload,
  createDocumentVersion,
  lessonResources,
  pinResourceVersion,
  resolveResourceUpload,
  type ResourceState,
} from "./resource-state.ts";

/** Original instructional material for the fictional AI & Digital Skills class.
 * Existing published records, private conversations and learner work are retained. */
const discussions = [
  {
    title: "Where do you encounter AI?",
    prompt:
      "Think of an everyday tool that uses AI. What does it help you do, and what would you still verify yourself?",
    example: "I use a writing assistant to organize ideas, but I check names and dates before sharing anything.",
  },
  {
    title: "Evaluating AI-generated information",
    prompt: "Share a strategy for checking an AI-generated claim. Explain how you would select an independent source.",
    example: "I would look for the original publisher and compare the claim with a second independent source.",
  },
  {
    title: "Digital productivity and privacy",
    prompt:
      "Which routine task could you simplify with a digital tool? What personal information should stay out of it?",
  },
];

/** The pilot Class's seeded discussions: its seeded instructor's prompts and an example learner reply. */
export function seedPilotDiscussions(workspace: MessageWorkspace): MessageWorkspace {
  const scope: ConversationScope = { classId: pilotClass.id, instructorId: "teacher", learnerIds: ["dashboard"] };
  const instructor = { role: "instructor", id: "teacher" } as const;
  const learner = { role: "learner", id: "dashboard" } as const;
  let next = workspace;
  for (const item of discussions) {
    if (
      next.threads.some(
        (thread) =>
          thread.classId === pilotClass.id && thread.kind === "class_discussion" && thread.subject === item.title,
      )
    )
      continue;
    next = createThread(next, scope, instructor, "class_discussion", item.title, item.prompt);
    const id = next.threads.at(-1)!.id;
    if (item.example) next = postThread(next, scope, learner, id, item.example);
    next = markThreadRead(next, scope, learner, id);
    next = markThreadRead(next, scope, instructor, id);
  }
  return next;
}

const materials = [
  {
    lesson: "intro",
    title: "AI foundations quick reference",
    body: "Identify the task, choose an appropriate tool, and verify the output. AI can produce plausible errors. Keep passwords, financial account details and private records out of public tools.",
  },
  {
    lesson: "practice",
    title: "Prompt writing worksheet",
    body: "Write your goal, relevant context, requested output and constraints. Compare two prompt versions. Verify a specific claim against an independent source before using the result.",
  },
  {
    lesson: "apply",
    title: "Digital productivity checklist",
    body: "Choose a repetitive task. List the steps, identify sensitive information, select a suitable tool and review the result before saving or sharing it.",
  },
  {
    lesson: "review",
    title: "Practical AI reflection guide",
    body: "Describe your task, the prompt or tool you used, the evidence you checked, the limitations you found and one change you would make next time.",
  },
];

export function seedPilotResources(resources: ResourceState): ResourceState {
  let next = resources;
  for (const item of materials) {
    if (lessonResources(next, item.lesson).some((row) => row.title === item.title)) continue;
    next = beginResourceUpload(next, "community", item.title, item.body);
    const upload = next.uploads.at(-1)!;
    next = resolveResourceUpload(next, "community", upload.id, "verified");
    next = createDocumentVersion(next, "community", upload.id, null, 0);
    const document = next.documents.at(-1)!;
    next = pinResourceVersion(next, "community", item.lesson, document.id, document.versions[0]!.id);
  }
  return next;
}

export const pilotKnowledgeChecks: Record<
  string,
  { question: string; options: string[]; correct: number; explanation: string }
> = {
  intro: {
    question: "What should you do before relying on an AI-generated factual answer?",
    options: ["Trust it if it sounds confident", "Verify it with a reliable source", "Share it immediately"],
    correct: 1,
    explanation: "A confident answer can still be wrong. Independent evidence helps establish whether it is accurate.",
  },
  practice: {
    question: "Which prompt is most likely to produce a useful response?",
    options: ["Help me", "Do anything you want", "Summarize these three points for a beginner in five sentences"],
    correct: 2,
    explanation: "A specific goal, audience and output format give the tool clearer direction.",
  },
  apply: {
    question: "What information should you avoid entering into a public AI tool?",
    options: ["Private account credentials", "A fictional example", "A general question"],
    correct: 0,
    explanation:
      "Keep sensitive account and personal information private unless an appropriate approved process exists.",
  },
  review: {
    question: "What is the best final step before using an AI-assisted document?",
    options: ["Publish without review", "Check the facts, privacy and suitability", "Assume longer answers are better"],
    correct: 1,
    explanation: "Review the result against your goal and verify its factual accuracy before sharing it.",
  },
};
