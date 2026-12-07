import type {
  CampaignDraft,
  CampaignProjection,
  CampaignStatus,
} from "../../components/workspace/campaign-detail-page";

export const audienceCatalog = {
  "Interested families": {
    consented: [
      { name: "Jordan Ellis", outcome: "Delivered" },
      { name: "Alex Morgan", outcome: "Delivered" },
      { name: "Riley Chen", outcome: "Delivered" },
    ],
    suppressed: [{ name: "Sam Rivera", reason: "No consent" }],
  },
  "Admitted applicants": {
    consented: [
      { name: "Riley Chen", outcome: "Delivered" },
      { name: "Alex Morgan", outcome: "Failed" },
    ],
    suppressed: [
      { name: "Sam Rivera", reason: "No consent" },
      { name: "Jordan Ellis", reason: "Not admitted" },
    ],
  },
  "Active learners": {
    consented: [
      { name: "Alex Morgan", outcome: "Delivered" },
      { name: "Riley Chen", outcome: "Delivered" },
    ],
    suppressed: [],
  },
} as const;

export const campaignSenders = ["Cedar Learning <updates@example.com>", "North site <north@example.com>"] as const;
const zones = ["America/Los_Angeles", "America/New_York", "UTC"];

export type CampaignRecord = {
  id: number;
  sourcePlanId: number | null;
  draft: CampaignDraft;
  status: CampaignStatus;
  snapshot: CampaignProjection | null;
};

export function newCampaign(id: number, sourcePlanId: number | null = null, name = "", content = ""): CampaignRecord {
  return {
    id,
    sourcePlanId,
    draft: {
      name,
      content,
      audience: "Interested families",
      sender: campaignSenders[0],
      date: "2026-12-15",
      time: "09:00",
      zone: "America/New_York",
    },
    status: "draft",
    snapshot: null,
  };
}

export function campaignProjection(draft: CampaignDraft): CampaignProjection {
  const audience = Object.hasOwn(audienceCatalog, draft.audience)
    ? audienceCatalog[draft.audience as keyof typeof audienceCatalog]
    : { consented: [], suppressed: [] };
  return {
    ...draft,
    consented:
      draft.placement === "dashboard"
        ? []
        : audience.consented.map((person) => ({ name: person.name, outcome: "Pending" })),
    suppressed: draft.placement === "dashboard" ? [] : audience.suppressed.map((person) => ({ ...person })),
  };
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function canScheduleCampaign(record: CampaignRecord) {
  const d = record.draft;
  return (
    record.status === "draft" &&
    !!d.name.trim() &&
    !!d.content.trim() &&
    /^\d{4}-\d{2}-\d{2}$/.test(d.date) &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(d.time) &&
    (campaignSenders as readonly string[]).includes(d.sender) &&
    zones.includes(d.zone) &&
    (d.placement === "dashboard"
      ? (d.audience === "Active learners" || d.audience === "All site members") &&
        d.sender === campaignSenders[0] &&
        !!d.endDate &&
        validDate(d.date) &&
        validDate(d.endDate) &&
        d.endDate >= d.date
      : campaignProjection(d).consented.length > 0)
  );
}

export function changeCampaign(
  record: CampaignRecord,
  action: "schedule" | "reconcile" | "cancel" | "reopen" | "retry",
): CampaignRecord {
  if (action === "schedule" && canScheduleCampaign(record)) {
    return { ...record, status: "scheduled", snapshot: campaignProjection(record.draft) };
  }
  if (action === "cancel" && record.status === "scheduled") return { ...record, status: "cancelled" };
  if (action === "reopen" && record.status === "cancelled") return { ...record, status: "draft", snapshot: null };
  const snapshot = record.snapshot;
  if (action === "reconcile" && record.status === "scheduled" && snapshot && snapshot.placement !== "dashboard") {
    const audience = audienceCatalog[snapshot.audience as keyof typeof audienceCatalog];
    return {
      ...record,
      status: "sent",
      snapshot: {
        ...snapshot,
        consented: snapshot.consented.map((person) => ({
          ...person,
          outcome: audience?.consented.find((candidate) => candidate.name === person.name)?.outcome ?? "Failed",
        })),
      },
    };
  }
  if (action === "retry" && record.status === "sent" && snapshot) {
    return {
      ...record,
      snapshot: {
        ...snapshot,
        consented: snapshot.consented.map((person) =>
          person.outcome === "Failed" ? { ...person, outcome: "Delivered" } : person,
        ),
      },
    };
  }
  return record;
}

function normalizeDraft(raw: unknown): CampaignDraft {
  const d = raw && typeof raw === "object" ? (raw as Partial<CampaignDraft>) : {};
  const clean = (value: unknown, limit: number) => (typeof value === "string" ? value.slice(0, limit) : "");
  return {
    name: clean(d.name, 160),
    content: clean(d.content, 4000),
    audience:
      Object.hasOwn(audienceCatalog, d.audience ?? "") ||
      (d.placement === "dashboard" && d.audience === "All site members")
        ? d.audience!
        : "",
    ...(d.placement === "dashboard" ? { placement: "dashboard" as const, endDate: clean(d.endDate, 10) } : {}),
    sender: (campaignSenders as readonly string[]).includes(d.sender ?? "") ? d.sender! : "",
    date: clean(d.date, 10),
    time: clean(d.time, 5),
    zone: zones.includes(d.zone ?? "") ? d.zone! : "",
  };
}

export function restoreCampaigns(raw: unknown): CampaignRecord[] {
  if (!Array.isArray(raw)) return [];
  const records: CampaignRecord[] = [];
  for (const item of raw) {
    if (!item || !Number.isSafeInteger(item.id) || item.id <= (records.at(-1)?.id ?? 0)) continue;
    const sourcePlanId = Number.isSafeInteger(item.sourcePlanId) && item.sourcePlanId > 0 ? item.sourcePlanId : null;
    const record: CampaignRecord = { ...newCampaign(item.id, sourcePlanId), draft: normalizeDraft(item.draft) };
    if (["scheduled", "sent", "cancelled"].includes(item.status) && item.snapshot) {
      const draft = normalizeDraft(item.snapshot);
      const frozen = { ...record, draft };
      if (canScheduleCampaign(frozen)) {
        let next = changeCampaign(frozen, "schedule");
        if (item.status === "cancelled") next = changeCampaign(next, "cancel");
        if (item.status === "sent") {
          next = changeCampaign(next, "reconcile");
          if (next.snapshot && Array.isArray(item.snapshot.consented)) {
            next.snapshot = {
              ...next.snapshot,
              consented: next.snapshot.consented.map((person) => ({
                ...person,
                outcome: item.snapshot.consented.some(
                  (saved: { name?: string; outcome?: string } | null) =>
                    saved?.name === person.name && saved?.outcome === "Delivered",
                )
                  ? "Delivered"
                  : person.outcome,
              })),
            };
          }
        }
        records.push(next);
        continue;
      }
    }
    records.push(record);
  }
  return records;
}
