import type { FormattedContentBlock } from "@becomuna/brentwood";
import { activities, learners } from "../../src/reference/fixtures/pilot-teaching.ts";

export type GradeRevision = {
  revision: number;
  points: string;
  feedback: string;
  released: boolean;
  reason?: string;
  rubricScores?: Record<string, string>;
};
export type AssignmentAttempt = {
  response: string;
  content?: FormattedContentBlock[];
  grades: GradeRevision[];
  revisionRequest: string;
};
export type AssignmentSubmission = {
  /** Plain text of the submitted work. */
  response?: string;
  /** The same work with its formatting. Absent for work saved before formatting existed. */
  content?: FormattedContentBlock[];
  grades: GradeRevision[];
  priorAttempts?: AssignmentAttempt[];
  revisionRequest?: string;
};
export type AssignmentRecord = AssignmentSubmission & {
  rubric?: "evidence-v1";
  otherSubmissions?: Record<string, AssignmentSubmission>;
  id: string;
  title: string;
  /** One-sentence purpose shown before the task. */
  summary?: string;
  instructions: string;
  dueDate?: string;
  revision: number;
  state: "draft" | "published";
  max: number;
};

export const maxResponseLength = 12000;

export function responseText(blocks: readonly FormattedContentBlock[]) {
  return blocks.map((block) => block.text).join("\n\n");
}

/** Work saved as plain text reads and edits as paragraphs. */
export function responseBlocks(
  response = "",
  content?: readonly FormattedContentBlock[],
): readonly FormattedContentBlock[] {
  if (content?.length) return content;
  return response
    .split(/\n{2,}/)
    .filter((text) => text.trim())
    .map((text, index) => ({ id: "block-" + (index + 1), kind: "paragraph" as const, text }));
}

/** Stored formatting is untrusted: keep only known structure, and only when it matches the saved text. */
export function restoreContent(raw: unknown, response: string): FormattedContentBlock[] | undefined {
  let value = raw;
  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw);
    } catch {
      return undefined;
    }
  }
  if (!Array.isArray(value) || !value.length || value.length > 2000) return undefined;
  const blocks: FormattedContentBlock[] = [];
  for (const item of value) {
    if (
      !item ||
      typeof item.text !== "string" ||
      !["paragraph", "heading", "quote", "bulletList", "numberedList"].includes(item.kind)
    )
      return undefined;
    const marks = (Array.isArray(item.marks) ? item.marks : []).flatMap((mark: Record<string, unknown> | null) =>
      mark &&
      Number.isSafeInteger(mark.start) &&
      Number.isSafeInteger(mark.end) &&
      ["strong", "italic", "underline", "link", "mention"].includes(mark.kind as string) &&
      mark.quote === item.text.slice(mark.start as number, mark.end as number)
        ? [
            {
              start: mark.start as number,
              end: mark.end as number,
              quote: mark.quote as string,
              kind: mark.kind as "strong" | "italic" | "underline" | "link" | "mention",
              ...(typeof mark.href === "string" ? { href: mark.href.slice(0, 2000) } : {}),
              ...(typeof mark.mentionId === "string" ? { mentionId: mark.mentionId.slice(0, 120) } : {}),
            },
          ]
        : [],
    );
    blocks.push({
      id: "block-" + (blocks.length + 1),
      kind: item.kind,
      text: item.text,
      ...(marks.length ? { marks } : {}),
    });
  }
  return responseText(blocks).trim() === response.trim() ? blocks : undefined;
}

export function initialAssignments(): AssignmentRecord[] {
  return activities.map((item) => ({
    id: item.id,
    title: item.label,
    summary:
      item.id === "a1"
        ? "Compare two sources and decide which one deserves more trust."
        : item.id === "a2"
          ? "Check a factual claim from an AI-generated answer against original evidence."
          : "Reflect on a practical experience using AI and evaluate how effectively it supported your work.",
    instructions:
      item.id === "a1"
        ? "Evaluate two sources about a current topic in AI. Identify each source's publisher, date, purpose and supporting evidence.\n\nCompare the two sources, explain which is more credible and useful, and justify your conclusion using specific details."
        : item.id === "a2"
          ? "Choose a factual claim from an AI-generated answer. Find the original evidence and compare it with an independent source. Explain what you verified, what remains uncertain and how you would communicate the claim."
          : "Describe your goal and approach, explain how you checked the evidence, identify one limitation and propose a specific improvement.",
    ...(item.id === "a1" || item.id === "a3" ? { rubric: "evidence-v1" as const } : {}),
    ...(item.dueDate ? { dueDate: item.dueDate } : {}),
    revision: 1,
    state: "published",
    max: item.max,
    ...(item.id !== "a3"
      ? {
          response:
            item.id === "a1"
              ? "I compared a research institution's article about AI-generated answers with a commercial product page. The research article explained how its examples were tested, while the product page emphasized benefits without describing its methods.\n\nThe research article was more useful for evaluating accuracy because its evidence could be checked independently. I would still look for a second study before generalizing its findings."
              : "I compared independent sources and checked their evidence.",
        }
      : {}),
    ...(item.id === "a3"
      ? {}
      : {
          otherSubmissions: Object.fromEntries(
            learners.slice(1).map((learner, index) => [
              learner.id,
              {
                response: "I reviewed the publisher and compared the evidence with another source.",
                grades: [
                  {
                    revision: 1,
                    points: item.id === "a1" ? String(17 - index) : index === 1 ? "0" : String(8 - index),
                    feedback: "Reviewed the evidence and reasoning.",
                    released: item.id === "a1",
                    ...(item.id === "a1"
                      ? {
                          rubricScores: {
                            evidence: String(10 - Math.floor(index / 2)),
                            reasoning: String(7 - Math.ceil(index / 2)),
                          },
                        }
                      : {}),
                  },
                ],
              },
            ]),
          ),
        }),
    grades:
      item.id === "a3"
        ? []
        : [
            {
              revision: 1,
              points: item.id === "a1" ? "18" : "9",
              feedback:
                item.id === "a1"
                  ? "You identified the differences between the sources' purposes and explained why independent evidence matters. Strengthen your comparison by citing a specific finding from the research article and identifying a limitation of its evidence."
                  : "Good evidence review.",
              released: item.id === "a1",
              ...(item.id === "a1" ? { rubricScores: { evidence: "11", reasoning: "7" } } : {}),
            },
          ],
  }));
}

export function assignmentSubmission(record: AssignmentRecord, learnerId = "alex"): AssignmentSubmission {
  if (learnerId !== "alex") return record.otherSubmissions?.[learnerId] ?? { grades: [] };
  return {
    ...(record.response ? { response: record.response } : {}),
    ...(record.content ? { content: record.content } : {}),
    grades: record.grades,
    ...(record.priorAttempts?.length ? { priorAttempts: record.priorAttempts } : {}),
    ...(record.revisionRequest ? { revisionRequest: record.revisionRequest } : {}),
  };
}

export function releasedGrade(record: AssignmentRecord, learnerId = "alex") {
  const submission = assignmentSubmission(record, learnerId);
  return [...(submission.priorAttempts ?? []).flatMap((attempt) => attempt.grades), ...submission.grades]
    .filter((grade) => grade.released)
    .at(-1);
}

export function assignmentStatus(record: AssignmentRecord, staff = false, learnerId = "alex") {
  if (record.state === "draft") return "Draft";
  const submission = assignmentSubmission(record, learnerId);
  if (submission.revisionRequest) return "Revision requested";
  if (staff && submission.grades.at(-1) && !submission.grades.at(-1)?.released) return "Finalized · not released";
  if (submission.grades.some((grade) => grade.released)) return "Released";
  if (submission.priorAttempts?.length && submission.response) return "Resubmitted";
  return submission.response ? "Submitted" : "Assigned";
}

/** Published work whose due date has passed without a submission from this learner. Status is unchanged. */
export function assignmentPastDue(record: AssignmentRecord, learnerId: string, today: string) {
  const submission = assignmentSubmission(record, learnerId);
  return (
    record.state === "published" &&
    !!record.dueDate &&
    record.dueDate < today &&
    !submission.response &&
    !submission.grades.some((grade) => grade.released)
  );
}

export function validPoints(value: string, max: number) {
  return /^(?:0|[1-9]\d{0,11})(?:\.\d{1,6})?$/.test(value) && Number(value) <= max;
}

export function submissionAttempt(submission: AssignmentSubmission) {
  return (submission.priorAttempts?.length ?? 0) + 1;
}

// Versioned reusable template. The published assignment pins the template and its maximum.
export function assignmentRubric(record: Pick<AssignmentRecord, "rubric" | "max">) {
  if (record.rubric !== "evidence-v1") return [];
  const evidence = Math.round(record.max * 0.6 * 1e6) / 1e6;
  return [
    { id: "evidence", label: "Evidence", maxPoints: evidence, description: "Uses relevant supporting information." },
    {
      id: "reasoning",
      label: "Reasoning",
      maxPoints: Math.round((record.max - evidence) * 1e6) / 1e6,
      description: "Explains the conclusion clearly.",
    },
  ];
}

export function rubricTotal(record: Pick<AssignmentRecord, "rubric" | "max">, scores: Record<string, string>) {
  const criteria = assignmentRubric(record);
  if (
    !criteria.length ||
    Object.keys(scores).length !== criteria.length ||
    criteria.some((criterion) => !validPoints(scores[criterion.id] ?? "", criterion.maxPoints))
  )
    return null;
  return Math.round(criteria.reduce((sum, criterion) => sum + Number(scores[criterion.id]), 0) * 1e6) / 1e6;
}

function validDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value));
}

export function saveAssignmentDraft(
  records: AssignmentRecord[],
  details: { title: string; instructions: string; dueDate?: string; max: number; rubric?: "evidence-v1" },
  id?: string,
  expectedRevision?: number,
): AssignmentRecord[] {
  if (
    !details.title.trim() ||
    !details.instructions.trim() ||
    !Number.isFinite(details.max) ||
    details.max < 0 ||
    details.max > 10000 ||
    (details.rubric !== undefined && (details.rubric !== "evidence-v1" || !validPoints(String(details.max), 10000))) ||
    (details.dueDate && !validDate(details.dueDate))
  )
    return records;
  const prior = records.find((record) => record.id === id);
  if (id && (!prior || prior.state !== "draft" || prior.revision !== expectedRevision)) return records;
  const record: AssignmentRecord = {
    id: id ?? "a" + (Math.max(0, ...records.map((item) => Number(item.id.slice(1)))) + 1),
    title: details.title.trim().slice(0, 200),
    instructions: details.instructions.trim().slice(0, 12000),
    ...(details.dueDate ? { dueDate: details.dueDate } : {}),
    max: details.max,
    ...(details.rubric ? { rubric: details.rubric } : {}),
    revision: (prior?.revision ?? 0) + 1,
    state: "draft",
    grades: [],
  };
  return prior ? records.map((item) => (item.id === id ? record : item)) : [...records, record];
}

export function publishAssignment(records: AssignmentRecord[], id: string, expectedRevision: number) {
  return changeAssignment(records, id, (record) =>
    record.state === "draft" && record.revision === expectedRevision ? { ...record, state: "published" } : record,
  );
}

// The owning reference workflow supplies the current enrolled learner IDs.
function changeSubmission(
  records: AssignmentRecord[],
  id: string,
  learnerId: string,
  allowedLearners: readonly string[],
  change: (submission: AssignmentSubmission, record: AssignmentRecord) => AssignmentSubmission,
) {
  if (!allowedLearners.includes(learnerId)) return records;
  return changeAssignment(records, id, (record) => {
    if (record.state !== "published") return record;
    const prior = assignmentSubmission(record, learnerId);
    const next = change(prior, record);
    if (next === prior) return record;
    if (learnerId !== "alex") {
      return { ...record, otherSubmissions: { ...record.otherSubmissions, [learnerId]: next } };
    }
    const updated = { ...record, ...next };
    if (!next.revisionRequest) delete updated.revisionRequest;
    if (!next.content) delete updated.content;
    return updated;
  });
}

export function submitAssignment(
  records: AssignmentRecord[],
  id: string,
  response: string,
  learnerId = "alex",
  allowedLearners: readonly string[] = ["alex"],
  expectedAttempt = 1,
  content?: readonly FormattedContentBlock[],
) {
  return changeSubmission(records, id, learnerId, allowedLearners, (submission) => {
    if (submissionAttempt(submission) !== expectedAttempt || !response.trim()) return submission;
    const text = response.trim().slice(0, maxResponseLength);
    const formatted = restoreContent(content, text);
    const work = { response: text, ...(formatted ? { content: formatted } : {}) };
    if (!submission.response) return { ...submission, ...work };
    if (!submission.revisionRequest) return submission;
    return {
      ...work,
      grades: [],
      priorAttempts: [
        ...(submission.priorAttempts ?? []),
        {
          response: submission.response,
          ...(submission.content ? { content: submission.content } : {}),
          grades: submission.grades,
          revisionRequest: submission.revisionRequest,
        },
      ],
    };
  });
}

export function requestAssignmentRevision(
  records: AssignmentRecord[],
  id: string,
  expectedAttempt: number,
  expectedGrade: number,
  reason: string,
  learnerId: string,
  allowedLearners: readonly string[],
) {
  return changeSubmission(records, id, learnerId, allowedLearners, (submission) => {
    const head = submission.grades.at(-1);
    if (
      submissionAttempt(submission) !== expectedAttempt ||
      !submission.response ||
      submission.revisionRequest ||
      submissionAttempt(submission) >= 20 ||
      !head?.released ||
      head.revision !== expectedGrade ||
      !reason.trim()
    )
      return submission;
    return { ...submission, revisionRequest: reason.trim().slice(0, 1000) };
  });
}

export function finalizeAssignmentGrade(
  records: AssignmentRecord[],
  id: string,
  expectedHead: number,
  points: string,
  feedback: string,
  reason = "",
  learnerId = "alex",
  allowedLearners: readonly string[] = ["alex"],
  expectedAttempt = 1,
  rubricScores?: Record<string, string>,
) {
  return changeSubmission(records, id, learnerId, allowedLearners, (submission, record) => {
    if (
      submissionAttempt(submission) !== expectedAttempt ||
      submission.revisionRequest ||
      !submission.response ||
      submission.grades.length !== expectedHead ||
      !validPoints(points, record.max) ||
      (record.rubric
        ? !rubricScores || rubricTotal(record, rubricScores) !== Number(points)
        : rubricScores !== undefined) ||
      (expectedHead > 0 && !reason.trim())
    )
      return submission;
    return {
      ...submission,
      grades: [
        ...submission.grades,
        {
          revision: expectedHead + 1,
          points,
          feedback: feedback.trim().slice(0, 4000),
          released: false,
          ...(rubricScores ? { rubricScores: { ...rubricScores } } : {}),
          ...(reason.trim() ? { reason: reason.trim().slice(0, 1000) } : {}),
        },
      ],
    };
  });
}

export function releaseAssignmentGrade(
  records: AssignmentRecord[],
  id: string,
  revision: number,
  learnerId = "alex",
  allowedLearners: readonly string[] = ["alex"],
  expectedAttempt = 1,
) {
  return changeSubmission(records, id, learnerId, allowedLearners, (submission) => {
    const head = submission.grades.at(-1);
    if (submissionAttempt(submission) !== expectedAttempt || !head || head.revision !== revision || head.released)
      return submission;
    return {
      ...submission,
      grades: submission.grades.map((grade) => (grade === head ? { ...grade, released: true } : grade)),
    };
  });
}

function changeAssignment(
  records: AssignmentRecord[],
  id: string,
  change: (record: AssignmentRecord) => AssignmentRecord,
) {
  const record = records.find((item) => item.id === id);
  if (!record) return records;
  const next = change(record);
  return next === record ? records : records.map((item) => (item.id === id ? next : item));
}

function restoreAttempt(raw: unknown, record: Pick<AssignmentRecord, "max" | "rubric">): AssignmentSubmission {
  if (!raw || typeof raw !== "object") return { grades: [] };
  const value = raw as Partial<AssignmentSubmission>;
  const response = typeof value.response === "string" ? value.response.trim().slice(0, 12000) : "";
  const grades: GradeRevision[] = [];
  if (response && Array.isArray(value.grades)) {
    for (const grade of value.grades) {
      if (
        !grade ||
        grade.revision !== grades.length + 1 ||
        typeof grade.points !== "string" ||
        !validPoints(grade.points, record.max) ||
        typeof grade.feedback !== "string" ||
        (record.rubric
          ? !grade.rubricScores || rubricTotal(record, grade.rubricScores) !== Number(grade.points)
          : grade.rubricScores !== undefined)
      )
        break;
      grades.push({
        revision: grade.revision,
        points: grade.points,
        feedback: grade.feedback.slice(0, 4000),
        released: grade.released === true,
        ...(grade.rubricScores ? { rubricScores: { ...grade.rubricScores } } : {}),
        ...(typeof grade.reason === "string" && grade.reason.trim() ? { reason: grade.reason.slice(0, 1000) } : {}),
      });
    }
  }
  const revisionRequest =
    grades.at(-1)?.released && typeof value.revisionRequest === "string"
      ? value.revisionRequest.trim().slice(0, 1000)
      : "";
  const content = response ? restoreContent(value.content, response) : undefined;
  return {
    ...(response ? { response } : {}),
    ...(content ? { content } : {}),
    grades,
    ...(revisionRequest ? { revisionRequest } : {}),
  };
}

function restoreSubmission(raw: unknown, record: Pick<AssignmentRecord, "max" | "rubric">): AssignmentSubmission {
  const current = restoreAttempt(raw, record);
  const value = raw as Partial<AssignmentSubmission> | null;
  const priorAttempts: AssignmentAttempt[] = [];
  if (current.response && Array.isArray(value?.priorAttempts)) {
    for (const rawAttempt of value.priorAttempts.slice(0, 19)) {
      const attempt = restoreAttempt(rawAttempt, record);
      if (!attempt.response || !attempt.revisionRequest || !attempt.grades.at(-1)?.released) break;
      priorAttempts.push({
        response: attempt.response,
        ...(attempt.content ? { content: attempt.content } : {}),
        grades: attempt.grades,
        revisionRequest: attempt.revisionRequest,
      });
    }
  }
  return { ...current, ...(priorAttempts.length ? { priorAttempts } : {}) };
}

export function restoreAssignments(
  raw: unknown,
  allowedLearners: readonly string[] = learners.map((learner) => learner.id),
): AssignmentRecord[] {
  if (!Array.isArray(raw)) return initialAssignments();
  const rows: AssignmentRecord[] = [];
  const originalFixtures = initialAssignments();
  for (const item of raw) {
    if (
      !item ||
      typeof item.id !== "string" ||
      !/^a[1-9]\d*$/.test(item.id) ||
      rows.some((record) => record.id === item.id) ||
      typeof item.title !== "string" ||
      !item.title.trim() ||
      typeof item.instructions !== "string" ||
      !item.instructions.trim() ||
      !Number.isSafeInteger(item.revision) ||
      item.revision < 1 ||
      !Number.isFinite(item.max) ||
      item.max < 0 ||
      item.max > 10000 ||
      !["draft", "published"].includes(item.state)
    )
      continue;
    const rubric =
      item.rubric === "evidence-v1" && validPoints(String(item.max), 10000) ? ("evidence-v1" as const) : undefined;
    const grading = { max: item.max as number, ...(rubric ? { rubric } : {}) };
    const submission = item.state === "published" ? restoreSubmission(item, grading) : { grades: [] };
    const otherSubmissions: Record<string, AssignmentSubmission> = {};
    if (item.state === "published") {
      // Legacy demo saves contained only Alex's submission. Recover the other original synthetic fixture
      // submissions, not arbitrary scores or new assignments, when upgrading that snapshot.
      const fixture = originalFixtures.find((record) => record.id === item.id && record.max === item.max);
      const source =
        item.otherSubmissions && typeof item.otherSubmissions === "object"
          ? item.otherSubmissions
          : fixture?.otherSubmissions;
      // Old points-only pilot saves retain their original grading contract. Recover the original
      // synthetic submissions without adding rubric scores to a points-only published revision.
      for (const learnerId of allowedLearners.filter((id) => id !== "alex")) {
        const candidate = source?.[learnerId];
        const recovered =
          !item.otherSubmissions && !rubric && fixture?.rubric && candidate
            ? {
                ...candidate,
                grades: candidate.grades.map(({ rubricScores: _rubricScores, ...grade }: GradeRevision) => grade),
              }
            : candidate;
        const restored = restoreSubmission(recovered, grading);
        if (restored.response) otherSubmissions[learnerId] = restored;
      }
    }
    rows.push({
      id: item.id,
      title: item.title.trim().slice(0, 200),
      ...(typeof item.summary === "string" && item.summary.trim()
        ? { summary: item.summary.trim().slice(0, 500) }
        : {}),
      instructions: item.instructions.trim().slice(0, 12000),
      ...(validDate(item.dueDate) ? { dueDate: item.dueDate } : {}),
      revision: item.revision,
      state: item.state,
      ...grading,
      ...submission,
      ...(Object.keys(otherSubmissions).length ? { otherSubmissions } : {}),
    });
  }
  return rows.length ? rows : initialAssignments();
}
