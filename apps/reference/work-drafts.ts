/** Synthetic private working copies. Business submission and draft removal are one state transition. */
export type WorkDraft = Record<string, string>;
export type WorkDrafts = Record<string, WorkDraft>;

const keyPattern =
  /^(?:siteHome:conversation:(?:overview|community|website|programs|people|spaces|outreach|enrollment|scheduling|opening)(?::(?:east-bay|site-[1-9]\d*))?|siteHome:program-studio:(?:community|org-[1-9]\d*):(?:[a-zA-Z]+|staff-[1-9]\d*)|siteHome:program-create:community|siteHome:campaign-setup:community|siteHome:school-year-setup:community|siteHome:program-setup:(?:community|program-[1-9]\d*)|practice:class-setup:proposal|registrar:enrollment-policy:community|(?:dashboard|family):registration:demo-(?:after-school|secondary|ministry)|(?:siteHome:faculty-invite|practice:faculty-onboarding):(?:center|east-bay|site-[1-9]\d*)|(?:dashboard|teaching):(?:assignment-author|assignment-response|assignment-grade|assignment-revision|assessment-response|message-reply|message-compose):[a-zA-Z0-9:-]{1,120})$/;
const fieldsAllowed = new Set([
  "title",
  "organizationId",
  "instructions",
  "conversation",
  "studio",
  "dueDate",
  "max",
  "response",
  "content",
  "overview",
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
  "courseId",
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
  "end",
  "year",
  "firstDay",
  "lastDay",
]);

export function restoreWorkDrafts(raw: unknown): WorkDrafts {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const drafts: WorkDrafts = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!keyPattern.test(key) || !value || typeof value !== "object" || Array.isArray(value)) continue;
    const fields: WorkDraft = {};
    for (const [field, text] of Object.entries(value)) {
      if (!fieldsAllowed.has(field) || typeof text !== "string") continue;
      if (field === "conversation") {
        if (key.startsWith("siteHome:conversation:") && text.length <= 120000) fields[field] = text;
      } else if (field === "studio") {
        if (key.startsWith("siteHome:program-studio:") && text.length <= 120000) fields[field] = text;
      } else if (field === "content") {
        // Formatting is structured text: a shortened copy would be unreadable, so drop it and keep the response.
        if (
          (key.includes(":assignment-response:") ||
            key.includes(":message-reply:") ||
            key.includes(":message-compose:")) &&
          text.length <= 120000
        )
          fields[field] = text;
      } else {
        fields[field] = text.slice(0, 12000);
      }
    }
    if (Object.keys(fields).length) drafts[key] = fields;
  }
  return drafts;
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
