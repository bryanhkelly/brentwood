import { workspaceName } from "./learner-account-state";
import { useEffect, useState } from "react";
import {
  Button,
  CalendarPage,
  DropdownMenu,
  ProductIcon,
  Tooltip,
  DashboardPanel,
  CalendarEventDetails,
  UpcomingEvents,
  type ActivityType,
  type CalendarRecordReference,
  EventProfilePage,
  RecordAttribution,
  Link,
  CalendarSourceFilter,
  Select,
  ScheduleConflictList,
  SchedulingAssistant,
  Drawer,
  Field,
  Input,
  Inline,
  MonthCalendar,
  Panel,
  Stack,
  Textarea,
  Typography,
  type CalendarPageProps,
  type ScheduleEntry,
  type ScheduleColor,
  CheckboxField,
  PageSection,
} from "@becomuna/brentwood";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { launchSchedule } from "../../src/reference/fixtures/site-launch-state";
import { personas, workspacePersona, type Persona, type Workspace } from "./persona";
import {
  calendarOccurrences,
  commonAvailability,
  calendarBusyInterval,
  overlappingCalendarEntries,
  exportCalendarIcs,
  respondToCalendarEvent,
  restoreCalendarEvents,
  validCalendarDate,
  visiblePersonalEvents,
  type CalendarResponse,
  type PersonalCalendarEvent,
} from "./calendar-state";
import { communityDateTile, communityZoneName } from "./community-schedule";
import {
  assignmentPath,
  calendarPath,
  calendarRecordPath,
  classPath,
  routes,
  serviceEngagementPath,
  staffClassPath,
  calendarScopes,
  type CalendarScope,
} from "./routes";
import { instructorFor, type PilotState } from "./state";
import { personalReferenceOfferings, referenceOfferings } from "./reference-offerings";
import { canViewEvent, canRegisterEvent, changeEvent, eventCounts } from "./event-state";
import { communityEventPath } from "./routes";
import { engagementLabels, serviceSlots } from "./professional-state";
import { roomAssignments, roomName } from "./room-supervision";
import { liveRoomPath } from "./routes";
import { conferenceSlots } from "./conference-state";
import {
  learningRecommendationReason,
  publicLearningPath,
  toggleSavedLearning,
  sendLearningShare,
  learningSharePeople,
} from "./ecosystem-state";
import { LearningActions } from "./learning-discovery";
import { LearningOfferingCard, CommunityEventCard } from "./community-cards";
import { offeringAttribution, siteAttribution } from "./profile-brand";

const demoToday = "2026-12-06";
const scopeLabels: Record<CalendarScope, string> = {
  class: "Class calendar",
  program: "Program schedule",
  site: "Site calendar",
  organization: "Organization calendar",
  faculty: "Faculty schedule",
  family: "Family calendar",
};
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const sources = [
  "Room assignments",
  "Classes",
  "Discover classes",
  "Assignments",
  "Site events",
  "Study groups",
  "Conferences",
  "Observances",
  "Personal",
  "Professional services",
] as const;
type Source = (typeof sources)[number];
type Entry = ScheduleEntry & {
  sourceLabel: Source;
  destination?: string;
  assignmentId?: string;
  seriesId?: string;
  occurrenceStart?: string;
  cancelled?: boolean;
  scopes?: readonly CalendarScope[];
  location?: string;
  organizer?: string;
  organizerHref?: string;
  organizerImageSrc?: string;
  organizerLabel?: string;
  locationHref?: string;
  locationImageSrc?: string;
  blocksTime?: boolean;
  learningOfferingId?: string;
};
const sourceColors: Record<Source, ScheduleColor> = {
  "Room assignments": "community",
  Classes: "learning",
  "Discover classes": "study",
  Assignments: "assessment",
  "Site events": "community",
  "Study groups": "study",
  Conferences: "conference",
  Observances: "observance",
  Personal: "personal",
  "Professional services": "service",
};
/** Fallback by calendar; entries that know more precisely supply their own activity. */
const sourceActivities: Record<Source, ActivityType> = {
  "Room assignments": "class-session",
  Classes: "class-session",
  "Discover classes": "class-session",
  Assignments: "assignment",
  "Site events": "community-event",
  "Study groups": "study-group",
  Conferences: "conference",
  Observances: "observance",
  Personal: "personal",
  "Professional services": "appointment",
};
function minute(value: string) {
  const [hour, minutes] = value.split(":").map(Number);
  return hour! * 60 + minutes!;
}
function clock(value: number) {
  return String(Math.floor(value / 60)).padStart(2, "0") + ":" + String(value % 60).padStart(2, "0");
}
const personaNames: Record<Persona, string> = {
  dashboard: "Learner",
  adult: "Adult learner",
  olderAdult: "Older adult learner",
  family: "Guardian",
  teaching: "Teacher",
  practice: "Independent educator",
  facilitation: "Room facilitator",
  registrar: "Registrar",
  siteHome: "Site leader",
  shcuExecutive: "SHCU executive sponsor",
  intelligence: "Network leader",
  platform: "Platform administrator",
};

function day(value: string) {
  return new Date(value + "T12:00:00Z");
}
function key(value: Date) {
  return value.toISOString().slice(0, 10);
}
function shift(value: string, days: number) {
  const result = day(value);
  result.setUTCDate(result.getUTCDate() + days);
  return key(result);
}
function label(value: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" }).format(day(value));
}
function monthName(value: string) {
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(day(value));
}
function dateCell(value: string) {
  return { date: value, label: label(value), shortLabel: String(day(value).getUTCDate()), today: value === demoToday };
}
function monthCells(date: string) {
  const first = date.slice(0, 7) + "-01";
  const count = new Date(Date.UTC(day(first).getUTCFullYear(), day(first).getUTCMonth() + 1, 0)).getUTCDate();
  const offset = (day(first).getUTCDay() + 6) % 7;
  return [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: count }, (_, i) => dateCell(shift(first, i))),
  ];
}

/** Home uses the same date cells, scoped entries, and record links as the full calendar. */
export function HomeCalendar({ state, persona }: { state: PilotState; persona: Workspace }) {
  const [date, setDate] = useState(demoToday);
  const entries = projectCalendar(state, persona)
    .filter((entry) => !entry.cancelled)
    .map((entry) => ({ ...entry, recordHref: calendarDestination(entry).href }));
  return (
    <DashboardPanel
      id="home-calendar"
      title="Calendar"
      action={<Link href={"#" + calendarPath(date)}>View calendar</Link>}
    >
      <MonthCalendar
        density="compact"
        label={monthName(date)}
        weekdays={weekdays}
        cells={monthCells(date)}
        entries={entries}
        selectedDate={date}
        onDateChange={setDate}
        onEntryOpen={(entry) => {
          window.location.hash = calendarPath(entry.date, entry.id);
        }}
      />
    </DashboardPanel>
  );
}

function newDraft(owner: Workspace, date: string): PersonalCalendarEvent {
  return {
    id: "",
    owner,
    date,
    title: "",
    description: "",
    start: "09:00",
    end: "10:00",
    invitees: [],
    cancelled: false,
  };
}

export function projectCalendar(state: PilotState, workspace: Workspace, includeDiscovery = false): Entry[] {
  const persona = workspacePersona(workspace);
  const learning = ["dashboard", "family", "teaching", "registrar", "siteHome"].includes(persona);
  const academic = ["dashboard", "family", "teaching", "registrar", "siteHome"].includes(persona);
  const rows: Entry[] = [];
  if (persona === "adult" || persona === "olderAdult" || persona === "teaching") {
    const placements = state.personalLearning[workspace] ?? {};
    for (const offering of personalReferenceOfferings(state)) {
      if (!offering.schedule) continue;
      const registered = Object.hasOwn(placements, offering.id);
      if (!registered && !includeDiscovery) continue;
      const reason = learningRecommendationReason(
        offering,
        placements,
        state.participantIntelligence[workspace]?.goals,
        {
          ...state.participantIntelligence[workspace],
          followedInstitutionIds: (state.institutionFollows?.[workspace] ?? []).map((item) => item.id),
        },
      );
      const attribution = offeringAttribution(offering, state.website);
      const { date, start, end } = offering.schedule;
      rows.push({
        id: "learning-" + offering.id,
        date,
        title: offering.title + (registered ? " (Registered)" : reason ? " (Recommended)" : " (Available)"),
        description: registered ? "Registered class" : (reason ?? "Available class") + " · Not registered",
        timeLabel: start + "–" + end,
        startMinute: minute(start),
        endMinute: minute(end),
        sourceLabel: registered ? "Classes" : "Discover classes",
        color: registered ? "learning" : "study",
        activity: offering.experienceProfile === "community-workshop" ? "workshop" : "class-session",
        destination: publicLearningPath(offering.id),
        location: offering.site,
        organizer: attribution.provider.name,
        organizerHref: attribution.provider.href,
        organizerImageSrc: attribution.provider.imageSrc,
        organizerLabel: "Provided by",
        locationHref: attribution.site.href,
        locationImageSrc: attribution.site.imageSrc,
        blocksTime: registered,
        learningOfferingId: offering.id,
      });
    }
  }
  if (persona === "facilitation")
    rows.push(
      ...roomAssignments.map((a): Entry => ({
        id: a.id,
        date: a.date,
        title: a.label,
        timeLabel: a.start + "–" + a.end,
        startMinute: minute(a.start),
        endMinute: minute(a.end),
        description: "Physical supervision · " + a.learnerIds.length + " expected learners",
        location: roomName(state, a),
        organizer: "Room facilitator",
        sourceLabel: "Room assignments",
        destination: liveRoomPath(a.id),
        blocksTime: true,
        color: "community",
      })),
    );
  if (learning) {
    rows.push(
      ...launchSchedule(state.launch).map((session): Entry => ({
        id: session.id,
        date: session.date,
        title: pilotClass.title,
        timeLabel: session.timeLabel,
        startMinute: minute(session.start),
        endMinute: minute(session.end),
        description: session.detail,
        location: session.room ?? "Community learning center",
        organizer: instructorFor(state).name,
        sourceLabel: "Classes",
        destination:
          persona === "dashboard"
            ? classPath(pilotClass.id)
            : persona === "teaching"
              ? staffClassPath(pilotClass.id, "instructor")
              : persona === "facilitation"
                ? staffClassPath(pilotClass.id, "facilitator")
                : persona === "siteHome"
                  ? routes.classRecord.path
                  : undefined,
      })),
      ...referenceOfferings(state).flatMap((offering): Entry[] => {
        if (!/^(program|class)-[1-9]\d*$/.test(offering.id) || !offering.schedule) return [];
        const registered = Object.hasOwn(state.ecosystem, offering.id);
        if (persona === "dashboard" && !registered) return [];
        const { date, start, end } = offering.schedule;
        return [
          {
            id: "learning-" + offering.id,
            date,
            title: offering.title,
            timeLabel: start + "–" + end,
            startMinute: minute(start),
            endMinute: minute(end),
            description: registered ? "Registered Program Class" : "Scheduled Program Class",
            location: offering.site,
            organizer: instructorFor(state).name,
            sourceLabel: "Classes",
            color: "learning",
            activity: offering.experienceProfile === "community-workshop" ? "workshop" : "class-session",
            destination:
              persona === "siteHome"
                ? routes.programs.path +
                  "?program=" +
                  state.programPlans.find((planned) => planned.classRecords.some((record) => record.id === offering.id))
                    ?.id +
                  "&class=" +
                  offering.id
                : persona === "dashboard" && registered
                  ? classPath(offering.id)
                  : publicLearningPath(offering.id),
            blocksTime: persona !== "dashboard" || registered,
            learningOfferingId: offering.id,
          },
        ];
      }),
    );
  }
  if (academic) {
    rows.push(
      ...state.assignments
        .filter((activity) => activity.state === "published" && activity.dueDate)
        .map((activity): Entry => ({
          id: "due-" + activity.id,
          date: activity.dueDate!,
          title: activity.title,
          assignmentId: activity.id,
          timeLabel: "Due 5:00 PM",
          startMinute: 1020,
          sourceLabel: "Assignments",
          description: pilotClass.title + " · " + activity.max + " points",
          organizer: instructorFor(state).name,
        })),
    );
  }
  if (persona === "family" || persona === "teaching") {
    for (const booking of state.conferences.bookings) {
      const slot = conferenceSlots.find((item) => item.id === booking.slotId);
      if (!slot || booking.state === "cancelled") continue;
      rows.push({
        id: booking.id,
        date: slot.date,
        title: "Learning progress conference",
        timeLabel: clock(slot.start) + "–" + clock(slot.end),
        startMinute: slot.start,
        endMinute: slot.end,
        sourceLabel: "Conferences",
        organizer: instructorFor(state).name,
        location: "Online appointment",
        destination: routes.conferences.path,
        blocksTime: booking.state === "booked",
      });
    }
  }
  rows.push(
    ...state.communityEvents
      .filter((event) => event.publishedOnce && canViewEvent(event, workspace))
      .map((event): Entry => ({
        id: event.id,
        date: event.date,
        title: event.title + (event.status === "cancelled" ? " (Cancelled)" : ""),
        description: event.description,
        blocksTime:
          event.owner === workspace ||
          event.registrations.some((r) => r.person === workspace && r.status === "confirmed"),
        location: event.location,
        organizer: siteAttribution(event.publicSiteId, state.website)?.name ?? personaNames[event.owner],
        organizerHref: siteAttribution(event.publicSiteId, state.website)?.href,
        organizerImageSrc: siteAttribution(event.publicSiteId, state.website)?.imageSrc,
        organizerLabel: event.publicSiteId ? "Hosting site" : "Organizer",
        timeLabel: event.start + "–" + event.end,
        startMinute: minute(event.start),
        endMinute: minute(event.end),
        sourceLabel: "Site events",
        cancelled: event.status === "cancelled",
        destination: communityEventPath(event.id),
      })),
  );
  if ((persona === "dashboard" || persona === "family" || persona === "teaching") && state.groupPermission) {
    rows.push({
      id: "group-1",
      date: "2026-12-09",
      title: "Digital skills study circle",
      description: "Weekly practice",
      location: "Room 2",
      organizer: instructorFor(state).name,
      destination: persona === "family" ? routes.guardianGroups.path : routes.studyGroup.path,
      timeLabel: "4:00–5:00 PM",
      startMinute: 960,
      endMinute: 1020,
      sourceLabel: "Study groups",
    });
  }
  if (persona === "practice" || persona === "dashboard") {
    const slots = [
      { date: "2027-01-11", startMinute: 540, endMinute: 660 },
      { date: "2027-01-12", startMinute: 780, endMinute: 900 },
      { date: "2027-01-14", startMinute: 600, endMinute: 720 },
      { date: "2027-01-19", startMinute: 540, endMinute: 660 },
    ];
    for (const engagement of state.professional.engagements) {
      if (persona === "dashboard" && engagement.clientId !== "alex") continue;
      const slot = slots[serviceSlots.findIndex((value) => value === engagement.agreedSlot)];
      const service = state.professional.services.find((item) => item.id === engagement.serviceId);
      if (!slot || !service || engagement.status === "cancelled") continue;
      rows.push({
        ...slot,
        id: "professional-" + engagement.id,
        title: service.title,
        description: "Professional services · " + engagementLabels[engagement.status],
        timeLabel: clock(slot.startMinute) + "–" + clock(slot.endMinute),
        sourceLabel: "Professional services",
        destination: serviceEngagementPath(engagement.id, persona === "practice"),
      });
    }
  }
  rows.push(
    { id: "holiday-1", date: "2026-12-25", title: "Christmas Day", timeLabel: "All day", sourceLabel: "Observances" },
    { id: "holiday-2", date: "2027-01-01", title: "New Year's Day", timeLabel: "All day", sourceLabel: "Observances" },
  );
  rows.push(
    ...visiblePersonalEvents(state.calendarEvents ?? [], workspace).flatMap((event) =>
      calendarOccurrences(event).map((occurrence): Entry => ({
        id: occurrence.id,
        date: occurrence.date,
        seriesId: event.id,
        occurrenceStart: occurrence.starts,
        title:
          event.title +
          (event.cancelled ? " (Cancelled)" : event.responses?.[workspace] === "declined" ? " (Declined)" : ""),
        description: event.description,
        timeLabel: event.allDay ? "All day" : event.start + "–" + event.end,
        startMinute: event.allDay ? undefined : minute(event.start),
        endMinute: event.allDay ? undefined : minute(event.end),
        allDay: event.allDay,
        cancelled: event.cancelled,
        blocksTime: !event.cancelled && (event.owner === workspace || event.responses?.[workspace] === "accepted"),
        sourceLabel: "Personal",
      })),
    ),
  );
  return rows
    .map((entry): Entry => {
      const kind: CalendarRecordReference["kind"] =
        entry.sourceLabel === "Classes"
          ? "session"
          : entry.sourceLabel === "Assignments"
            ? "assignment"
            : entry.sourceLabel === "Study groups"
              ? "study-group"
              : entry.sourceLabel === "Conferences"
                ? "conference"
                : entry.sourceLabel === "Professional services"
                  ? "appointment"
                  : entry.sourceLabel === "Observances"
                    ? "observance"
                    : entry.sourceLabel === "Personal"
                      ? "personal"
                      : "event";
      const scopes: CalendarScope[] = entry.learningOfferingId
        ? []
        : kind === "session" || kind === "assignment" || kind === "study-group"
          ? ["class", "program", "site", "organization", "faculty", "family"]
          : kind === "conference"
            ? ["site", "faculty", "family"]
            : kind === "event"
              ? ["site", "organization", "family"]
              : kind === "appointment"
                ? ["faculty"]
                : [];
      return {
        ...entry,
        color: sourceColors[entry.sourceLabel],
        activity: entry.activity ?? sourceActivities[entry.sourceLabel],
        recordHref: calendarDestination(entry).href,
        record: {
          kind,
          id:
            entry.assignmentId ??
            entry.seriesId ??
            (kind === "appointment" ? entry.id.replace(/^professional-/, "") : entry.id),
          occurrenceId: entry.id,
        },
        scopes,
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date) || (a.startMinute ?? -1) - (b.startMinute ?? -1));
}

export function ReferenceCalendar({
  persona: workspace,
  state,
  update,
  go,
  initialDate,
  eventId,
  scope,
}: {
  /** A persona or a created learner; records belong to the workspace. */
  persona: Workspace;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  initialDate?: string;
  eventId?: string;
  scope?: CalendarScope;
}) {
  const persona = workspacePersona(workspace);
  const date = initialDate && validCalendarDate(initialDate) ? initialDate : demoToday;
  const setDate = (value: string) => go(calendarPath(value, undefined, scope));
  const preferenceKey = "brentwood-reference:calendar:" + workspace;
  const adult = persona === "adult" || persona === "olderAdult";
  const defaultView = (): CalendarPageProps["view"] =>
    adult || window.matchMedia("(max-width: 639px)").matches ? "agenda" : "month";
  const defaultSources = sources.filter((source) => source !== "Discover classes");
  const [discoveryMode, setDiscoveryMode] = useState<"schedule" | "recommended" | "all">("schedule");
  const [preferences] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(preferenceKey) ?? "{}");
      const view: CalendarPageProps["view"] = ["month", "week", "day", "agenda"].includes(raw.view)
        ? raw.view
        : defaultView();
      const active: Source[] = Array.isArray(raw.sources)
        ? sources.filter((source) => raw.sources.includes(source))
        : [...defaultSources];
      return { view, active, query: typeof raw.query === "string" ? raw.query.slice(0, 200) : "" };
    } catch {
      return { view: defaultView(), active: [...defaultSources], query: "" };
    }
  });
  const [view, setView] = useState<CalendarPageProps["view"]>(preferences.view);
  const [query, setQuery] = useState(preferences.query);
  const [searchExpanded, setSearchExpanded] = useState(Boolean(preferences.query));
  const [activeSources, setActiveSources] = useState<Source[]>(preferences.active);
  useEffect(() => {
    try {
      localStorage.setItem(preferenceKey, JSON.stringify({ view, sources: activeSources, query }));
    } catch {
      // The calendar remains usable if storage is unavailable.
    }
  }, [preferenceKey, view, activeSources, query]);
  const opened = eventId;
  const setOpened = (id?: string) => go(calendarPath(date, id, scope));
  const [draft, setDraft] = useState<PersonalCalendarEvent>();
  const [error, setError] = useState("");
  const [showAvailability, setShowAvailability] = useState(false);
  const events = projectCalendar(state, workspace, adult && !scope);
  const learningOfferings = personalReferenceOfferings(state);
  const scopedEvents = scope ? events.filter((entry) => entry.scopes?.includes(scope)) : events;
  const availableScopes = calendarScopes.filter(
    (item) => item === scope || events.some((entry) => entry.scopes?.includes(item)),
  );
  const rows = scopedEvents
    .filter(
      (event) =>
        (event.sourceLabel === "Discover classes"
          ? discoveryMode === "all" || (discoveryMode === "recommended" && event.title.endsWith(" (Recommended)"))
          : activeSources.includes(event.sourceLabel)) &&
        (event.title + " " + (event.description ?? "") + " " + event.sourceLabel)
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .map((entry) => ({ ...entry, recordHref: calendarDestination(entry, scope).href }));
  const cells = monthCells(date);
  const weekStart = shift(date, -((day(date).getUTCDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => {
    const cell = dateCell(shift(weekStart, i));
    return { ...cell, shortLabel: weekdays[i] + " " + cell.shortLabel };
  });
  const selected = scopedEvents.find((event) => event.id === opened);
  const primaryLink = selected ? calendarDestination(selected, scope) : undefined;
  const previewOffering = selected?.learningOfferingId
    ? learningOfferings.find((offering) => offering.id === selected.learningOfferingId)
    : undefined;
  const previewEvent =
    selected?.sourceLabel === "Site events"
      ? state.communityEvents.find((event) => event.id === selected.id && canViewEvent(event, workspace))
      : undefined;
  const relatedLinks = selected ? calendarRelatedLinks(selected) : [];
  const visibleDraft = draft?.owner === workspace ? draft : undefined;
  const related = visiblePersonalEvents(state.calendarEvents ?? [], workspace).find(
    (event) => event.id === selected?.seriesId,
  );
  const personal = related?.owner === workspace ? related : undefined;
  const conflicts = visibleDraft ? overlappingCalendarEntries(events, visibleDraft) : [];
  const participants = visibleDraft
    ? [workspace, ...visibleDraft.invitees].map((participant) => ({
        id: participant,
        name: workspaceName(state.learnerAccounts, participant, personaNames),
        busy: projectCalendar(state, participant).flatMap((entry) => {
          const interval = calendarBusyInterval(entry, visibleDraft.date, visibleDraft.id);
          return interval ? [interval] : [];
        }),
      }))
    : [];
  const duration = visibleDraft ? minute(visibleDraft.end) - minute(visibleDraft.start) : 0;
  const suggestions = commonAvailability(participants, duration).slice(0, 8);
  function navigate(delta: number) {
    if (view === "month") {
      const next = day(date.slice(0, 7) + "-01");
      next.setUTCMonth(next.getUTCMonth() + delta);
      setDate(key(next));
    } else {
      setDate(shift(date, delta * (view === "day" ? 1 : 7)));
    }
  }
  function edit(value: PersonalCalendarEvent) {
    setOpened(undefined);
    setError("");
    setShowAvailability(false);
    setDraft(value);
  }
  function save() {
    if (!draft || draft.owner !== workspace) return;
    if (draft.repeat && (!Number.isInteger(draft.count ?? 2) || (draft.count ?? 2) < 2 || (draft.count ?? 2) > 52)) {
      setError("Choose between 2 and 52 occurrences.");
      return;
    }
    if (
      draft.allDay &&
      draft.through &&
      (draft.through < draft.date || Date.parse(draft.through) - Date.parse(draft.date) > 30 * 86400000)
    ) {
      setError("Choose a through date within 30 days of the start.");
      return;
    }
    const event = restoreCalendarEvents(
      [{ ...draft, id: draft.id || "personal-" + crypto.randomUUID() }],
      state.learnerAccounts.map((row) => row.id),
    )[0];
    if (!event) {
      setError("Enter a title, valid date and an end time after the start.");
      return;
    }
    update({
      ...state,
      calendarEvents: [...(state.calendarEvents ?? []).filter((item) => item.id !== event.id), event],
    });
    setDraft(undefined);
    go(calendarPath(event.date, calendarOccurrences(event)[0]?.id));
  }
  function respond(response: CalendarResponse) {
    if (!related) return;
    update({
      ...state,
      calendarEvents: (state.calendarEvents ?? []).map((event) =>
        event.id === related.id ? respondToCalendarEvent(event, workspace, response) : event,
      ),
    });
  }
  function cancelOccurrence() {
    if (!personal || !selected?.occurrenceStart) return;
    const date = selected.occurrenceStart;
    update({
      ...state,
      calendarEvents: (state.calendarEvents ?? []).map((event) =>
        event.id === personal.id
          ? { ...event, excludedDates: [...new Set([...(event.excludedDates ?? []), date])] }
          : event,
      ),
    });
    setOpened(undefined);
  }
  function exportVisible() {
    const dates =
      view === "month"
        ? cells.flatMap((cell) => (cell ? [cell.date] : []))
        : view === "day"
          ? [date]
          : week.map((day) => day.date);
    downloadCalendar(rows.filter((entry) => dates.includes(entry.date) && entry.sourceLabel !== "Discover classes"));
  }
  function cancelEvent() {
    if (!personal) return;
    update({
      ...state,
      calendarEvents: (state.calendarEvents ?? []).map((item) =>
        item.id === personal.id ? { ...item, cancelled: true } : item,
      ),
    });
    setOpened(undefined);
  }
  const period =
    view === "month"
      ? monthName(date)
      : view === "day"
        ? label(date)
        : label(weekStart) + " – " + label(shift(weekStart, 6));
  return (
    <CalendarPage
      context={scope ? scopeLabels[scope] : ""}
      state={{ kind: "ready", rows }}
      period={period}
      timezone={communityZoneName() + " time"}
      weekdays={weekdays}
      cells={cells}
      weekDays={week}
      selectedDate={date}
      view={view}
      onViewChange={setView}
      preview={(item) => {
        const entry = scopedEvents.find((event) => event.id === item.id);
        const community = state.communityEvents.find(
          (event) => event.id === entry?.id && canViewEvent(event, workspace),
        );
        const registration = community?.registrations.find(
          (row) => row.person === workspace && row.status !== "cancelled",
        );
        const invitation = visiblePersonalEvents(state.calendarEvents ?? [], workspace).find(
          (event) => event.id === entry?.seriesId,
        );
        return (
          entry && (
            <Stack gap="compact">
              <Typography variant="caption" tone="muted">
                {entry.sourceLabel} · {label(entry.date)}
              </Typography>
              <Typography>{entry.timeLabel}</Typography>
              {entry.location && (
                <Typography>
                  <RecordAttribution
                    name={entry.location}
                    href={entry.locationHref}
                    imageSrc={entry.locationImageSrc}
                  />
                </Typography>
              )}
              {entry.organizer && (
                <Typography variant="caption" tone="muted">
                  <RecordAttribution
                    name={entry.organizer}
                    href={entry.organizerHref}
                    imageSrc={entry.organizerImageSrc}
                  />
                </Typography>
              )}
              {entry.description && <Typography as="p">{entry.description}</Typography>}
              <Link variant="entity" href={calendarDestination(entry, scope).href}>
                {entry.title}
              </Link>
              <Link href={calendarDestination(entry, scope).href}>{calendarDestination(entry, scope).label}</Link>
              {entry.learningOfferingId && (
                <LearningActions
                  id={entry.learningOfferingId}
                  offering={learningOfferings.find((offering) => offering.id === entry.learningOfferingId)}
                  saved={(state.savedLearning?.[workspace] ?? []).includes(entry.learningOfferingId)}
                  onToggle={(id) =>
                    update({
                      ...state,
                      savedLearning: toggleSavedLearning(state.savedLearning ?? {}, workspace, id, learningOfferings),
                    })
                  }
                  internal={{
                    sender: workspace,
                    recipients: [
                      ...learningSharePeople,
                      ...state.learnerAccounts.map((row) => ({ id: row.id, label: row.name })),
                    ],
                    onSend: (id, recipient) => {
                      const previous = state.learningShares ?? [];
                      const next = sendLearningShare(
                        previous,
                        workspace,
                        recipient,
                        id,
                        "learning-share-" + crypto.randomUUID(),
                        new Date().toISOString(),
                        learningOfferings,
                      );
                      if (next.length === previous.length) return false;
                      update({ ...state, learningShares: next });
                      return true;
                    },
                  }}
                />
              )}
              {calendarRelatedLinks(entry).map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
              {community && community.status === "published" && canRegisterEvent(community, workspace) && (
                <Stack gap="compact">
                  {registration && (
                    <Typography variant="caption" tone="muted">
                      {registration.status === "confirmed" ? "Registration confirmed" : "Waitlisted"}
                    </Typography>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => {
                      const result = changeEvent(state.communityEvents, workspace, {
                        kind: registration ? "withdraw" : "register",
                        id: community.id,
                      });
                      if (!result.error) update({ ...state, communityEvents: result.rows });
                    }}
                  >
                    {registration
                      ? "Withdraw registration"
                      : eventCounts(community).available
                        ? "Register"
                        : "Join waitlist"}
                  </Button>
                </Stack>
              )}
              {invitation && !invitation.cancelled && invitation.invitees.includes(workspace) && (
                <Inline>
                  {(["accepted", "tentative", "declined"] as const).map((response) => (
                    <Button
                      key={response}
                      variant={invitation.responses?.[workspace] === response ? "outline-selected" : "outline"}
                      size="sm"
                      aria-pressed={invitation.responses?.[workspace] === response}
                      onClick={() =>
                        update({
                          ...state,
                          calendarEvents: (state.calendarEvents ?? []).map((event) =>
                            event.id === invitation.id ? respondToCalendarEvent(event, workspace, response) : event,
                          ),
                        })
                      }
                    >
                      {response === "accepted" ? "Accept" : response === "tentative" ? "Maybe" : "Decline"}
                    </Button>
                  ))}
                </Inline>
              )}
              {invitation && !invitation.cancelled && invitation.owner === workspace && (
                <Button variant="outline" onClick={() => edit(invitation)}>
                  Edit event
                </Button>
              )}
              <Link href={"#" + calendarPath(entry.date, entry.id, scope)}>View calendar details</Link>
            </Stack>
          )
        );
      }}
      onDateChange={setDate}
      onEntryOpen={(entry) => go(calendarPath(entry.date, entry.id, scope))}
      onPrevious={() => navigate(-1)}
      onNext={() => navigate(1)}
      onToday={() => setDate(demoToday)}
      timeGrid
      onSlotSelect={(day, start) =>
        edit({ ...newDraft(workspace, day), start: clock(start), end: clock(Math.min(start + 60, 1439)) })
      }
      actions={
        <Inline>
          <Button onClick={() => edit(newDraft(workspace, date))}>
            <ProductIcon name="add" />
            Create event
          </Button>
          <DropdownMenu
            label="Calendar options"
            appearance="ghost"
            iconOnly
            items={[{ id: "export", label: "Export calendar" }]}
            onSelect={(id) => {
              if (id === "export") exportVisible();
            }}
          />
        </Inline>
      }
      filters={
        <Inline align="center">
          <Field label="Calendar scope" visuallyHiddenLabel>
            <Select
              value={scope ?? ""}
              onChange={(event) =>
                go(
                  calendarPath(
                    date,
                    undefined,
                    calendarScopes.find((item) => item === event.target.value),
                  ),
                )
              }
            >
              <option value="">My calendars</option>
              {availableScopes.map((item) => (
                <option key={item} value={item}>
                  {scopeLabels[item]}
                </option>
              ))}
            </Select>
          </Field>
          {adult && !scope && (
            <Field label="Learning opportunities" visuallyHiddenLabel>
              <Select
                value={discoveryMode}
                onChange={(event) => {
                  const value = event.target.value;
                  if (value === "schedule" || value === "recommended" || value === "all") setDiscoveryMode(value);
                }}
              >
                <option value="schedule">My schedule</option>
                <option value="recommended">My schedule + recommended classes</option>
                <option value="all">My schedule + all classes</option>
              </Select>
            </Field>
          )}
          <Tooltip content="Search events" describe={false}>
            <Button
              variant={searchExpanded ? "secondary" : "ghost"}
              size="icon"
              aria-label="Search events"
              aria-expanded={searchExpanded}
              onClick={() => {
                if (searchExpanded) setQuery("");
                setSearchExpanded(!searchExpanded);
              }}
            >
              <ProductIcon name="search" />
            </Button>
          </Tooltip>
          {searchExpanded && (
            <Field label="Search events" visuallyHiddenLabel>
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search calendar" />
            </Field>
          )}
        </Inline>
      }
      sidebar={
        <Stack>
          <MonthCalendar
            density="compact"
            showSelectedAgenda={false}
            label={monthName(date)}
            weekdays={weekdays}
            cells={cells}
            entries={rows}
            selectedDate={date}
            onDateChange={setDate}
            onEntryOpen={(entry) => go(calendarPath(entry.date, entry.id, scope))}
          />
          <PageSection title="My calendars" gap="compact">
            <Stack gap="compact">
              <CalendarSourceFilter
                sources={defaultSources.map((source) => ({
                  id: source,
                  label: source,
                  color: sourceColors[source],
                  activity: sourceActivities[source],
                  checked: activeSources.includes(source),
                }))}
                onChange={(id, checked) => {
                  const source = sources.find((item) => item === id);
                  if (source)
                    setActiveSources((current) =>
                      checked ? [...current, source] : current.filter((item) => item !== source),
                    );
                }}
              />
              <Button variant="ghost" onClick={() => setActiveSources([...sources])}>
                Show all
              </Button>
            </Stack>
          </PageSection>
          <PageSection title="Selected date" gap="compact">
            <Stack gap="compact">
              <Typography variant="caption">{label(date)}</Typography>
              {rows
                .filter((entry) => entry.date === date)
                .map((entry) => (
                  <Inline key={entry.id} justify="between">
                    <Link variant="entity" href={calendarDestination(entry, scope).href}>
                      {entry.title}
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      aria-label={"Preview " + entry.title}
                      onClick={() => setOpened(entry.id)}
                    >
                      Preview
                    </Button>
                  </Inline>
                ))}
              {!rows.some((entry) => entry.date === date) && (
                <Typography variant="caption" tone="muted">
                  Nothing scheduled.
                </Typography>
              )}
            </Stack>
          </PageSection>
        </Stack>
      }
      detail={
        <>
          <Drawer open={!!opened} title={selected?.title ?? "Event details"} onClose={() => setOpened(undefined)}>
            {opened && !selected && (
              <Typography as="p" tone="muted">
                This event is unavailable in your current workspace.
              </Typography>
            )}
            {selected && (
              <CalendarEventDetails
                activity={selected.activity}
                primaryLink={previewOffering ? undefined : primaryLink}
                relatedLinks={relatedLinks}
                facts={[
                  { label: "Date", value: label(selected.date) },
                  { label: "Time", value: selected.timeLabel },
                  { label: "Calendar", value: selected.sourceLabel },
                  ...(!previewOffering && !previewEvent
                    ? [{ label: "Details", value: selected.description || "No additional details" }]
                    : []),
                  ...(selected.location
                    ? [
                        {
                          label: "Location",
                          value: (
                            <RecordAttribution
                              name={selected.location}
                              href={selected.locationHref}
                              imageSrc={selected.locationImageSrc}
                            />
                          ),
                        },
                      ]
                    : []),
                  ...(selected.organizer
                    ? [
                        {
                          label: selected.organizerLabel ?? "Organizer",
                          value: (
                            <RecordAttribution
                              name={selected.organizer}
                              href={selected.organizerHref}
                              imageSrc={selected.organizerImageSrc}
                            />
                          ),
                        },
                      ]
                    : []),
                  ...(related
                    ? [
                        {
                          label: "Organizer",
                          value: workspaceName(state.learnerAccounts, related.owner, personaNames),
                        },
                        {
                          label: "Invited",
                          value:
                            related.invitees
                              .map(
                                (invitee) =>
                                  workspaceName(state.learnerAccounts, invitee, personaNames) +
                                  " (" +
                                  (related.responses?.[invitee] ?? "Awaiting response") +
                                  ")",
                              )
                              .join(", ") || "None",
                        },
                        {
                          label: "Repeat",
                          value: related.repeat
                            ? related.repeat + " · " + related.count + " occurrences"
                            : "Does not repeat",
                        },
                      ]
                    : []),
                ]}
              >
                {previewOffering && primaryLink && (
                  <LearningOfferingCard
                    offering={previewOffering}
                    href={primaryLink.href}
                    headerActions={
                      <LearningActions
                        id={previewOffering.id}
                        offering={previewOffering}
                        iconOnly
                        showDetails={false}
                        saved={(state.savedLearning?.[workspace] ?? []).includes(previewOffering.id)}
                        onToggle={(id) =>
                          update({
                            ...state,
                            savedLearning: toggleSavedLearning(
                              state.savedLearning ?? {},
                              workspace,
                              id,
                              learningOfferings,
                            ),
                          })
                        }
                        internal={{
                          sender: workspace,
                          recipients: [
                            ...learningSharePeople,
                            ...state.learnerAccounts.map((row) => ({ id: row.id, label: row.name })),
                          ],
                          onSend: (id, recipient) => {
                            const previous = state.learningShares ?? [];
                            const next = sendLearningShare(
                              previous,
                              workspace,
                              recipient,
                              id,
                              "learning-share-" + crypto.randomUUID(),
                              new Date().toISOString(),
                              learningOfferings,
                            );
                            if (next.length === previous.length) return false;
                            update({ ...state, learningShares: next });
                            return true;
                          },
                        }}
                      />
                    }
                    actions={
                      <Button asChild>
                        <Link variant="standalone" href={primaryLink.href}>
                          {Object.hasOwn(state.personalLearning[workspace] ?? {}, previewOffering.id)
                            ? "Open class"
                            : ["dashboard", "adult", "olderAdult", "teaching"].includes(persona)
                              ? previewOffering.experienceProfile === "community-workshop"
                                ? "Register"
                                : "Enroll"
                              : "View class details"}
                        </Link>
                      </Button>
                    }
                  />
                )}
                {previewEvent && primaryLink && <CommunityEventCard event={previewEvent} href={primaryLink.href} />}
                {related && !related.cancelled && related.invitees.includes(workspace) && (
                  <Panel title="Your invitation">
                    <Inline>
                      {(["accepted", "tentative", "declined"] as const).map((response) => (
                        <Button
                          key={response}
                          variant={related.responses?.[workspace] === response ? "outline-selected" : "outline"}
                          aria-pressed={related.responses?.[workspace] === response}
                          onClick={() => respond(response)}
                        >
                          {response === "accepted" ? "Accept" : response === "tentative" ? "Maybe" : "Decline"}
                        </Button>
                      ))}
                    </Inline>
                  </Panel>
                )}
                {personal && !personal.cancelled && (
                  <Inline>
                    <Button onClick={() => edit(personal)}>
                      {personal.repeat ? "Edit series" : "Edit or reschedule"}
                    </Button>
                    {personal.repeat && (
                      <Button variant="outline" onClick={cancelOccurrence}>
                        Cancel occurrence
                      </Button>
                    )}
                    <Button variant="outline" onClick={cancelEvent}>
                      {personal.repeat ? "Cancel series" : "Cancel event"}
                    </Button>
                  </Inline>
                )}
              </CalendarEventDetails>
            )}
          </Drawer>
          <Drawer
            open={!!visibleDraft}
            title={visibleDraft?.id ? "Edit event" : "Create event"}
            onClose={() => setDraft(undefined)}
          >
            {visibleDraft && draft && (
              <Stack>
                <Field label="Title" required>
                  <Input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
                </Field>
                <Field label="Description">
                  <Textarea
                    value={draft.description}
                    onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                  />
                </Field>
                <Field label="Date" required>
                  <Input
                    type="date"
                    value={draft.date}
                    onChange={(event) => setDraft({ ...draft, date: event.target.value })}
                  />
                </Field>
                <CheckboxField
                  label="All-day event"
                  checked={draft.allDay === true}
                  onChange={(event) => setDraft({ ...draft, allDay: event.target.checked, through: undefined })}
                />
                {draft.allDay ? (
                  <Field label="Through date" description="Inclusive; leave blank for one day.">
                    <Input
                      type="date"
                      min={draft.date}
                      value={draft.through ?? ""}
                      onChange={(event) => setDraft({ ...draft, through: event.target.value })}
                    />
                  </Field>
                ) : (
                  <>
                    <Field label="Starts" required>
                      <Input
                        type="time"
                        value={draft.start}
                        onChange={(event) => setDraft({ ...draft, start: event.target.value })}
                      />
                    </Field>
                    <Field label="Ends" required>
                      <Input
                        type="time"
                        value={draft.end}
                        onChange={(event) => setDraft({ ...draft, end: event.target.value })}
                      />
                    </Field>
                  </>
                )}
                <Field label="Repeat">
                  <Select
                    value={draft.repeat ?? "none"}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        repeat:
                          event.target.value === "daily" || event.target.value === "weekly"
                            ? event.target.value
                            : undefined,
                      })
                    }
                  >
                    <option value="none">Does not repeat</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </Select>
                </Field>
                {draft.repeat && (
                  <Field label="Occurrences" description="2–52 occurrences.">
                    <Input
                      type="number"
                      min={2}
                      max={52}
                      value={draft.count ?? 2}
                      onChange={(event) => setDraft({ ...draft, count: Number(event.target.value) })}
                    />
                  </Field>
                )}
                <ScheduleConflictList
                  items={conflicts.map((entry) => ({
                    id: entry.id,
                    title: entry.title,
                    detail: entry.timeLabel + " · Overlaps the requested time",
                    severity: "warning",
                  }))}
                />
                <Panel
                  title="Invite participants"
                  description="Invitations appear in participants’ calendars. No external invitations are sent."
                >
                  <Stack gap="compact">
                    {[...personas, ...state.learnerAccounts.map((row) => row.id as Workspace)]
                      .filter((item) => item !== workspace)
                      .map((item) => (
                        <Button
                          key={item}
                          variant={draft.invitees.includes(item) ? "outline-selected" : "outline"}
                          aria-pressed={draft.invitees.includes(item)}
                          onClick={() =>
                            setDraft({
                              ...draft,
                              invitees: draft.invitees.includes(item)
                                ? draft.invitees.filter((invitee) => invitee !== item)
                                : [...draft.invitees, item],
                            })
                          }
                        >
                          {workspaceName(state.learnerAccounts, item, personaNames)}
                        </Button>
                      ))}
                  </Stack>
                </Panel>
                {!draft.allDay && (
                  <Panel
                    title="Scheduling assistant"
                    description={
                      "Check fictional participants' recorded availability from 8 AM–6 PM " +
                      communityZoneName() +
                      ". No room reservation is made."
                    }
                  >
                    <Stack>
                      <Button
                        variant="outline"
                        aria-expanded={showAvailability}
                        onClick={() => setShowAvailability((value) => !value)}
                      >
                        {showAvailability ? "Hide availability" : "Find a time"}
                      </Button>
                      {showAvailability && (
                        <SchedulingAssistant
                          participants={participants}
                          slots={Array.from({ length: 20 }, (_, index) => ({
                            minute: 480 + index * 30,
                            label: clock(480 + index * 30),
                          }))}
                          suggestions={suggestions.map((start) => ({
                            minute: start,
                            label: clock(start) + "–" + clock(start + duration),
                          }))}
                          selected={minute(draft.start)}
                          timezone={communityZoneName() + " time"}
                          onSelect={(start) =>
                            setDraft({ ...draft, start: clock(start), end: clock(start + duration) })
                          }
                        />
                      )}
                    </Stack>
                  </Panel>
                )}
                {error && (
                  <Typography as="p" tone="muted">
                    {error}
                  </Typography>
                )}
                <Inline>
                  <Button onClick={save}>Save event</Button>
                  <Button variant="outline" onClick={() => setDraft(undefined)}>
                    Discard
                  </Button>
                </Inline>
              </Stack>
            )}
          </Drawer>
        </>
      }
    />
  );
}

export function downloadCalendar(entries: Parameters<typeof exportCalendarIcs>[0]) {
  const blob = new Blob([exportCalendarIcs(entries)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "brentwood-calendar.ics";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function calendarDestination(entry: Entry, scope?: CalendarScope) {
  if (entry.learningOfferingId)
    return { label: "View class details", href: "#" + publicLearningPath(entry.learningOfferingId) };
  if (entry.sourceLabel === "Room assignments" && entry.destination)
    return { label: "Open room assignment", href: "#" + entry.destination };
  if (entry.sourceLabel === "Site events" && entry.destination)
    return { label: "Open event details", href: "#" + communityEventPath(entry.id, scope) };
  if (entry.assignmentId) return { label: "Open assignment", href: "#" + assignmentPath(entry.assignmentId, scope) };
  if (entry.sourceLabel === "Professional services" && entry.destination) {
    return { label: "Open appointment", href: "#" + entry.destination };
  }
  return {
    label:
      entry.sourceLabel === "Classes"
        ? "Open session details"
        : entry.sourceLabel === "Conferences"
          ? "Open conference details"
          : "Open event details",
    href: "#" + calendarRecordPath(entry.id, scope),
  };
}

function calendarRelatedLinks(entry: Entry) {
  if (
    !entry.destination ||
    !!entry.learningOfferingId ||
    entry.sourceLabel === "Professional services" ||
    entry.sourceLabel === "Site events" ||
    entry.sourceLabel === "Room assignments"
  )
    return [];
  return [
    {
      href: "#" + entry.destination,
      label:
        entry.sourceLabel === "Classes"
          ? "Open class"
          : entry.destination === routes.studyGroup.path
            ? "Open study group"
            : "Study group permissions",
    },
  ];
}

export function AddToCalendar({ onAdd }: { onAdd: () => void }) {
  return (
    <Tooltip content="Add to calendar" describe={false}>
      <Button variant="outline" size="icon" aria-label="Add to calendar (.ics)" onClick={onAdd}>
        <ProductIcon name="calendar" />
      </Button>
    </Tooltip>
  );
}

/** Full record experience uses the same role-filtered projection as calendar previews. */
export function CalendarRecordExperience({
  id,
  persona: workspace,
  state,
  scope,
}: {
  id: string;
  /** A persona or a created learner; records belong to the workspace. */
  persona: Workspace;
  state: PilotState;
  scope?: CalendarScope;
}) {
  const [tab, setTab] = useState("overview");
  const entry = projectCalendar(state, workspace).find(
    (item) => item.id === id && (!scope || item.scopes?.includes(scope)),
  );
  const personal = visiblePersonalEvents(state.calendarEvents ?? [], workspace).find(
    (event) => event.id === entry?.seriesId,
  );
  const back = calendarPath(entry?.date, entry?.id, scope);
  return (
    <EventProfilePage
      selectedTab={tab}
      onTabChange={setTab}
      breadcrumbs={<Link href={"#" + back}>Calendar</Link>}
      state={
        entry
          ? {
              kind: "ready",
              record: {
                name:
                  entry.sourceLabel === "Classes" && entry.description
                    ? entry.title + " · " + entry.description.split(" · ")[0]
                    : entry.title,
                subtitle: label(entry.date) + " · " + entry.timeLabel,
                date: communityDateTile(entry.date),
                description: entry.description,
                facts: [
                  { label: "Date", value: label(entry.date) },
                  { label: "Time", value: entry.timeLabel + " · " + communityZoneName() + " time" },
                  { label: "Calendar", value: entry.sourceLabel },
                  ...(entry.organizer
                    ? [
                        {
                          label: entry.organizerLabel ?? "Organizer",
                          value: (
                            <RecordAttribution
                              name={entry.organizer}
                              href={entry.organizerHref}
                              imageSrc={entry.organizerImageSrc}
                            />
                          ),
                        },
                      ]
                    : []),
                  ...(entry.location
                    ? [
                        {
                          label: "Location",
                          value: (
                            <RecordAttribution
                              name={entry.location}
                              href={entry.locationHref}
                              imageSrc={entry.locationImageSrc}
                            />
                          ),
                        },
                      ]
                    : []),
                  ...(personal
                    ? [
                        {
                          label: "Organizer",
                          value: workspaceName(state.learnerAccounts, personal.owner, personaNames),
                        },
                        {
                          label: "Your response",
                          value:
                            personal.owner === workspace
                              ? "Organizer"
                              : (personal.responses?.[workspace] ?? "Awaiting response"),
                        },
                      ]
                    : []),
                ],
                status: {
                  label: entry.cancelled ? "Cancelled" : "Scheduled",
                  tone: entry.cancelled ? ("neutral" as const) : ("info" as const),
                },
                ...(entry.description ? { agenda: <Typography as="p">{entry.description}</Typography> } : {}),
                ...(entry.organizer
                  ? {
                      hosts: {
                        rows: [
                          {
                            id: "organizer",
                            name: entry.organizer,
                            role: entry.organizerLabel ?? "Organizer",
                            photoSrc: entry.organizerImageSrc,
                            href: entry.organizerHref,
                            openAllowed: Boolean(entry.organizerHref),
                          },
                        ],
                      },
                    }
                  : {}),
              },
            }
          : { kind: "restricted", message: "This event is unavailable in your current workspace." }
      }
      actions={
        entry && (
          <Inline>
            {calendarRelatedLinks(entry).map((link) => (
              <Button key={link.href} asChild>
                <Link href={link.href}>{link.label}</Link>
              </Button>
            ))}
            {entry.sourceLabel === "Professional services" && entry.destination && (
              <Button asChild>
                <Link href={"#" + entry.destination}>Open appointment</Link>
              </Button>
            )}
            {personal && !personal.cancelled && (
              <Button asChild>
                <Link href={"#" + back}>Manage invitation or event</Link>
              </Button>
            )}
            {!entry.cancelled && <AddToCalendar onAdd={() => downloadCalendar([entry])} />}
          </Inline>
        )
      }
      overviewContent={
        entry && (
          <Panel title="Calendar context">
            <Link href={"#" + back}>Return to selected event in calendar</Link>
          </Panel>
        )
      }
    />
  );
}

/** Contextual schedule uses the same projection and authorization as the global workspace. */
export function ContextCalendar({
  state,
  persona,
  scope,
}: {
  state: PilotState;
  persona: Persona;
  scope?: CalendarScope;
}) {
  const entries = projectCalendar(state, persona)
    .filter((entry) => entry.date >= demoToday && !entry.cancelled && (!scope || entry.scopes?.includes(scope)))
    .slice(0, 6)
    .map((entry) => ({ ...entry, recordHref: calendarDestination(entry, scope).href }));
  return (
    <UpcomingEvents
      title={scope ? scopeLabels[scope] : "Upcoming events"}
      entries={entries}
      calendarHref={"#" + calendarPath(undefined, undefined, scope)}
      onEntryOpen={(entry) => {
        window.location.hash = calendarPath(entry.date, entry.id, scope);
      }}
    />
  );
}
