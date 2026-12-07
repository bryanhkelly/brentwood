import type {
  CompletionAward,
  CompletionCorrection,
  CompletionDecision,
} from "../../components/workspace/completion-page";

export type CompletionSnapshot = {
  decisions: CompletionDecision[];
  awards: CompletionAward[];
  correction: CompletionCorrection | null;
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

export function issueCompletion(state: CompletionSnapshot, required: readonly string[], completed: readonly string[]) {
  const current = state.decisions.at(-1);
  if (
    !current ||
    state.correction ||
    !completionConfirmed(state, required, completed) ||
    state.awards.some((award) => award.decisionId === current.id)
  )
    return state;
  return { ...state, awards: [...state.awards, { id: (state.awards.at(-1)?.id ?? 0) + 1, decisionId: current.id }] };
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
  const awards: CompletionAward[] = [];
  for (const item of Array.isArray(value.awards) ? value.awards : []) {
    if (
      !item ||
      item.id !== (awards.at(-1)?.id ?? 0) + 1 ||
      !decisions.some((decision) => decision.id === item.decisionId && decision.outcome === "completed") ||
      awards.some((award) => award.decisionId === item.decisionId)
    )
      break;
    awards.push({ id: item.id, decisionId: item.decisionId });
  }
  let result: CompletionSnapshot = { decisions, awards, correction: null };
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
