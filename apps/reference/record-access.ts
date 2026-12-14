import { personalCredentialProjection, personalLearningOfferings, personalSkillEvidence } from "./ecosystem-state.ts";
import { referenceOfferings } from "./reference-offerings.ts";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning.ts";
import type { Persona, Workspace } from "./persona.ts";
import {
  credentialProjection,
  offeringCompletion,
  reviewedCompletionCredentials,
  reviewedOfferingIds,
  type PilotState,
} from "./state.ts";
import { classCompletionCredentials, classSessions, instructionFor, programClass } from "./class-instruction-state.ts";

type CredentialRecord = Omit<ReturnType<typeof credentialProjection>[number], "motif"> & {
  motif: "finance" | "technology" | "community" | "learning";
  issuer?: string;
  issuerHref?: string;
  openAllowed: true;
};

/** The wallet, record detail and search must use exactly the same owner-scoped projection. */
/** `persona` is a learner workspace or a learner record id created in the application. */
export function visibleCredentialRecords(state: PilotState, persona: Persona | string): CredentialRecord[] {
  const rows = [
    ...(persona === "dashboard" || persona === "family"
      ? credentialProjection(state)
      : personalCredentialProjection(persona, state.personalLearning[persona] ?? {})),
    // Program Class certificates belong to the learner who completed; a guardian sees the learner's.
    ...classCompletionCredentials(state, persona === "family" ? "dashboard" : persona),
    // Reviewed offering completions for learners other than Alex Morgan (whose are in credentialProjection).
    ...(persona === "dashboard" || persona === "family" ? [] : reviewedCompletionCredentials(state, persona)),
  ];
  return rows.map((row) => ({ ...row, openAllowed: true }));
}

/** Whether a credential record is in force: revoked certificates stay on the record but are not held. */
export function credentialInForce(row: { status: { label: string } }) {
  return row.status.label !== "Revoked";
}

/**
 * Pilot conversations belong to the pilot learner and the seeded instructor only: a created learner or staff
 * member acting in those workspaces (their own workspace key) has none of them.
 */
export function pilotMessageActor(workspace: Workspace): "learner" | "instructor" | undefined {
  return workspace === "dashboard" ? "learner" : workspace === "teaching" ? "instructor" : undefined;
}

/** Details are derived only after resolving the same owner-scoped award used by the wallet. */
export function visibleCredentialDetail(state: PilotState, persona: Persona | string, id: string) {
  const records = visibleCredentialRecords(state, persona);
  const record = records.find((row) => row.id === id);
  if (!record) return undefined;
  const student = persona === "dashboard" || persona === "family";
  const placements = state.personalLearning[persona] ?? {};
  const source = student
    ? referenceOfferings(state).find((offering) => offering.id === record.offeringId)
    : personalLearningOfferings.find(
        (offering) => offering.id === record.offeringId && Object.hasOwn(placements, offering.id),
      );
  const related = records.filter((row) => row.id !== id && row.offeringId === record.offeringId);
  const classRecord = record.id.startsWith("class-completion-") ? programClass(state, record.offeringId) : undefined;
  if (classRecord) {
    const instruction = instructionFor(state, record.offeringId);
    const learnerId = persona === "family" ? "dashboard" : persona;
    return {
      record,
      source: referenceOfferings(state).find((offering) => offering.id === record.offeringId),
      sourceTitle: classRecord.planned.title,
      pilot: false,
      related,
      evidence: [
        ...classSessions(state, record.offeringId).map((session) => "Attended " + session.label),
        ...(instruction.assessment && instruction.scores?.[learnerId] !== undefined
          ? [
              instruction.assessment.title +
                ": " +
                instruction.scores[learnerId] +
                " of " +
                instruction.assessment.maxPoints +
                " points",
            ]
          : []),
      ],
      skills: [],
      description: "Recognizes completion of " + classRecord.planned.title + ".",
      criteria: [
        instruction.assessment
          ? "Attend every scheduled session and score at least " +
            instruction.assessment.passing +
            " of " +
            instruction.assessment.maxPoints +
            " points; completion confirmed by the lead instructor."
          : "Attend every scheduled session; completion confirmed by the lead instructor.",
      ],
    };
  }
  const pilot = student && record.offeringId === pilotClass.id;
  const snapshot = student
    ? pilot
      ? state.completion
      : record.offeringId === "demo-leadership"
        ? state.leadershipCompletion
        : offeringCompletion(state, record.offeringId).current
    : reviewedOfferingIds.some((id) => id === record.offeringId)
      ? offeringCompletion(state, record.offeringId, persona).current
      : undefined;
  const award = snapshot?.awards.find((row) => record.id.endsWith("-completion-" + row.id));
  const decision = snapshot?.decisions.find((row) => row.id === award?.decisionId);
  const evidence = student
    ? (decision?.evidence ?? []).map((value) =>
        pilot
          ? (pilotLessons.find((lesson) => lesson.id === value)?.title ?? value)
          : value === "leadership-assessment"
            ? "Leadership knowledge assessment"
            : value,
      )
    : (source?.lessons ?? []).filter((lesson) => placements[record.offeringId]?.includes(lesson));
  const skills = student
    ? []
    : personalSkillEvidence(placements)
        .filter(
          (item) => item.classId === record.offeringId && item.lessons.every((lesson) => evidence.includes(lesson)),
        )
        .map((item) => item.skill);
  const sourceTitle = pilot ? pilotClass.title : source?.title;
  const description =
    record.id === "danielle-budgeting-badge"
      ? "Recognizes participation in budgeting and saving activities within Financial Wellness, including introductory budget planning."
      : sourceTitle
        ? (record.kind === "digital_badge" ? "Recognizes learning achievement in " : "Recognizes completion of ") +
          sourceTitle +
          "."
        : record.detail;
  const criteria = student
    ? decision
      ? ["Required learning activities reviewed and completion recorded."]
      : []
    : source
      ? ["Complete all " + source.lessons.length + " activities in " + source.title + "."]
      : [];
  return {
    record,
    source,
    sourceTitle,
    pilot,
    related,
    evidence,
    skills,
    description,
    criteria,
    decisionReason: decision?.reason,
    revocationReason: award?.revocationReason,
    versionId: award?.versionId,
  };
}
