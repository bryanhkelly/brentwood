import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  CalendarPage,
  Drawer,
  Field,
  RecordFacts,
  Select,
  type CalendarPageProps,
  type ScheduleDay,
  type ScheduleEntry,
} from "../index";

import { CollaborationExample } from "./fixtures/collaboration-example";

const meta = {
  title: "07 Product pages/Shared/Collaboration and scheduling",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const entries: ScheduleEntry[] = [
  {
    id: "a",
    activity: "class-session",
    title: "Digital skills class",
    date: "2026-12-07",
    timeLabel: "9:00–10:00 AM",
    description: "Room A",
  },
  {
    id: "b",
    activity: "study-group",
    title: "Algebra study lab",
    date: "2026-12-08",
    timeLabel: "3:30–4:30 PM",
    description: "Library",
  },
  {
    id: "c",
    activity: "conference",
    title: "Family conference",
    date: "2026-12-09",
    timeLabel: "11:00–11:30 AM",
    description: "Online meeting",
  },
  {
    id: "d",
    activity: "community-event",
    title: "Community open house",
    date: "2026-12-12",
    timeLabel: "10:00 AM–12:00 PM",
    description: "Main hall",
  },
  {
    id: "e",
    activity: "workshop",
    title: "Workshop",
    date: "2026-12-14",
    timeLabel: "2:00–3:00 PM",
    description: "Room B",
  },
];
function CalendarExample({
  initialView = "month",
  timeGrid = false,
}: {
  initialView?: CalendarPageProps["view"];
  timeGrid?: boolean;
}) {
  const [view, setView] = useState(initialView);
  const [date, setDate] = useState("2026-12-07");
  const [month, setMonth] = useState(12);
  const [source, setSource] = useState("all");
  const [opened, setOpened] = useState<ScheduleEntry>();
  const days: ScheduleDay[] = Array.from({ length: month === 12 ? 31 : 30 }, (_, i) => {
    const day = new Date(Date.UTC(2026, month - 1, i + 1));
    return {
      date: day.toISOString().slice(0, 10),
      label: new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" }).format(day),
      shortLabel: String(i + 1),
    };
  });
  const offset = (new Date(days[0]!.date + "T12:00:00Z").getUTCDay() + 6) % 7;
  const index = Math.max(
    0,
    days.findIndex((day) => day.date === date),
  );
  const start = Math.max(0, Math.floor((index + offset) / 7) * 7 - offset);
  const week = days
    .slice(start, start + (start === 0 ? 7 - offset : 7))
    .map((day) => ({ ...day, shortLabel: day.label.slice(0, 3) + " " + day.shortLabel }));
  function changeMonth(next: number) {
    setMonth(next);
    setDate(next === 12 ? "2026-12-01" : "2026-11-01");
  }
  return (
    <CalendarPage
      timeGrid={timeGrid}
      state={{
        kind: "ready",
        rows: (timeGrid
          ? [
              ...entries.map((entry) =>
                entry.id === "a" ? { ...entry, startMinute: 540, endMinute: 600, color: "learning" as const } : entry,
              ),
              {
                id: "overlap",
                date: "2026-12-07",
                title: "Faculty planning",
                timeLabel: "9:30–10:30 AM",
                startMinute: 570,
                endMinute: 630,
                color: "conference" as const,
              },
            ]
          : entries
        ).filter(
          (entry) =>
            entry.date.startsWith(month === 12 ? "2026-12" : "2026-11") && (source === "all" || entry.id === "c"),
        ),
      }}
      context="Your learning, teaching and community schedule."
      period={month === 12 ? "December 2026" : "November 2026"}
      timezone="Pacific time"
      weekdays={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
      cells={[...Array.from({ length: offset }, () => null), ...days]}
      weekDays={week}
      selectedDate={date}
      view={view}
      onViewChange={setView}
      onDateChange={setDate}
      onEntryOpen={setOpened}
      onPrevious={month === 12 ? () => changeMonth(11) : undefined}
      onNext={month === 11 ? () => changeMonth(12) : undefined}
      onToday={() => {
        setMonth(12);
        setDate("2026-12-07");
      }}
      filters={
        <Field label="Event type">
          <Select value={source} onChange={(event) => setSource(event.target.value)}>
            <option value="all">All types</option>
            <option value="conference">Conferences</option>
          </Select>
        </Field>
      }
      detail={
        <Drawer open={!!opened} title={opened?.title ?? "Event details"} onClose={() => setOpened(undefined)}>
          {opened && (
            <RecordFacts
              items={[
                { label: "Date", value: opened.date },
                { label: "Time", value: opened.timeLabel },
                { label: "Location", value: opened.description },
              ]}
            />
          )}
        </Drawer>
      }
    />
  );
}
export const CalendarMonth: Story = { render: () => <CalendarExample /> };
export const CalendarWeek: Story = { render: () => <CalendarExample initialView="week" /> };
export const CalendarAgenda: Story = { render: () => <CalendarExample initialView="agenda" /> };
export const CalendarInteractive: Story = {
  render: () => <CalendarExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /^Previous$/ }));
    await expect(canvas.getByRole("heading", { name: "November 2026" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /^Next$/ }));
    await expect(canvas.getByRole("heading", { name: "December 2026" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /^Today$/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Family conference" }));
    await expect(canvas.getByRole("dialog", { name: "Family conference" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvas.getByRole("tab", { name: "Week" }));
    await expect(canvas.getByRole("region", { name: "Week calendar" })).toBeVisible();
  },
};
export const Events: Story = { render: () => <CollaborationExample kind="events" /> };
export const StudyGroups: Story = { render: () => <CollaborationExample kind="groups" /> };
export const Conferences: Story = { render: () => <CollaborationExample kind="conferences" /> };
export const DirectoryInteractive: Story = {
  render: () => <CollaborationExample kind="groups" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Search study groups" }), "algebra");
    await expect(canvas.queryByText("Digital skills study circle")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Algebra study lab" }));
    await expect(canvas.getByRole("dialog", { name: "Algebra study lab" })).toBeVisible();
  },
};

export const CalendarTimeGrid: Story = {
  render: () => <CalendarExample initialView="week" timeGrid />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = within(canvas.getByRole("region", { name: /^Week calendar$/ }));
    const first = grid.getByRole("button", { name: /Digital skills class, 9:00/ });
    const second = grid.getByRole("button", { name: /Faculty planning, 9:30/ });
    await expect(first.getAttribute("style")).toContain("width: 50%");
    await expect(second.getAttribute("style")).toContain("width: 50%");
    await userEvent.click(canvas.getByRole("tab", { name: "Day" }));
    await expect(canvas.getByRole("region", { name: /^Day calendar$/ })).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Agenda" }));
    await expect(canvas.getByRole("heading", { name: "Faculty planning" })).toBeVisible();
  },
};
