import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  MonthCalendar,
  WeekCalendar,
  ContentTabs,
  Drawer,
  EmptyState,
  Inline,
  LocalDateTimeField,
  PageFrame,
  PageHeader,
  RecordFacts,
  WeeklyAgenda,
  Stack,
  Typography,
  Notice,
  type ScheduleDay,
  type ScheduleEntry,
} from "../index";
import { tokenColor } from "../testing/token-color";

const meta = { title: "06 Page archetypes/Calendar views", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// Fixture arithmetic only. Production supplies localized dates and entries.
function monthDays(month: number): ScheduleDay[] {
  const count = new Date(Date.UTC(2026, month, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(Date.UTC(2026, month - 1, i + 1));
    return {
      date: date.toISOString().slice(0, 10),
      label: new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" }).format(date),
      shortLabel: String(i + 1),
    };
  });
}
const entries: ScheduleEntry[] = [
  {
    id: "class",
    activity: "class-session",
    date: "2026-12-07",
    title: "Digital skills class",
    timeLabel: "9:00–10:00 AM",
    description: "Room A",
  },
  {
    id: "conference",
    activity: "conference",
    date: "2026-12-09",
    title: "Family conference",
    timeLabel: "11:00–11:30 AM",
    description: "Online meeting",
  },
  {
    id: "workshop",
    activity: "workshop",
    date: "2026-12-14",
    title: "Community workshop",
    timeLabel: "2:00–3:00 PM",
    description: "Room B",
  },
];
function CalendarExample({ initialView = "month" }: { initialView?: "month" | "week" | "agenda" }) {
  const [month, setMonth] = useState(12);
  const [date, setDate] = useState("2026-12-07");
  const [view, setView] = useState<string>(initialView);
  const [opened, setOpened] = useState<ScheduleEntry | null>(null);
  const [local, setLocal] = useState("2026-12-07T09:00");
  const [message, setMessage] = useState("");
  const days = monthDays(month);
  const start = (new Date(days[0]!.date + "T12:00:00Z").getUTCDay() + 6) % 7;
  const cells = [...Array.from({ length: start }, () => null), ...days];
  const selectedIndex = days.findIndex((day) => day.date === date);
  const weekStart = selectedIndex < 0 ? 0 : Math.max(0, Math.floor((selectedIndex + start) / 7) * 7 - start);
  const week = days
    .slice(weekStart, weekStart + (weekStart === 0 ? 7 - start : 7))
    .map((day) => ({ ...day, shortLabel: day.label.split(",")[0]!.slice(0, 3) + " " + day.shortLabel }));
  const shared = { entries, selectedDate: date, onDateChange: setDate, onEntryOpen: setOpened };
  function changeMonth(next: number) {
    setMonth(next);
    setDate(monthDays(next)[0]!.date);
  }
  const title = month === 12 ? "December 2026" : "November 2026";
  return (
    <PageFrame width="wide" aria-labelledby="calendar-title">
      <PageHeader
        titleId="calendar-title"
        title="Learning calendar"
        eyebrow="Example scheduling"
        subtitle="Month, week and daily agenda. All event times Pacific."
      />
      <Stack gap="relaxed" className="mt-6">
        <Inline justify="between">
          <Typography as="h2" variant="section">
            {title}
          </Typography>
          <Inline>
            <Button variant="outline" disabled={month === 11} onClick={() => changeMonth(11)}>
              Previous month
            </Button>
            <Button variant="outline" disabled={month === 12} onClick={() => changeMonth(12)}>
              Next month
            </Button>
          </Inline>
        </Inline>
        <ContentTabs
          label="Calendar view"
          selected={view}
          onChange={setView}
          tabs={[
            {
              id: "month",
              label: "Month",
              content: <MonthCalendar {...shared} label="Month calendar" weekdays={weekdays} cells={cells} />,
            },
            { id: "week", label: "Week", content: <WeekCalendar {...shared} label="Week calendar" days={week} /> },
            {
              id: "agenda",
              label: "Agenda",
              content: week.length ? (
                <WeeklyAgenda {...shared} days={week} label="Daily agenda" />
              ) : (
                <EmptyState title="No days in this view" />
              ),
            },
          ]}
        />
        <Typography as="p" variant="body" tone="muted">
          Selected date: {days.find((day) => day.date === date)?.label}
        </Typography>
        <div className="max-w-md">
          <Stack>
            <LocalDateTimeField
              label="Example event start"
              timezone="America/Los_Angeles"
              value={local}
              onChange={(value) => {
                setLocal(value);
                setMessage("");
              }}
              required
            />
            <Button
              className="self-start"
              disabled={!local}
              onClick={() => setMessage("Example local date and time selected.")}
            >
              Confirm time
            </Button>
            {message && <Notice tone="success">{message}</Notice>}
          </Stack>
        </div>
      </Stack>
      <Drawer open={!!opened} title={opened?.title ?? "Event details"} onClose={() => setOpened(null)}>
        {opened && (
          <RecordFacts
            items={[
              { label: "Date", value: opened.date },
              { label: "Time", value: opened.timeLabel + " Pacific" },
              { label: "Location", value: opened.description ?? "Not provided" },
            ]}
          />
        )}
      </Drawer>
    </PageFrame>
  );
}
export const Interactive: Story = {
  render: () => <CalendarExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const monthTable = canvas.getByRole("table", { name: "Month calendar" });
    const month = within(monthTable);
    await expect(
      canvasElement.ownerDocument.defaultView!.getComputedStyle(month.getAllByRole("columnheader")[0]!)
        .borderBottomColor,
    ).toBe(tokenColor(canvasElement, "--border"));
    await userEvent.click(month.getByRole("button", { name: "Family conference" }));
    await expect(
      within(canvas.getByRole("dialog", { name: "Family conference" })).getByText("Online meeting"),
    ).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(month.getByRole("button", { name: "Family conference" })).toHaveFocus();
    const event = month.getByRole("button", { name: "Family conference" });
    const style = canvasElement.ownerDocument.defaultView!.getComputedStyle(event);
    await expect(style.outlineWidth).toBe("2px");
    await expect(style.outlineOffset).toBe("-2px");
    await expect(style.boxShadow).toBe("none");
    await userEvent.click(month.getByRole("button", { name: /^9 — Wednesday, December 9, 2026$/ }));
    await expect(month.getByRole("button", { name: /^9 — Wednesday, December 9, 2026$/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(canvas.getByRole("tab", { name: "Week" }));
    const week = within(canvas.getByRole("region", { name: "Week calendar" }));
    await expect(week.getByRole("button", { name: "Wed 9 — Wednesday, December 9, 2026" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(canvas.getByRole("tab", { name: "Agenda" }));
    await expect(canvas.getByRole("button", { name: "View details for Family conference" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Previous month" }));
    await expect(canvas.getByRole("heading", { name: "November 2026" })).toBeVisible();
    await expect(canvas.getByText("No scheduled events")).toBeVisible();
    await expect(canvas.getByLabelText(/Example event start/)).toHaveAccessibleDescription(
      "Time zone: America/Los_Angeles",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Confirm time" }));
    await expect(canvas.getByText("Example local date and time selected.")).toBeVisible();
  },
};
/** Activity selects the icon; a source calendar color changes only the color. */
export const ActivityPresentation: Story = {
  render: () => (
    <MonthCalendar
      label="Activities"
      weekdays={weekdays}
      cells={[null, ...monthDays(12)]}
      selectedDate="2026-12-10"
      onDateChange={() => {}}
      onEntryOpen={() => {}}
      entries={[
        {
          id: "online",
          activity: "online-class",
          date: "2026-12-10",
          title: "Introduction to AI",
          timeLabel: "9:00 AM",
          startMinute: 540,
        },
        {
          id: "due",
          activity: "assignment",
          date: "2026-12-10",
          title: "Reflection due",
          timeLabel: "11:59 PM",
          startMinute: 1439,
        },
        {
          id: "hours",
          activity: "office-hours",
          date: "2026-12-11",
          title: "Office hours",
          timeLabel: "10:00 AM",
          startMinute: 600,
        },
        {
          id: "quiz",
          activity: "assessment",
          date: "2026-12-11",
          title: "Module 2 quiz",
          timeLabel: "2:00 PM",
          startMinute: 840,
        },
        {
          id: "event",
          activity: "community-event",
          date: "2026-12-12",
          title: "Super Saturday",
          timeLabel: "9:00 AM",
          startMinute: 540,
        },
        {
          id: "workshop",
          activity: "workshop",
          color: "service",
          date: "2026-12-12",
          title: "AI workshop",
          timeLabel: "11:00 AM",
          startMinute: 660,
        },
        { id: "untyped", date: "2026-12-14", title: "Untyped entry", timeLabel: "1:00 PM", startMinute: 780 },
      ]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const entry = (name: string) => canvas.getByRole("button", { name: new RegExp(name + "$") });
    const icon = (name: string) => entry(name).querySelector("[data-product-icon]")?.getAttribute("data-product-icon");
    await expect(icon("Introduction to AI")).toBe("video");
    await expect(icon("Module 2 quiz")).toBe("quiz");
    await expect(icon("AI workshop")).toBe("workshop");
    await expect(icon("Untyped entry")).toBeUndefined();
    // Visible text names the entry, time first; the type reaches assistive technology as a description.
    await expect(entry("Module 2 quiz")).toHaveAccessibleName("2:00 PM Module 2 quiz");
    await expect(entry("Module 2 quiz")).toHaveAccessibleDescription("Quiz or examination · 2:00 PM · Module 2 quiz");
    const background = (name: string) => getComputedStyle(entry(name)).backgroundColor;
    await expect(background("Super Saturday")).toBe(tokenColor(canvasElement, "--calendar-community-background"));
    await expect(background("AI workshop")).toBe(tokenColor(canvasElement, "--calendar-service-background"));
  },
};
export const MonthVisualReview: Story = { render: () => <CalendarExample /> };
export const WeekVisualReview: Story = { render: () => <CalendarExample initialView="week" /> };

function CompactCalendarExample() {
  const [date, setDate] = useState("2026-12-07");
  const [opened, setOpened] = useState<ScheduleEntry | null>(null);
  return (
    <Stack className="max-w-72">
      <MonthCalendar
        density="compact"
        label="December 2026"
        weekdays={weekdays}
        cells={[null, ...monthDays(12)]}
        entries={entries}
        selectedDate={date}
        onDateChange={setDate}
        onEntryOpen={setOpened}
      />
      {opened && <Notice tone="info">{opened.title}</Notice>}
    </Stack>
  );
}

export const CompactInteractive: Story = {
  render: () => <CompactCalendarExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /December 8, 2026/ }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Nothing scheduled.");
    const day = canvas.getByRole("button", { name: /December 9, 2026, 1 scheduled/ });
    await userEvent.click(day);
    await expect(day).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: /Family conference/ }));
    await expect(canvas.getByText("Family conference", { exact: true })).toBeVisible();
  },
};
