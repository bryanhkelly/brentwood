import type { OutreachDraft, OutreachRecord } from "../../components/workspace/outreach-workspace";

const purposes = ["site-announcement", "program-interest", "interest-invitation", "event-invitation"];
const recipients = [
  "Families",
  "Students",
  "Adult learners",
  "Older adults",
  "Congregation",
  "Community",
  "Partners",
  "Volunteers",
];
const channels = ["Email", "Social", "Print", "Text", "Share link", "Conversation kit"];
const formats = ["email", "flyer", "social", "handout", "qr-card"];

export const initialOutreachDraft: OutreachDraft = {
  title: "",
  purpose: "site-announcement",
  audience: "",
  relationship: "both",
  recipients: ["Community"],
  focus: "coming-soon",
  primaryHighlight: "Community learning opportunities",
  supportingHighlights: "",
  channels: ["Email", "Print"],
  headline: "",
  message: "",
  action: "Learn about our plans",
  formats: ["email", "flyer"],
};

export function normalizeOutreachDraft(raw: unknown): OutreachDraft {
  const value = raw && typeof raw === "object" ? (raw as Partial<OutreachDraft>) : {};
  const clean = (input: unknown, limit: number) => (typeof input === "string" ? input.trim().slice(0, limit) : "");
  const choice = (input: unknown, allowed: readonly string[], fallback: string) =>
    typeof input === "string" && allowed.includes(input) ? input : fallback;
  const choices = (input: unknown, allowed: readonly string[], fallback: readonly string[]) =>
    Array.isArray(input) ? [...new Set(input.filter((item) => allowed.includes(item)))] : [...fallback];
  return {
    title: clean(value.title, 160),
    purpose: purposes.includes(value.purpose ?? "") ? value.purpose! : "site-announcement",
    audience: clean(value.audience, 200),
    relationship: choice(value.relationship, ["known", "new", "both"], "both"),
    recipients: choices(value.recipients, recipients, initialOutreachDraft.recipients),
    focus: choice(value.focus, ["coming-soon", "feedback", "invitation", "recruiting", "update"], "coming-soon"),
    primaryHighlight: clean(value.primaryHighlight ?? initialOutreachDraft.primaryHighlight, 100),
    supportingHighlights: clean(value.supportingHighlights, 201)
      .split("\n")
      .map((item) => item.trim().slice(0, 100))
      .filter(Boolean)
      .slice(0, 2)
      .join("\n"),
    channels: choices(value.channels, channels, initialOutreachDraft.channels),
    headline: clean(value.headline, 160),
    message: clean(value.message, 1600),
    action: clean(value.action, 100),
    formats: Array.isArray(value.formats) ? [...new Set(value.formats.filter((item) => formats.includes(item)))] : [],
  };
}

export function validOutreachDraft(draft: OutreachDraft) {
  return !!(
    draft.title &&
    draft.audience &&
    draft.recipients.length &&
    draft.primaryHighlight &&
    draft.headline &&
    draft.message &&
    draft.action &&
    draft.channels.length &&
    draft.formats.length
  );
}

export function composeOutreach(draft: OutreachDraft, site: string, interests: string): OutreachDraft {
  return {
    ...draft,
    headline: (
      {
        "coming-soon": "New learning possibilities at ",
        feedback: "Help shape learning at ",
        invitation: "An invitation from ",
        recruiting: "Help build something at ",
        update: "A learning update from ",
      }[draft.focus as "coming-soon" | "feedback" | "invitation" | "recruiting" | "update"] + site
    ).slice(0, 160),
    message: (
      "We are exploring " +
      (draft.primaryHighlight || interests || "community learning opportunities") +
      " at " +
      site +
      ". Plans are not yet finalized. We invite " +
      (draft.audience || "community members") +
      " to help shape what comes next."
    ).slice(0, 1600),
  };
}

export function saveOutreach(records: readonly OutreachRecord[], raw: OutreachDraft, brand: string): OutreachRecord[] {
  const content = normalizeOutreachDraft(raw);
  if (!validOutreachDraft(content)) return [...records];
  const id = (records.at(-1)?.id ?? 0) + 1;
  return [...records, { id, content, brand, reviewed: false, archived: false }];
}

export function restoreOutreach(raw: unknown): OutreachRecord[] {
  if (!Array.isArray(raw)) return [];
  const records: OutreachRecord[] = [];
  for (const item of raw) {
    if (!item || !Number.isSafeInteger(item.id) || item.id <= (records.at(-1)?.id ?? 0)) continue;
    const content = normalizeOutreachDraft(item.content);
    if (!validOutreachDraft(content) || typeof item.brand !== "string") continue;
    records.push({
      id: item.id,
      content,
      brand: item.brand.slice(0, 200),
      reviewed: item.reviewed === true,
      archived: item.archived === true,
    });
  }
  return records;
}

export function eligibleCampaign(records: readonly OutreachRecord[], id: number | null) {
  return records.find(
    (item) => item.id === id && item.reviewed && !item.archived && item.content.formats.includes("email"),
  );
}
