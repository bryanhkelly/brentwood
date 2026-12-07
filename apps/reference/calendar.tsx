import { useEffect, useState } from "react";
import {
  Button,
  CalendarPage,
  CalendarEventDetails,
  EventProfilePage,
  Link,
  CalendarSourceFilter,
  Checkbox,
  Select,
  ScheduleConflictList,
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
} from "@becomuna/brentwood";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { launchSchedule } from "../../src/reference/fixtures/site-launch-state";
import { personas, type Persona } from "./persona";
import {
  calendarOccurrences,
  exportCalendarIcs,
  respondToCalendarEvent,
  restoreCalendarEvents,
  validCalendarDate,
  visiblePersonalEvents,
  type CalendarResponse,
  type PersonalCalendarEvent,
} from "./calendar-state";
import {
  assignmentPath,
  calendarPath,
  calendarRecordPath,
  classPath,
  routes,
  serviceEngagementPath,
  staffClassPath,
} from "./routes";
import type { PilotState } from "./state";
import { serviceSlots } from "./professional-state";

const demoToday = "2026-12-06";
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const sources = [
  "Classes",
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
};
const sourceColors: Record<Source, ScheduleColor> = {
  Classes: "learning",
  Assignments: "assessment",
  "Site events": "community",
  "Study groups": "study",
  Conferences: "conference",
  Observances: "observance",
  Personal: "personal",
  "Professional services": "service",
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
  family: "Guardian",
  teaching: "Teacher",
  practice: "Independent educator",
  facilitation: "Room facilitator",
  registrar: "Registrar",
  siteHome: "Site leader",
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
function newDraft(owner: Persona, date: string): PersonalCalendarEvent {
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

function projection(state: PilotState, persona: Persona): Entry[] {
  const learning = ["dashboard", "family", "teaching", "facilitation", "registrar", "siteHome"].includes(persona);
  const academic = ["dashboard", "family", "teaching", "registrar", "siteHome"].includes(persona);
  const local = ["dashboard", "family", "teaching", "facilitation", "registrar", "siteHome"].includes(persona);
  const rows: Entry[] = [];
  if (learning) {
    rows.push(
      ...launchSchedule(state.launch).map((session): Entry => ({
        id: session.id,
        date: session.date,
        title: pilotClass.title,
        timeLabel: session.timeLabel,
        startMinute: minute(session.start),
        endMinute: minute(session.end),
        description: session.detail + (session.room ? " · " + session.room : ""),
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
    );
  }
  if (academic) {
    rows.push(
      {
        id: "due-a2",
        date: "2026-12-09",
        title: "Fact checking",
        assignmentId: "a2",
        timeLabel: "Due 5:00 PM",
        startMinute: 1020,
        sourceLabel: "Assignments",
      },
      {
        id: "due-a3",
        date: "2026-12-14",
        title: "Evidence reflection",
        assignmentId: "a3",
        timeLabel: "Due 5:00 PM",
        startMinute: 1020,
        sourceLabel: "Assignments",
      },
      {
        id: "conf-1",
        date: "2026-12-10",
        title: "Learning progress conference",
        timeLabel: "3:00–3:30 PM",
        startMinute: 900,
        endMinute: 930,
        sourceLabel: "Conferences",
      },
    );
  }
  if (local) {
    rows.push({
      id: "site-1",
      date: "2026-12-12",
      title: "Community learning open house",
      description: "Main hall",
      timeLabel: "10:00 AM–noon",
      startMinute: 600,
      endMinute: 720,
      sourceLabel: "Site events",
    });
  }
  if ((persona === "dashboard" || persona === "family" || persona === "teaching") && state.groupPermission) {
    rows.push({
      id: "group-1",
      date: "2026-12-09",
      title: "Digital skills study circle",
      description: "Weekly practice · Room 2",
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
        description: "Professional services · " + engagement.status,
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
    ...visiblePersonalEvents(state.calendarEvents ?? [], persona).flatMap((event) =>
      calendarOccurrences(event).map((occurrence): Entry => ({
        id: occurrence.id,
        date: occurrence.date,
        seriesId: event.id,
        occurrenceStart: occurrence.starts,
        title:
          event.title +
          (event.cancelled ? " (Cancelled)" : event.responses?.[persona] === "declined" ? " (Declined)" : ""),
        description: event.description,
        timeLabel: event.allDay ? "All day" : event.start + "–" + event.end,
        startMinute: event.allDay ? undefined : minute(event.start),
        endMinute: event.allDay ? undefined : minute(event.end),
        allDay: event.allDay,
        cancelled: event.cancelled,
        sourceLabel: "Personal",
      })),
    ),
  );
  return rows
    .map((entry) => ({ ...entry, color: sourceColors[entry.sourceLabel] }))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.startMinute ?? -1) - (b.startMinute ?? -1));
}

export function ReferenceCalendar({
  persona,
  state,
  update,
  go,
  initialDate,
  eventId,
}: {
  persona: Persona;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  initialDate?: string;
  eventId?: string;
}) {
  const date = initialDate && validCalendarDate(initialDate) ? initialDate : demoToday;
  const setDate = (value: string) => go(calendarPath(value));
  const preferenceKey = "brentwood-reference:calendar:" + persona;
  const [preferences] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(preferenceKey) ?? "{}");
      const view: CalendarPageProps["view"] = ["month", "week", "day", "agenda"].includes(raw.view)
        ? raw.view
        : "month";
      const active: Source[] = Array.isArray(raw.sources)
        ? sources.filter((source) => raw.sources.includes(source))
        : [...sources];
      return { view, active };
    } catch {
      return { view: "month" as const, active: [...sources] };
    }
  });
  const [view, setView] = useState<CalendarPageProps["view"]>(preferences.view);
  const [query, setQuery] = useState("");
  const [activeSources, setActiveSources] = useState<Source[]>(preferences.active);
  useEffect(() => {
    try {
      localStorage.setItem(preferenceKey, JSON.stringify({ view, sources: activeSources }));
    } catch {
      // The calendar remains usable if storage is unavailable.
    }
  }, [preferenceKey, view, activeSources]);
  const opened = eventId;
  const setOpened = (id?: string) => go(calendarPath(date, id));
  const [draft, setDraft] = useState<PersonalCalendarEvent>();
  const [error, setError] = useState("");
  const events = projection(state, persona);
  const rows = events.filter(
    (event) =>
      activeSources.includes(event.sourceLabel) &&
      (event.title + " " + (event.description ?? "") + " " + event.sourceLabel)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const first = date.slice(0, 7) + "-01";
  const count = new Date(Date.UTC(day(first).getUTCFullYear(), day(first).getUTCMonth() + 1, 0)).getUTCDate();
  const offset = (day(first).getUTCDay() + 6) % 7;
  const cells = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: count }, (_, i) => dateCell(shift(first, i))),
  ];
  const weekStart = shift(date, -((day(date).getUTCDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => {
    const cell = dateCell(shift(weekStart, i));
    return { ...cell, shortLabel: weekdays[i] + " " + cell.shortLabel };
  });
  const selected = events.find((event) => event.id === opened);
  const primaryLink = selected ? calendarDestination(selected) : undefined;
  const relatedLinks = selected ? calendarRelatedLinks(selected) : [];
  const visibleDraft = draft?.owner === persona ? draft : undefined;
  const related = visiblePersonalEvents(state.calendarEvents ?? [], persona).find(
    (event) => event.id === selected?.seriesId,
  );
  const personal = related?.owner === persona ? related : undefined;
  const conflicts =
    visibleDraft && !visibleDraft.allDay
      ? events.filter(
          (event) =>
            !event.cancelled &&
            event.seriesId !== visibleDraft.id &&
            event.date === visibleDraft.date &&
            event.startMinute !== undefined &&
            event.endMinute !== undefined &&
            minute(visibleDraft.start) < event.endMinute &&
            minute(visibleDraft.end) > event.startMinute,
        )
      : [];
  function navigate(delta: number) {
    if (view === "month") {
      const next = day(first);
      next.setUTCMonth(next.getUTCMonth() + delta);
      setDate(key(next));
    } else {
      setDate(shift(date, delta * (view === "day" ? 1 : 7)));
    }
  }
  function edit(value: PersonalCalendarEvent) {
    setOpened(undefined);
    setError("");
    setDraft(value);
  }
  function save() {
    if (!draft || draft.owner !== persona) return;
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
    const event = restoreCalendarEvents([{ ...draft, id: draft.id || "personal-" + crypto.randomUUID() }])[0];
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
        event.id === related.id ? respondToCalendarEvent(event, persona, response) : event,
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
    const blob = new Blob([exportCalendarIcs(rows.filter((entry) => dates.includes(entry.date)))], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "brentwood-calendar.ics";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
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
      context={personaNames[persona] + " · Community learning and personal schedule"}
      state={{ kind: "ready", rows }}
      period={period}
      timezone="Pacific time · Fictional pilot"
      weekdays={weekdays}
      cells={cells}
      weekDays={week}
      selectedDate={date}
      view={view}
      onViewChange={setView}
      onDateChange={setDate}
      onEntryOpen={(entry) => go(calendarPath(entry.date, entry.id))}
      onPrevious={() => navigate(-1)}
      onNext={() => navigate(1)}
      onToday={() => setDate(demoToday)}
      timeGrid
      onSlotSelect={(day, start) =>
        edit({ ...newDraft(persona, day), start: clock(start), end: clock(Math.min(start + 60, 1439)) })
      }
      actions={
        <Inline>
          <Button variant="outline" onClick={exportVisible}>
            Export calendar
          </Button>
          <Button onClick={() => edit(newDraft(persona, date))}>Create event</Button>
        </Inline>
      }
      filters={
        <Field label="Search events">
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search calendar" />
        </Field>
      }
      sidebar={
        <Stack>
          <Panel title="Date navigator">
            <MonthCalendar
              density="compact"
              showSelectedAgenda={false}
              label={monthName(date)}
              weekdays={weekdays}
              cells={cells}
              entries={rows}
              selectedDate={date}
              onDateChange={setDate}
              onEntryOpen={(entry) => go(calendarPath(entry.date, entry.id))}
            />
          </Panel>
          <Panel title="My calendars">
            <Stack gap="compact">
              <CalendarSourceFilter
                sources={sources.map((source) => ({
                  id: source,
                  label: source,
                  color: sourceColors[source],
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
          </Panel>
          <Panel title="Selected date">
            <Stack gap="compact">
              <Typography variant="caption">{label(date)}</Typography>
              {rows
                .filter((entry) => entry.date === date)
                .map((entry) => (
                  <Button key={entry.id} variant="outline" onClick={() => setOpened(entry.id)}>
                    {entry.title}
                  </Button>
                ))}
              {!rows.some((entry) => entry.date === date) && (
                <Typography variant="caption" tone="muted">
                  Nothing scheduled.
                </Typography>
              )}
            </Stack>
          </Panel>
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
                primaryLink={primaryLink}
                relatedLinks={relatedLinks}
                facts={[
                  { label: "Date", value: label(selected.date) },
                  { label: "Time", value: selected.timeLabel },
                  { label: "Calendar", value: selected.sourceLabel },
                  { label: "Details", value: selected.description || "No additional details" },
                  ...(related
                    ? [
                        { label: "Organizer", value: personaNames[related.owner] },
                        {
                          label: "Invited",
                          value:
                            related.invitees
                              .map(
                                (invitee) =>
                                  personaNames[invitee] +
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
                {related && !related.cancelled && related.invitees.includes(persona) && (
                  <Panel title="Your invitation">
                    <Inline>
                      {(["accepted", "tentative", "declined"] as const).map((response) => (
                        <Button
                          key={response}
                          variant={related.responses?.[persona] === response ? "outline-selected" : "outline"}
                          aria-pressed={related.responses?.[persona] === response}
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
                <Field label="All-day event">
                  <Checkbox
                    checked={draft.allDay === true}
                    onChange={(event) => setDraft({ ...draft, allDay: event.target.checked, through: undefined })}
                  />
                </Field>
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
                  <Field label="Occurrences" description="2–52 occurrences in the fictional calendar.">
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
                  title="Invite demo participants"
                  description="Shared fictional calendar visibility only; no external invitations are sent."
                >
                  <Stack gap="compact">
                    {personas
                      .filter((item) => item !== persona)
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
                          {personaNames[item]}
                        </Button>
                      ))}
                  </Stack>
                </Panel>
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

function calendarDestination(entry: Entry) {
  if (entry.assignmentId) return { label: "Open assignment", href: "#" + assignmentPath(entry.assignmentId) };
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
    href: "#" + calendarRecordPath(entry.id),
  };
}

function calendarRelatedLinks(entry: Entry) {
  if (!entry.destination || entry.sourceLabel === "Professional services") return [];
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

/** Full record experience uses the same role-filtered projection as calendar previews. */
export function CalendarRecordExperience({ id, persona, state }: { id: string; persona: Persona; state: PilotState }) {
  const [tab, setTab] = useState("overview");
  const entry = projection(state, persona).find((item) => item.id === id);
  const personal = visiblePersonalEvents(state.calendarEvents ?? [], persona).find(
    (event) => event.id === entry?.seriesId,
  );
  const back = calendarPath(entry?.date, entry?.id);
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
                description: entry.description,
                facts: [
                  { label: "Date", value: label(entry.date) },
                  { label: "Time", value: entry.timeLabel + " · Pacific time" },
                  { label: "Calendar", value: entry.sourceLabel },
                  ...(personal
                    ? [
                        { label: "Organizer", value: personaNames[personal.owner] },
                        {
                          label: "Your response",
                          value:
                            personal.owner === persona
                              ? "Organizer"
                              : (personal.responses?.[persona] ?? "Awaiting response"),
                        },
                      ]
                    : []),
                ],
                ...(entry.cancelled ? { status: { label: "Cancelled", tone: "neutral" as const } } : {}),
              },
            }
          : { kind: "restricted", message: "This event is unavailable in your current workspace." }
      }
      actions={
        entry?.destination ? (
          <Link href={"#" + entry.destination}>
            {entry.sourceLabel === "Classes"
              ? "Open class"
              : entry.sourceLabel === "Study groups"
                ? entry.destination === routes.studyGroup.path
                  ? "Open study group"
                  : "Study group permissions"
                : "Open appointment"}
          </Link>
        ) : undefined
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
