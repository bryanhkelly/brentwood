import type {
  CompletionAward,
  CompletionCorrection,
  CompletionDecision,
} from "../../components/workspace/completion-page";

export type CredentialKind = "completion_certificate" | "digital_badge";
export type CredentialVersion = {
  id: string;
  definitionId: string;
  revision: number;
  title: string;
  kind: CredentialKind;
  state: "draft" | "published" | "retired";
  authorId: string;
  /**
   * Program credentials only: the classes whose evidence the award requires and, for verified activity
   * time, the minimum verified minutes (`null` means program completion). Class credentials omit both.
   */
  evidence?: CredentialEvidence;
};

export type CredentialEvidence = { requiredClassIds: string[]; minimumVerifiedMinutes: number | null };

/** Evidence a program credential draft records, or undefined when it is not valid evidence. */
function credentialEvidence(value: unknown): CredentialEvidence | undefined {
  if (!value || typeof value !== "object") return undefined;
  const { requiredClassIds, minimumVerifiedMinutes } = value as Record<string, unknown>;
  if (
    !Array.isArray(requiredClassIds) ||
    !requiredClassIds.length ||
    !requiredClassIds.every((id) => typeof id === "string" && id) ||
    new Set(requiredClassIds).size !== requiredClassIds.length
  )
    return undefined;
  if (
    minimumVerifiedMinutes !== null &&
    (typeof minimumVerifiedMinutes !== "number" ||
      !Number.isFinite(minimumVerifiedMinutes) ||
      minimumVerifiedMinutes <= 0 ||
      minimumVerifiedMinutes > 1000000)
  )
    return undefined;
  return { requiredClassIds: [...requiredClassIds], minimumVerifiedMinutes };
}

/** The evidence column of a credential definition, as Becomuna formats it. */
export function credentialEvidenceLabel(version: CredentialVersion) {
  if (!version.evidence) return "Class completion";
  const { requiredClassIds, minimumVerifiedMinutes } = version.evidence;
  return minimumVerifiedMinutes === null
    ? requiredClassIds.length + (requiredClassIds.length === 1 ? " completed Class" : " completed Classes")
    : minimumVerifiedMinutes + " verified minutes";
}

const legacyVersion: CredentialVersion = {
  id: "completion-1",
  definitionId: "completion",
  revision: 1,
  title: "Completion achievement",
  kind: "completion_certificate",
  state: "published",
  authorId: "reference-author",
};

export type CompletionSnapshot = {
  decisions: CompletionDecision[];
  awards: CompletionAward[];
  correction: CompletionCorrection | null;
  credentialVersions?: CredentialVersion[];
};

export const initialCompletion: CompletionSnapshot = { decisions: [], awards: [], correction: null };

export function completionConfirmed(
  state: CompletionSnapshot,
  required: readonly string[],
  completed: readonly string[],
) {
  return (
    state.decisions.at(-1)?.outcome === "completed" &&
    required.length > 0 &&
    required.every((id) => completed.includes(id))
  );
}

export function confirmCompletion(
  state: CompletionSnapshot,
  required: readonly string[],
  completed: readonly string[],
) {
  if (
    state.correction ||
    state.decisions.at(-1)?.outcome === "completed" ||
    !required.length ||
    !required.every((id) => completed.includes(id))
  )
    return state;
  const decision: CompletionDecision = {
    id: (state.decisions.at(-1)?.id ?? 0) + 1,
    outcome: "completed",
    reason: "Required activities reviewed",
    evidence: [...required],
  };
  return { ...state, decisions: [...state.decisions, decision] };
}

export function credentialVersions(state: CompletionSnapshot) {
  return state.credentialVersions ?? [legacyVersion];
}

export function createCredentialDraft(
  state: CompletionSnapshot,
  title: string,
  kind: CredentialKind,
  authorId: string,
  definitionId?: string,
  /** Program credentials record the classes and verified time they require. */
  evidence?: CredentialEvidence,
): CompletionSnapshot {
  const versions = credentialVersions(state);
  title = title.trim();
  if (!title || title.length > 150 || !authorId || !["completion_certificate", "digital_badge"].includes(kind))
    return state;
  const recorded = evidence === undefined ? undefined : credentialEvidence(evidence);
  if (evidence !== undefined && !recorded) return state;
  const prior = versions.filter((version) => version.definitionId === definitionId).at(-1);
  if (definitionId && (!prior || prior.kind !== kind || prior.state === "draft")) return state;
  const definition = prior?.definitionId ?? "definition-" + versions.length;
  const revision = (prior?.revision ?? 0) + 1;
  return {
    ...state,
    credentialVersions: [
      ...versions,
      {
        id: definition + "-" + revision,
        definitionId: definition,
        revision,
        title,
        kind,
        state: "draft",
        authorId,
        ...(recorded ? { evidence: recorded } : {}),
      },
    ],
  };
}

export function transitionCredential(
  state: CompletionSnapshot,
  versionId: string,
  next: "published" | "retired",
  actorId: string,
): CompletionSnapshot {
  const versions = credentialVersions(state);
  const version = versions.find((item) => item.id === versionId);
  if (!version || !actorId || version.authorId === actorId) return state;
  if (version.state !== (next === "published" ? "draft" : "published")) return state;
  return {
    ...state,
    credentialVersions: versions.map((item) => (item.id === versionId ? { ...item, state: next } : item)),
  };
}

export function credentialAwardStatus(state: CompletionSnapshot, award: CompletionAward, confirmed: boolean) {
  if (state.awards.some((item) => item.priorIssuanceId === award.id)) return "Superseded";
  if (award.revocationReason) return "Revoked";
  return confirmed && state.decisions.at(-1)?.id === award.decisionId ? "Confirmed" : "Superseded";
}

export function issueCompletion(
  state: CompletionSnapshot,
  required: readonly string[],
  completed: readonly string[],
  versionId = legacyVersion.id,
  priorIssuanceId?: number,
): CompletionSnapshot {
  const current = state.decisions.at(-1);
  const version = credentialVersions(state).find((item) => item.id === versionId);
  if (!current || state.correction || !version || version.state !== "published") return state;
  if (!completionConfirmed(state, required, completed)) return state;
  const sameDefinition = (award: CompletionAward) =>
    (award.definitionId ?? legacyVersion.definitionId) === version.definitionId;
  const heads = state.awards.filter(
    (award) => sameDefinition(award) && !state.awards.some((item) => item.priorIssuanceId === award.id),
  );
  const prior = heads.find((award) => award.id === priorIssuanceId);
  if (priorIssuanceId !== undefined && !prior) return state;
  if (heads.some((award) => award.decisionId === current.id && award.id !== priorIssuanceId)) return state;
  const award: CompletionAward = {
    id: (state.awards.at(-1)?.id ?? 0) + 1,
    decisionId: current.id,
    versionId: version.id,
    definitionId: version.definitionId,
    title: version.title,
    kind: version.kind,
    ...(prior ? { priorIssuanceId: prior.id } : {}),
  };
  return { ...state, awards: [...state.awards, award] };
}

export function revokeCredential(state: CompletionSnapshot, id: number, raw: string): CompletionSnapshot {
  const reason = raw.trim().slice(0, 1000);
  const award = state.awards.find((item) => item.id === id);
  if (!reason || !award || award.revocationReason || state.awards.some((item) => item.priorIssuanceId === id))
    return state;
  return {
    ...state,
    awards: state.awards.map((item) => (item.id === id ? { ...item, revocationReason: reason } : item)),
  };
}

export function requestCompletionCorrection(state: CompletionSnapshot, raw: string): CompletionSnapshot {
  const current = state.decisions.at(-1);
  const reason = raw.trim().slice(0, 1000);
  if (!current || current.outcome !== "completed" || state.correction || reason.length < 10) return state;
  return { ...state, correction: { decisionId: current.id, reason, approved: false } };
}

export function approveCompletionCorrection(state: CompletionSnapshot): CompletionSnapshot {
  if (!state.correction || state.correction.decisionId !== state.decisions.at(-1)?.id) return state;
  return { ...state, correction: { ...state.correction, approved: true } };
}

export function applyCompletionCorrection(state: CompletionSnapshot, completed: readonly string[]): CompletionSnapshot {
  const correction = state.correction;
  if (!correction?.approved || correction.decisionId !== state.decisions.at(-1)?.id) return state;
  const decision: CompletionDecision = {
    id: correction.decisionId + 1,
    outcome: "voided",
    reason: correction.reason,
    evidence: [...completed],
  };
  return { ...state, decisions: [...state.decisions, decision], correction: null };
}

export function restoreCompletion(raw: unknown, required: readonly string[]): CompletionSnapshot {
  if (!raw || typeof raw !== "object") return initialCompletion;
  const value = raw as Partial<CompletionSnapshot>;
  const decisions: CompletionDecision[] = [];
  for (const item of Array.isArray(value.decisions) ? value.decisions : []) {
    if (!item || item.id !== (decisions.at(-1)?.id ?? 0) + 1 || !["completed", "voided"].includes(item.outcome)) break;
    const evidence = Array.isArray(item.evidence)
      ? [...new Set(item.evidence.filter((id) => required.includes(id)))]
      : [];
    if (item.outcome === "completed" && !required.every((id) => evidence.includes(id))) break;
    if (item.outcome === "voided" && decisions.at(-1)?.outcome !== "completed") break;
    if (typeof item.reason !== "string" || item.reason.trim().length < 10) break;
    decisions.push({ id: item.id, outcome: item.outcome, evidence, reason: item.reason.slice(0, 1000) });
  }
  const versions: CredentialVersion[] = [];
  for (const item of Array.isArray(value.credentialVersions) ? value.credentialVersions : []) {
    if (
      !item ||
      typeof item.definitionId !== "string" ||
      !Number.isInteger(item.revision) ||
      item.revision < 1 ||
      item.id !== item.definitionId + "-" + item.revision ||
      typeof item.title !== "string" ||
      !item.title.trim() ||
      typeof item.authorId !== "string" ||
      !item.authorId ||
      !["completion_certificate", "digital_badge"].includes(item.kind) ||
      !["draft", "published", "retired"].includes(item.state) ||
      versions.some((version) => version.id === item.id)
    )
      continue;
    const prior = versions.filter((version) => version.definitionId === item.definitionId).at(-1);
    if (item.revision !== (prior?.revision ?? 0) + 1 || (prior && prior.kind !== item.kind)) continue;
    const { evidence, ...version } = item;
    const recorded = credentialEvidence(evidence);
    versions.push({ ...version, title: item.title.slice(0, 150), ...(recorded ? { evidence: recorded } : {}) });
  }
  const available = versions.length ? versions : [legacyVersion];
  const awards: CompletionAward[] = [];
  for (const item of Array.isArray(value.awards) ? value.awards : []) {
    if (
      !item ||
      item.id !== (awards.at(-1)?.id ?? 0) + 1 ||
      !decisions.some((decision) => decision.id === item.decisionId && decision.outcome === "completed")
    )
      break;
    const version = available.find((entry) => entry.id === (item.versionId ?? legacyVersion.id));
    if (!version || version.state === "draft") break;
    const heads = awards.filter(
      (award) =>
        (award.definitionId ?? legacyVersion.definitionId) === version.definitionId &&
        !awards.some((other) => other.priorIssuanceId === award.id),
    );
    const prior = heads.find((award) => award.id === item.priorIssuanceId);
    if (item.priorIssuanceId !== undefined && !prior) break;
    if (heads.some((award) => award.decisionId === item.decisionId && award.id !== item.priorIssuanceId)) break;
    awards.push({
      id: item.id,
      decisionId: item.decisionId,
      ...(item.versionId
        ? {
            versionId: version.id,
            definitionId: version.definitionId,
            title: version.title,
            kind: version.kind,
          }
        : {}),
      ...(prior ? { priorIssuanceId: prior.id } : {}),
      ...(typeof item.revocationReason === "string" && item.revocationReason.trim()
        ? { revocationReason: item.revocationReason.trim().slice(0, 1000) }
        : {}),
    });
  }
  let result: CompletionSnapshot = {
    decisions,
    awards,
    correction: null,
    ...(versions.length ? { credentialVersions: versions } : {}),
  };
  if (
    value.correction &&
    value.correction.decisionId === decisions.at(-1)?.id &&
    typeof value.correction.reason === "string"
  ) {
    result = requestCompletionCorrection(result, value.correction.reason);
    if (value.correction.approved === true) result = approveCompletionCorrection(result);
  }
  return result;
}
