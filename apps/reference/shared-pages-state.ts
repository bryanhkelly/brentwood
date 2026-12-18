import { referenceStorage } from "./reference-storage.ts";

/**
 * Browser-local fictional state for the shared product pages that nothing else in the reference reads:
 * guardian authority revocations, learning-opportunity purchases and study group join requests.
 * The `brentwood-reference:` prefix lets the reference reset clear it.
 */
export const sharedPagesStorageKey = "brentwood-reference:shared-pages:v1";

export type SharedPagesState = {
  /** Guardian authority ids the guardian has revoked. */
  revokedAuthorities: string[];
  /** Opportunity id to the beneficiary access was granted to ("" means the purchaser). */
  purchases: Record<string, string>;
  /** Workspaces that asked to join the study group. */
  studyGroupRequests: string[];
};

export const initialSharedPagesState: SharedPagesState = {
  revokedAuthorities: [],
  purchases: {},
  studyGroupRequests: [],
};

const strings = (value: unknown) =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.length <= 120) : [];

export function restoreSharedPagesState(raw: unknown): SharedPagesState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return initialSharedPagesState;
  const value = raw as Record<string, unknown>;
  const purchases: Record<string, string> = {};
  if (value.purchases && typeof value.purchases === "object" && !Array.isArray(value.purchases))
    for (const [id, beneficiary] of Object.entries(value.purchases))
      if (/^[a-z0-9-]{1,80}$/.test(id) && typeof beneficiary === "string" && beneficiary.length <= 80)
        purchases[id] = beneficiary;
  return {
    revokedAuthorities: strings(value.revokedAuthorities),
    purchases,
    studyGroupRequests: strings(value.studyGroupRequests),
  };
}

export function readSharedPagesState(): SharedPagesState {
  try {
    const raw = referenceStorage.local.getItem(sharedPagesStorageKey);
    return raw ? restoreSharedPagesState(JSON.parse(raw)) : initialSharedPagesState;
  } catch {
    return initialSharedPagesState;
  }
}

/** Returns false when browser storage rejected the write; the in-memory state still applies. */
export function writeSharedPagesState(next: SharedPagesState) {
  try {
    referenceStorage.local.setItem(sharedPagesStorageKey, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function revokeAuthority(state: SharedPagesState, id: string): SharedPagesState {
  return state.revokedAuthorities.includes(id)
    ? state
    : { ...state, revokedAuthorities: [...state.revokedAuthorities, id] };
}

export function recordPurchase(state: SharedPagesState, opportunityId: string, beneficiary: string): SharedPagesState {
  return Object.hasOwn(state.purchases, opportunityId)
    ? state
    : { ...state, purchases: { ...state.purchases, [opportunityId]: beneficiary } };
}

export function requestStudyGroup(state: SharedPagesState, workspace: string): SharedPagesState {
  return state.studyGroupRequests.includes(workspace)
    ? state
    : { ...state, studyGroupRequests: [...state.studyGroupRequests, workspace] };
}
