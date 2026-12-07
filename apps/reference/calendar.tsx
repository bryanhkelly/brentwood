import { useState } from "react";
import {
  Button,
  CalendarPage,
  CalendarSourceFilter,
  Drawer,
  Field,
  Input,
  Inline,
  MonthCalendar,
  Panel,
  RecordFacts,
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
import { restoreCalendarEvents, visiblePersonalEvents, type PersonalCalendarEvent } from "./calendar-state";
import type { PilotState } from "./state";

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
] as const;
type Source = (typeof sources)[number];
type Entry = ScheduleEntry & { sourceLabel: Source; destination?: string };
const sourceColors: Record<Source, ScheduleColor> = {
  Classes: "learning",
  Assignments: "assessment",
  "Site events": "community",
  "Study groups": "community",
  Conferences: "conference",
  Observances: "observance",
  Personal: "personal",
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
        destination: "/learning/classes/digital",
      })),
    );
  }
  if (academic) {
    rows.push(
      {
        id: "due-a2",
        date: "2026-12-09",
        title: "Fact checking exercise",
        timeLabel: "Due 5:00 PM",
        sourceLabel: "Assignments",
      },
      {
        id: "due-a3",
        date: "2026-12-14",
        title: "Evidence reflection",
        timeLabel: "Due 5:00 PM",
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
      title: "Community open house",
      timeLabel: "10:00 AM–noon",
      startMinute: 600,
      endMinute: 720,
      sourceLabel: "Site events",
    });
  }
  if ((persona === "dashboard" || persona === "family" || persona === "teaching") && state.groupPermission) {
    rows.push({
      id: "group-1",
      date: "2026-12-08",
      title: "Digital skills study group",
      timeLabel: "4:00–5:00 PM",
      startMinute: 960,
      endMinute: 1020,
      sourceLabel: "Study groups",
    });
  }
  rows.push(
    { id: "holiday-1", date: "2026-12-25", title: "Christmas Day", timeLabel: "All day", sourceLabel: "Observances" },
    { id: "holiday-2", date: "2027-01-01", title: "New Year's Day", timeLabel: "All day", sourceLabel: "Observances" },
  );
  rows.push(
    ...visiblePersonalEvents(state.calendarEvents ?? [], persona).map((event): Entry => ({
      id: event.id,
      date: event.date,
      title: event.title + (event.cancelled ? " (Cancelled)" : ""),
      description: event.description,
      timeLabel: event.start + "–" + event.end,
      startMinute: minute(event.start),
      endMinute: minute(event.end),
      sourceLabel: "Personal",
    })),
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
}: {
  persona: Persona;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const [date, setDate] = useState(demoToday);
  const [view, setView] = useState<CalendarPageProps["view"]>("month");
  const [query, setQuery] = useState("");
  const [activeSources, setActiveSources] = useState<Source[]>([...sources]);
  const [opened, setOpened] = useState<string>();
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
  const visibleDraft = draft?.owner === persona ? draft : undefined;
  const personal = (state.calendarEvents ?? []).find((event) => event.id === opened && event.owner === persona);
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
    const event = restoreCalendarEvents([{ ...draft, id: draft.id || "personal-" + crypto.randomUUID() }])[0];
    if (!event) {
      setError("Enter a title, valid date and an end time after the start.");
      return;
    }
    update({
      ...state,
      calendarEvents: [...(state.calendarEvents ?? []).filter((item) => item.id !== event.id), event],
    });
    setDate(event.date);
    setDraft(undefined);
    setOpened(event.id);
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
      onEntryOpen={(entry) => setOpened(entry.id)}
      onPrevious={() => navigate(-1)}
      onNext={() => navigate(1)}
      onToday={() => setDate(demoToday)}
      timeGrid
      onSlotSelect={(day, start) =>
        edit({ ...newDraft(persona, day), start: clock(start), end: clock(Math.min(start + 60, 1439)) })
      }
      actions={<Button onClick={() => edit(newDraft(persona, date))}>Create event</Button>}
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
              onEntryOpen={(entry) => setOpened(entry.id)}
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
                  if (source) setActiveSources((current) => checked ? [...current, source] : current.filter((item) => item !== source));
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
          <Drawer open={!!selected} title={selected?.title ?? "Event details"} onClose={() => setOpened(undefined)}>
            {selected && (
              <Stack>
                <RecordFacts
                  items={[
                    { label: "Date", value: label(selected.date) },
                    { label: "Time", value: selected.timeLabel },
                    { label: "Calendar", value: selected.sourceLabel },
                    { label: "Details", value: selected.description || "No additional details" },
                  ]}
                />
                {selected.destination && persona === "dashboard" && (
                  <Button onClick={() => go(selected.destination!)}>Open class</Button>
                )}
                {personal && !personal.cancelled && (
                  <Inline>
                    <Button onClick={() => edit(personal)}>Edit or reschedule</Button>
                    <Button variant="outline" onClick={cancelEvent}>
                      Cancel event
                    </Button>
                  </Inline>
                )}
              </Stack>
            )}
          </Drawer>
          <Drawer open={!!visibleDraft} title={visibleDraft?.id ? "Edit event" : "Create event"} onClose={() => setDraft(undefined)}>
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
