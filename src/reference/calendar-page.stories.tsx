import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  AccountSettingsPage,
  CalendarPage,
  CalendarSubscriptionPanel,
  Field,
  ProductIcon,
  Select,
  type CalendarCreateForm,
  type CalendarPageProps,
  type CalendarView,
  type NewPersonalAppointmentDraft,
  type OrganizationEventDraft,
  type PageCommandState,
  type QueryViewState,
  type ScheduleDay,
  type ScheduleEntry,
} from "../index";

const meta = {
  title: "07 Product pages/Shared/Calendar and event detail",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const sourceList = [
  { id: "classes", label: "Classes", color: "learning", activity: "class-session" },
  { id: "assignments", label: "Assignments", color: "assessment", activity: "assignment" },
  { id: "site-events", label: "Site events", color: "community", activity: "community-event" },
  { id: "conferences", label: "Conferences", color: "conference", activity: "conference" },
  { id: "observances", label: "Observances", color: "observance", activity: "observance" },
  { id: "personal", label: "Personal", color: "personal", activity: "personal" },
] as const;

type Entry = ScheduleEntry & { source: (typeof sourceList)[number]["id"] };

const allEntries: Entry[] = [
  {
    id: "a",
    source: "classes",
    sourceLabel: "Classes",
    activity: "class-session",
    color: "learning",
    title: "Digital skills class",
    date: "2026-12-07",
    timeLabel: "9:00–10:00 AM",
    startMinute: 540,
    endMinute: 600,
    description: "Room A",
    recordHref: "#class",
  },
  {
    id: "overlap",
    source: "personal",
    sourceLabel: "Personal",
    activity: "personal",
    color: "personal",
    title: "Faculty planning",
    date: "2026-12-07",
    timeLabel: "9:30–10:30 AM",
    startMinute: 570,
    endMinute: 630,
    recordHref: "#appointment",
  },
  {
    id: "due",
    source: "assignments",
    sourceLabel: "Assignments",
    activity: "assignment",
    color: "assessment",
    title: "Reflection due",
    date: "2026-12-08",
    timeLabel: "Due 5:00 PM",
    startMinute: 1020,
    recordHref: "#assignment",
  },
  {
    id: "c",
    source: "conferences",
    sourceLabel: "Conferences",
    activity: "conference",
    color: "conference",
    title: "Family conference",
    date: "2026-12-09",
    timeLabel: "11:00–11:30 AM",
    startMinute: 660,
    endMinute: 690,
    description: "Online meeting",
  },
  {
    id: "open-house",
    source: "site-events",
    sourceLabel: "Site events",
    activity: "community-event",
    color: "community",
    title: "Community open house",
    date: "2026-12-12",
    timeLabel: "10:00 AM–12:00 PM",
    startMinute: 600,
    endMinute: 720,
    description: "Main hall",
    recordHref: "#event",
  },
  {
    id: "closure",
    source: "observances",
    sourceLabel: "Observances",
    activity: "observance",
    color: "observance",
    title: "Winter break (no classes)",
    date: "2026-12-21",
    timeLabel: "All day",
    allDay: true,
  },
];

function day(date: string): ScheduleDay {
  const value = new Date(date + "T12:00:00Z");
  return {
    date,
    label: new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" }).format(value),
    shortLabel: String(value.getUTCDate()),
    today: date === "2026-12-07",
  };
}

const december = Array.from({ length: 31 }, (_, i) => day("2026-12-" + String(i + 1).padStart(2, "0")));
const cells = [null, ...december, null, null, null];
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const blankEvent: OrganizationEventDraft = {
  title: "",
  purpose: "Workshop",
  visibility: "community",
  description: "",
  start: "2026-12-15T18:00",
  end: "2026-12-15T19:30",
  repeat: "none",
  interval: "1",
  count: "2",
};

const blankAppointment: NewPersonalAppointmentDraft = {
  title: "",
  start: "2026-12-15T18:00",
  end: "2026-12-15T19:00",
  repeat: "none",
  interval: "1",
  count: "10",
};

function CalendarExample({
  initialView = "month",
  calendar = { kind: "ready" },
  manager = false,
  initialOpened,
  overrides = {},
}: {
  initialView?: CalendarView;
  calendar?: QueryViewState;
  manager?: boolean;
  initialOpened?: string;
  overrides?: Partial<CalendarPageProps>;
}) {
  const [view, setView] = useState(initialView);
  const [date, setDate] = useState("2026-12-07");
  const [checked, setChecked] = useState<string[]>(sourceList.map((source) => source.id));
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState(initialOpened);
  const [reply, setReply] = useState<string>();
  const [withdrawn, setWithdrawn] = useState(false);
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const [creating, setCreating] = useState<string>();
  const [eventDraft, setEventDraft] = useState(blankEvent);
  const [appointment, setAppointment] = useState(blankAppointment);
  const [created, setCreated] = useState<PageCommandState>({ kind: "idle" });
  const entries = allEntries.filter(
    (entry) =>
      checked.includes(entry.source) &&
      !(withdrawn && entry.id === "closure") &&
      entry.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const weekStart = december.findIndex((cell) => cell.date === date);
  const monday = Math.max(0, weekStart - ((new Date(date + "T12:00:00Z").getUTCDay() + 6) % 7));
  const week = december
    .slice(monday, monday + 7)
    .map((cell, index) => ({ ...cell, shortLabel: weekdays[index] + " " + cell.shortLabel }));
  const createForm: CalendarCreateForm | undefined =
    creating === "organization-event"
      ? {
          kind: "organization-event",
          timezone: "Pacific Time (America/Los_Angeles)",
          purposeOptions: [
            { value: "Workshop", label: "Workshop" },
            { value: "Open house", label: "Open house" },
          ],
          visibilityOptions: [
            { value: "community", label: "Community members" },
            { value: "public", label: "Anyone on the public site" },
          ],
          form: {
            draft: eventDraft,
            onDraftChange: setEventDraft,
            command: created,
            onSubmit: () =>
              setCreated(
                eventDraft.title.trim()
                  ? { kind: "accepted", detail: "Draft event created. Open it to publish." }
                  : { kind: "failed", detail: "Enter a title." },
              ),
          },
        }
      : creating === "appointment"
        ? {
            kind: "appointment",
            timezone: "Pacific Time (America/Los_Angeles)",
            related: (
              <Field label="Related to" description="Optional. An organization, program or class.">
                <Select defaultValue="">
                  <option value="">Nothing</option>
                  <option value="reading">Program: Community Reading</option>
                </Select>
              </Field>
            ),
            form: {
              draft: appointment,
              onDraftChange: setAppointment,
              command: created,
              onSubmit: () => setCreated({ kind: "accepted", detail: "Appointment added." }),
            },
          }
        : undefined;
  const openedEntry = opened ? (allEntries.find((entry) => entry.id === opened) ?? "unavailable") : undefined;
  return (
    <CalendarPage
      timeGrid
      calendar={calendar}
      onRetry={() => {}}
      entries={entries}
      period="December 2026"
      timezone="Pacific time"
      weekdays={weekdays}
      cells={cells}
      weekDays={week}
      selectedDate={date}
      onDateChange={setDate}
      view={view}
      onViewChange={setView}
      onPrevious={() => {}}
      onNext={() => {}}
      onToday={() => setDate("2026-12-07")}
      sources={sourceList.map((source) => ({ ...source, checked: checked.includes(source.id) }))}
      onSourceChange={(id, value) =>
        setChecked((current) => (value ? [...current, id] : current.filter((item) => item !== id)))
      }
      onShowAllSources={() => setChecked(sourceList.map((source) => source.id))}
      query={query}
      onQueryChange={setQuery}
      filters={[
        {
          id: "scope",
          label: "Calendar scope",
          value: "",
          options: [
            { value: "", label: "My calendars" },
            { value: "class", label: "Class calendar" },
          ],
          onChange: () => {},
        },
      ]}
      createOptions={[
        { id: "appointment", label: "Appointment" },
        ...(manager
          ? [
              { id: "organization-event", label: "Organization event" },
              { id: "closure", label: "Days with no classes" },
            ]
          : []),
      ]}
      onCreate={(id) => {
        setCreated({ kind: "idle" });
        setCreating(id);
      }}
      createForm={createForm}
      onCreateClose={() => setCreating(undefined)}
      onEntryOpen={(entry) => {
        setCommand({ kind: "idle" });
        setOpened(entry.id);
      }}
      opened={openedEntry}
      onEntryClose={() => setOpened(undefined)}
      entryDetail={(entry) =>
        entry.id === "overlap"
          ? {
              primaryLink: { href: "#appointment", label: "Open appointment" },
              facts: [{ label: "Organizer", value: "Jordan Williams" }],
              actionsLabel: "Your invitation",
              actions: (["Accept", "Maybe", "Decline"] as const).map((label) => ({
                id: label,
                label,
                pressed: reply === label,
                onSelect: () => {
                  setReply(label);
                  setCommand({ kind: "accepted", detail: "Reply sent: " + label + "." });
                },
              })),
              command,
            }
          : entry.id === "closure" && manager
            ? {
                actions: [
                  {
                    id: "withdraw",
                    label: "Withdraw",
                    confirm: {
                      title: "Withdraw these days?",
                      description: "The days come off everyone's calendar.",
                      confirmLabel: "Withdraw",
                      destructive: true,
                    },
                    onSelect: () => {
                      setWithdrawn(true);
                      setCommand({ kind: "accepted", detail: "Winter break withdrawn from every calendar." });
                    },
                  },
                ],
                command,
              }
            : {
                primaryLink: entry.recordHref ? { href: entry.recordHref, label: "Open record" } : undefined,
              }
      }
      onExport={() => {}}
      subscription={{
        loading: false,
        active: false,
        create: { kind: "idle" },
        revoke: { kind: "idle" },
        onCreate: () => {},
        onCopy: () => {},
        onTurnOff: () => {},
      }}
      {...overrides}
    />
  );
}

export const Month: Story = { render: () => <CalendarExample /> };
export const Week: Story = { render: () => <CalendarExample initialView="week" /> };
export const Agenda: Story = { render: () => <CalendarExample initialView="agenda" /> };
export const Loading: Story = {
  render: () => <CalendarExample calendar={{ kind: "loading", message: "Loading calendar…" }} />,
};
export const LoadFailed: Story = {
  render: () => <CalendarExample calendar={{ kind: "error", message: "The calendar could not be loaded." }} />,
};
export const Empty: Story = { render: () => <CalendarExample overrides={{ entries: [] }} /> };
export const Incomplete: Story = { render: () => <CalendarExample overrides={{ incomplete: true }} /> };
export const Unavailable: Story = { render: () => <CalendarExample initialOpened="missing" /> };

export const Interactive: Story = {
  render: () => <CalendarExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const sources = within(canvas.getByRole("complementary", { name: "Calendar sources" }));
    await userEvent.click(sources.getByRole("checkbox", { name: /Conferences/ }));
    await expect(canvas.queryByRole("button", { name: /Family conference/ })).not.toBeInTheDocument();
    await userEvent.click(sources.getByRole("button", { name: "Show all" }));
    await userEvent.click(canvas.getByRole("button", { name: "Search events" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Search events" }), "open house");
    await expect(canvas.queryByRole("button", { name: /Reflection due/ })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Search events" }));
    await userEvent.click(canvas.getByRole("button", { name: "Preview Faculty planning" }));
    const drawer = within(canvas.getByRole("dialog", { name: "Faculty planning" }));
    await expect(drawer.getByRole("link", { name: "Open appointment" })).toBeVisible();
    await userEvent.click(drawer.getByRole("button", { name: "Accept" }));
    await expect(drawer.getByRole("button", { name: "Accept" })).toHaveAttribute("aria-pressed", "true");
    await expect(drawer.getByText("Reply sent: Accept.")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvas.getByRole("tab", { name: "Week" }));
    await expect(canvas.getByRole("region", { name: "Week calendar" })).toBeVisible();
  },
};

export const ManagerCreatesAndWithdraws: Story = {
  render: () => <CalendarExample manager />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Create event" }));
    await userEvent.click(within(document.body).getByRole("menuitem", { name: "Organization event" }));
    const form = within(within(document.body).getByRole("dialog", { name: "Plan an event" }));
    await userEvent.type(form.getByRole("textbox", { name: /Title/ }), "Family math night");
    await userEvent.click(form.getByRole("button", { name: "Create draft" }));
    await expect(form.getByText("Draft event created. Open it to publish.")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvas.getByRole("button", { name: /December 21.*1 scheduled/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Preview Winter break (no classes)" }));
    const drawer = within(within(document.body).getByRole("dialog", { name: "Winter break (no classes)" }));
    await userEvent.click(drawer.getByRole("button", { name: "Withdraw" }));
    await userEvent.click(
      within(within(document.body).getByRole("dialog", { name: "Withdraw these days?" })).getByRole("button", {
        name: "Withdraw",
      }),
    );
    await expect(drawer.getByText("Winter break withdrawn from every calendar.")).toBeVisible();
  },
};

function SettingsSubscriptionExample() {
  const [active, setActive] = useState(false);
  const [address, setAddress] = useState<string>();
  return (
    <AccountSettingsPage
      title="Calendar & scheduling"
      subtitle="Add your calendar to another calendar app."
      currentId="calendar"
      overviewHref="#settings"
      workspaceHref="#"
      query=""
      onQueryChange={() => {}}
      groups={[
        {
          title: "Communications",
          description: "How Becomuna reaches you",
          items: [
            {
              id: "calendar",
              label: "Calendar & scheduling",
              description: "Add your calendar to another calendar app.",
              href: "#settings/calendar",
              icon: <ProductIcon name="calendar" />,
            },
          ],
        },
      ]}
    >
      <CalendarSubscriptionPanel
        subscription={{
          loading: false,
          active,
          ...(active ? { createdLabel: "Dec 18, 2026, 9:00 AM" } : {}),
          ...(address ? { address } : {}),
          create: address ? { kind: "accepted", detail: "Subscription address created." } : { kind: "idle" },
          revoke: { kind: "idle" },
          onCreate: () => {
            setActive(true);
            setAddress("https://calendar.example/feed/private.ics");
          },
          onCopy: () => {},
          onTurnOff: () => {
            setActive(false);
            setAddress(undefined);
          },
        }}
      />
    </AccountSettingsPage>
  );
}

/** The same subscription controls hosted in the Calendar & scheduling section of account settings. */
export const SubscriptionInAccountSettings: Story = {
  render: () => <SettingsSubscriptionExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Create subscription address" }));
    await expect(canvas.getByLabelText("Subscription address")).toHaveValue(
      "https://calendar.example/feed/private.ics",
    );
    await expect(canvas.getByRole("button", { name: "Create a new address" })).toBeVisible();
  },
};

/** The week's hour grid: overlapping entries share the column, and each name starts with its visible text. */
export const WeekTimeGrid: Story = {
  render: () => <CalendarExample initialView="week" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = within(canvas.getByRole("region", { name: "Week calendar" }));
    const first = grid.getByRole("button", { name: /^Digital skills class\s*, 9:00–10:00 AM\s*, Classes$/ });
    const second = grid.getByRole("button", { name: /^Faculty planning\s*, 9:30–10:30 AM\s*, Personal$/ });
    await expect(first.getAttribute("style")).toContain("width: 50%");
    await expect(second.getAttribute("style")).toContain("width: 50%");
  },
};

/** "Create event" opens the new appointment beside the calendar; repeating fields appear when it repeats. */
export const NewAppointmentDrawer: Story = {
  render: () => <CalendarExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Create event" }));
    const drawer = within(await within(document.body).findByRole("dialog", { name: "New appointment" }));
    await userEvent.type(drawer.getByLabelText(/^Title/), "Advising");
    await expect(drawer.queryByLabelText(/^Number of appointments/)).not.toBeInTheDocument();
    await userEvent.selectOptions(drawer.getByLabelText(/^Repeats/), "weekly");
    await expect(drawer.getByLabelText(/^Number of appointments/)).toHaveValue(10);
    await expect(drawer.getByLabelText(/^Related to/)).toHaveValue("");
    await userEvent.click(drawer.getByRole("button", { name: "Add appointment" }));
    await expect(drawer.getByText("Appointment added.")).toBeVisible();
  },
};
