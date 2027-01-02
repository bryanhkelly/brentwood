import { validCalendarDate } from "./calendar-state.ts";
import {
  isLearnerRecordId,
  isStaffWorkspace,
  personas,
  workspacePersona,
  workspaceStaffId,
  type Workspace,
} from "./persona.ts";

/** A draft, or a live event nobody has registered for yet, can still change in full. */
export function canEditEvent(event: CommunityEvent) {
  return event.status === "draft" || (event.status === "published" && !event.registrations.length);
}

export const eventTypes = [
  "Open house",
  "Workshop",
  "Webinar",
  "Conference",
  "Community gathering",
  "Training",
  "Field trip",
  "Fundraising event",
] as const;
export type EventType = (typeof eventTypes)[number];
export type EventStatus = "draft" | "published" | "in-progress" | "completed" | "cancelled";
export type Registration = {
  /** A persona workspace or a created learner. */
  person: Workspace;
  status: "confirmed" | "waitlisted" | "cancelled";
  attendance: "pending" | "present" | "absent";
  feedback?: string;
};
export type EventDraft = {
  title: string;
  type: EventType;
  description: string;
  date: string;
  start: string;
  end: string;
  location: string;
  roomId: string;
  capacity: number;
  audience: "community" | "public";
};
export type CommunityEvent = EventDraft & {
  id: string;
  /** The organizing workspace: a seeded organizer persona or a created staff member acting in their role. */
  owner: Workspace;
  /** Explicit publishing site, independent of the organizer persona. */
  publicSiteId?: "community-learning-center";
  status: EventStatus;
  publishedOnce: boolean;
  scheduleRevision: number;
  registrations: Registration[];
  followup: string;
};
export type EventResources = {
  publicSiteId?: "community-learning-center";
  rooms: readonly { id: string; capacity: number }[];
  bookings: readonly { roomId: string; date: string; start: string; end: string }[];
};
export const eventStatuses = ["draft", "published", "in-progress", "completed", "cancelled"] as const;
/** Site leaders, instructors and independent educators organize events, seeded or created. */
export const canManageEvents = (actor: Workspace) =>
  !isLearnerRecordId(actor) && ["siteHome", "teaching", "practice"].includes(workspacePersona(actor));
export const canViewEvent = (e: CommunityEvent, actor: Workspace) =>
  e.owner === actor ||
  (e.status !== "draft" &&
    e.publishedOnce !== false &&
    (e.audience === "public" ||
      ["dashboard", "family", "teaching", "facilitation", "registrar", "siteHome"].includes(workspacePersona(actor))));
export const canRegisterEvent = (e: CommunityEvent, actor: Workspace) =>
  actor !== e.owner &&
  canViewEvent(e, actor) &&
  !["siteHome", "intelligence", "shcuExecutive", "platform"].includes(workspacePersona(actor));
export function blankEvent(): EventDraft {
  return {
    title: "",
    type: "Workshop",
    description: "",
    date: "2026-12-12",
    start: "10:00",
    end: "11:00",
    location: "",
    roomId: "",
    capacity: 20,
    audience: "community",
  };
}
export function initialEvents(): CommunityEvent[] {
  return [
    {
      ...blankEvent(),
      id: "site-1",
      owner: "siteHome",
      publicSiteId: "community-learning-center",
      title: "Community learning open house",
      type: "Open house",
      description: "Meet instructors and explore upcoming programs.",
      end: "12:00",
      location: "Main hall",
      capacity: 2,
      audience: "public",
      status: "published",
      publishedOnce: true,
      scheduleRevision: 0,
      registrations: [],
      followup: "",
    },
  ];
}
function validDraft(d: EventDraft) {
  return (
    typeof d.title === "string" &&
    !!d.title.trim() &&
    d.title.length <= 120 &&
    eventTypes.includes(d.type) &&
    typeof d.description === "string" &&
    d.description.length <= 2000 &&
    typeof d.date === "string" &&
    validCalendarDate(d.date) &&
    typeof d.start === "string" &&
    typeof d.end === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(d.start) &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(d.end) &&
    d.end > d.start &&
    typeof d.location === "string" &&
    !!d.location.trim() &&
    d.location.length <= 200 &&
    typeof d.roomId === "string" &&
    /^(?:room(?:-[1-9]\d*)?)?$/.test(d.roomId) &&
    Number.isInteger(d.capacity) &&
    d.capacity >= 1 &&
    d.capacity <= 10000 &&
    (d.audience === "community" || d.audience === "public")
  );
}
function draftFields(d: EventDraft): EventDraft {
  return {
    title: d.title.trim(),
    type: d.type,
    description: d.description,
    date: d.date,
    start: d.start,
    end: d.end,
    location: d.location.trim(),
    roomId: d.roomId,
    capacity: d.capacity,
    audience: d.audience,
  };
}
/**
 * `learnerIds` are the created learners that exist; their registrations are kept. `staffIds` are the created
 * staff records that exist; events they organized are kept.
 */
export function restoreEvents(
  raw: unknown,
  learnerIds: readonly string[] = [],
  staffIds: readonly string[] = [],
): CommunityEvent[] {
  if (!Array.isArray(raw)) return initialEvents();
  const rows: CommunityEvent[] = [];
  for (const e of raw.slice(0, 200)) {
    if (
      !e ||
      typeof e !== "object" ||
      typeof e.id !== "string" ||
      !/^(site-1|event-[a-z0-9-]{1,80})$/.test(e.id) ||
      rows.some((r) => r.id === e.id) ||
      typeof e.owner !== "string" ||
      !(
        personas.some((persona) => persona === e.owner) ||
        (isStaffWorkspace(e.owner) && staffIds.includes(workspaceStaffId(e.owner)))
      ) ||
      !canManageEvents(e.owner) ||
      !validDraft(e) ||
      !eventStatuses.includes(e.status)
    )
      continue;
    const registrations: Registration[] = [];
    let confirmed = 0;
    for (const r of Array.isArray(e.registrations) ? e.registrations : []) {
      if (
        !r ||
        !(personas.includes(r.person) || learnerIds.includes(r.person)) ||
        !canRegisterEvent(e, r.person) ||
        registrations.some((old) => old.person === r.person) ||
        !["confirmed", "waitlisted", "cancelled"].includes(r.status)
      )
        continue;
      const status = r.status === "confirmed" && confirmed >= e.capacity ? "waitlisted" : r.status;
      if (status === "confirmed") confirmed++;
      const attendance =
        status === "confirmed" &&
        ["in-progress", "completed"].includes(e.status) &&
        ["present", "absent"].includes(r.attendance)
          ? r.attendance
          : "pending";
      registrations.push({
        person: r.person,
        status,
        attendance,
        ...(e.status === "completed" && attendance === "present" && typeof r.feedback === "string"
          ? { feedback: r.feedback.slice(0, 1000) }
          : {}),
      });
    }
    rows.push({
      ...draftFields(e),
      id: e.id,
      owner: e.owner,
      ...(e.owner === "siteHome" && (e.publicSiteId === "community-learning-center" || e.id === "site-1")
        ? { publicSiteId: "community-learning-center" as const }
        : {}),
      status: e.status,
      publishedOnce: e.status === "cancelled" ? e.publishedOnce !== false : e.status !== "draft",
      scheduleRevision: Number.isSafeInteger(e.scheduleRevision) && e.scheduleRevision >= 0 ? e.scheduleRevision : 0,
      registrations: e.status === "draft" ? [] : registrations,
      followup: e.status === "completed" && typeof e.followup === "string" ? e.followup.slice(0, 2000) : "",
    });
  }
  return rows;
}
export function eventCounts(e: CommunityEvent) {
  const confirmed = e.registrations.filter((r) => r.status === "confirmed").length;
  return {
    confirmed,
    available: Math.max(0, e.capacity - confirmed),
    waitlisted: e.registrations.filter((r) => r.status === "waitlisted").length,
    present: e.registrations.filter((r) => r.attendance === "present").length,
    feedback: e.registrations.filter((r) => !!r.feedback).length,
  };
}
export type EventCommand =
  | { kind: "create" | "edit" | "reschedule"; id: string; draft: EventDraft }
  | { kind: "publish" | "register" | "withdraw" | "start" | "complete" | "cancel"; id: string }
  | { kind: "attendance"; id: string; person: Workspace; attendance: "present" | "absent" }
  | { kind: "feedback" | "followup"; id: string; text: string };
export function changeEvent(
  rows: readonly CommunityEvent[],
  actor: Workspace,
  command: EventCommand,
  resources: EventResources = { rooms: [], bookings: [] },
): { rows: CommunityEvent[]; error?: string } {
  const fail = (error: string) => ({ rows: [...rows], error });
  if (command.kind === "create") {
    // Created learners attend events; organizers (seeded or created staff) create them under their own key.
    if (
      isLearnerRecordId(actor) ||
      !canManageEvents(actor) ||
      !/^event-[a-z0-9-]{1,80}$/.test(command.id) ||
      rows.some((r) => r.id === command.id) ||
      !validDraft(command.draft)
    )
      return fail("Enter valid event details.");
    return {
      rows: [
        ...rows,
        {
          ...draftFields(command.draft),
          id: command.id,
          owner: actor,
          ...(actor === "siteHome" && resources.publicSiteId === "community-learning-center"
            ? { publicSiteId: resources.publicSiteId }
            : {}),
          status: "draft",
          publishedOnce: false,
          scheduleRevision: 0,
          registrations: [],
          followup: "",
        },
      ],
    };
  }
  const event = rows.find((r) => r.id === command.id);
  if (!event || !canViewEvent(event, actor)) return fail("This event is unavailable.");
  const owner = actor === event.owner;
  const own = event.registrations.find((r) => r.person === actor);
  const save = (next: CommunityEvent) => ({ rows: rows.map((r) => (r.id === event.id ? next : r)) });
  function roomConflict(candidate: EventDraft) {
    if (!candidate.roomId) return "";
    const room = resources.rooms.find((r) => r.id === candidate.roomId);
    if (!room || !Number.isFinite(room.capacity) || room.capacity < candidate.capacity)
      return "Choose a room with enough capacity.";
    return [
      ...resources.bookings,
      ...rows.filter((r) => r.id !== event!.id && ["published", "in-progress"].includes(r.status)),
    ].some(
      (b) =>
        b.roomId === candidate.roomId &&
        b.date === candidate.date &&
        b.start < candidate.end &&
        b.end > candidate.start,
    )
      ? "The room is already reserved during this time."
      : "";
  }
  switch (command.kind) {
    case "reschedule": {
      if (!owner || event.status !== "published")
        return fail("Only a published event can be rescheduled by its organizer.");
      const next = {
        ...event,
        date: command.draft.date,
        start: command.draft.start,
        end: command.draft.end,
        roomId: command.draft.roomId,
        location: command.draft.location,
      };
      if (!validDraft(next)) return fail("Enter a valid schedule.");
      const conflict = roomConflict(next);
      if (conflict) return fail(conflict);
      if (
        ["date", "start", "end", "roomId", "location"].every(
          (key) => next[key as keyof EventDraft] === event[key as keyof EventDraft],
        )
      )
        return save(event);
      return save({ ...next, scheduleRevision: event.scheduleRevision + 1 });
    }
    case "edit": {
      if (!owner || !canEditEvent(event) || !validDraft(command.draft))
        return fail("Only an event nobody has registered for can be edited.");
      const next = { ...event, ...draftFields(command.draft) };
      const conflict = event.status === "published" ? roomConflict(next) : "";
      return conflict ? fail(conflict) : save(next);
    }
    case "publish": {
      if (!owner || event.status !== "draft") return fail("Only the organizer can publish a draft.");
      const conflict = roomConflict(event);
      if (conflict) return fail(conflict);
      return save({ ...event, status: "published", publishedOnce: true });
    }
    case "register": {
      if (!canRegisterEvent(event, actor) || event.status !== "published" || (own && own.status !== "cancelled"))
        return fail("Registration is unavailable.");
      return save({
        ...event,
        registrations: [
          ...event.registrations.filter((r) => r.person !== actor),
          { person: actor, status: eventCounts(event).available ? "confirmed" : "waitlisted", attendance: "pending" },
        ],
      });
    }
    case "withdraw": {
      if (event.status !== "published" || !own || own.status === "cancelled")
        return fail("Registration cannot be withdrawn.");
      const registrations = event.registrations.map((r): Registration =>
        r.person === actor ? { ...r, status: "cancelled" } : r,
      );
      const next = registrations.findIndex((r) => r.status === "waitlisted");
      if (own.status === "confirmed" && next >= 0)
        registrations[next] = { ...registrations[next]!, status: "confirmed" };
      return save({ ...event, registrations });
    }
    case "start":
      return owner && event.status === "published"
        ? save({ ...event, status: "in-progress" })
        : fail("Event cannot be started.");
    case "complete":
      return owner &&
        event.status === "in-progress" &&
        event.registrations.every((r) => r.status !== "confirmed" || r.attendance !== "pending")
        ? save({ ...event, status: "completed" })
        : fail("Record attendance for all confirmed participants before completing.");
    case "cancel":
      return owner && ["draft", "published"].includes(event.status)
        ? save({ ...event, status: "cancelled" })
        : fail("Event cannot be cancelled.");
    case "attendance":
      if (
        !owner ||
        event.status !== "in-progress" ||
        !event.registrations.some((r) => r.person === command.person && r.status === "confirmed")
      )
        return fail("Check-in is unavailable.");
      return save({
        ...event,
        registrations: event.registrations.map((r) =>
          r.person === command.person ? { ...r, attendance: command.attendance } : r,
        ),
      });
    case "feedback":
      if (
        event.status !== "completed" ||
        own?.attendance !== "present" ||
        !command.text.trim() ||
        command.text.length > 1000
      )
        return fail("Feedback is unavailable.");
      return save({
        ...event,
        registrations: event.registrations.map((r) =>
          r.person === actor ? { ...r, feedback: command.text.trim() } : r,
        ),
      });
    case "followup":
      return owner && event.status === "completed" && command.text.trim() && command.text.length <= 2000
        ? save({ ...event, followup: command.text.trim() })
        : fail("Enter a follow-up message for the completed event.");
  }
}

/** Public site live collection: editorial revisions remain immutable, event publication is independent. */
export function publicEvents(rows: readonly CommunityEvent[]) {
  return rows
    .filter(
      (event) =>
        event.owner === "siteHome" &&
        event.publishedOnce &&
        event.status === "published" &&
        event.audience === "public",
    )
    .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
}
