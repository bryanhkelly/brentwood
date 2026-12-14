import type { InstitutionRegistry } from "./institution-state.ts";
import { precondition, type CommandContract, type RegisteredContract } from "./interaction-contract.ts";
import type { PilotState } from "./state.ts";

/** Organization-owned people created through shared registrar workflows, without requiring an email account. */
export type LearnerRecord = {
  id: string;
  organizationId: string;
  name: string;
  email: string;
};

export type LearnerDraft = { name: string; email: string };

export const emptyLearnerDraft: LearnerDraft = { name: "", email: "" };

export function learnerErrors(draft: LearnerDraft) {
  const errors: { name?: string; email?: string } = {};
  if (!draft.name.trim()) errors.name = "Enter the learner's full name.";
  if (draft.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()))
    errors.email = "Enter a valid email address or leave it blank.";
  return errors;
}

export function createLearner(
  records: readonly LearnerRecord[],
  draft: LearnerDraft,
  organizationId: string,
): LearnerRecord[] {
  if (
    !/^[a-z][a-z0-9-]*$/.test(organizationId) ||
    Object.values(learnerErrors(draft)).some(Boolean) ||
    records.some(
      (record) =>
        record.organizationId === organizationId &&
        record.name.toLowerCase() === draft.name.trim().toLowerCase() &&
        record.email.toLowerCase() === draft.email.trim().toLowerCase(),
    )
  )
    return [...records];
  const id = "learner-" + (Math.max(0, ...records.map((record) => Number(record.id.slice(8)) || 0)) + 1);
  return [
    ...records,
    {
      id,
      organizationId,
      name: draft.name.trim().slice(0, 80),
      email: draft.email.trim().slice(0, 160),
    },
  ];
}

export const createLearnerRecord: CommandContract<PilotState, { organizationId: string; draft: LearnerDraft }, void> = {
  id: "organization-learner.create",
  kind: "command",
  summary: "Create an organization-owned learner record without requiring a digital account or email address.",
  roles: ["registrar", "site-administrator"],
  sdk: {
    status: "gap",
    gap: "No operation creates an organization-scoped learner person independently of staff invitation or enrollment; enrollInClass requires an existing learner.",
  },
  effects: ["registration", "registrar"],
  satisfied: (state, { organizationId, draft }) =>
    state.learnerDirectory.some(
      (record) =>
        record.organizationId === organizationId &&
        record.name.toLowerCase() === draft.name.trim().toLowerCase() &&
        record.email.toLowerCase() === draft.email.trim().toLowerCase(),
    )
      ? "This learner record already exists."
      : null,
  validate: (state, { organizationId, draft }) => {
    if (!state.institutions.organizations.some((record) => record.id === organizationId && record.status === "active"))
      return precondition("The learner's organization is not active.");
    const errors = learnerErrors(draft);
    if (errors.name) return precondition(errors.name);
    if (errors.email) return precondition(errors.email);
    return null;
  },
  apply: (state, { organizationId, draft }) => ({
    ...state,
    learnerDirectory: createLearner(state.learnerDirectory, draft, organizationId),
  }),
};

export const learnerContracts: readonly RegisteredContract[] = [createLearnerRecord];

/** Restores only sequential records owned by an existing organization; learning records are restored separately. */
export function restoreLearnerDirectory(raw: unknown, institutions: InstitutionRegistry): LearnerRecord[] {
  if (!Array.isArray(raw)) return [];
  const restored: LearnerRecord[] = [];
  for (const value of raw) {
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    const candidate = value as Partial<LearnerRecord>;
    const id = "learner-" + (restored.length + 1);
    if (
      candidate.id !== id ||
      typeof candidate.organizationId !== "string" ||
      !institutions.organizations.some(
        (organization) => organization.id === candidate.organizationId && organization.status === "active",
      ) ||
      typeof candidate.name !== "string" ||
      typeof candidate.email !== "string"
    )
      break;
    const draft = { name: candidate.name, email: candidate.email };
    if (Object.values(learnerErrors(draft)).some(Boolean)) continue;
    const created = createLearner(restored, draft, candidate.organizationId);
    if (created.length === restored.length) continue;
    restored.push({ ...created[restored.length]!, id });
  }
  return restored;
}
