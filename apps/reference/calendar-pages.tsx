import { useState, type ReactNode } from "react";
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
  Panel,
  PersonalCalendarEventPage as PersonalCalendarEventExport,
  PersonalCalendarNewPage as PersonalCalendarNewExport,
  RecordFacts,
  Select,
  Stack,
  Textarea,
  Typography,
  type ClassAnnouncementDraft,
  type NewPersonalAppointmentDraft,
  type PageCommandState,
  type PersonalAppointmentDraft,
  type PersonalAppointmentResponse,
  type QueryViewState,
} from "@becomuna/brentwood";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { downloadCalendar, projectCalendar } from "./calendar";
import { overlappingCalendarEntries, type CalendarResponse, type PersonalCalendarEvent } from "./calendar-state";
import {
  announcementsStorageKey,
  appointmentSeries,
  changeAppointments,
  clockLabel,
  effectiveAppointments,
  followingAppointments,
  longDateLabel,
  minuteOf,
  planAppointments,
  postAnnouncement,
  referenceToday,
  replyToAppointment,
  restoreAnnouncements,
  shiftDate,
  splitLocal,
  storeAppointments,
  withdrawAnnouncement,
  type StoredAnnouncement,
} from "./calendar-pages-state";
import { timeZoneLabel, useStored } from "./calendar-hooks";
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
import { workspaceName } from "./learner-account-state";
import { personas, type Persona, type Workspace } from "./persona";
import { referenceOfferings } from "./reference-offerings";
import { classPath, routes, staffClassPath, type resolveRoute } from "./routes";
import type { PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

const kinds = new Set([
  "personalAppointment",
  "newPersonalAppointment",
  "conferences",
  "conferenceBookings",
  "classAnnouncements",
]);

/** Personal appointment records, conferences and class announcement pages, rendered by their canonical exports. */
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
const organizationHref = publicInstitutionHref(organizationName) ?? "#" + routes.calendar.path;
const idle: PageCommandState = { kind: "idle" };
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
    case "personalAppointment":
      return "eventId" in route ? (
        <PersonalAppointmentRoute key={route.eventId} eventId={route.eventId} {...props} />
      ) : null;
    case "newPersonalAppointment":
      return <NewPersonalAppointmentRoute start={"start" in route ? route.start : undefined} {...props} />;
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
        calendarHref={"#" + routes.calendar.path}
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
      calendarHref={"#" + routes.calendar.path}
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

/** A one-hour draft starting at a chosen time slot. */
function startAt(start: string) {
  const [date, time] = start.split("T") as [string, string];
  const minute = Math.min(minuteOf(time) + 60, 1439);
  return {
    start,
    end: date + "T" + String(Math.floor(minute / 60)).padStart(2, "0") + ":" + String(minute % 60).padStart(2, "0"),
  };
}

const blankAppointment: NewPersonalAppointmentDraft = {
  title: "",
  start: shiftDate(referenceToday, 1) + "T09:00",
  end: shiftDate(referenceToday, 1) + "T09:30",
  repeat: "none",
  interval: "1",
  count: "2",
};

function NewPersonalAppointmentRoute({ state, update, dataKey, timezone, start }: PageProps & { start?: string }) {
  const [draft, setDraft] = useState(() => (start ? { ...blankAppointment, ...startAt(start) } : blankAppointment));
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
      calendarHref={"#" + routes.calendar.path}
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
              ? plan.events.length + " appointments added to your calendar."
              : "Appointment added to your calendar.") +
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
