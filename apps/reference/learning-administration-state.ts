import { referenceStorage } from "./reference-storage.ts";

/**
 * Browser-local fictional state for the programs-and-offerings catalog and completion policies: offerings
 * published and policies published or adopted in the reference. The `brentwood-reference:` prefix lets the
 * reference reset clear it.
 */
export const learningAdministrationStorageKey = "brentwood-reference:learning-administration:v1";

export type PublishedOffering = {
  id: string;
  programTitle: string;
  offeringTitle: string;
  revision: number;
  creditEligible: boolean;
};

export type PublishedCompletionPolicy = { id: string; code: string; revision: number };

export type CompletionPolicyAdoption = { classId: string; policyId: string; validFrom: string };

export type LearningAdministrationState = {
  offerings: PublishedOffering[];
  policies: PublishedCompletionPolicy[];
  adoptions: CompletionPolicyAdoption[];
};

export const initialLearningAdministrationState: LearningAdministrationState = {
  offerings: [],
  policies: [],
  adoptions: [],
};

const text = (value: unknown, max = 200) => (typeof value === "string" && value.length <= max ? value : undefined);
const count = (value: unknown) =>
  typeof value === "number" && Number.isInteger(value) && value > 0 ? value : undefined;
const records = (value: unknown) =>
  Array.isArray(value)
    ? value.filter((item): item is Record<string, unknown> => !!item && typeof item === "object").slice(0, 200)
    : [];

export function restoreLearningAdministrationState(raw: unknown): LearningAdministrationState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return initialLearningAdministrationState;
  const value = raw as Record<string, unknown>;
  return {
    offerings: records(value.offerings).flatMap((item) => {
      const id = text(item.id, 80);
      const programTitle = text(item.programTitle);
      const offeringTitle = text(item.offeringTitle);
      const revision = count(item.revision);
      return id && programTitle && offeringTitle && revision
        ? [{ id, programTitle, offeringTitle, revision, creditEligible: item.creditEligible === true }]
        : [];
    }),
    policies: records(value.policies).flatMap((item) => {
      const id = text(item.id, 80);
      const code = text(item.code);
      const revision = count(item.revision);
      return id && code && revision ? [{ id, code, revision }] : [];
    }),
    adoptions: records(value.adoptions).flatMap((item) => {
      const classId = text(item.classId, 80);
      const policyId = text(item.policyId, 80);
      const validFrom = text(item.validFrom, 40) ?? "";
      return classId && policyId ? [{ classId, policyId, validFrom }] : [];
    }),
  };
}

export function readLearningAdministrationState(): LearningAdministrationState {
  try {
    const raw = referenceStorage.local.getItem(learningAdministrationStorageKey);
    return raw ? restoreLearningAdministrationState(JSON.parse(raw)) : initialLearningAdministrationState;
  } catch {
    return initialLearningAdministrationState;
  }
}

/** Returns false when browser storage rejected the write; the in-memory state still applies. */
export function writeLearningAdministrationState(next: LearningAdministrationState) {
  try {
    referenceStorage.local.setItem(learningAdministrationStorageKey, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}
