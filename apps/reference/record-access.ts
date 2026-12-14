import { personalCredentialProjection, personalSkillEvidence } from "./ecosystem-state.ts";
import { referenceOfferings } from "./reference-offerings.ts";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning.ts";
import type { Persona } from "./persona.ts";
import { credentialProjection, offeringCompletion, type PilotState } from "./state.ts";
import {
  classCompletionCredentials,
  classLearners,
  classSessions,
  instructionFor,
  programClass,
} from "./class-instruction-state.ts";

type CredentialRecord = Omit<ReturnType<typeof credentialProjection>[number], "motif"> & {
  motif: "finance" | "technology" | "community" | "learning";
  issuer?: string;
  issuerHref?: string;
  openAllowed: true;
};

export function credentialLearnerName(state: PilotState, learnerId: string) {
  return (
    [...classLearners, ...state.learnerAccounts].find((learner) => learner.id === learnerId)?.name ?? "Selected learner"
  );
}

/** The wallet, record detail and search must use exactly the same owner-scoped projection. */
export function visibleCredentialRecords(
  state: PilotState,
  persona: Persona | string,
  ownerId?: string,
): CredentialRecord[] {
  const learnerId = ownerId ?? (persona === "family" ? "dashboard" : persona);
  const rows = [
    ...credentialProjection(state, learnerId),
    ...(learnerId === "dashboard"
      ? []
      : personalCredentialProjection(learnerId, state.personalLearning[learnerId] ?? {})),
    // Program Class certificates belong to the learner who completed; a guardian sees the learner's.
    ...classCompletionCredentials(state, learnerId),
  ];
  return rows.map((row) => ({ ...row, openAllowed: true }));
}

/** Whether a credential record is in force: revoked certificates stay on the record but are not held. */
export function credentialInForce(row: { status: { label: string } }) {
  return row.status.label !== "Revoked";
}

/** Pilot conversations belong to the pilot learner and instructor only. */
export function pilotMessageActor(persona: Persona): "learner" | "instructor" | undefined {
  return persona === "dashboard" ? "learner" : persona === "teaching" ? "instructor" : undefined;
}

/** Details are derived only after resolving the same owner-scoped award used by the wallet. */
export function visibleCredentialDetail(state: PilotState, persona: Persona | string, id: string, ownerId?: string) {
  const learnerId = ownerId ?? (persona === "family" ? "dashboard" : persona);
  const records = visibleCredentialRecords(state, persona, ownerId);
  const record = records.find((row) => row.id === id);
  if (!record) return undefined;
  const student = learnerId === "dashboard";
  const placements = learnerId === "dashboard" ? state.ecosystem : (state.personalLearning[learnerId] ?? {});
  const source = referenceOfferings(state).find(
    (offering) => offering.id === record.offeringId && (student || Object.hasOwn(placements, offering.id)),
  );
  const related = records.filter((row) => row.id !== id && row.offeringId === record.offeringId);
  const classRecord = record.id.startsWith("class-completion-") ? programClass(state, record.offeringId) : undefined;
  if (classRecord) {
    const instruction = instructionFor(state, record.offeringId);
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
  const snapshot = pilot
    ? state.completion
    : student && record.offeringId === "demo-leadership"
      ? state.leadershipCompletion
      : offeringCompletion(state, record.offeringId, learnerId).current;
  const award = snapshot?.awards.find((row) => record.id.endsWith("-completion-" + row.id));
  const decision = snapshot?.decisions.find((row) => row.id === award?.decisionId);
  const evidence = decision
    ? decision.evidence.map((value) =>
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
