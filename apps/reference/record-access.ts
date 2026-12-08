import {
  personalCredentialProjection,
  personalLearningOfferings,
  personalSkillEvidence,
  ecosystemOfferings,
} from "./ecosystem-state.ts";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning.ts";
import type { Persona } from "./persona.ts";
import { credentialProjection, offeringCompletion, type PilotState } from "./state.ts";

type CredentialRecord = Omit<ReturnType<typeof credentialProjection>[number], "motif"> & {
  motif: "finance" | "technology" | "community" | "learning";
  issuer?: string;
  issuerHref?: string;
  openAllowed: true;
};

/** The wallet, record detail and search must use exactly the same owner-scoped projection. */
export function visibleCredentialRecords(state: PilotState, persona: Persona): CredentialRecord[] {
  const rows =
    persona === "dashboard" || persona === "family"
      ? credentialProjection(state)
      : personalCredentialProjection(persona, state.personalLearning[persona] ?? {});
  return rows.map((row) => ({ ...row, openAllowed: true }));
}

/** Pilot conversations belong to the pilot learner and instructor only. */
export function pilotMessageActor(persona: Persona): "learner" | "instructor" | undefined {
  return persona === "dashboard" ? "learner" : persona === "teaching" ? "instructor" : undefined;
}

/** Details are derived only after resolving the same owner-scoped award used by the wallet. */
export function visibleCredentialDetail(state: PilotState, persona: Persona, id: string) {
  const records = visibleCredentialRecords(state, persona);
  const record = records.find((row) => row.id === id);
  if (!record) return undefined;
  const student = persona === "dashboard" || persona === "family";
  const placements = state.personalLearning[persona] ?? {};
  const source = student
    ? ecosystemOfferings(state.networkDistribution, state.curriculum.versions).find(
        (offering) => offering.id === record.offeringId,
      )
    : personalLearningOfferings.find(
        (offering) => offering.id === record.offeringId && Object.hasOwn(placements, offering.id),
      );
  const related = records.filter((row) => row.id !== id && row.offeringId === record.offeringId);
  const pilot = student && record.offeringId === pilotClass.id;
  const snapshot = student
    ? pilot
      ? state.completion
      : record.offeringId === "demo-leadership"
        ? state.leadershipCompletion
        : offeringCompletion(state, record.offeringId).current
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
