/** Synthetic private working copies. Business submission and draft removal are one state transition. */
export type WorkDraft = Record<string, string>;
export type WorkDrafts = Record<string, WorkDraft>;

const keyPattern =
  /^(?:siteHome:conversation:(?:overview|community|website|programs|people|spaces|outreach|enrollment|scheduling|opening)|siteHome:program-create:community|siteHome:campaign-setup:community|siteHome:school-year-setup:community|siteHome:program-setup:community|practice:class-setup:proposal|registrar:enrollment-policy:community|(?:dashboard|family):registration:demo-(?:after-school|secondary|ministry)|siteHome:faculty-invite:(?:center|east-bay)|practice:faculty-onboarding:(?:center|east-bay)|(?:dashboard|teaching):(?:assignment-author|assignment-response|assignment-grade|assignment-revision|assessment-response|message-reply|message-compose):[a-zA-Z0-9:-]{1,120})$/;
const fieldsAllowed = new Set([
  "title",
  "instructions",
  "conversation",
  "dueDate",
  "max",
  "response",
  "points",
  "feedback",
  "reason",
  "rubric",
  "evidence",
  "reasoning",
  "subject",
  "body",
  "funding",
  "sponsor",
  "requirements",
  "step",
  "delivery",
  "capacity",
  "site",
  "course",
  "start",
  "tuition",
  "notes",
  "version",
  "profile",
  "description",
  "admission",
  "placement",
  "audience",
  "sender",
  "date",
  "time",
  "zone",
  "endDate",
  "year",
  "firstDay",
  "lastDay",
]);

export function restoreWorkDrafts(raw: unknown): WorkDrafts {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw)
      .filter(([key]) => keyPattern.test(key))
      .flatMap(([key, value]) => {
        if (!value || typeof value !== "object" || Array.isArray(value)) return [];
        const fields = Object.fromEntries(
          Object.entries(value)
            .filter(
              ([field, text]) =>
                fieldsAllowed.has(field) &&
                typeof text === "string" &&
                (field !== "conversation" || (key.startsWith("siteHome:conversation:") && text.length <= 120000)),
            )
            .map(([field, text]) => [field, field === "conversation" ? text : (text as string).slice(0, 12000)]),
        );
        return Object.keys(fields).length ? [[key, fields]] : [];
      }),
  );
}

export function writeWorkDraft(drafts: WorkDrafts, key: string, fields: WorkDraft): WorkDrafts {
  if (!keyPattern.test(key)) return drafts;
  return restoreWorkDrafts({ ...drafts, [key]: { ...drafts[key], ...fields } });
}

export function clearWorkDraft(drafts: WorkDrafts, key?: string): WorkDrafts {
  if (!key || !Object.hasOwn(drafts, key)) return drafts;
  const next = { ...drafts };
  delete next[key];
  return next;
}
