// Fictional, reusable COGIC-style readiness definition. Not a compliance
// standard or the original partner's approved questionnaire.
export const qualificationDefinition = {
  version: 1,
  groups: [
    {
      title: "Facilities and access",
      physical: true,
      questions: [
        { id: "room", label: "Suitable learning space identified" },
        { id: "capacity", label: "Room occupancy confirmed against planned class size" },
        { id: "access", label: "Accessible entrance and learner route reviewed" },
        { id: "restroom", label: "Restroom and accommodation arrangements reviewed" },
        { id: "emergency", label: "Emergency exits and evacuation arrangements reviewed" },
      ],
    },
    {
      title: "Technology and equipment",
      physical: false,
      questions: [
        { id: "internet", label: "Internet connectivity suitable for planned instruction" },
        { id: "devices", label: "Learner device access and any shortfall reviewed" },
        { id: "presentation", label: "Required instructional equipment or online tools available" },
        { id: "support", label: "Technical support and backup arrangements documented" },
        { id: "privacy", label: "Device and account privacy procedures reviewed" },
      ],
    },
    {
      title: "Staffing and safeguarding",
      physical: false,
      questions: [
        { id: "lead", label: "Accountable site lead identified" },
        { id: "teacher", label: "Instructor assignment and preparation reviewed" },
        { id: "support-role", label: "Learner support responsibilities assigned" },
        { id: "safeguarding", label: "Applicable safeguarding procedures reviewed" },
        { id: "incident", label: "Incident and escalation contacts documented" },
      ],
    },
    {
      title: "Program and documentation",
      physical: false,
      questions: [
        { id: "curriculum", label: "Program and curriculum adoption reviewed" },
        { id: "schedule", label: "Class schedule and participation capacity reviewed" },
        { id: "funding", label: "Funding and registration arrangements documented" },
        { id: "consent", label: "Applicable participant and guardian consent requirements reviewed" },
        { id: "documentation", label: "Required site documentation and follow-up needs recorded" },
      ],
    },
  ],
} as const;

export type QualificationAnswer = "yes" | "no" | "unknown" | "not-applicable";
export type QualificationDraft = {
  definition: number;
  revision: number;
  delivery: string;
  answers: Record<string, QualificationAnswer>;
  notes: string;
  submitted: boolean;
  review?: { revision: number; decision: "ready" | "follow-up"; note: string };
};

export function applicableQuestions(delivery: string) {
  return qualificationDefinition.groups.flatMap<{ id: string; label: string }>((group) =>
    group.physical && delivery === "digital" ? [] : [...group.questions],
  );
}

export function qualificationComplete(draft: QualificationDraft) {
  return applicableQuestions(draft.delivery).every((question) =>
    ["yes", "no", "unknown"].includes(draft.answers[question.id] ?? ""),
  );
}

export function qualificationReady(draft: QualificationDraft) {
  return (
    qualificationComplete(draft) &&
    applicableQuestions(draft.delivery).every((question) => draft.answers[question.id] === "yes")
  );
}

export function restoreQualification(raw: unknown): QualificationDraft | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const value = raw as Partial<QualificationDraft>;
  if (
    value.definition !== qualificationDefinition.version ||
    !Number.isSafeInteger(value.revision) ||
    (value.revision ?? 0) < 1 ||
    !["physical", "digital", "both"].includes(value.delivery ?? "")
  )
    return undefined;
  const answers: QualificationDraft["answers"] = {};
  for (const question of applicableQuestions(value.delivery!)) {
    const answer = value.answers?.[question.id];
    if (answer === "yes" || answer === "no" || answer === "unknown") answers[question.id] = answer;
  }
  const draft: QualificationDraft = {
    definition: qualificationDefinition.version,
    revision: value.revision!,
    delivery: value.delivery!,
    answers,
    notes: typeof value.notes === "string" ? value.notes.trim().slice(0, 2000) : "",
    submitted: false,
  };
  draft.submitted = value.submitted === true && qualificationComplete(draft);
  const review = value.review;
  if (
    draft.submitted &&
    review?.revision === draft.revision &&
    typeof review.note === "string" &&
    review.note.trim() &&
    (review.decision === "follow-up" || (review.decision === "ready" && qualificationReady(draft)))
  ) {
    draft.review = { revision: draft.revision, decision: review.decision, note: review.note.trim().slice(0, 1000) };
  }
  return draft;
}

export function saveQualification(
  previous: QualificationDraft | undefined,
  delivery: string,
  answers: QualificationDraft["answers"],
  notes: string,
) {
  const next = restoreQualification({
    definition: qualificationDefinition.version,
    revision: (previous?.revision ?? 0) + 1,
    delivery,
    answers,
    notes,
  });
  if (
    !next ||
    (previous &&
      previous.delivery === next.delivery &&
      JSON.stringify(previous.answers) === JSON.stringify(next.answers) &&
      previous.notes === next.notes)
  )
    return previous;
  return next;
}

export function submitQualification(draft: QualificationDraft) {
  return draft.submitted || !qualificationComplete(draft) ? draft : { ...draft, submitted: true };
}

export function reviewQualification(draft: QualificationDraft, decision: "ready" | "follow-up", note: string) {
  if (!draft.submitted || draft.review || !note.trim() || (decision === "ready" && !qualificationReady(draft)))
    return draft;
  return { ...draft, review: { revision: draft.revision, decision, note: note.trim().slice(0, 1000) } };
}
