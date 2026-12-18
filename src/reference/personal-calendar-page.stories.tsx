import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  PersonalCalendarPage,
  type PersonalCalendarFeed,
  type PersonalCalendarPageProps,
  type PersonalCalendarSource,
  type PersonalCalendarView,
  type ScheduleDay,
  type ScheduleEntry,
} from "../index";

const meta = {
  title: "07 Product pages/Shared/My calendar",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function day(date: number): ScheduleDay {
  const key = `2026-12-${String(date).padStart(2, "0")}`;
  const weekday = weekdays[(date + 1) % 7]!;
  return {
    date: key,
    label: `${weekday}, December ${date}, 2026`,
    shortLabel: `${weekday.slice(0, 3)} ${date}`,
    today: date === 18,
  };
}

// December 2026 starts on a Tuesday.
const monthCells: (ScheduleDay | null)[] = [
  null,
  null,
  ...Array.from({ length: 31 }, (_, index) => day(index + 1)),
  null,
  null,
];
const weekDays = Array.from({ length: 7 }, (_, index) => day(13 + index));

const allEntries: (ScheduleEntry & { source: PersonalCalendarSource })[] = [
  {
    id: "e1",
    source: "learning",
    date: "2026-12-15",
    title: "Algebra I",
    timeLabel: "9:00 AM – 10:00 AM",
    activity: "class-session",
    sourceLabel: "Northside Learning Center",
    startMinute: 540,
    endMinute: 600,
    recordHref: "#session",
  },
  {
    id: "e2",
    source: "personal",
    date: "2026-12-17",
    title: "Advising check-in",
    timeLabel: "1:30 PM – 2:00 PM",
    activity: "appointment",
    startMinute: 810,
    endMinute: 840,
    recordHref: "#appointment",
  },
  {
    id: "e3",
    source: "due",
    date: "2026-12-18",
    title: "Lab report due",
    timeLabel: "11:59 PM",
    activity: "assignment",
    startMinute: 1439,
    endMinute: 1440,
    recordHref: "#assignment",
  },
];

const idleFeed: PersonalCalendarFeed = {
  loading: false,
  active: false,
  create: { kind: "idle" },
  revoke: { kind: "idle" },
};

function Example({
  personalContext = true,
  workspaceCalendar = false,
  overrides = {},
}: {
  personalContext?: boolean;
  workspaceCalendar?: boolean;
  overrides?: Partial<PersonalCalendarPageProps>;
}) {
  const [view, setView] = useState<PersonalCalendarView>("month");
  const [source, setSource] = useState<PersonalCalendarSource>("all");
  const [selectedDate, setSelectedDate] = useState("2026-12-18");
  const [feed, setFeed] = useState<PersonalCalendarFeed>(idleFeed);
  const entries = allEntries.filter((entry) => source === "all" || entry.source === source);
  return (
    <PersonalCalendarPage
      personalContext={personalContext}
      newAppointmentHref="#new-appointment"
      workspaceCalendarHref={workspaceCalendar ? "#workspace-calendar" : undefined}
      view={view}
      onViewChange={setView}
      rangeLabel={view === "week" ? "December 13 – 19, 2026" : "December 2026"}
      onPrevious={() => {}}
      onNext={() => {}}
      onCurrent={() => setSelectedDate("2026-12-18")}
      onRefresh={() => {}}
      canDownload={entries.length > 0}
      onDownload={() => {}}
      source={source}
      onSourceChange={setSource}
      weekdays={weekdays}
      monthCells={monthCells}
      weekDays={weekDays}
      entries={view === "week" ? entries.filter((entry) => weekDays.some((d) => d.date === entry.date)) : entries}
      selectedDate={selectedDate}
      onDateChange={setSelectedDate}
      calendar={{ kind: "ready" }}
      feed={feed}
      onCreateFeed={() =>
        setFeed({
          ...feed,
          active: true,
          createdLabel: "Dec 18, 2026, 10:00 AM",
          address: "https://calendar.example.org/feeds/7f3a9c.ics",
          create: { kind: "accepted", detail: "Subscription address created." },
        })
      }
      onCopyFeedAddress={() => {}}
      onTurnOffFeed={() =>
        setFeed({ ...idleFeed, revoke: { kind: "accepted", detail: "Subscription address turned off." } })
      }
      {...overrides}
    />
  );
}

export const OwnAccount: Story = {
  render: () => <Example workspaceCalendar />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "New appointment" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Open the workspace calendar" })).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Activity type" }), "personal");
    await expect(canvas.getAllByText("Advising check-in").length).toBeGreaterThan(0);
    await expect(canvas.queryByText("Algebra I")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: "Week" }));
    await expect(canvas.getByRole("button", { name: "Previous week" })).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "Month" }));
    await userEvent.click(canvas.getByRole("button", { name: "Create subscription address" }));
    await expect(canvas.getByRole("textbox", { name: /Subscription address/ })).toHaveValue(
      "https://calendar.example.org/feeds/7f3a9c.ics",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Turn off" }));
    const dialog = within(canvas.getByRole("dialog", { name: "Turn off the subscription address?" }));
    await userEvent.click(dialog.getByRole("button", { name: "Turn off" }));
    await expect(canvas.getByRole("button", { name: "Create subscription address" })).toBeVisible();
  },
};

export const OtherAccountContext: Story = {
  render: () => <Example personalContext={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Switch to your own account context to see My Calendar.")).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "New appointment" })).not.toBeInTheDocument();
  },
};

export const Incomplete: Story = {
  render: () => <Example overrides={{ incomplete: true }} />,
};

export const Empty: Story = {
  render: () => <Example overrides={{ entries: [], canDownload: false }} />,
};

export const LoadFailed: Story = {
  render: () => (
    <Example
      overrides={{
        entries: [],
        calendar: { kind: "error", message: "Your calendar could not be loaded." },
        onRetry: () => {},
      }}
    />
  ),
};
