// Learner records created through the application (for example by site staff during assisted registration).
// Each has its own placements and Class records keyed by its id; no email is sent and no credential is issued.

export type LearnerAccount = {
  id: string;
  name: string;
  email: string;
  /** Duplicate records merged into this one, oldest first. Their ids are retired and never reused. */
  mergedFrom?: { id: string; name: string; email: string }[];
};

const learnerIdPattern = /^learner-[1-9]\d*$/;
const idNumber = (id: string) => Number(id.slice("learner-".length)) || 0;
/** Every id issued so far, including those retired by a merge. */
function issuedIds(accounts: readonly LearnerAccount[]) {
  return accounts.flatMap((row) => [row.id, ...(row.mergedFrom ?? []).map((item) => item.id)]);
}

/**
 * Display name for a workspace: a created learner's or created staff member's own name (staff workspaces are
 * `role:staff-N`), otherwise the persona's label.
 */
export function workspaceName<Labels extends Record<string, string>>(
  people: {
    learnerAccounts: readonly LearnerAccount[];
    staffInvitations?: readonly { id: string; name: string }[];
  },
  workspace: string,
  labels: Labels,
) {
  const staffId = /^[a-zA-Z]+:(staff-[1-9]\d*)$/.exec(workspace)?.[1];
  if (staffId) return people.staffInvitations?.find((row) => row.id === staffId)?.name ?? "Former staff member";
  return people.learnerAccounts.find((row) => row.id === workspace)?.name ?? labels[workspace] ?? "Learner";
}
export type LearnerAccountDraft = { firstName: string; lastName: string; email: string };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Validates a learner record draft; `exceptId` is the record being edited, whose own email may stay. */
export function learnerAccountErrors(
  accounts: readonly LearnerAccount[],
  draft: LearnerAccountDraft,
  exceptId?: string,
) {
  const errors: Partial<Record<keyof LearnerAccountDraft, string>> = {};
  if (!draft.firstName.trim() || draft.firstName.trim().length > 60) errors.firstName = "Enter a first name.";
  if (!draft.lastName.trim() || draft.lastName.trim().length > 60) errors.lastName = "Enter a last name.";
  const email = draft.email.trim().toLowerCase();
  if (!emailPattern.test(email)) errors.email = "Enter an email address such as name@example.org.";
  else if (accounts.some((row) => row.id !== exceptId && row.email === email))
    errors.email = "A learner with this email already exists.";
  return errors;
}

/** Adds a learner record; invalid or duplicate drafts leave the records unchanged. */
export function createLearnerAccount(accounts: LearnerAccount[], draft: LearnerAccountDraft): LearnerAccount[] {
  if (Object.keys(learnerAccountErrors(accounts, draft)).length) return accounts;
  const next = Math.max(0, ...issuedIds(accounts).map(idNumber)) + 1;
  return [
    ...accounts,
    {
      id: "learner-" + next,
      name: draft.firstName.trim() + " " + draft.lastName.trim(),
      email: draft.email.trim().toLowerCase(),
    },
  ];
}

/** The editable draft for an existing learner record. */
export function learnerAccountDraft(account: LearnerAccount): LearnerAccountDraft {
  const [firstName = "", ...rest] = account.name.split(" ");
  return { firstName, lastName: rest.join(" "), email: account.email };
}

/** Corrects a learner record's name or email; its id, placements and Class records are unchanged. */
export function updateLearnerAccount(
  accounts: LearnerAccount[],
  id: string,
  draft: LearnerAccountDraft,
): LearnerAccount[] {
  if (!accounts.some((row) => row.id === id) || Object.keys(learnerAccountErrors(accounts, draft, id)).length)
    return accounts;
  return accounts.map((row) =>
    row.id === id
      ? { ...row, name: draft.firstName.trim() + " " + draft.lastName.trim(), email: draft.email.trim().toLowerCase() }
      : row,
  );
}

/**
 * Merges a duplicate learner record into the record kept: the duplicate's identity is retained in the kept
 * record's `mergedFrom` history and the duplicate is removed. Re-keying the learner's placements and Class
 * records is done by the caller (`mergeLearnerRecords` in `state.ts`).
 */
export function mergeLearnerAccounts(
  accounts: LearnerAccount[],
  keepId: string,
  duplicateId: string,
): LearnerAccount[] {
  const keep = accounts.find((row) => row.id === keepId);
  const duplicate = accounts.find((row) => row.id === duplicateId);
  if (!keep || !duplicate || keepId === duplicateId) return accounts;
  const mergedFrom = [
    ...(keep.mergedFrom ?? []),
    { id: duplicate.id, name: duplicate.name, email: duplicate.email },
    ...(duplicate.mergedFrom ?? []),
  ];
  return accounts
    .filter((row) => row.id !== duplicateId)
    .map((row) => (row.id === keepId ? { ...row, mergedFrom } : row));
}

/**
 * Restores learner records in id order. Each id is the next one issued; the only gaps allowed are ids
 * retired by a merge (listed in some record's `mergedFrom`). Invalid, duplicate or out-of-order rows are
 * dropped.
 */
export function restoreLearnerAccounts(raw: unknown): LearnerAccount[] {
  if (!Array.isArray(raw)) return [];
  const rows = raw.slice(0, 500);
  const retired = new Set<string>(
    rows.flatMap((row) =>
      row && Array.isArray(row.mergedFrom)
        ? row.mergedFrom.flatMap((item: { id?: unknown } | null) =>
            item && typeof item.id === "string" && learnerIdPattern.test(item.id) ? [item.id] : [],
          )
        : [],
    ),
  );
  const accounts: LearnerAccount[] = [];
  let last = 0;
  for (const row of rows) {
    if (!row || typeof row !== "object" || typeof row.id !== "string" || typeof row.name !== "string") continue;
    let expected = last + 1;
    while (retired.has("learner-" + expected)) expected += 1;
    if (row.id !== "learner-" + expected) continue;
    const [firstName = "", ...rest] = row.name.trim().split(" ");
    const draft = { firstName, lastName: rest.join(" "), email: String(row.email ?? "") };
    if (Object.keys(learnerAccountErrors(accounts, draft)).length) continue;
    const issued = new Set(issuedIds(accounts));
    const mergedFrom = (Array.isArray(row.mergedFrom) ? row.mergedFrom : []).flatMap(
      (item: unknown): { id: string; name: string; email: string }[] => {
        const value = item as { id?: unknown; name?: unknown; email?: unknown } | null;
        return value &&
          typeof value.id === "string" &&
          learnerIdPattern.test(value.id) &&
          value.id !== row.id &&
          !issued.has(value.id) &&
          typeof value.name === "string" &&
          typeof value.email === "string"
          ? [{ id: value.id, name: value.name.trim().slice(0, 121), email: value.email.trim().slice(0, 254) }]
          : [];
      },
    );
    accounts.push({
      id: row.id,
      name: draft.firstName.trim() + " " + draft.lastName.trim(),
      email: draft.email.trim().toLowerCase(),
      ...(mergedFrom.length ? { mergedFrom } : {}),
    });
    last = expected;
  }
  return accounts;
}
