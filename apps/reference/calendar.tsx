import { displayDate, displayTimes } from "./dates.ts";
import { useAppointmentCreation } from "./appointment-creation";
import { referenceStorage } from "./reference-storage";
import { workspaceName } from "./learner-account-state";
import { useEffect, useState } from "react";
import {
  Button,
  CalendarPage,
  ProductIcon,
  Tooltip,
  DashboardPanel,
  UpcomingEvents,
  type AcademicTermDraft,
  type AcademicYearDraft,
  type ActivityType,
  type CalendarCreateForm,
  type CalendarEntryDetail,
  type CalendarRecordReference,
  type CalendarView,
  type OrganizationEventDraft,
  type PageCommandState,
  type SchoolClosureDraft,
  EventProfilePage,
  RecordAttribution,
  Link,
  Inline,
  MonthCalendar,
  Panel,
  Typography,
  type ScheduleEntry,
  type ScheduleColor,
} from "@becomuna/brentwood";
import { timeZoneLabel, useStored } from "./calendar-hooks";
import {
  addClosure,
  addTerm,
  addYear,
  closureDates,
  effectiveAppointments,
  planAppointments,
  replyToAppointment,
  restoreSchoolCalendar,
  schoolCalendarStorageKey,
  storeAppointments,
  withdrawClosure,
  type SchoolCalendarState,
} from "./calendar-pages-state";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { launchSchedule } from "../../src/reference/fixtures/site-launch-state";
import { workspacePersona, type Persona, type Workspace } from "./persona";
import { calendarOccurrences, exportCalendarIcs, validCalendarDate, visiblePersonalEvents } from "./calendar-state";
import { communityDateTile, communityZoneName } from "./community-schedule";
import {
  assignmentPath,
  calendarPath,
  calendarRecordPath,
  classPath,
  personalAppointmentPath,
  routes,
  serviceEngagementPath,
  staffClassPath,
  calendarScopes,
  type CalendarScope,
} from "./routes";
import { instructorFor, type PilotState } from "./state";
import { personalReferenceOfferings, referenceOfferings } from "./reference-offerings";
import { canManageEvents, canViewEvent, canRegisterEvent, changeEvent, eventCounts, eventTypes } from "./event-state";
import { engagementLabels, serviceSlots } from "./professional-state";
import { roomAssignments, roomName } from "./room-supervision";
import { liveRoomPath } from "./routes";
import { allConferenceSlots } from "./conference-state";
import { learningRecommendationReason, publicLearningPath } from "./ecosystem-state";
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
  /** The school closure an observance comes from. */
  closureId?: string;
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
  return displayDate(value, "full");
}
function monthName(value: string) {
  return displayDate(value.slice(0, 7), "month");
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
        timeLabel: displayTimes(start, end),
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
        timeLabel: displayTimes(a.start, a.end),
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
        if (!offering.id.startsWith("program-") || !offering.schedule) return [];
        const registered = Object.hasOwn(state.ecosystem, offering.id);
        if (persona === "dashboard" && !registered) return [];
        const { date, start, end } = offering.schedule;
        return [
          {
            id: "learning-" + offering.id,
            date,
            title: offering.title,
            timeLabel: displayTimes(start, end),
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
                ? routes.programs.path + "?program=" + offering.id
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
      const slot = allConferenceSlots(state.conferences).find((item) => item.id === booking.slotId);
      if (!slot || booking.state === "cancelled") continue;
      rows.push({
        id: booking.id,
        date: slot.date,
        title: "Learning progress conference",
        timeLabel: displayTimes(clock(slot.start), clock(slot.end)),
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
      .filter((event) => event.owner === workspace || (event.publishedOnce && canViewEvent(event, workspace)))
      .map((event): Entry => ({
        id: event.id,
        date: event.date,
        title:
          event.title + (event.status === "cancelled" ? " (Cancelled)" : event.status === "draft" ? " (Draft)" : ""),
        description: event.description,
        blocksTime:
          event.owner === workspace ||
          event.registrations.some((r) => r.person === workspace && r.status === "confirmed"),
        location: event.location,
        organizer:
          siteAttribution(event.publicSiteId, state.website)?.name ?? workspaceName(state, event.owner, personaNames),
        organizerHref: siteAttribution(event.publicSiteId, state.website)?.href,
        organizerImageSrc: siteAttribution(event.publicSiteId, state.website)?.imageSrc,
        organizerLabel: event.publicSiteId ? "Hosting site" : "Organizer",
        timeLabel: displayTimes(event.start, event.end),
        startMinute: minute(event.start),
        endMinute: minute(event.end),
        sourceLabel: "Site events",
        cancelled: event.status === "cancelled",
        destination: calendarRecordPath(event.id),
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
    ...visiblePersonalEvents(effectiveAppointments(state.calendarEvents), workspace).flatMap((event) =>
      calendarOccurrences(event).map((occurrence): Entry => ({
        id: occurrence.id,
        date: occurrence.date,
        seriesId: event.id,
        occurrenceStart: occurrence.starts,
        title:
          event.title +
          (event.cancelled ? " (Cancelled)" : event.responses?.[workspace] === "declined" ? " (Declined)" : ""),
        description: event.description,
        timeLabel: event.allDay ? "All day" : displayTimes(event.start, event.end),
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

type StoredFeed = { active: boolean; createdLabel?: string };
const idle: PageCommandState = { kind: "idle" };
const blankEventDraft: OrganizationEventDraft = {
  title: "",
  purpose: "Workshop",
  visibility: "community",
  description: "",
  start: "",
  end: "",
  repeat: "none",
  interval: "1",
  count: "2",
};
const blankClosure: SchoolClosureDraft = { name: "", kind: "holiday", startsOn: "", endsOn: "" };
const blankYear: AcademicYearDraft = { name: "", startsOn: "", endsOn: "" };
const blankTerm: AcademicTermDraft = { yearId: "", name: "", startsOn: "", endsOn: "" };
const responseLabels = { accepted: "Accept", tentative: "Maybe", declined: "Decline" } as const;

function changed<T extends object>(draft: T, blank: T) {
  return (Object.keys(draft) as (keyof T)[]).some((name) => draft[name] !== blank[name]);
}

/** Closures, years and terms from the school calendar, as observances on everyone's calendar. */
function schoolObservances(school: SchoolCalendarState): Entry[] {
  return [
    ...closureDates(school).map((closure): Entry => ({
      id: "school-" + closure.id,
      date: closure.date,
      title: closure.title + " (no classes)",
      timeLabel: "All day",
      allDay: true,
      sourceLabel: "Observances",
      closureId: closure.id.split(":")[0],
    })),
    ...school.periods.flatMap((period): Entry[] =>
      (
        [
          ["start", period.startsOn, " begins"],
          ["end", period.endsOn, " ends"],
        ] as const
      ).map(([edge, date, suffix]) => ({
        id: "period-" + period.id + "-" + edge,
        date,
        title: period.name + suffix,
        description: period.kind === "year" ? "Academic year" : "Term",
        timeLabel: "All day",
        allDay: true,
        sourceLabel: "Observances",
      })),
    ),
  ];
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
  const defaultView = (): CalendarView =>
    adult || window.matchMedia("(max-width: 639px)").matches ? "agenda" : "month";
  const defaultSources = sources.filter((source) => source !== "Discover classes");
  const [discoveryMode, setDiscoveryMode] = useState<"schedule" | "recommended" | "all">("schedule");
  const [preferences] = useState(() => {
    try {
      const raw = JSON.parse(referenceStorage.local.getItem(preferenceKey) ?? "{}");
      const view: CalendarView = ["month", "week", "day", "agenda"].includes(raw.view) ? raw.view : defaultView();
      const active: Source[] = Array.isArray(raw.sources)
        ? sources.filter((source) => raw.sources.includes(source))
        : [...defaultSources];
      return { view, active, query: typeof raw.query === "string" ? raw.query.slice(0, 200) : "" };
    } catch {
      return { view: defaultView(), active: [...defaultSources], query: "" };
    }
  });
  const [view, setView] = useState<CalendarView>(preferences.view);
  const [query, setQuery] = useState(preferences.query);
  const [activeSources, setActiveSources] = useState<Source[]>(preferences.active);
  useEffect(() => {
    try {
      referenceStorage.local.setItem(preferenceKey, JSON.stringify({ view, sources: activeSources, query }));
    } catch {
      // The calendar remains usable if storage is unavailable.
    }
  }, [preferenceKey, view, activeSources, query]);
  const [school, saveSchool, schoolFailed] = useStored(schoolCalendarStorageKey, restoreSchoolCalendar);
  const [entryCommand, setEntryCommand] = useState<PageCommandState>(idle);
  const [creating, setCreating] = useState<string>();
  const appointment = useAppointmentCreation({ state, update, dataKey: workspace, project: projectCalendar });
  const [eventDraft, setEventDraft] = useState(blankEventDraft);
  const [eventErrors, setEventErrors] = useState<Partial<Record<keyof OrganizationEventDraft, string>>>({});
  const [closure, setClosure] = useState(blankClosure);
  const [year, setYear] = useState(blankYear);
  const [term, setTerm] = useState(blankTerm);
  const [schoolErrors, setSchoolErrors] = useState<Record<string, string>>({});
  const [createCommand, setCreateCommand] = useState<PageCommandState>(idle);
  const [storedFeed, saveFeed, feedFailed] = useStored<StoredFeed>(
    "brentwood-reference:calendar-feed:" + workspace,
    (raw) =>
      raw && typeof raw === "object" && (raw as StoredFeed).active === true
        ? {
            active: true,
            createdLabel:
              typeof (raw as StoredFeed).createdLabel === "string" ? (raw as StoredFeed).createdLabel : undefined,
          }
        : { active: false },
  );
  const [feedAddress, setFeedAddress] = useState<string>();
  const [feedCreate, setFeedCreate] = useState<PageCommandState>(idle);
  const [feedRevoke, setFeedRevoke] = useState<PageCommandState>(idle);
  const manager = persona === "siteHome";
  const organizer = canManageEvents(workspace);
  const events = [...projectCalendar(state, workspace, adult && !scope), ...(scope ? [] : schoolObservances(school))]
    .map((entry): Entry => ({
      ...entry,
      color: entry.color ?? sourceColors[entry.sourceLabel],
      activity: entry.activity ?? sourceActivities[entry.sourceLabel],
    }))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.startMinute ?? -1) - (b.startMinute ?? -1));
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
  const selected = eventId ? (scopedEvents.find((event) => event.id === eventId) ?? "unavailable") : undefined;
  const appointments = effectiveAppointments(state.calendarEvents);
  function navigate(delta: number) {
    if (view === "month") {
      const next = day(date.slice(0, 7) + "-01");
      next.setUTCMonth(next.getUTCMonth() + delta);
      setDate(key(next));
    } else {
      setDate(shift(date, delta * (view === "day" ? 1 : 7)));
    }
  }
  function exportVisible() {
    const dates =
      view === "month"
        ? cells.flatMap((cell) => (cell ? [cell.date] : []))
        : view === "day"
          ? [date]
          : week.map((item) => item.date);
    downloadCalendar(rows.filter((entry) => dates.includes(entry.date) && entry.sourceLabel !== "Discover classes"));
  }
  const saved = (detail: string): PageCommandState =>
    schoolFailed ? { kind: "failed", detail: "This browser could not save the change." } : { kind: "accepted", detail };
  function createOrganizationEvent() {
    const repeat = eventDraft.repeat || "none";
    const plan = planAppointments(
      {
        title: eventDraft.title,
        start: eventDraft.start,
        end: eventDraft.end,
        repeat,
        interval: eventDraft.interval,
        count: eventDraft.count,
      },
      workspace,
      [],
      "event",
    );
    const errors: Partial<Record<keyof OrganizationEventDraft, string>> = { ...plan.errors };
    const type = eventTypes.find((item) => item === eventDraft.purpose);
    if (!type) errors.purpose = "Choose a kind of event.";
    if (eventDraft.visibility !== "community" && eventDraft.visibility !== "public")
      errors.visibility = "Choose who can see it.";
    if (!eventDraft.repeat) errors.repeat = "Choose how the event repeats.";
    setEventErrors(errors);
    if (Object.keys(errors).length || !type || !plan.events.length)
      return setCreateCommand({ kind: "failed", detail: "Check the highlighted fields and try again." });
    let communityEvents = state.communityEvents;
    const base = "event-" + crypto.randomUUID();
    const ids: string[] = [];
    for (const [index, occurrence] of plan.events.entries()) {
      const id = plan.events.length > 1 ? base + "-" + (index + 1) : base;
      const result = changeEvent(
        communityEvents,
        workspace,
        {
          kind: "create",
          id,
          draft: {
            title: occurrence.title,
            type,
            description: eventDraft.description.slice(0, 2000),
            date: occurrence.date,
            start: occurrence.start,
            end: occurrence.end,
            location: "Location to be confirmed",
            roomId: "",
            capacity: 20,
            audience: eventDraft.visibility === "public" ? "public" : "community",
          },
        },
        {
          ...(workspace === "siteHome" ? { publicSiteId: "community-learning-center" as const } : {}),
          rooms: [],
          bookings: [],
        },
      );
      if (result.error) return setCreateCommand({ kind: "failed", detail: result.error });
      // Creating an event makes it live.
      const live = changeEvent(result.rows, workspace, { kind: "publish", id });
      if (live.error) return setCreateCommand({ kind: "failed", detail: live.error });
      communityEvents = live.rows;
      ids.push(id);
    }
    update({ ...state, communityEvents });
    setEventDraft(blankEventDraft);
    if (ids.length === 1) {
      setCreating(undefined);
      go(calendarRecordPath(ids[0]!));
      return;
    }
    setCreateCommand({
      kind: "accepted",
      detail: ids.length + " events created. Open each event to set its location.",
    });
  }
  function createSchoolRecord() {
    if (creating === "closure") {
      const sessions = projectCalendar(state, "teaching").filter(
        (entry) =>
          entry.sourceLabel === "Classes" &&
          entry.date >= closure.startsOn &&
          entry.date <= closure.endsOn &&
          entry.date >= demoToday,
      ).length;
      const result = addClosure(school, closure, sessions);
      setSchoolErrors(result.errors);
      if (Object.keys(result.errors).length)
        return setCreateCommand({ kind: "failed", detail: "Check the highlighted fields." });
      saveSchool(result.state);
      setClosure(blankClosure);
      setCreateCommand(
        saved(
          closure.name.trim() +
            " added." +
            (sessions ? " " + sessions + " class sessions were cancelled and learners notified." : ""),
        ),
      );
    } else if (creating === "academic-year") {
      const result = addYear(school, year);
      setSchoolErrors(result.errors);
      if (Object.keys(result.errors).length)
        return setCreateCommand({ kind: "failed", detail: "Check the highlighted fields." });
      saveSchool(result.state);
      setYear(blankYear);
      setCreateCommand(saved(year.name.trim() + " added."));
    } else if (creating === "academic-term") {
      const result = addTerm(school, term);
      setSchoolErrors(result.errors);
      if (Object.keys(result.errors).length)
        return setCreateCommand({ kind: "failed", detail: "Check the highlighted fields." });
      saveSchool(result.state);
      setTerm(blankTerm);
      setCreateCommand(saved(term.name.trim() + " added."));
    }
  }
  const years = school.periods.filter((row) => row.kind === "year").map((row) => ({ id: row.id, name: row.name }));
  const form = <T,>(draft: T, onDraftChange: (value: T) => void, blank: T, onSubmit: () => void) => ({
    draft,
    onDraftChange,
    errors: (creating === "organization-event" ? eventErrors : schoolErrors) as Partial<Record<keyof T, string>>,
    dirty: changed(draft as object, blank as object) && createCommand.kind !== "accepted",
    command: createCommand,
    onSubmit,
  });
  const createForm: CalendarCreateForm | undefined =
    creating === "appointment"
      ? {
          kind: "appointment",
          timezone: timeZoneLabel("America/Los_Angeles"),
          invitees: appointment.invitees,
          form: appointment.form,
        }
      : creating === "organization-event"
        ? {
            kind: "organization-event",
            timezone: timeZoneLabel("America/Los_Angeles"),
            purposeOptions: eventTypes.map((type) => ({ value: type, label: type })),
            visibilityOptions: [
              { value: "community", label: "Community members" },
              { value: "public", label: "Anyone on the public site" },
            ],
            form: form(eventDraft, setEventDraft, blankEventDraft, createOrganizationEvent),
          }
        : creating === "closure"
          ? {
              kind: "closure",
              timezone: timeZoneLabel("America/Los_Angeles"),
              form: form(closure, setClosure, blankClosure, createSchoolRecord),
            }
          : creating === "academic-year"
            ? { kind: "academic-year", form: form(year, setYear, blankYear, createSchoolRecord) }
            : creating === "academic-term"
              ? { kind: "academic-term", years, form: form(term, setTerm, blankTerm, createSchoolRecord) }
              : undefined;
  function entryDetail(item: ScheduleEntry): CalendarEntryDetail {
    const entry = scopedEvents.find((row) => row.id === item.id);
    if (!entry) return {};
    const facts = [
      ...(entry.location
        ? [
            {
              label: "Location",
              value: (
                <RecordAttribution name={entry.location} href={entry.locationHref} imageSrc={entry.locationImageSrc} />
              ),
            },
          ]
        : []),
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
    ];
    const base = {
      primaryLink: calendarDestination(entry, scope),
      relatedLinks: calendarRelatedLinks(entry),
      facts,
      command: entryCommand,
    };
    const community = state.communityEvents.find((row) => row.id === entry.id && canViewEvent(row, workspace));
    if (community) {
      const registration = community.registrations.find(
        (row) => row.person === workspace && row.status !== "cancelled",
      );
      return {
        ...base,
        facts: [
          ...facts,
          ...(registration
            ? [{ label: "Your registration", value: registration.status === "confirmed" ? "Confirmed" : "Waitlisted" }]
            : []),
        ],
        actions:
          community.status === "published" && canRegisterEvent(community, workspace)
            ? [
                {
                  id: "registration",
                  label: registration
                    ? "Withdraw registration"
                    : eventCounts(community).available
                      ? "Register"
                      : "Join waitlist",
                  variant: registration ? ("outline" as const) : ("default" as const),
                  onSelect: () => {
                    const result = changeEvent(state.communityEvents, workspace, {
                      kind: registration ? "withdraw" : "register",
                      id: community.id,
                    });
                    if (result.error) return setEntryCommand({ kind: "failed", detail: result.error });
                    update({ ...state, communityEvents: result.rows });
                    setEntryCommand({
                      kind: "accepted",
                      detail: registration ? "Registration withdrawn." : "Registration recorded.",
                    });
                  },
                },
              ]
            : [],
      };
    }
    const appointment = entry.seriesId ? appointments.find((row) => row.id === entry.seriesId) : undefined;
    if (appointment) {
      const invited = !appointment.cancelled && appointment.invitees.includes(workspace) && entry.date >= demoToday;
      return {
        ...base,
        facts: [
          ...facts,
          { label: "Organizer", value: workspaceName(state, appointment.owner, personaNames) },
          {
            label: "Invited",
            value:
              appointment.invitees
                .map(
                  (invitee) =>
                    workspaceName(state, invitee, personaNames) +
                    " (" +
                    (appointment.responses?.[invitee] ?? "Awaiting response") +
                    ")",
                )
                .join(", ") || "None",
          },
        ],
        ...(invited
          ? {
              actionsLabel: "Your invitation",
              actions: (["accepted", "tentative", "declined"] as const).map((response) => ({
                id: response,
                label: responseLabels[response],
                pressed: appointment.responses?.[workspace] === response,
                onSelect: () => {
                  const next = replyToAppointment(appointment, workspace, response);
                  if (!next)
                    return setEntryCommand({ kind: "failed", detail: "This appointment no longer takes replies." });
                  update({ ...state, calendarEvents: storeAppointments(state.calendarEvents, [next]) });
                  setEntryCommand({ kind: "accepted", detail: "Reply sent: " + responseLabels[response] + "." });
                },
              })),
            }
          : {}),
      };
    }
    if (entry.closureId && manager) {
      const closureId = entry.closureId;
      return {
        ...base,
        primaryLink: undefined,
        actions: [
          {
            id: "withdraw",
            label: "Withdraw these days",
            confirm: {
              title: "Withdraw these days?",
              description:
                "The days come off everyone's calendar. Class sessions already cancelled stay cancelled; reschedule them from each class.",
              confirmLabel: "Withdraw",
              destructive: true,
            },
            onSelect: () => {
              const next = withdrawClosure(school, closureId);
              if (!next) return setEntryCommand({ kind: "failed", detail: "These days were already withdrawn." });
              saveSchool(next);
              setEntryCommand(
                saved(
                  (school.closures.find((row) => row.id === closureId)?.name ?? "The days") +
                    " withdrawn from every calendar.",
                ),
              );
            },
          },
        ],
      };
    }
    return entry.sourceLabel === "Observances" ? { ...base, primaryLink: undefined } : base;
  }
  const period =
    view === "month"
      ? monthName(date)
      : view === "day"
        ? label(date)
        : label(weekStart) + " – " + label(shift(weekStart, 6));
  return (
    <CalendarPage
      frameId="main-content"
      context={scope ? scopeLabels[scope] : undefined}
      calendar={{ kind: "ready" }}
      entries={rows}
      period={period}
      timezone={communityZoneName() + " time"}
      weekdays={weekdays}
      cells={cells}
      weekDays={week}
      selectedDate={date}
      onDateChange={setDate}
      view={view}
      onViewChange={setView}
      onPrevious={() => navigate(-1)}
      onNext={() => navigate(1)}
      onToday={() => setDate(demoToday)}
      today={demoToday}
      timeGrid
      onSlotSelect={(slotDate, start) => {
        appointment.reset(slotDate + "T" + clock(start));
        setCreating("appointment");
      }}
      sources={defaultSources.map((source) => ({
        id: source,
        label: source,
        color: sourceColors[source],
        activity: sourceActivities[source],
        checked: activeSources.includes(source),
      }))}
      onSourceChange={(id, checked) => {
        const source = sources.find((item) => item === id);
        if (source)
          setActiveSources((current) => (checked ? [...current, source] : current.filter((item) => item !== source)));
      }}
      onShowAllSources={() => setActiveSources([...sources])}
      query={query}
      onQueryChange={setQuery}
      filters={[
        {
          id: "scope",
          label: "Calendar scope",
          value: scope ?? "",
          options: [
            { value: "", label: "My calendars" },
            ...availableScopes.map((item) => ({ value: item, label: scopeLabels[item] })),
          ],
          onChange: (value) =>
            go(
              calendarPath(
                date,
                undefined,
                calendarScopes.find((item) => item === value),
              ),
            ),
        },
        ...(adult && !scope
          ? [
              {
                id: "discovery",
                label: "Learning opportunities",
                value: discoveryMode,
                options: [
                  { value: "schedule", label: "My schedule" },
                  { value: "recommended", label: "My schedule + recommended classes" },
                  { value: "all", label: "My schedule + all classes" },
                ],
                onChange: (value: string) => {
                  if (value === "schedule" || value === "recommended" || value === "all") setDiscoveryMode(value);
                },
              },
            ]
          : []),
      ]}
      createOptions={[
        { id: "appointment", label: "Appointment" },
        ...(organizer ? [{ id: "organization-event", label: "Organization event" }] : []),
        ...(manager
          ? [
              { id: "closure", label: "Days with no classes" },
              { id: "academic-year", label: "Academic year" },
              ...(years.length ? [{ id: "academic-term", label: "Term" }] : []),
            ]
          : []),
      ]}
      onCreate={(id) => {
        if (id === "appointment") appointment.reset();
        setCreateCommand(idle);
        setEventErrors({});
        setSchoolErrors({});
        setCreating(id);
      }}
      createForm={createForm}
      onCreateClose={() => setCreating(undefined)}
      onEntryOpen={(entry) => {
        setEntryCommand(idle);
        go(calendarPath(entry.date, entry.id, scope));
      }}
      opened={selected}
      onEntryClose={() => go(calendarPath(date, undefined, scope))}
      entryDetail={entryDetail}
      onExport={exportVisible}
      subscription={{
        loading: false,
        ...(feedFailed ? { error: "The subscription setting could not be saved in this browser." } : {}),
        active: storedFeed.active,
        createdLabel: storedFeed.createdLabel,
        address: feedAddress,
        create: feedCreate,
        revoke: feedRevoke,
        onCreate: () => {
          const createdLabel = displayDate(new Date().toISOString(), "dateTime");
          setFeedAddress("https://calendar.example.org/feeds/" + crypto.randomUUID().replace(/-/g, "") + ".ics");
          saveFeed({ active: true, createdLabel });
          setFeedRevoke(idle);
          setFeedCreate({ kind: "accepted", detail: "Subscription address created." });
        },
        onCopy: (value) => {
          void navigator.clipboard?.writeText(value).catch(() => undefined);
          setFeedCreate({ kind: "accepted", detail: "Subscription address copied." });
        },
        onTurnOff: () => {
          setFeedAddress(undefined);
          saveFeed({ active: false });
          setFeedCreate(idle);
          setFeedRevoke({ kind: "accepted", detail: "Subscription address turned off." });
        },
      }}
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
    return { label: "Open event details", href: "#" + calendarRecordPath(entry.id, scope) };
  if (entry.sourceLabel === "Personal" && entry.seriesId)
    return { label: "Open appointment", href: "#" + personalAppointmentPath(entry.seriesId) };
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
                          value: workspaceName(state, personal.owner, personaNames),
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
