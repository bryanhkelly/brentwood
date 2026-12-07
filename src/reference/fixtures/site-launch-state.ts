import { meetings } from "./pilot-teaching.ts";
import { restoreQualification, type QualificationDraft } from "./launch-qualification-state.ts";
import type { LaunchPlanning } from "../../components/workspace/launch-workspace-page";
import {
  siteDesigns,
  siteTemplateContracts,
  websiteFonts,
  websiteMediaChoices,
  websitePalettes,
} from "./website-template-catalog.ts";

// Synthetic reference projections of the existing CAN OS launch and Becomuna website revision workflows.
export const palettes = websitePalettes.map((item) => item.id);
export const typography = ["editorial", "traditional", "contemporary"] as const;

export const launchSiteTypes = [
  { id: "church_community", label: "Church or faith community" },
  { id: "faith_based_org", label: "Faith-based organization or ministry" },
  { id: "community_nonprofit", label: "Community or nonprofit organization" },
  { id: "school_education", label: "School or education provider" },
  { id: "training_workforce", label: "Training or workforce organization" },
  { id: "independent_initiative", label: "Independent community initiative" },
  { id: "other", label: "Other" },
] as const;
export const launchFaithTraditions = [
  { id: "christian", label: "Christian" },
  { id: "muslim", label: "Muslim" },
  { id: "jewish", label: "Jewish" },
  { id: "hindu", label: "Hindu" },
  { id: "buddhist", label: "Buddhist" },
  { id: "sikh", label: "Sikh" },
  { id: "interfaith", label: "Interfaith or multifaith" },
  { id: "other", label: "Other tradition" },
] as const;
export const launchInterests = [
  { id: "grades-6-8", label: "Grades 6–8" },
  { id: "grades-9-12", label: "Grades 9–12" },
  { id: "afterschool", label: "After-school" },
  { id: "summer", label: "Summer & Breaks" },
  { id: "adult", label: "Adult Learning" },
  { id: "senior", label: "Older Adult Learning" },
] as const;
export const launchTiming = [
  { id: "weekdays", label: "Weekdays" },
  { id: "weekends", label: "Weekends" },
  { id: "daytime", label: "Daytime" },
  { id: "evenings", label: "Evenings" },
] as const;

export const initialPlanning: LaunchPlanning = {
  site: {
    siteType: "",
    faithOrientation: "undecided",
    faithTradition: "",
    host: "",
    delivery: "",
    affiliation: "",
    purpose: "",
  },
  program: { interests: [], audiences: "", timing: [], experiences: "" },
};

export function restorePlanning(raw: unknown): LaunchPlanning {
  const value = raw && typeof raw === "object" ? (raw as Partial<LaunchPlanning>) : {};
  const text = (input: unknown, max: number) => (typeof input === "string" ? input.trim().slice(0, max) : "");
  const option = (input: unknown, allowed: readonly string[]) =>
    typeof input === "string" && allowed.includes(input) ? input : "";
  const options = (input: unknown, allowed: readonly string[]) =>
    Array.isArray(input) ? [...new Set(input.filter((item): item is string => allowed.includes(item)))] : [];
  return {
    site: {
      siteType: option(
        value.site?.siteType,
        launchSiteTypes.map((item) => item.id),
      ),
      faithOrientation:
        option(value.site?.faithOrientation, ["faith_based", "not_faith_based", "undecided"]) || "undecided",
      faithTradition:
        value.site?.faithOrientation === "faith_based"
          ? option(
              value.site.faithTradition,
              launchFaithTraditions.map((item) => item.id),
            )
          : "",
      host: text(value.site?.host, 160),
      delivery: option(value.site?.delivery, ["physical", "digital", "both"]),
      affiliation: option(value.site?.affiliation, ["independent", "explore"]),
      purpose: text(value.site?.purpose, 2000),
      ...(typeof value.site?.contentReuseConsent === "boolean"
        ? { contentReuseConsent: value.site.contentReuseConsent }
        : {}),
    },
    program: {
      interests: options(
        value.program?.interests,
        launchInterests.map((item) => item.id),
      ),
      audiences: text(value.program?.audiences, 1000),
      timing: options(
        value.program?.timing,
        launchTiming.map((item) => item.id),
      ),
      experiences: text(value.program?.experiences, 1000),
    },
  };
}

export function validLaunchSite(site: LaunchPlanning["site"]) {
  return (
    !!site.siteType &&
    !!site.host &&
    !!site.delivery &&
    (!["church_community", "faith_based_org"].includes(site.siteType) || site.faithOrientation === "faith_based")
  );
}

export const launchPreparationIds = ["catalog", "facilities", "team", "schedule", "funding", "safety"] as const;
export type LaunchPreparationId = (typeof launchPreparationIds)[number];
export type LaunchPreparationReviews = Partial<Record<LaunchPreparationId, string>>;

function restorePreparation(raw: unknown): LaunchPreparationReviews {
  const value = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const result: LaunchPreparationReviews = {};
  for (const id of launchPreparationIds) {
    if (typeof value[id] === "string" && value[id].length <= 4000) result[id] = value[id];
  }
  return result;
}

// Self-reported planning evidence, not a qualification or operating authorization.
export type LaunchFacilityPlan = {
  room: string;
  occupancy: string;
  internet: string;
  wifi: string;
  downloadMbps: string;
  devices: string;
  stepFree: string;
  accessibleRestroom: string;
  equipment: string;
  notes: string;
  connectivityNotes?: string;
  accessibilityNotes?: string;
  deviceCategories?: { category: string; quantity: string }[];
};

export const initialFacilityPlan: LaunchFacilityPlan = {
  room: "",
  occupancy: "",
  internet: "",
  wifi: "",
  downloadMbps: "",
  devices: "",
  stepFree: "",
  accessibleRestroom: "",
  equipment: "",
  notes: "",
};

export function restoreFacilityPlan(raw: unknown): LaunchFacilityPlan {
  const value = raw && typeof raw === "object" ? (raw as Partial<LaunchFacilityPlan>) : {};
  const text = (input: unknown, max: number) => (typeof input === "string" ? input.trim().slice(0, max) : "");
  const choice = (input: unknown) =>
    typeof input === "string" && ["yes", "no", "unknown"].includes(input) ? input : "";
  const number = (input: unknown, max: number, integer: boolean) => {
    if (typeof input !== "string" || !input.trim()) return "";
    const n = Number(input);
    return Number.isFinite(n) && n >= 0 && n <= max && (!integer || Number.isInteger(n)) ? String(n) : "";
  };
  return {
    room: text(value.room, 120),
    occupancy: number(value.occupancy, 1000, true),
    internet: choice(value.internet),
    wifi: choice(value.wifi),
    downloadMbps: number(value.downloadMbps, 100000, false),
    devices: number(value.devices, 10000, true),
    ...(Array.isArray(value.deviceCategories)
      ? {
          deviceCategories: value.deviceCategories.slice(0, 30).flatMap((item) => {
            const category = text(item?.category, 64);
            const quantity = number(item?.quantity, 10000, true);
            return category && quantity !== "" ? [{ category, quantity }] : [];
          }),
        }
      : {}),
    ...(typeof value.connectivityNotes === "string" ? { connectivityNotes: text(value.connectivityNotes, 1000) } : {}),
    ...(typeof value.accessibilityNotes === "string"
      ? { accessibilityNotes: text(value.accessibilityNotes, 1000) }
      : {}),
    stepFree: choice(value.stepFree),
    accessibleRestroom: choice(value.accessibleRestroom),
    equipment: text(value.equipment, 1000),
    notes: text(value.notes, 2000),
  };
}

export function validFacilityPlan(value: LaunchFacilityPlan) {
  return (
    !!value.room &&
    !!value.occupancy &&
    Number(value.occupancy) > 0 &&
    !!value.internet &&
    !!value.wifi &&
    !!value.devices &&
    !!value.stepFree &&
    !!value.accessibleRestroom &&
    (!value.deviceCategories?.length ||
      (new Set(value.deviceCategories.map((item) => item.category.toLowerCase())).size ===
        value.deviceCategories.length &&
        value.deviceCategories.reduce((total, item) => total + Number(item.quantity), 0) === Number(value.devices)))
  );
}

export type LaunchRoom = LaunchFacilityPlan & { id: string };

export function launchRooms(snapshot: LaunchSnapshot): LaunchRoom[] {
  return [
    ...(snapshot.facilityPlan ? [{ ...snapshot.facilityPlan, id: "room" }] : []),
    ...(snapshot.additionalRooms ?? []),
  ];
}

export function restoreAdditionalRooms(raw: unknown): LaunchRoom[] {
  if (!Array.isArray(raw)) return [];
  const rooms: LaunchRoom[] = [];
  for (const input of raw.slice(0, 20)) {
    if (!input || typeof input !== "object" || typeof input.id !== "string" || !/^room-[1-9]\d*$/.test(input.id))
      continue;
    const plan = restoreFacilityPlan(input);
    if (
      !validFacilityPlan(plan) ||
      rooms.some((room) => room.id === input.id || room.room.toLowerCase() === plan.room.toLowerCase())
    )
      continue;
    rooms.push({ ...plan, id: input.id });
  }
  return rooms;
}

export function saveAdditionalRoom(snapshot: LaunchSnapshot, draft: LaunchFacilityPlan, id?: string): LaunchSnapshot {
  const plan = restoreFacilityPlan(draft);
  const rooms = snapshot.additionalRooms ?? [];
  if (
    !validFacilityPlan(plan) ||
    (id && !rooms.some((room) => room.id === id)) ||
    launchRooms(snapshot).some((room) => room.id !== id && room.room.toLowerCase() === plan.room.toLowerCase()) ||
    (!id && rooms.length >= 20)
  )
    return snapshot;
  const nextId = id ?? "room-" + (Math.max(0, ...rooms.map((room) => Number(room.id.slice(5)))) + 1);
  return { ...snapshot, additionalRooms: [...rooms.filter((room) => room.id !== nextId), { ...plan, id: nextId }] };
}

export function removeAdditionalRoom(snapshot: LaunchSnapshot, id: string): LaunchSnapshot {
  if (!snapshot.additionalRooms?.some((room) => room.id === id)) return snapshot;
  const operations = snapshot.operationsPlan;
  return {
    ...snapshot,
    additionalRooms: snapshot.additionalRooms.filter((room) => room.id !== id),
    ...(operations?.sessionRooms && Object.values(operations.sessionRooms).includes(id)
      ? {
          operationsPlan: {
            ...operations,
            scheduleConfirmed: false,
            sessionRooms: Object.fromEntries(Object.entries(operations.sessionRooms).filter(([, room]) => room !== id)),
          },
        }
      : {}),
  };
}

export const launchTeamRoles = [
  { id: "leader", label: "Site leader", personId: "siteHome", responsibility: "Site oversight and opening decision" },
  { id: "instructor", label: "Lead instructor", personId: "teacher", responsibility: "Instruction and curriculum" },
  { id: "registrar", label: "Registrar", personId: "registrar", responsibility: "Registration and learner records" },
  {
    id: "facilitator",
    label: "Room facilitator",
    personId: "facilitation",
    responsibility: "Session support and room readiness",
  },
] as const;

export type LaunchSessionTime = { date: string; start: string; end: string };

export function validSessionTime(value: LaunchSessionTime) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value.date) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(value.start) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(value.end) ||
    value.start >= value.end
  )
    return false;
  const date = new Date(value.date + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value.date;
}

export function launchSessionTime(plan: LaunchOperationsPlan | undefined, meetingId: string): LaunchSessionTime {
  return (
    plan?.sessionTimes?.[meetingId] ?? {
      date:
        ({ m1: "2026-12-01", m2: "2026-12-03", m3: "2026-12-07" } as Record<string, string>)[meetingId] ?? "2026-12-07",
      start: "09:00",
      end: "10:00",
    }
  );
}

export function validLaunchSchedule(plan: LaunchOperationsPlan | undefined) {
  if (!plan?.scheduleConfirmed) return false;
  const times = meetings.map((meeting) => launchSessionTime(plan, meeting.id));
  return (
    times.every(validSessionTime) &&
    times.every(
      (time, index) =>
        index === 0 ||
        times[index - 1]!.date < time.date ||
        (times[index - 1]!.date === time.date && times[index - 1]!.end <= time.start),
    )
  );
}

export function launchSchedule(snapshot: LaunchSnapshot) {
  return meetings.map((meeting) => {
    const time = launchSessionTime(snapshot.operationsPlan, meeting.id);
    const dateLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(
      new Date(time.date + "T00:00:00Z"),
    );
    const [hour, minute] = time.start.split(":").map(Number);
    const timeLabel = (hour! % 12 || 12) + ":" + String(minute).padStart(2, "0") + (hour! < 12 ? " AM" : " PM");
    return { ...meeting, ...time, label: dateLabel, timeLabel, room: launchSessionRoom(snapshot, meeting.id)?.room };
  });
}

export type LaunchOperationsPlan = {
  team: readonly string[];
  scheduleConfirmed: boolean;
  scheduleNotes: string;
  sessionRooms?: Record<string, string>;
  sessionTimes?: Record<string, LaunchSessionTime>;
  funding: "" | "free" | "sponsored";
  sponsor: string;
  registrationRequirements: string;
};

export const initialOperationsPlan: LaunchOperationsPlan = {
  team: [],
  scheduleConfirmed: false,
  scheduleNotes: "",
  funding: "",
  sponsor: "",
  registrationRequirements: "",
};

export function restoreOperationsPlan(raw: unknown): LaunchOperationsPlan {
  const value = raw && typeof raw === "object" ? (raw as Partial<LaunchOperationsPlan>) : {};
  const text = (input: unknown) => (typeof input === "string" ? input.trim().slice(0, 1000) : "");
  return {
    team: launchTeamRoles
      .filter((role) => Array.isArray(value.team) && value.team.includes(role.id))
      .map((role) => role.id),
    scheduleConfirmed:
      value.scheduleConfirmed === true &&
      (!value.sessionTimes || Object.values(value.sessionTimes).every((time) => !!time && validSessionTime(time))),
    scheduleNotes: text(value.scheduleNotes),
    ...(value.sessionRooms && typeof value.sessionRooms === "object"
      ? {
          sessionRooms: Object.fromEntries(
            Object.entries(value.sessionRooms).filter(
              ([id, room]) =>
                ["m1", "m2", "m3"].includes(id) && typeof room === "string" && /^room(?:-[1-9]\d*)?$/.test(room),
            ),
          ),
        }
      : {}),
    ...(value.sessionTimes && typeof value.sessionTimes === "object"
      ? {
          sessionTimes: Object.fromEntries(
            Object.entries(value.sessionTimes).filter(
              ([id, time]) =>
                meetings.some((meeting) => meeting.id === id) &&
                !!time &&
                typeof time === "object" &&
                validSessionTime(time),
            ),
          ),
        }
      : {}),
    funding: value.funding === "free" || value.funding === "sponsored" ? value.funding : "",
    sponsor: text(value.sponsor),
    registrationRequirements: text(value.registrationRequirements),
  };
}

export function launchSessionRoom(snapshot: LaunchSnapshot, meetingId: string) {
  const id = snapshot.operationsPlan?.sessionRooms?.[meetingId] ?? "room";
  return launchRooms(snapshot).find((room) => room.id === id);
}

export function validLaunchTeam(plan: LaunchOperationsPlan, delivery: string) {
  return launchTeamRoles.every(
    (role) => (role.id === "facilitator" && delivery === "digital") || plan.team.includes(role.id),
  );
}

export function validLaunchFunding(plan: LaunchOperationsPlan) {
  return (
    (plan.funding === "free" || (plan.funding === "sponsored" && !!plan.sponsor)) && !!plan.registrationRequirements
  );
}

export const launchAudiences = ["family", "student", "staff"] as const;
export type LaunchAudience = (typeof launchAudiences)[number];
export const launchAudienceEvidence = {
  family: [
    { id: "guardian", label: "Example guardian relationship record" },
    { id: "application", label: "Example student application" },
    { id: "consent", label: "Example participation consent" },
  ],
  student: [
    { id: "profile", label: "Review my fictional learner profile" },
    { id: "digital", label: "Request AI & Digital Skills" },
  ],
  staff: [
    { id: "orientation", label: "Example orientation completion" },
    { id: "qualification", label: "Example teaching qualification" },
    { id: "safety", label: "Example safeguarding training record" },
  ],
} as const;

export function normalizeAudienceEvidence(audience: LaunchAudience, raw: unknown): string[] {
  return launchAudienceEvidence[audience]
    .filter((item) => Array.isArray(raw) && raw.includes(item.id))
    .map((item) => item.id);
}

export function audienceEvidenceComplete(audience: LaunchAudience, evidence: readonly string[] | undefined) {
  return normalizeAudienceEvidence(audience, evidence).length === launchAudienceEvidence[audience].length;
}

export type AudienceReview = { revision: number; decision: "accepted" | "returned"; note: string };

export type AudiencePreparation = {
  revision: number;
  detail: string;
  requirements: boolean;
  submittedRevision: number | null;
  evidence?: string[];
  review?: AudienceReview;
};
export type LaunchAudienceDrafts = Partial<Record<LaunchAudience, AudiencePreparation>>;

export function restoreAudienceDrafts(raw: unknown): LaunchAudienceDrafts {
  const result: LaunchAudienceDrafts = {};
  if (!raw || typeof raw !== "object") return result;
  const values = raw as LaunchAudienceDrafts;
  for (const audience of launchAudiences) {
    const value = values[audience];
    if (!value || !Number.isSafeInteger(value.revision) || value.revision < 1 || typeof value.detail !== "string")
      continue;
    const evidence = value.evidence === undefined ? undefined : normalizeAudienceEvidence(audience, value.evidence);
    const submittedRevision =
      value.submittedRevision === value.revision &&
      value.requirements === true &&
      !!value.detail.trim() &&
      (evidence === undefined || audienceEvidenceComplete(audience, evidence))
        ? value.revision
        : null;
    const review = value.review;
    result[audience] = {
      revision: value.revision,
      detail: value.detail.slice(0, 1000),
      requirements: value.requirements === true,
      submittedRevision,
      ...(evidence !== undefined ? { evidence } : {}),
      ...(review &&
      submittedRevision !== null &&
      review.revision === submittedRevision &&
      audienceEvidenceComplete(audience, evidence) &&
      (review.decision === "accepted" || review.decision === "returned") &&
      typeof review.note === "string" &&
      review.note.trim()
        ? { review: { revision: review.revision, decision: review.decision, note: review.note.trim().slice(0, 1000) } }
        : {}),
    };
  }
  return result;
}

export function saveAudienceDraft(
  drafts: LaunchAudienceDrafts,
  audience: LaunchAudience,
  detail: string,
  requirements: boolean,
  evidence?: readonly string[],
): LaunchAudienceDrafts {
  const old = drafts[audience];
  const text = detail.trim().slice(0, 1000);
  const normalized = evidence === undefined ? old?.evidence : normalizeAudienceEvidence(audience, evidence);
  if (
    old?.detail === text &&
    old.requirements === requirements &&
    JSON.stringify(old.evidence) === JSON.stringify(normalized)
  )
    return drafts;
  return {
    ...drafts,
    [audience]: {
      revision: (old?.revision ?? 0) + 1,
      detail: text,
      requirements,
      submittedRevision: null,
      ...(normalized !== undefined ? { evidence: normalized } : {}),
    },
  };
}

export function submitAudienceDraft(drafts: LaunchAudienceDrafts, audience: LaunchAudience): LaunchAudienceDrafts {
  const value = drafts[audience];
  if (
    !value ||
    !value.detail.trim() ||
    !value.requirements ||
    value.submittedRevision === value.revision ||
    (value.evidence !== undefined && !audienceEvidenceComplete(audience, value.evidence))
  )
    return drafts;
  return { ...drafts, [audience]: { ...value, submittedRevision: value.revision } };
}

export function reviewAudienceDraft(
  drafts: LaunchAudienceDrafts,
  audience: LaunchAudience,
  decision: AudienceReview["decision"],
  note: string,
): LaunchAudienceDrafts {
  const value = drafts[audience];
  if (
    !value ||
    value.submittedRevision !== value.revision ||
    value.review ||
    !audienceEvidenceComplete(audience, value.evidence) ||
    !note.trim()
  )
    return drafts;
  return {
    ...drafts,
    [audience]: { ...value, review: { revision: value.revision, decision, note: note.trim().slice(0, 1000) } },
  };
}

export type OperatingAuthorization = {
  id: number;
  qualificationRevision: number;
  evidence: string;
  issuer: "example-authority";
  revoked: boolean;
  reason: string;
};

export type LaunchSnapshot = {
  /** Historical opening milestone, independent of current registration availability. */
  opened?: boolean;
  authorizations?: OperatingAuthorization[];
  facilityPlan?: LaunchFacilityPlan;
  additionalRooms?: LaunchRoom[];
  operationsPlan?: LaunchOperationsPlan;
  audienceDrafts?: LaunchAudienceDrafts;
  qualification?: QualificationDraft;
  planning: LaunchPlanning;
  preparation: LaunchPreparationReviews;
  savedName: string;
  outreach: boolean;
  review: boolean;
  generation: "idle" | "queued" | "running" | "partial" | "succeeded";
  enrollment: boolean;
};

export function authorizationEvidence(snapshot: LaunchSnapshot) {
  return JSON.stringify([snapshot.qualification, snapshot.savedName, snapshot.preparation]);
}

export function currentOperatingAuthorization(snapshot: LaunchSnapshot) {
  const current = snapshot.authorizations?.at(-1);
  return current &&
    !current.revoked &&
    snapshot.review &&
    snapshot.qualification?.review?.decision === "ready" &&
    current.qualificationRevision === snapshot.qualification.revision &&
    current.evidence === authorizationEvidence(snapshot)
    ? current
    : undefined;
}

export function grantOperatingAuthorization(snapshot: LaunchSnapshot, reason: string): LaunchSnapshot {
  reason = reason.trim().slice(0, 1000);
  const qualification = snapshot.qualification;
  if (
    !snapshot.review ||
    !qualification ||
    qualification.review?.decision !== "ready" ||
    !launchPreparationIds.every((id) => !!snapshot.preparation[id]) ||
    !reason ||
    currentOperatingAuthorization(snapshot)
  )
    return snapshot;
  const history = snapshot.authorizations ?? [];
  return {
    ...snapshot,
    authorizations: [
      ...history,
      {
        id: (history.at(-1)?.id ?? 0) + 1,
        qualificationRevision: qualification.revision,
        evidence: authorizationEvidence(snapshot),
        issuer: "example-authority",
        revoked: false,
        reason,
      },
    ],
  };
}

export function revokeOperatingAuthorization(snapshot: LaunchSnapshot, reason: string): LaunchSnapshot {
  const current = currentOperatingAuthorization(snapshot);
  reason = reason.trim().slice(0, 1000);
  if (!current || !reason) return snapshot;
  return {
    ...snapshot,
    enrollment: false,
    authorizations: snapshot.authorizations!.map((row) =>
      row.id === current.id ? { ...row, revoked: true, reason: row.reason + " · Revoked: " + reason } : row,
    ),
  };
}

export const initialLaunch: LaunchSnapshot = {
  planning: initialPlanning,
  preparation: {},
  savedName: "",
  outreach: false,
  review: false,
  generation: "idle",
  enrollment: false,
};

export const websitePages = [
  { id: "home", label: "Home" },
  { id: "about", label: "About us" },
  { id: "leadership", label: "Leadership" },
  { id: "programs", label: "Programs" },
  { id: "contact", label: "Contact" },
] as const;

export function enabledWebsitePages(draft: WebsiteDraft) {
  return draft.pageOrder ?? websitePages.map((page) => page.id);
}

export function siteStorySuggestion(site: LaunchPlanning["site"]) {
  return site.contentReuseConsent === true ? site.purpose.trim() : "";
}

export function applySiteStorySuggestion(draft: WebsiteDraft, site: LaunchPlanning["site"]): WebsiteDraft {
  const suggestion = siteStorySuggestion(site);
  if (!suggestion || draft.communityStory?.trim()) return draft;
  return { ...draft, communityStory: suggestion.slice(0, 2000) };
}

// Live synthetic offering projection; not part of the immutable editorial revision.
export type WebsiteProgram = {
  id: string;
  title: string;
  faculty: string;
  detail: string;
  registrationOpen: boolean;
  registered: boolean;
};

export type WebsiteDraft = {
  identity: string;
  pageOrder?: readonly string[];
  heroHeadline?: string;
  welcomeMessage?: string;
  vision?: string;
  communityStory?: string;
  leadershipWelcome?: string;
  headingFont?: string;
  bodyFont?: string;
  logoId?: string;
  heroMediaId?: string;
  heroMediaAlt?: string;
  about: string;
  contact: string;
  palette: string;
  typography: string;
  faculty: string;
  templateCode: string;
  designId: string;
};

export type WebsiteRevision = {
  id: number;
  content: WebsiteDraft;
};

export type WebsiteSnapshot = {
  revisions: WebsiteRevision[];
  approved: number[];
  published: number | null;
  previews?: WebsitePreviewGrant[];
  publications?: WebsitePublication[];
};

export type WebsitePreviewGrant = {
  id: number;
  revisionId: number;
  token: string;
  expiresAt: number;
  revoked: boolean;
};
export type WebsitePublication = { id: number; revisionId: number; withdrawn: boolean };

export const initialWebsite: WebsiteSnapshot = { revisions: [], approved: [], published: null };

export function initialWebsiteDraft(identity = "Community Learning Center", faculty = "Jordan Williams"): WebsiteDraft {
  return {
    identity,
    about: "Community-rooted learning for young people, adults and families.",
    contact: "learning@example.org",
    palette: "signature",
    typography: "editorial",
    faculty,
    templateCode: "community-center",
    designId: "community",
  };
}

export function validWebsiteDraft(draft: WebsiteDraft) {
  return (
    (draft.pageOrder === undefined ||
      (Array.isArray(draft.pageOrder) &&
        draft.pageOrder[0] === "home" &&
        draft.pageOrder.includes("contact") &&
        new Set(draft.pageOrder).size === draft.pageOrder.length &&
        draft.pageOrder.every((id) => websitePages.some((page) => page.id === id)))) &&
    !!draft.identity.trim() &&
    draft.identity.length <= 200 &&
    !!draft.about.trim() &&
    draft.about.length <= 4000 &&
    !!draft.contact.trim() &&
    draft.contact.length <= 200 &&
    (["heroHeadline", "welcomeMessage", "vision", "communityStory", "leadershipWelcome"] as const).every(
      (key) => draft[key] === undefined || (typeof draft[key] === "string" && draft[key].length <= 2000),
    ) &&
    [draft.headingFont, draft.bodyFont].every(
      (font) => font === undefined || font === "" || websiteFonts.some((item) => item.id === font),
    ) &&
    (draft.logoId === undefined || draft.logoId === "" || draft.logoId === "mark") &&
    (draft.heroMediaAlt === undefined ||
      (typeof draft.heroMediaAlt === "string" && draft.heroMediaAlt.length <= 250)) &&
    (draft.heroMediaId === undefined ||
      draft.heroMediaId === "" ||
      (websiteMediaChoices.some((item) => item.id === draft.heroMediaId) &&
        typeof draft.heroMediaAlt === "string" &&
        !!draft.heroMediaAlt.trim())) &&
    (palettes as readonly string[]).includes(draft.palette) &&
    (typography as readonly string[]).includes(draft.typography) &&
    typeof draft.faculty === "string" &&
    draft.faculty.length <= 200 &&
    siteTemplateContracts.some((item) => item.code === draft.templateCode) &&
    siteDesigns.some((item) => item.id === draft.designId)
  );
}

export function saveWebsiteRevision(state: WebsiteSnapshot, content: WebsiteDraft): WebsiteSnapshot {
  if (!validWebsiteDraft(content)) return state;
  const latest = state.revisions.at(-1);
  if (latest && JSON.stringify(latest.content) === JSON.stringify(content)) return state;
  return {
    ...state,
    revisions: [
      ...state.revisions,
      {
        id: (latest?.id ?? 0) + 1,
        content: { ...content, ...(content.pageOrder ? { pageOrder: [...content.pageOrder] } : {}) },
      },
    ],
  };
}

export function approveWebsiteRevision(state: WebsiteSnapshot, id: number): WebsiteSnapshot {
  if (!state.revisions.some((revision) => revision.id === id) || state.approved.includes(id)) return state;
  return { ...state, approved: [...state.approved, id] };
}

export function publishWebsiteRevision(state: WebsiteSnapshot, id: number): WebsiteSnapshot {
  if (!state.approved.includes(id) || !state.revisions.some((revision) => revision.id === id)) return state;
  if (state.published === id) return state;
  const history =
    state.publications ?? (state.published === null ? [] : [{ id: 1, revisionId: state.published, withdrawn: false }]);
  return {
    ...state,
    published: id,
    publications: [
      ...history.map((row) => ({ ...row, withdrawn: true })),
      { id: (history.at(-1)?.id ?? 0) + 1, revisionId: id, withdrawn: false },
    ],
  };
}

export function withdrawWebsiteRevision(state: WebsiteSnapshot): WebsiteSnapshot {
  if (state.published === null) return state;
  const history = state.publications ?? [{ id: 1, revisionId: state.published, withdrawn: false }];
  return { ...state, published: null, publications: history.map((row) => ({ ...row, withdrawn: true })) };
}

export function createWebsitePreview(
  state: WebsiteSnapshot,
  revisionId: number,
  token: string,
  now: number,
): WebsiteSnapshot {
  if (
    !state.revisions.some((row) => row.id === revisionId) ||
    !/^[a-zA-Z0-9-]{16,100}$/.test(token) ||
    !Number.isFinite(now) ||
    state.previews?.some((row) => row.token === token)
  )
    return state;
  const previews = state.previews ?? [];
  return {
    ...state,
    previews: [
      ...previews,
      { id: (previews.at(-1)?.id ?? 0) + 1, revisionId, token, expiresAt: now + 3600000, revoked: false },
    ],
  };
}

export function revokeWebsitePreview(state: WebsiteSnapshot, id: number): WebsiteSnapshot {
  if (!state.previews?.some((row) => row.id === id && !row.revoked)) return state;
  return { ...state, previews: state.previews.map((row) => (row.id === id ? { ...row, revoked: true } : row)) };
}

export function resolveWebsitePreview(state: WebsiteSnapshot, token: string, now: number) {
  const preview = state.previews?.find((row) => row.token === token && !row.revoked && row.expiresAt > now);
  return preview ? state.revisions.find((row) => row.id === preview.revisionId) : undefined;
}

export function restoreWebsite(raw: unknown): WebsiteSnapshot {
  if (!raw || typeof raw !== "object") return { ...initialWebsite };
  const input = raw as Partial<WebsiteSnapshot>;
  const revisions: WebsiteRevision[] = [];
  if (Array.isArray(input.revisions)) {
    for (const value of input.revisions) {
      if (
        value &&
        typeof value === "object" &&
        Number.isSafeInteger(value.id) &&
        value.id > (revisions.at(-1)?.id ?? 0) &&
        value.content &&
        typeof value.content === "object" &&
        (["identity", "about", "contact", "palette", "typography", "faculty"] as const).every(
          (key) => typeof value.content[key] === "string",
        ) &&
        validWebsiteDraft({ ...initialWebsiteDraft(), ...value.content })
      ) {
        revisions.push({ id: value.id, content: { ...initialWebsiteDraft(), ...value.content } });
      }
    }
  }
  const ids = new Set(revisions.map((revision) => revision.id));
  const approved = Array.isArray(input.approved) ? [...new Set(input.approved.filter((id) => ids.has(id)))] : [];
  const published = typeof input.published === "number" && approved.includes(input.published) ? input.published : null;
  const previews = Array.isArray(input.previews)
    ? input.previews.filter(
        (row, i, rows) =>
          row &&
          Number.isSafeInteger(row.id) &&
          ids.has(row.revisionId) &&
          typeof row.token === "string" &&
          /^[a-zA-Z0-9-]{16,100}$/.test(row.token) &&
          Number.isFinite(row.expiresAt) &&
          typeof row.revoked === "boolean" &&
          rows.findIndex((item) => item?.id === row.id || item?.token === row.token) === i,
      )
    : undefined;
  const publications = Array.isArray(input.publications)
    ? input.publications
        .filter(
          (row) =>
            row &&
            Number.isSafeInteger(row.id) &&
            approved.includes(row.revisionId) &&
            typeof row.withdrawn === "boolean",
        )
        .map((row, i, rows) => ({
          ...row,
          withdrawn: row.withdrawn || i !== rows.length - 1 || row.revisionId !== published,
        }))
    : undefined;
  return {
    revisions,
    approved,
    published,
    ...(previews ? { previews } : {}),
    ...(publications ? { publications } : {}),
  };
}

export function restoreLaunch(raw: unknown, websitePublished: boolean): LaunchSnapshot {
  if (!raw || typeof raw !== "object") return { ...initialLaunch };
  const v = raw as Partial<LaunchSnapshot>;
  const qualification = restoreQualification(v.qualification);
  const savedName = typeof v.savedName === "string" ? v.savedName.trim().slice(0, 200) : "";
  const outreach = !!savedName && v.outreach === true;
  const generation =
    outreach && ["queued", "running", "partial", "succeeded"].includes(v.generation ?? "") ? v.generation! : "idle";
  const review = generation === "succeeded" && v.review === true;
  return {
    ...(v.facilityPlan && validFacilityPlan(restoreFacilityPlan(v.facilityPlan))
      ? { facilityPlan: restoreFacilityPlan(v.facilityPlan) }
      : {}),
    ...(v.additionalRooms
      ? {
          additionalRooms: restoreAdditionalRooms(v.additionalRooms).filter(
            (room) => room.room.toLowerCase() !== restoreFacilityPlan(v.facilityPlan).room.toLowerCase(),
          ),
        }
      : {}),
    ...(v.operationsPlan ? { operationsPlan: restoreOperationsPlan(v.operationsPlan) } : {}),
    ...(v.audienceDrafts ? { audienceDrafts: restoreAudienceDrafts(v.audienceDrafts) } : {}),
    ...(qualification ? { qualification } : {}),
    ...(Array.isArray(v.authorizations)
      ? {
          authorizations: v.authorizations.filter(
            (row) =>
              row &&
              Number.isSafeInteger(row.id) &&
              Number.isSafeInteger(row.qualificationRevision) &&
              typeof row.evidence === "string" &&
              row.issuer === "example-authority" &&
              typeof row.revoked === "boolean" &&
              typeof row.reason === "string",
          ),
        }
      : {}),
    planning: restorePlanning(v.planning),
    preparation: restorePreparation(v.preparation),
    savedName,
    outreach,
    generation,
    review,
    enrollment: websitePublished && review && v.enrollment === true,
    ...(v.opened === true ? { opened: true } : {}),
  };
}
