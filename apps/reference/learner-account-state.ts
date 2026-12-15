// Learner records created through the application (for example by site staff during assisted registration).
// Each has its own placements and Class records keyed by its id; no email is sent and no credential is issued.

export type LearnerAccount = {
  id: string;
  name: string;
  email: string;
  /** Owning organization. Null is reserved for legacy records whose owner cannot be inferred safely. */
  organizationId: string | null;
};

/** Display name for a workspace: a created learner's own name, otherwise the persona's label. */
export function workspaceName<Labels extends Record<string, string>>(
  accounts: readonly LearnerAccount[],
  workspace: string,
  labels: Labels,
) {
  return accounts.find((row) => row.id === workspace)?.name ?? labels[workspace] ?? "Learner";
}
export type LearnerAccountDraft = { firstName: string; lastName: string; email: string };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function learnerAccountErrors(accounts: readonly LearnerAccount[], draft: LearnerAccountDraft) {
  const errors: Partial<Record<keyof LearnerAccountDraft, string>> = {};
  if (!draft.firstName.trim() || draft.firstName.trim().length > 60) errors.firstName = "Enter a first name.";
  if (!draft.lastName.trim() || draft.lastName.trim().length > 60) errors.lastName = "Enter a last name.";
  const email = draft.email.trim().toLowerCase();
  if (email && !emailPattern.test(email)) errors.email = "Enter an email address such as name@example.org.";
  else if (email && accounts.some((row) => row.email === email))
    errors.email = "A learner with this email already exists.";
  return errors;
}

/** Adds an organization-owned learner record; invalid or duplicate drafts leave the records unchanged. */
export function createLearnerAccount(
  accounts: LearnerAccount[],
  draft: LearnerAccountDraft,
  organizationId = "community",
): LearnerAccount[] {
  if (!organizationId || Object.keys(learnerAccountErrors(accounts, draft)).length) return accounts;
  const next = Math.max(0, ...accounts.map((row) => Number(row.id.slice("learner-".length)) || 0)) + 1;
  return [
    ...accounts,
    {
      id: "learner-" + next,
      name: draft.firstName.trim() + " " + draft.lastName.trim(),
      email: draft.email.trim().toLowerCase(),
      organizationId,
    },
  ];
}

export function restoreLearnerAccounts(
  raw: unknown,
  organizationIds: readonly string[] = ["community"],
  legacyOwnership: Readonly<Record<string, string>> = {},
): LearnerAccount[] {
  if (!Array.isArray(raw)) return [];
  let accounts: LearnerAccount[] = [];
  for (const row of raw.slice(0, 500)) {
    if (!row || typeof row !== "object" || typeof row.id !== "string" || typeof row.name !== "string") continue;
    const legacy = row.organizationId === undefined;
    const inferredOwner = legacy ? legacyOwnership[row.id] : undefined;
    const organizationId = legacy ? inferredOwner : row.organizationId;
    if (typeof organizationId !== "string" && organizationId !== undefined && organizationId !== null) continue;
    if (organizationId !== null && organizationId !== undefined && !organizationIds.includes(organizationId)) continue;
    const [firstName = "", ...rest] = row.name.trim().split(" ");
    const next = createLearnerAccount(
      accounts,
      {
        firstName,
        lastName: rest.join(" "),
        email: String(row.email ?? ""),
      },
      organizationId || "community",
    );
    if (next === accounts || next.at(-1)?.id !== row.id) continue;
    // An unscoped legacy record with no single-owner placement history stays unassigned. Staff cannot
    // accidentally operate it from whichever organization happens to be open.
    if (organizationId === null || organizationId === undefined) next[next.length - 1]!.organizationId = null;
    accounts = next;
  }
  return accounts;
}
