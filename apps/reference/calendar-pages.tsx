import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Button,
  CheckboxField,
  ClassAnnouncementsPage as ClassAnnouncementsExport,
  ConferencesPage as ConferencesExport,
  Field,
  Inline,
  Input,
  Link,
  Notice,
  OrganizationEventsPage as OrganizationEventsExport,
  Panel,
  PersonalCalendarEventPage as PersonalCalendarEventExport,
  PersonalCalendarNewPage as PersonalCalendarNewExport,
  PersonalCalendarPage as PersonalCalendarExport,
  PersonalEventsPage as PersonalEventsExport,
  RecordFacts,
  SchoolCalendarPage as SchoolCalendarExport,
  Select,
  Stack,
  Textarea,
  Typography,
  type AcademicTermDraft,
  type AcademicYearDraft,
  type ClassAnnouncementDraft,
  type NewPersonalAppointmentDraft,
  type OrganizationEventDraft,
  type PageCommandState,
  type PersonalAppointmentDraft,
  type PersonalAppointmentResponse,
  type PersonalCalendarFeed,
  type PersonalCalendarSource,
  type PersonalCalendarView,
  type PersonalEventRegistration,
  type QueryViewState,
  type ScheduleDay,
  type ScheduleEntry,
  type SchoolClosureDraft,
} from "@becomuna/brentwood";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { downloadCalendar, projectCalendar } from "./calendar";
import { overlappingCalendarEntries, type CalendarResponse, type PersonalCalendarEvent } from "./calendar-state";
import {
  addClosure,
  addMonths,
  addTerm,
  addYear,
  announcementsStorageKey,
  appointmentSeries,
  changeAppointments,
  closureDates,
  clockLabel,
  dayDistance,
  effectiveAppointments,
  followingAppointments,
  longDateLabel,
  mediumDateLabel,
  minuteOf,
  planAppointments,
  postAnnouncement,
  referenceToday,
  replyToAppointment,
  restoreAnnouncements,
  restoreSchoolCalendar,
  schoolCalendarStorageKey,
  shiftDate,
  splitLocal,
  storeAppointments,
  withdrawAnnouncement,
  withdrawClosure,
  type SchoolCalendarState,
  type StoredAnnouncement,
} from "./calendar-pages-state";
import { communityTimeRange } from "./community-schedule";
import {
  addConferenceSlots,
  allConferenceSlots,
  availableSlots,
  bookConference,
  cancelConference,
  completeConference,
  createConferenceSeries,
  mainConferenceSeries,
  prepareConference,
  publishConferenceSeries,
  type ConferenceState,
} from "./conference-state";
import { ConferenceExperience } from "./conferences";
import { publicInstitutionHref } from "./ecosystem-state";
import { canManageEvents, canViewEvent, changeEvent, eventTypes, type CommunityEvent } from "./event-state";
import { CommunityEventsExperience } from "./events";
import { workspaceName } from "./learner-account-state";
import { personas, workspacePersona, type Persona, type Workspace } from "./persona";
import { referenceOfferings } from "./reference-offerings";
import { navigate } from "./reference-navigation";
import { referenceStorage } from "./reference-storage";
import {
  classPath,
  communityEventPath,
  personalAppointmentPath,
  routes,
  staffClassPath,
  type resolveRoute,
} from "./routes";
import type { PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

const kinds = new Set([
  "personalCalendar",
  "personalAppointment",
  "newPersonalAppointment",
  "personalEvents",
  "schoolCalendar",
  "events",
  "eventDirectory",
  "conferences",
  "conferenceBookings",
  "classAnnouncements",
]);

/** The calendar, events, conferences and class announcement pages, rendered by their canonical exports. */
export function ownsCalendarPageRoute(route: Route) {
  return kinds.has(route.kind);
}

const personNames: Record<Persona, string> = {
  dashboard: "Alex Morgan",
  adult: "Danielle Mitchell",
  olderAdult: "Evelyn Brooks",
  family: "Morgan family",
  teaching: "Jordan Williams",
  practice: "Marcus Johnson",
  facilitation: "Room facilitator",
  registrar: "Registrar",
  siteHome: "Community Learning Center",
  shcuExecutive: "SHCU executive sponsor",
  intelligence: "Network leader",
  platform: "Platform administrator",
};

const organizationName = "Community Learning Network";
const organizationHref = publicInstitutionHref(organizationName) ?? "#" + routes.communityEvents.path;
const idle: PageCommandState = { kind: "idle" };
const staffPersonas: readonly Persona[] = [
  "teaching",
  "practice",
  "facilitation",
  "registrar",
  "siteHome",
  "intelligence",
  "shcuExecutive",
  "platform",
];

/** Wall-clock offset of the reference time zone on a date, for machine-readable times. */
function zoneOffset(date: string, timezone: string) {
  try {
    const name =
      new Intl.DateTimeFormat("en-US", { timeZone: timezone, timeZoneName: "longOffset" })
        .formatToParts(new Date(date + "T12:00:00Z"))
        .find((part) => part.type === "timeZoneName")?.value ?? "GMT";
    const offset = name.replace("GMT", "");
    return offset || "Z";
  } catch {
    return "Z";
  }
}

function instant(date: string, time: string, timezone = "America/Los_Angeles") {
  return date + "T" + time + ":00" + zoneOffset(date, timezone);
}

function timeZoneLabel(timezone: string) {
  const names: Record<string, string> = {
    "America/Los_Angeles": "Pacific Time",
    "America/Denver": "Mountain Time",
    "America/Chicago": "Central Time",
    "America/New_York": "Eastern Time",
  };
  return names[timezone] ? names[timezone] + " (" + timezone + ")" : timezone;
}

/** Browser-local state for one page, under a reset-cleared key. */
function useStored<T>(key: string, restore: (raw: unknown) => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      return restore(JSON.parse(referenceStorage.local.getItem(key) ?? "null"));
    } catch {
      return restore(null);
    }
  });
  const [failed, setFailed] = useState(false);
  function save(next: T) {
    setValue(next);
    try {
      referenceStorage.local.setItem(key, JSON.stringify(next));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  return [value, save, failed] as const;
}

/** A brief loading state for Refresh, so the page shows the read it performs. */
function useRefresh() {
  const [loading, setLoading] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return [
    loading,
    () => {
      setLoading(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setLoading(false), 350);
    },
  ] as const;
}

function newId(prefix: string) {
  return prefix + "-" + crypto.randomUUID();
}

export function CalendarPageRoute({
  route,
  state,
  update,
  activeRole,
  dataKey,
  timezone,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  activeRole: Persona;
  dataKey: Workspace;
  timezone: string;
}) {
  const props = { state, update, activeRole, dataKey, timezone };
  switch (route.kind) {
    case "personalCalendar":
      return <PersonalCalendarRoute {...props} />;
    case "personalAppointment":
      return "eventId" in route ? (
        <PersonalAppointmentRoute key={route.eventId} eventId={route.eventId} {...props} />
      ) : null;
    case "newPersonalAppointment":
      return <NewPersonalAppointmentRoute {...props} />;
    case "personalEvents":
      return <PersonalEventsRoute {...props} />;
    case "schoolCalendar":
      return <SchoolCalendarRoute {...props} />;
    case "events":
      return <OrganizationEventsRoute {...props} />;
    case "eventDirectory":
      return <CommunityEventsExperience state={state} persona={dataKey} update={update} go={navigate} />;
    case "conferences":
      return <ConferencesRoute {...props} />;
    case "conferenceBookings":
      return (
        <ConferenceExperience
          state={state.conferences}
          persona={activeRole}
          update={(conferences) => update({ ...state, conferences })}
        />
      );
    case "classAnnouncements":
      return "classId" in route ? (
        <ClassAnnouncementsRoute key={route.classId} classId={route.classId} {...props} />
      ) : null;
  }
  return null;
}

type PageProps = {
  state: PilotState;
  update: (next: PilotState) => void;
  activeRole: Persona;
  dataKey: Workspace;
  timezone: string;
};

/* ------------------------------------------------------------------ My Calendar */

const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function weekday(date: string) {
  return new Date(date + "T12:00:00Z").getUTCDay();
}

function scheduleDay(date: string, short: "day" | "weekday"): ScheduleDay {
  const day = Number(date.slice(8));
  return {
    date,
    label: longDateLabel(date),
    shortLabel: short === "day" ? String(day) : weekdayNames[weekday(date)]!.slice(0, 3) + " " + day,
    today: date === referenceToday,
  };
}

function monthLabel(date: string) {
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(date + "T12:00:00Z"),
  );
}

type CalendarRow = ScheduleEntry & { source: PersonalCalendarSource; cancelled?: boolean };

function personalCalendarEntries(state: PilotState, workspace: Workspace, school: SchoolCalendarState) {
  const persona = workspacePersona(workspace);
  const rows: CalendarRow[] = projectCalendar(
    { ...state, calendarEvents: effectiveAppointments(state.calendarEvents) },
    workspace,
  ).map((entry) => {
    const source: PersonalCalendarSource =
      entry.sourceLabel === "Room assignments"
        ? "supervision"
        : entry.sourceLabel === "Classes" || entry.sourceLabel === "Study groups"
          ? persona === "family"
            ? "family"
            : persona === "teaching" || persona === "practice"
              ? "teaching"
              : "learning"
          : entry.sourceLabel === "Assignments"
            ? "due"
            : entry.sourceLabel === "Site events"
              ? "event"
              : entry.sourceLabel === "Conferences"
                ? "conference"
                : entry.sourceLabel === "Observances"
                  ? "closure"
                  : "personal";
    return {
      ...entry,
      source,
      recordHref:
        entry.sourceLabel === "Personal" && entry.seriesId
          ? "#" + personalAppointmentPath(entry.seriesId)
          : entry.recordHref,
    };
  });
  for (const closure of closureDates(school))
    rows.push({
      id: "school-" + closure.id,
      date: closure.date,
      title: closure.title + " (no classes)",
      timeLabel: "All day",
      allDay: true,
      activity: "observance",
      sourceLabel: "School calendar",
      recordHref: "#" + routes.schoolCalendar.path,
      source: "closure",
    });
  return rows.sort((a, b) => a.date.localeCompare(b.date) || (a.startMinute ?? -1) - (b.startMinute ?? -1));
}

type StoredFeed = { active: boolean; createdLabel?: string };

function PersonalCalendarRoute({ state, activeRole, dataKey }: PageProps) {
  const [view, setView] = useState<PersonalCalendarView>("month");
  const [selected, setSelected] = useState(referenceToday);
  const [source, setSource] = useState<PersonalCalendarSource>("all");
  const [loading, refresh] = useRefresh();
  const [school] = useStored(schoolCalendarStorageKey, restoreSchoolCalendar);
  const [storedFeed, saveFeed, feedFailed] = useStored<StoredFeed>(
    "brentwood-reference:calendar-feed:" + dataKey,
    (raw) =>
      raw && typeof raw === "object" && (raw as StoredFeed).active === true
        ? {
            active: true,
            createdLabel:
              typeof (raw as StoredFeed).createdLabel === "string" ? (raw as StoredFeed).createdLabel : undefined,
          }
        : { active: false },
  );
  const [address, setAddress] = useState<string>();
  const [create, setCreate] = useState<PageCommandState>(idle);
  const [revoke, setRevoke] = useState<PageCommandState>(idle);
  const monthStart = selected.slice(0, 7) + "-01";
  const monthLength = dayDistance(monthStart, addMonths(monthStart, 1));
  const monthDays = Array.from({ length: monthLength }, (_, index) => shiftDate(monthStart, index));
  const leading = weekday(monthStart);
  const trailing = (7 - ((leading + monthLength) % 7)) % 7;
  const monthCells = [
    ...Array.from({ length: leading }, () => null),
    ...monthDays.map((date) => scheduleDay(date, "day")),
    ...Array.from({ length: trailing }, () => null),
  ];
  const weekStart = shiftDate(selected, -weekday(selected));
  const weekDays = Array.from({ length: 7 }, (_, index) => scheduleDay(shiftDate(weekStart, index), "weekday"));
  const rangeDates = view === "week" ? weekDays.map((day) => day.date) : monthDays;
  const entries = personalCalendarEntries(state, dataKey, school).filter(
    (entry) => rangeDates.includes(entry.date) && (source === "all" || entry.source === source),
  );
  const step = (direction: 1 | -1) =>
    setSelected(view === "week" ? shiftDate(selected, direction * 7) : addMonths(selected, direction));
  const feed: PersonalCalendarFeed = {
    loading: false,
    ...(feedFailed ? { error: "The subscription setting could not be saved in this browser." } : {}),
    active: storedFeed.active,
    createdLabel: storedFeed.createdLabel,
    address,
    create,
    revoke,
  };
  return (
    <PersonalCalendarExport
      frameId="personal-calendar"
      personalContext
      newAppointmentHref={"#" + routes.newPersonalAppointment.path}
      workspaceCalendarHref={staffPersonas.includes(activeRole) ? "#" + routes.calendar.path : undefined}
      view={view}
      onViewChange={setView}
      rangeLabel={
        view === "week"
          ? mediumDateLabel(weekDays[0]!.date) + " – " + mediumDateLabel(weekDays[6]!.date)
          : monthLabel(selected)
      }
      onPrevious={() => step(-1)}
      onNext={() => step(1)}
      onCurrent={() => setSelected(referenceToday)}
      onRefresh={refresh}
      canDownload={entries.length > 0}
      onDownload={() => downloadCalendar(entries)}
      source={source}
      onSourceChange={setSource}
      weekdays={weekdayNames}
      monthCells={monthCells}
      weekDays={weekDays}
      entries={entries}
      selectedDate={selected}
      onDateChange={setSelected}
      calendar={loading ? { kind: "loading", message: "Refreshing your calendar" } : { kind: "ready" }}
      feed={feed}
      onCreateFeed={() => {
        const createdLabel = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(
          new Date(),
        );
        setAddress("https://calendar.example.org/feeds/" + crypto.randomUUID().replace(/-/g, "") + ".ics");
        saveFeed({ active: true, createdLabel });
        setRevoke(idle);
        setCreate({ kind: "accepted", detail: "Subscription address created." });
      }}
      onCopyFeedAddress={(value) => {
        void navigator.clipboard?.writeText(value).catch(() => undefined);
        setCreate({ kind: "accepted", detail: "Subscription address copied." });
      }}
      onTurnOffFeed={() => {
        setAddress(undefined);
        saveFeed({ active: false });
        setCreate(idle);
        setRevoke({ kind: "accepted", detail: "Subscription address turned off." });
      }}
    />
  );
}

/* ------------------------------------------------------------------ Appointment */

function personName(state: PilotState, workspace: Workspace) {
  return workspaceName(state, workspace, personNames);
}

const responseLabels: Record<CalendarResponse, string> = {
  accepted: "Accepted",
  tentative: "Tentative",
  declined: "Declined",
};

function appointmentDraft(event: PersonalCalendarEvent): PersonalAppointmentDraft {
  return {
    title: event.title,
    start: event.date + "T" + event.start,
    end: event.date + "T" + event.end,
    scope: "this",
  };
}

function PersonalAppointmentRoute({ eventId, state, update, dataKey }: PageProps & { eventId: string }) {
  const events = effectiveAppointments(state.calendarEvents);
  const event = events.find((row) => row.id === eventId && (row.owner === dataKey || row.invitees.includes(dataKey)));
  const [draft, setDraft] = useState<PersonalAppointmentDraft>(() =>
    event ? appointmentDraft(event) : { title: "", start: "", end: "", scope: "this" },
  );
  const [errors, setErrors] = useState<Partial<Record<keyof PersonalAppointmentDraft, string>>>({});
  const [reply, setReply] = useState<PageCommandState>(idle);
  const [change, setChange] = useState<PageCommandState>(idle);
  const [cancellation, setCancellation] = useState<PageCommandState>(idle);
  const [seriesCancellation, setSeriesCancellation] = useState<PageCommandState>(idle);
  const save = (changed: PersonalCalendarEvent[]) =>
    update({ ...state, calendarEvents: storeAppointments(state.calendarEvents, changed) });
  if (!event)
    return (
      <PersonalCalendarEventExport
        frameId="personal-appointment"
        calendarHref={"#" + routes.personalCalendar.path}
        personalContext
        appointment={{ kind: "ready" }}
        open={false}
        onAddToCalendar={() => undefined}
        canReply={false}
        reply={idle}
        onReply={() => undefined}
        canManage={false}
        draft={draft}
        onDraftChange={setDraft}
        change={idle}
        onSaveChange={() => undefined}
        cancellation={idle}
        onCancel={() => undefined}
        seriesCancellation={idle}
        onCancelFollowing={() => undefined}
      />
    );
  const organizer = event.owner === dataKey;
  const open = !event.cancelled && event.date >= referenceToday;
  const following = followingAppointments(events, event);
  const series = appointmentSeries(event.id);
  const seriesSize = series ? events.filter((row) => appointmentSeries(row.id)?.base === series.base).length : 1;
  const zone = "America/Los_Angeles";
  const ownResponse = event.responses?.[dataKey];
  const baseline = appointmentDraft(event);
  const dirty = draft.title !== baseline.title || draft.start !== baseline.start || draft.end !== baseline.end;
  return (
    <PersonalCalendarEventExport
      frameId="personal-appointment"
      calendarHref={"#" + routes.personalCalendar.path}
      personalContext
      appointment={{ kind: "ready" }}
      event={{
        title: event.title,
        statusLabel: event.cancelled ? "Cancelled" : event.date < referenceToday ? "Ended" : "Scheduled",
        organizationName,
        organizationHref,
        startsAt: instant(event.date, event.start, zone),
        startsLabel: longDateLabel(event.date) + " at " + clockLabel(event.start),
        endsAt: instant(event.date, event.end, zone),
        endsLabel: longDateLabel(event.date) + " at " + clockLabel(event.end),
        timezone: timeZoneLabel(zone),
        ...(seriesSize > 1 ? { repeatsLabel: "One of " + seriesSize + " appointments in a series" } : {}),
        yourResponseLabel: organizer ? "Organizer" : ownResponse ? responseLabels[ownResponse] : "Not answered yet",
        participants: [
          { id: event.owner, name: personName(state, event.owner), role: "organizer", responseLabel: "Organizer" },
          ...event.invitees.map((invitee) => {
            const response = event.responses?.[invitee];
            return {
              id: invitee,
              name: personName(state, invitee),
              role: "invitee" as const,
              responseLabel: response ? responseLabels[response] : "Invited",
            };
          }),
        ],
      }}
      open={open}
      onAddToCalendar={() =>
        downloadCalendar([
          {
            id: event.id,
            date: event.date,
            title: event.title,
            description: event.description,
            timeLabel: clockLabel(event.start) + " – " + clockLabel(event.end),
            startMinute: minuteOf(event.start),
            endMinute: minuteOf(event.end),
            cancelled: event.cancelled,
          },
        ])
      }
      canReply={!organizer && open && event.invitees.includes(dataKey)}
      currentResponse={ownResponse ?? "invited"}
      reply={reply}
      onReply={(response: PersonalAppointmentResponse) => {
        const next = replyToAppointment(event, dataKey, response);
        if (!next) return setReply({ kind: "failed", detail: "This appointment no longer takes replies." });
        save([next]);
        setReply({ kind: "accepted", detail: "Reply sent: " + responseLabels[response] + "." });
      }}
      canManage={organizer && open}
      followingCount={series ? following.length : 0}
      draft={draft}
      onDraftChange={setDraft}
      draftErrors={errors}
      dirty={dirty}
      change={change}
      onSaveChange={() => {
        const result = changeAppointments(events, event, draft);
        setErrors(result.errors);
        if (!result.changed.length)
          return setChange({ kind: "failed", detail: "Check the highlighted fields and try again." });
        save(result.changed);
        const moved = result.changed.some((row) => !row.responses) && event.invitees.length > 0;
        setDraft({ ...draft, scope: "this" });
        setChange({
          kind: "accepted",
          detail:
            (result.changed.length > 1 ? result.changed.length + " appointments changed." : "Appointment changed.") +
            (moved ? " Invitees were asked to answer again." : ""),
        });
      }}
      cancellation={cancellation}
      onCancel={() => {
        save([{ ...event, cancelled: true }]);
        setCancellation({ kind: "accepted", detail: "Appointment cancelled." });
      }}
      seriesCancellation={seriesCancellation}
      onCancelFollowing={() => {
        save(following.map((row) => ({ ...row, cancelled: true })));
        setSeriesCancellation({ kind: "accepted", detail: following.length + " appointments cancelled." });
      }}
    />
  );
}

/* ------------------------------------------------------------------ New appointment */

const blankAppointment: NewPersonalAppointmentDraft = {
  title: "",
  start: shiftDate(referenceToday, 1) + "T09:00",
  end: shiftDate(referenceToday, 1) + "T09:30",
  repeat: "none",
  interval: "1",
  count: "2",
};

function NewPersonalAppointmentRoute({ state, update, dataKey, timezone }: PageProps) {
  const [draft, setDraft] = useState(blankAppointment);
  const [invitees, setInvitees] = useState<Workspace[]>([]);
  const [errors, setErrors] = useState<Partial<Record<keyof NewPersonalAppointmentDraft, string>>>({});
  const [add, setAdd] = useState<PageCommandState>(idle);
  const candidates = [...personas, ...state.learnerAccounts.map((row) => row.id as Workspace)].filter(
    (item) => item !== dataKey && !["intelligence", "shcuExecutive", "platform"].includes(item),
  );
  const dirty =
    invitees.length > 0 ||
    (Object.keys(draft) as (keyof NewPersonalAppointmentDraft)[]).some((key) => draft[key] !== blankAppointment[key]);
  return (
    <PersonalCalendarNewExport
      frameId="new-personal-appointment"
      calendarHref={"#" + routes.personalCalendar.path}
      timezone={timeZoneLabel(timezone)}
      personalContext
      hasOperation
      invitees={
        <Panel
          title="Invitees"
          description="Invitations appear on each person's calendar. No external invitations are sent."
        >
          <Stack gap="compact">
            {candidates.map((item) => (
              <CheckboxField
                key={item}
                label={personName(state, item)}
                checked={invitees.includes(item)}
                onChange={(event) =>
                  setInvitees(
                    event.target.checked ? [...invitees, item] : invitees.filter((invitee) => invitee !== item),
                  )
                }
              />
            ))}
          </Stack>
        </Panel>
      }
      draft={draft}
      onDraftChange={setDraft}
      draftErrors={errors}
      dirty={dirty && add.kind !== "accepted"}
      add={add}
      onAdd={() => {
        const plan = planAppointments(draft, dataKey, invitees, newId("personal"));
        setErrors(plan.errors);
        if (!plan.events.length)
          return setAdd({ kind: "failed", detail: "Check the highlighted fields and try again." });
        const calendarEvents = storeAppointments(state.calendarEvents, plan.events);
        const withAppointments = { ...state, calendarEvents: effectiveAppointments(state.calendarEvents) };
        const busy = invitees.filter((invitee) =>
          plan.events.some(
            (event) => overlappingCalendarEntries(projectCalendar(withAppointments, invitee), event).length > 0,
          ),
        );
        update({ ...state, calendarEvents });
        setDraft(blankAppointment);
        setInvitees([]);
        setAdd({
          kind: "accepted",
          detail:
            (plan.events.length > 1
              ? plan.events.length + " appointments added to My Calendar."
              : "Appointment added to My Calendar.") +
            (busy.length
              ? " " +
                busy.map((invitee) => personName(state, invitee)).join(", ") +
                (busy.length > 1 ? " are" : " is") +
                " already busy at that time."
              : ""),
        });
      }}
    />
  );
}

/* ------------------------------------------------------------------ School calendar */

function rangeLabel(startsOn: string, endsOn: string) {
  return startsOn === endsOn ? mediumDateLabel(startsOn) : mediumDateLabel(startsOn) + " – " + mediumDateLabel(endsOn);
}

const closureKindLabels = {
  holiday: "Holiday",
  weather: "Weather or emergency",
  staff_day: "Staff day",
  other: "Other",
};
const blankClosure: SchoolClosureDraft = { name: "", kind: "holiday", startsOn: "", endsOn: "" };
const blankYear: AcademicYearDraft = { name: "", startsOn: "", endsOn: "" };
const blankTerm: AcademicTermDraft = { yearId: "", name: "", startsOn: "", endsOn: "" };

function changed<T extends object>(draft: T, blank: T) {
  return (Object.keys(draft) as (keyof T)[]).some((key) => draft[key] !== blank[key]);
}

function SchoolCalendarRoute({ state, activeRole, timezone }: PageProps) {
  const [calendar, save, failed] = useStored(schoolCalendarStorageKey, restoreSchoolCalendar);
  const [loading, refresh] = useRefresh();
  const [closure, setClosure] = useState(blankClosure);
  const [year, setYear] = useState(blankYear);
  const [term, setTerm] = useState(blankTerm);
  const [closureErrors, setClosureErrors] = useState<Partial<Record<keyof SchoolClosureDraft, string>>>({});
  const [yearErrors, setYearErrors] = useState<Partial<Record<keyof AcademicYearDraft, string>>>({});
  const [termErrors, setTermErrors] = useState<Partial<Record<keyof AcademicTermDraft, string>>>({});
  const [closureCommand, setClosureCommand] = useState<PageCommandState>(idle);
  const [yearCommand, setYearCommand] = useState<PageCommandState>(idle);
  const [termCommand, setTermCommand] = useState<PageCommandState>(idle);
  const [withdrawal, setWithdrawal] = useState<PageCommandState>(idle);
  const canManage = activeRole === "siteHome";
  const saved = (detail: string): PageCommandState =>
    failed ? { kind: "failed", detail: "This browser could not save the change." } : { kind: "accepted", detail };
  const plan = state.schoolYearConfirmed ? state.schoolYearPlan : undefined;
  const periods = [
    ...calendar.periods.map((period) => ({
      id: period.id,
      name: period.name,
      kindLabel: period.kind === "year" ? "Academic year" : "Term",
      dateLabel:
        rangeLabel(period.startsOn, period.endsOn) +
        (period.kind === "term" ? " · " + (calendar.periods.find((row) => row.id === period.yearId)?.name ?? "") : ""),
      startsOn: period.startsOn,
    })),
    ...(plan
      ? [
          {
            id: "school-year-plan",
            name: plan.year + " school year",
            kindLabel: "Academic year",
            dateLabel: rangeLabel(plan.firstDay, plan.lastDay) + " · From School years setup",
            startsOn: plan.firstDay,
          },
        ]
      : []),
  ].sort((a, b) => a.startsOn.localeCompare(b.startsOn));
  return (
    <SchoolCalendarExport
      frameId="school-calendar"
      hasOperation
      onRefresh={refresh}
      calendar={loading ? { kind: "loading", message: "Refreshing the school calendar" } : { kind: "ready" }}
      periods={periods}
      closures={calendar.closures.map((row) => ({
        id: row.id,
        name: row.name,
        kindLabel: closureKindLabels[row.kind],
        dateLabel: rangeLabel(row.startsOn, row.endsOn),
        withdrawn: row.withdrawn,
        ...(row.cancelledSessions ? { cancelledSessions: row.cancelledSessions } : {}),
      }))}
      canManage={canManage}
      timezone={timeZoneLabel(timezone)}
      years={calendar.periods.filter((row) => row.kind === "year").map((row) => ({ id: row.id, name: row.name }))}
      closureForm={{
        draft: closure,
        onDraftChange: setClosure,
        errors: closureErrors,
        dirty: changed(closure, blankClosure),
        command: closureCommand,
        onSubmit: () => {
          const sessions = projectCalendar(state, "teaching").filter(
            (entry) =>
              entry.sourceLabel === "Classes" &&
              entry.date >= closure.startsOn &&
              entry.date <= closure.endsOn &&
              entry.date >= referenceToday,
          ).length;
          const result = addClosure(calendar, closure, sessions);
          setClosureErrors(result.errors);
          if (Object.keys(result.errors).length)
            return setClosureCommand({ kind: "failed", detail: "Check the highlighted fields." });
          save(result.state);
          setClosure(blankClosure);
          setClosureCommand(
            saved(
              closure.name.trim() +
                " added." +
                (sessions ? " " + sessions + " class sessions were cancelled and learners notified." : ""),
            ),
          );
        },
      }}
      yearForm={{
        draft: year,
        onDraftChange: setYear,
        errors: yearErrors,
        dirty: changed(year, blankYear),
        command: yearCommand,
        onSubmit: () => {
          const result = addYear(calendar, year);
          setYearErrors(result.errors);
          if (Object.keys(result.errors).length)
            return setYearCommand({ kind: "failed", detail: "Check the highlighted fields." });
          save(result.state);
          setYear(blankYear);
          setYearCommand(saved(year.name.trim() + " added."));
        },
      }}
      termForm={{
        draft: term,
        onDraftChange: setTerm,
        errors: termErrors,
        dirty: changed(term, blankTerm),
        command: termCommand,
        onSubmit: () => {
          const result = addTerm(calendar, term);
          setTermErrors(result.errors);
          if (Object.keys(result.errors).length)
            return setTermCommand({ kind: "failed", detail: "Check the highlighted fields." });
          save(result.state);
          setTerm(blankTerm);
          setTermCommand(saved(term.name.trim() + " added."));
        },
      }}
      withdrawal={withdrawal}
      onWithdraw={(id) => {
        const next = withdrawClosure(calendar, id);
        if (!next) return setWithdrawal({ kind: "failed", detail: "These days were already withdrawn." });
        save(next);
        setWithdrawal(
          saved(
            (calendar.closures.find((row) => row.id === id)?.name ?? "The days") + " withdrawn from every calendar.",
          ),
        );
      }}
    />
  );
}

/* ------------------------------------------------------------------ My Events */

const registrationLabels = { confirmed: "Registered", waitlisted: "Waitlisted", cancelled: "Withdrawn" } as const;
const eventLabels = {
  draft: "Draft",
  published: "Scheduled",
  "in-progress": "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
} as const;

/** Earlier registrations at the network's other organizations, for the learner and family personas. */
const registrationHistory: readonly (Omit<
  PersonalEventRegistration,
  "startsAt" | "startsLabel" | "endsAt" | "endsLabel" | "timezone"
> & {
  date: string;
  start: string;
  end: string;
  people: readonly Persona[];
})[] = [
  {
    id: "history-winter-fair",
    title: "Winter craft and learning fair",
    organizationName,
    organizationHref,
    registrationLabel: "Registered",
    eventLabel: "Scheduled",
    date: "2026-12-19",
    start: "10:00",
    end: "14:00",
    people: ["dashboard", "family", "adult", "olderAdult"],
  },
  {
    id: "history-open-lecture",
    title: "Open lecture: Saving for the future",
    organizationName: "Community University",
    organizationHref: publicInstitutionHref("Community University") ?? "#" + routes.communityEvents.path,
    registrationLabel: "Attended",
    eventLabel: "Completed",
    date: "2026-11-12",
    start: "17:00",
    end: "18:00",
    people: ["adult", "olderAdult", "family"],
  },
  {
    id: "history-family-night",
    title: "Fall family learning night",
    organizationName,
    organizationHref,
    registrationLabel: "Attended",
    eventLabel: "Completed",
    date: "2026-10-15",
    start: "18:00",
    end: "19:30",
    people: ["dashboard", "family"],
  },
  {
    id: "history-drop-in",
    title: "Digital skills drop-in",
    organizationName,
    organizationHref,
    registrationLabel: "Withdrawn",
    eventLabel: "Completed",
    date: "2026-09-30",
    start: "15:00",
    end: "16:00",
    people: ["dashboard", "adult"],
  },
];

const pageSize = 2;

function PersonalEventsRoute({ state, dataKey }: PageProps) {
  const [page, setPage] = useState(1);
  const [loading, refresh] = useRefresh();
  const zone = "America/Los_Angeles";
  const timed = (row: { date: string; start: string; end: string }) => ({
    startsAt: instant(row.date, row.start, zone),
    startsLabel: mediumDateLabel(row.date) + ", " + clockLabel(row.start),
    endsAt: instant(row.date, row.end, zone),
    endsLabel: clockLabel(row.end),
    timezone: timeZoneLabel(zone),
  });
  const live = state.communityEvents.flatMap((event: CommunityEvent) => {
    const registration = event.registrations.find((row) => row.person === dataKey);
    if (!registration) return [];
    return [
      {
        sort: event.date + event.start,
        item: {
          id: event.id,
          title: event.title,
          organizationName,
          organizationHref,
          registrationLabel:
            registration.attendance === "present" ? "Attended" : registrationLabels[registration.status],
          eventLabel: eventLabels[event.status],
          ...timed(event),
        } satisfies PersonalEventRegistration,
      },
    ];
  });
  const history = registrationHistory
    .filter((row) => row.people.includes(workspacePersona(dataKey)) && workspacePersona(dataKey) === dataKey)
    .map(({ date, start, end, people: _people, ...row }) => ({
      sort: date + start,
      item: { ...row, ...timed({ date, start, end }) } satisfies PersonalEventRegistration,
    }));
  const all = [...live, ...history].sort((a, b) => b.sort.localeCompare(a.sort)).map((row) => row.item);
  const pages = Math.max(1, Math.ceil(all.length / pageSize));
  const current = Math.min(page, pages);
  const turn = (next: number) => {
    setPage(next);
    refresh();
  };
  return (
    <PersonalEventsExport
      frameId="personal-events"
      personalContext
      history={loading ? { kind: "loading", message: "Loading your event registrations" } : { kind: "ready" }}
      items={all.slice((current - 1) * pageSize, current * pageSize)}
      page={current}
      canGoPrevious={current > 1}
      canGoNext={current < pages}
      onPrevious={() => turn(current - 1)}
      onNext={() => turn(current + 1)}
    />
  );
}

/* ------------------------------------------------------------------ Organization events */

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

const eventStatusLabels = {
  draft: "Draft",
  published: "Published",
  "in-progress": "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
} as const;

function OrganizationEventsRoute({ state, update, dataKey, timezone }: PageProps) {
  const [draft, setDraft] = useState(blankEventDraft);
  const [errors, setErrors] = useState<Partial<Record<keyof OrganizationEventDraft, string>>>({});
  const [create, setCreate] = useState<PageCommandState>(idle);
  const organizer = canManageEvents(dataKey);
  const entries: ScheduleEntry[] = state.communityEvents
    .filter((event) => canViewEvent(event, dataKey))
    .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start))
    .map((event) => ({
      id: event.id,
      date: event.date,
      title: event.title,
      // The agenda shows the date itself (showDate); the time label carries only the time range.
      timeLabel: communityTimeRange(event.start, event.end),
      description: event.type + " · " + event.location,
      sourceLabel: eventStatusLabels[event.status],
      activity: "community-event",
      startMinute: minuteOf(event.start),
      endMinute: minuteOf(event.end),
      recordHref: "#" + communityEventPath(event.id),
    }));
  return (
    <OrganizationEventsExport
      frameId="organization-events"
      hasOperation={organizer}
      events={{ kind: "ready" }}
      entries={entries}
      timeZone={timeZoneLabel(timezone)}
      purposeOptions={eventTypes.map((type) => ({ value: type, label: type }))}
      visibilityOptions={[
        { value: "community", label: "Community members" },
        { value: "public", label: "Anyone on the public site" },
      ]}
      draft={draft}
      onDraftChange={setDraft}
      dirty={changed(draft, blankEventDraft) && create.kind !== "accepted"}
      errors={errors}
      create={create}
      actions={<Link href={"#" + routes.eventDirectory.path}>Open the event directory</Link>}
      onCreate={() => {
        const repeat = draft.repeat || "none";
        const plan = planAppointments(
          {
            title: draft.title,
            start: draft.start,
            end: draft.end,
            repeat,
            interval: draft.interval,
            count: draft.count,
          },
          dataKey,
          [],
          "event",
        );
        const next: Partial<Record<keyof OrganizationEventDraft, string>> = { ...plan.errors };
        const type = eventTypes.find((item) => item === draft.purpose);
        if (!type) next.purpose = "Choose a kind of event.";
        if (draft.visibility !== "community" && draft.visibility !== "public")
          next.visibility = "Choose who can see it.";
        if (!draft.repeat) next.repeat = "Choose how the event repeats.";
        setErrors(next);
        if (Object.keys(next).length || !type || !plan.events.length)
          return setCreate({ kind: "failed", detail: "Check the highlighted fields and try again." });
        let rows = state.communityEvents;
        const base = newId("event");
        for (const [index, occurrence] of plan.events.entries()) {
          const result = changeEvent(
            rows,
            dataKey,
            {
              kind: "create",
              id: plan.events.length > 1 ? base + "-" + (index + 1) : base,
              draft: {
                title: occurrence.title,
                type,
                description: draft.description.slice(0, 2000),
                date: occurrence.date,
                start: occurrence.start,
                end: occurrence.end,
                location: "Location to be confirmed",
                roomId: "",
                capacity: 20,
                audience: draft.visibility === "public" ? "public" : "community",
              },
            },
            {
              ...(dataKey === "siteHome" ? { publicSiteId: "community-learning-center" as const } : {}),
              rooms: [],
              bookings: [],
            },
          );
          if (result.error) return setCreate({ kind: "failed", detail: result.error });
          rows = result.rows;
        }
        update({ ...state, communityEvents: rows });
        setDraft(blankEventDraft);
        setCreate({
          kind: "accepted",
          detail:
            (plan.events.length > 1 ? plan.events.length + " draft events created." : "Draft event created.") +
            " Open an event to set its location and publish it.",
        });
      }}
    />
  );
}

/* ------------------------------------------------------------------ Conferences */

const bookingLabels = { booked: "Booked", cancelled: "Cancelled", completed: "Held", no_show: "No show" } as const;
const conferenceTitle = "Learning progress conference";
const conferenceLearner = "Alex Morgan";

function CommandResult({ state }: { state: PageCommandState }) {
  if (state.kind === "accepted") return <Notice tone="success">{state.detail}</Notice>;
  if (state.kind === "failed") return <Notice tone="danger">{state.detail}</Notice>;
  return null;
}

function ConferenceForm({
  allowed,
  who,
  label,
  onSubmit,
  result,
  children,
}: {
  allowed: boolean;
  who: string;
  label: string;
  onSubmit: () => void;
  result: PageCommandState;
  children?: ReactNode;
}) {
  if (!allowed) return <Typography tone="muted">{who}</Typography>;
  return (
    <Stack gap="compact">
      {children}
      <Inline>
        <Button type="button" variant="outline" onClick={onSubmit}>
          {label}
        </Button>
      </Inline>
      <CommandResult state={result} />
    </Stack>
  );
}

function ChoiceField({
  label,
  value,
  onChange,
  options,
  empty,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  empty: string;
}) {
  return (
    <Field label={label}>
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{options.length ? "Select an option" : empty}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </Field>
  );
}

function ConferencesRoute({ state, update, activeRole }: PageProps) {
  const conferences = state.conferences;
  const save = (next: ConferenceState) => update({ ...state, conferences: next });
  const staff = activeRole === "teaching" || activeRole === "siteHome";
  const guardian = activeRole === "family";
  const allowed = staff || guardian;
  const slots = allConferenceSlots(conferences);
  const open = availableSlots(conferences);
  const series = [
    ...(conferences.series === "none"
      ? []
      : [{ id: mainConferenceSeries.id as string, title: mainConferenceSeries.title, state: conferences.series }]),
    ...(conferences.otherSeries ?? []),
  ];
  const slotLabel = (id: string) => slots.find((slot) => slot.id === id)?.label ?? "Not scheduled";
  const booked = conferences.bookings.filter((row) => row.state === "booked");
  const bookingOptions = (rows: typeof conferences.bookings) =>
    rows.map((row) => ({ value: row.id, label: slotLabel(row.slotId) + " · " + bookingLabels[row.state] }));
  const slotOptions = open.map((slot) => ({ value: slot.id, label: slot.label }));
  const seriesOptions = series.map((row) => ({ value: row.id, label: row.title }));
  const restricted: QueryViewState = {
    kind: "restricted",
    message: "Switch to the guardian or teacher workspace to review conferences.",
  };

  // Each form keeps its own fields and result.
  const [learner, setLearner] = useState("alex");
  const [lookedUp, setLookedUp] = useState(false);
  const [bookSlot, setBookSlot] = useState("");
  const [bookResult, setBookResult] = useState<PageCommandState>(idle);
  const [moveBooking, setMoveBooking] = useState("");
  const [moveSlot, setMoveSlot] = useState("");
  const [moveResult, setMoveResult] = useState<PageCommandState>(idle);
  const [cancelBooking, setCancelBooking] = useState("");
  const [cancelResult, setCancelResult] = useState<PageCommandState>(idle);
  const [seriesTitle, setSeriesTitle] = useState("");
  const [seriesResult, setSeriesResult] = useState<PageCommandState>(idle);
  const [publishSeries, setPublishSeries] = useState("");
  const [publishResult, setPublishResult] = useState<PageCommandState>(idle);
  const [slotSeries, setSlotSeries] = useState("");
  const [slotDate, setSlotDate] = useState("2026-12-14");
  const [slotTime, setSlotTime] = useState("15:30");
  const [slotLength, setSlotLength] = useState("30");
  const [slotResult, setSlotResult] = useState<PageCommandState>(idle);
  const [hoursSeries, setHoursSeries] = useState("");
  const [hoursDate, setHoursDate] = useState("2027-01-07");
  const [hoursTime, setHoursTime] = useState("16:00");
  const [hoursLength, setHoursLength] = useState("20");
  const [hoursCount, setHoursCount] = useState("3");
  const [hoursWeeks, setHoursWeeks] = useState("4");
  const [hoursResult, setHoursResult] = useState<PageCommandState>(idle);
  const [prepareBooking, setPrepareBooking] = useState("");
  const [prepareNote, setPrepareNote] = useState("");
  const [prepareVisibility, setPrepareVisibility] = useState("staff_private");
  const [prepareResult, setPrepareResult] = useState<PageCommandState>(idle);
  const [completeBooking, setCompleteBooking] = useState("");
  const [completeOutcome, setCompleteOutcome] = useState("held");
  const [completeNote, setCompleteNote] = useState("");
  const [completeVisibility, setCompleteVisibility] = useState("authorized_participants");
  const [completeResult, setCompleteResult] = useState<PageCommandState>(idle);
  const [notesBooking, setNotesBooking] = useState("");

  const visibility = (value: string) =>
    value === "authorized_participants" ? ("authorized_participants" as const) : ("staff_private" as const);
  const visibilityField = (value: string, onChange: (value: string) => void) => (
    <ChoiceField
      label="Note visibility"
      value={value}
      onChange={onChange}
      empty=""
      options={[
        { value: "staff_private", label: "Staff only" },
        { value: "authorized_participants", label: "Authorized participants" },
      ]}
    />
  );
  const guardianOnly = "Guardians book, reschedule and cancel their learner's conferences.";
  const staffOnly = "Teachers and site leaders manage conference series, slots and notes.";
  const noteBooking = conferences.bookings.find((row) => row.id === notesBooking);
  const notes = noteBooking
    ? [
        ["Preparation", noteBooking.preparation],
        ["Outcome note", noteBooking.outcome],
      ].filter(
        (row): row is [string, NonNullable<typeof noteBooking.preparation>] =>
          !!row[1] && typeof row[1] === "object" && (staff || row[1].visibility === "authorized_participants"),
      )
    : [];
  const slotsFrom = (date: string, time: string, length: string, count: number, weeks: number) => {
    const startDate = splitLocal(date + "T" + time);
    const minutes = Number(length);
    if (!startDate || !Number.isInteger(minutes) || minutes < 10 || minutes > 120) return undefined;
    const start = minuteOf(startDate.time);
    return Array.from({ length: weeks }, (_, week) =>
      Array.from({ length: count }, (_, index) => ({
        date: shiftDate(startDate.date, week * 7),
        start: start + index * minutes,
        end: start + (index + 1) * minutes,
      })),
    ).flat();
  };
  const durationOptions = ["15", "20", "30", "45"].map((value) => ({ value, label: value + " minutes" }));

  return (
    <ConferencesExport
      frameId="conferences"
      series={allowed ? { kind: "ready", isEmpty: series.length === 0 } : restricted}
      seriesItems={series.map((row) => ({
        id: row.id,
        title: row.title,
        state: row.state === "published" ? "Published" : "Draft",
        slotCount: slots.filter((slot) => slot.seriesId === row.id).length,
      }))}
      bookings={allowed ? { kind: "ready", isEmpty: conferences.bookings.length === 0 } : restricted}
      bookingItems={conferences.bookings.map((row) => ({
        id: row.id,
        title: conferenceTitle,
        window: slotLabel(row.slotId),
        learnerId: conferenceLearner,
        state: bookingLabels[row.state],
      }))}
      forms={{
        availableSlots: (
          <ConferenceForm
            allowed={allowed}
            who="Guardians and teachers look up open slots."
            label="Show available slots"
            onSubmit={() => setLookedUp(true)}
            result={idle}
          >
            <ChoiceField
              label="Learner"
              value={learner}
              onChange={(value) => {
                setLearner(value);
                setLookedUp(false);
              }}
              empty=""
              options={[{ value: "alex", label: conferenceLearner }]}
            />
            {lookedUp && learner && (
              <RecordFacts
                items={
                  open.length
                    ? open.map((slot) => ({
                        label: series.find((row) => row.id === slot.seriesId)?.title ?? "Conference",
                        value: slot.label,
                      }))
                    : [{ label: "Available slots", value: "None open right now" }]
                }
              />
            )}
          </ConferenceForm>
        ),
        book: (
          <ConferenceForm
            allowed={guardian}
            who={guardianOnly}
            label="Book conference"
            result={bookResult}
            onSubmit={() => {
              if (!bookSlot) return setBookResult({ kind: "failed", detail: "Choose an available slot." });
              if (booked.length)
                return setBookResult({
                  kind: "failed",
                  detail: "Alex already has a booked conference. Reschedule it instead.",
                });
              const next = bookConference(conferences, bookSlot);
              if (next === conferences)
                return setBookResult({ kind: "failed", detail: "That slot is no longer available." });
              save(next);
              setBookSlot("");
              setBookResult({ kind: "accepted", detail: "Conference booked for " + slotLabel(bookSlot) + "." });
            }}
          >
            <ChoiceField
              label="Slot"
              value={bookSlot}
              onChange={setBookSlot}
              options={slotOptions}
              empty="No open slots"
            />
          </ConferenceForm>
        ),
        reschedule: (
          <ConferenceForm
            allowed={guardian}
            who={guardianOnly}
            label="Reschedule booking"
            result={moveResult}
            onSubmit={() => {
              if (!moveBooking || !moveSlot)
                return setMoveResult({ kind: "failed", detail: "Choose a booking and a new slot." });
              const next = bookConference(conferences, moveSlot, moveBooking);
              if (next === conferences)
                return setMoveResult({ kind: "failed", detail: "That booking can no longer be moved to this slot." });
              save(next);
              setMoveBooking("");
              setMoveSlot("");
              setMoveResult({ kind: "accepted", detail: "Rescheduled to " + slotLabel(moveSlot) + "." });
            }}
          >
            <ChoiceField
              label="Booking"
              value={moveBooking}
              onChange={setMoveBooking}
              options={bookingOptions(booked)}
              empty="No booked conferences"
            />
            <ChoiceField
              label="New slot"
              value={moveSlot}
              onChange={setMoveSlot}
              options={slotOptions}
              empty="No open slots"
            />
          </ConferenceForm>
        ),
        cancel: (
          <ConferenceForm
            allowed={allowed}
            who={guardianOnly}
            label="Cancel booking"
            result={cancelResult}
            onSubmit={() => {
              if (!cancelBooking) return setCancelResult({ kind: "failed", detail: "Choose a booking." });
              save(cancelConference(conferences, cancelBooking));
              setCancelBooking("");
              setCancelResult({ kind: "accepted", detail: "Booking cancelled. The slot is open again." });
            }}
          >
            <ChoiceField
              label="Booking"
              value={cancelBooking}
              onChange={setCancelBooking}
              options={bookingOptions(booked)}
              empty="No booked conferences"
            />
          </ConferenceForm>
        ),
        createSeries: (
          <ConferenceForm
            allowed={staff}
            who={staffOnly}
            label="Create series"
            result={seriesResult}
            onSubmit={() => {
              if (!seriesTitle.trim()) return setSeriesResult({ kind: "failed", detail: "Enter a series title." });
              save(createConferenceSeries(conferences, seriesTitle));
              setSeriesTitle("");
              setSeriesResult({ kind: "accepted", detail: "Series created as a draft. Add slots, then publish it." });
            }}
          >
            <Field label="Series title" required>
              <Input value={seriesTitle} onChange={(event) => setSeriesTitle(event.target.value)} />
            </Field>
          </ConferenceForm>
        ),
        publishSeries: (
          <ConferenceForm
            allowed={staff}
            who={staffOnly}
            label="Publish series"
            result={publishResult}
            onSubmit={() => {
              const next = publishConferenceSeries(conferences, publishSeries);
              if (next === conferences)
                return setPublishResult({ kind: "failed", detail: "Choose a draft series to publish." });
              save(next);
              setPublishSeries("");
              setPublishResult({ kind: "accepted", detail: "Series published. Guardians can book its slots." });
            }}
          >
            <ChoiceField
              label="Draft series"
              value={publishSeries}
              onChange={setPublishSeries}
              options={series
                .filter((row) => row.state === "draft")
                .map((row) => ({ value: row.id, label: row.title }))}
              empty="No draft series"
            />
          </ConferenceForm>
        ),
        createSlot: (
          <ConferenceForm
            allowed={staff}
            who={staffOnly}
            label="Add slot"
            result={slotResult}
            onSubmit={() => {
              const planned = slotsFrom(slotDate, slotTime, slotLength, 1, 1);
              if (!slotSeries || !planned)
                return setSlotResult({ kind: "failed", detail: "Choose a series, date, time and length." });
              const next = addConferenceSlots(conferences, slotSeries, planned);
              if (next === conferences)
                return setSlotResult({ kind: "failed", detail: "That time overlaps a slot in this series." });
              save(next);
              setSlotResult({
                kind: "accepted",
                detail: "Slot added for " + allConferenceSlots(next).at(-1)!.label + ".",
              });
            }}
          >
            <ChoiceField
              label="Series"
              value={slotSeries}
              onChange={setSlotSeries}
              options={seriesOptions}
              empty="No series"
            />
            <Field label="Date">
              <Input type="date" value={slotDate} onChange={(event) => setSlotDate(event.target.value)} />
            </Field>
            <Field label="Start (Pacific)">
              <Input type="time" value={slotTime} onChange={(event) => setSlotTime(event.target.value)} />
            </Field>
            <ChoiceField
              label="Length"
              value={slotLength}
              onChange={setSlotLength}
              options={durationOptions}
              empty=""
            />
          </ConferenceForm>
        ),
        officeHours: (
          <ConferenceForm
            allowed={staff}
            who={staffOnly}
            label="Add office hours"
            result={hoursResult}
            onSubmit={() => {
              const count = Number(hoursCount);
              const weeks = Number(hoursWeeks);
              const planned =
                Number.isInteger(count) &&
                count >= 1 &&
                count <= 8 &&
                Number.isInteger(weeks) &&
                weeks >= 1 &&
                weeks <= 12
                  ? slotsFrom(hoursDate, hoursTime, hoursLength, count, weeks)
                  : undefined;
              if (!hoursSeries || !planned || planned.some((slot) => slot.end > 1440))
                return setHoursResult({
                  kind: "failed",
                  detail: "Choose a series and enter 1–8 slots a week for 1–12 weeks.",
                });
              const next = addConferenceSlots(conferences, hoursSeries, planned);
              const added = (next.customSlots?.length ?? 0) - (conferences.customSlots?.length ?? 0);
              if (!added)
                return setHoursResult({
                  kind: "failed",
                  detail: "Every one of those times overlaps an existing slot.",
                });
              save(next);
              setHoursResult({ kind: "accepted", detail: added + " office-hour slots added." });
            }}
          >
            <ChoiceField
              label="Series"
              value={hoursSeries}
              onChange={setHoursSeries}
              options={seriesOptions}
              empty="No series"
            />
            <Field label="First day">
              <Input type="date" value={hoursDate} onChange={(event) => setHoursDate(event.target.value)} />
            </Field>
            <Field label="Start (Pacific)">
              <Input type="time" value={hoursTime} onChange={(event) => setHoursTime(event.target.value)} />
            </Field>
            <ChoiceField
              label="Slot length"
              value={hoursLength}
              onChange={setHoursLength}
              options={durationOptions}
              empty=""
            />
            <Field label="Slots each week">
              <Input type="number" value={hoursCount} onChange={(event) => setHoursCount(event.target.value)} />
            </Field>
            <Field label="Weeks">
              <Input type="number" value={hoursWeeks} onChange={(event) => setHoursWeeks(event.target.value)} />
            </Field>
          </ConferenceForm>
        ),
        prepare: (
          <ConferenceForm
            allowed={staff}
            who={staffOnly}
            label="Save preparation"
            result={prepareResult}
            onSubmit={() => {
              if (!prepareBooking || !prepareNote.trim())
                return setPrepareResult({ kind: "failed", detail: "Choose a booking and enter a preparation note." });
              save(prepareConference(conferences, prepareBooking, prepareNote, visibility(prepareVisibility)));
              setPrepareNote("");
              setPrepareResult({ kind: "accepted", detail: "Preparation saved." });
            }}
          >
            <ChoiceField
              label="Booking"
              value={prepareBooking}
              onChange={setPrepareBooking}
              options={bookingOptions(booked)}
              empty="No booked conferences"
            />
            <Field label="Preparation note">
              <Textarea value={prepareNote} onChange={(event) => setPrepareNote(event.target.value)} />
            </Field>
            {visibilityField(prepareVisibility, setPrepareVisibility)}
          </ConferenceForm>
        ),
        complete: (
          <ConferenceForm
            allowed={staff}
            who={staffOnly}
            label="Record outcome"
            result={completeResult}
            onSubmit={() => {
              if (!completeBooking || !completeNote.trim())
                return setCompleteResult({ kind: "failed", detail: "Choose a booking and enter an outcome note." });
              save(
                completeConference(
                  conferences,
                  completeBooking,
                  completeNote,
                  visibility(completeVisibility),
                  completeOutcome === "no_show" ? "no_show" : "held",
                ),
              );
              setCompleteBooking("");
              setCompleteNote("");
              setCompleteResult({
                kind: "accepted",
                detail: completeOutcome === "no_show" ? "Recorded as a no show." : "Recorded as held.",
              });
            }}
          >
            <ChoiceField
              label="Booking"
              value={completeBooking}
              onChange={setCompleteBooking}
              options={bookingOptions(booked)}
              empty="No booked conferences"
            />
            <ChoiceField
              label="Outcome"
              value={completeOutcome}
              onChange={setCompleteOutcome}
              empty=""
              options={[
                { value: "held", label: "Held" },
                { value: "no_show", label: "No show" },
              ]}
            />
            <Field label="Outcome note">
              <Textarea value={completeNote} onChange={(event) => setCompleteNote(event.target.value)} />
            </Field>
            {visibilityField(completeVisibility, setCompleteVisibility)}
          </ConferenceForm>
        ),
        readNotes: allowed ? (
          <Stack gap="compact">
            <ChoiceField
              label="Booking"
              value={notesBooking}
              onChange={setNotesBooking}
              options={bookingOptions(conferences.bookings)}
              empty="No bookings"
            />
            {noteBooking &&
              (notes.length ? (
                <RecordFacts
                  items={notes.map(([label, note]) => ({
                    label: label + (note.visibility === "staff_private" ? " (staff only)" : ""),
                    value: note.body,
                  }))}
                />
              ) : (
                <Typography tone="muted">No notes you can read on this booking.</Typography>
              ))}
            <Link href={"#" + routes.conferenceBookings.path}>Open the booking directory</Link>
          </Stack>
        ) : (
          <Typography tone="muted">Guardians and teachers read the notes they are permitted to see.</Typography>
        ),
      }}
    />
  );
}

/* ------------------------------------------------------------------ Class announcements */

function classTitle(state: PilotState, classId: string) {
  if (classId === pilotClass.id) return pilotClass.title;
  return referenceOfferings(state).find((offering) => offering.id === classId)?.title;
}

function ClassAnnouncementsRoute({ classId, state, activeRole, dataKey }: PageProps & { classId: string }) {
  const [rows, save, failed] = useStored<StoredAnnouncement[]>(announcementsStorageKey, restoreAnnouncements);
  const [draft, setDraft] = useState<ClassAnnouncementDraft>({ title: "", body: "" });
  const [post, setPost] = useState<PageCommandState>(idle);
  const [withdrawal, setWithdrawal] = useState<PageCommandState>(idle);
  const title = classTitle(state, classId);
  const canPost = !!title && (activeRole === "teaching" || activeRole === "siteHome");
  const classHref =
    "#" +
    (activeRole === "teaching"
      ? staffClassPath(classId, "instructor")
      : activeRole === "dashboard"
        ? classPath(classId)
        : activeRole === "family"
          ? routes.familyMembers.path
          : classId === pilotClass.id
            ? routes.classRecord.path
            : routes.classes.path);
  const stamp = (value: string) =>
    new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "America/Los_Angeles",
    }).format(new Date(value));
  const items = rows
    .filter((row) => row.classId === classId && (canPost || !row.withdrawn))
    .sort((a, b) => b.postedAt.localeCompare(a.postedAt))
    .map((row) => ({
      id: row.id,
      title: row.title,
      body: row.body,
      detail: personName(state, row.author) + " · " + stamp(row.postedAt) + (title ? " · " + title : ""),
      withdrawn: row.withdrawn,
      canWithdraw: canPost && !row.withdrawn,
    }));
  const saved = (detail: string): PageCommandState =>
    failed ? { kind: "failed", detail: "This browser could not save the change." } : { kind: "accepted", detail };
  return (
    <ClassAnnouncementsExport
      frameId="class-announcements"
      classHref={classHref}
      canPost={canPost}
      announcements={
        title
          ? { kind: "ready", isEmpty: items.length === 0 }
          : { kind: "unavailable", message: "This class is not part of the reference scenario." }
      }
      items={items}
      draft={draft}
      onDraftChange={setDraft}
      post={post}
      onPost={() => {
        const next = postAnnouncement(rows, classId, dataKey, draft, new Date().toISOString());
        if (!next) return setPost({ kind: "failed", detail: "Enter a title and a message." });
        save(next);
        setDraft({ title: "", body: "" });
        setPost(saved("Announcement posted to the class's learners and their guardians."));
      }}
      withdrawal={withdrawal}
      onWithdraw={(id) => {
        const next = withdrawAnnouncement(rows, id);
        if (!next) return setWithdrawal({ kind: "failed", detail: "This announcement was already withdrawn." });
        save(next);
        setWithdrawal(saved("Announcement withdrawn. Learners and guardians no longer see it."));
      }}
    />
  );
}
