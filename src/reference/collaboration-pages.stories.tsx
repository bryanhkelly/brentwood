import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  CalendarPage,
  CollaborationDirectoryPage,
  Drawer,
  Field,
  Notice,
  Panel,
  RecordFacts,
  Select,
  Stack,
  type CalendarPageProps,
  type CollaborationDirectoryPageProps,
  type ScheduleDay,
  type ScheduleEntry,
} from "../index";
import { exampleSiteArtwork } from "./fixtures/example-record-images";

const meta = {
  title: "07 Product pages/Shared/Collaboration and scheduling",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const events = [
  {
    id: "1",
    title: "Community learning open house",
    detail: "Open house",
    person: "North Learning Center",
    date: "Dec 12 · 10:00 AM",
    context: "Main hall",
    participation: "24 confirmed",
    status: { label: "Scheduled", tone: "info" },
    openAllowed: true,
    photoSrc: exampleSiteArtwork,
  },
  {
    id: "2",
    title: "Family information evening",
    detail: "Information session",
    person: "Valor Academy",
    date: "Dec 15 · 6:00 PM",
    context: "Online",
    participation: "18 confirmed",
    status: { label: "Scheduled", tone: "info" },
    openAllowed: true,
  },
  {
    id: "3",
    title: "Winter campus tour",
    detail: "Campus tour",
    person: "Valor Academy",
    date: "Dec 19 · 11:00 AM",
    context: "Main campus",
    participation: "Not open",
    status: { label: "Draft", tone: "neutral" },
    openAllowed: true,
  },
] as const;
const groups = [
  {
    id: "1",
    title: "Digital skills study circle",
    detail: "Class group",
    person: "Jordan Williams",
    date: "Dec 8 · 4:00 PM",
    context: "Technology",
    participation: "12",
    status: { label: "Member", tone: "success" },
    openAllowed: true,
  },
  {
    id: "2",
    title: "Algebra study lab",
    detail: "Class group",
    person: "Taylor Brooks",
    date: "Dec 10 · 3:30 PM",
    context: "Mathematics",
    participation: "8",
    status: { label: "Request pending", tone: "attention" },
    openAllowed: true,
  },
  {
    id: "3",
    title: "Creative writing collective",
    detail: "Interest group",
    person: "Morgan Lee",
    date: "Dec 11 · 4:00 PM",
    context: "Language arts",
    participation: "16",
    status: { label: "Open to requests", tone: "info" },
    openAllowed: true,
  },
] as const;
const conferences = [
  {
    id: "1",
    title: "Fall progress conference",
    person: "Jordan Williams",
    context: "Alex Morgan · Digital skills",
    date: "Dec 9 · 11:00 AM Pacific",
    status: { label: "Confirmed", tone: "success" },
    openAllowed: true,
  },
  {
    id: "2",
    title: "Academic planning meeting",
    person: "Taylor Brooks",
    context: "Alex Morgan · Algebra I",
    date: "Dec 15 · 4:00 PM Pacific",
    status: { label: "Requested", tone: "info" },
    openAllowed: true,
  },
] as const;
function Directory({ kind }: { kind: CollaborationDirectoryPageProps["kind"] }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const rows = kind === "events" ? events : kind === "groups" ? groups : conferences;
  const item = rows.find((row) => row.id === selected);
  return (
    <>
      <CollaborationDirectoryPage
        kind={kind}
        query={query}
        onQueryChange={setQuery}
        onOpen={setSelected}
        state={{ kind: "ready", rows: rows.filter((row) => row.title.toLowerCase().includes(query.toLowerCase())) }}
        context={
          kind === "events"
            ? "Central Community Learning · All authorized sites"
            : kind === "groups"
              ? "Explore your learning community and upcoming study sessions."
              : "Alex Morgan · Fall 2026"
        }
        summary={
          kind === "events"
            ? [
                { label: "Scheduled events", value: "2" },
                { label: "Draft events", value: "1" },
              ]
            : undefined
        }
        supportingContent={
          kind === "conferences" ? (
            <Panel title="Available appointments">
              <Stack>
                <p>Jordan Williams · December 10 · 2:00 PM Pacific</p>
                <Button onClick={() => setSelected("slot")}>Review available time</Button>
              </Stack>
            </Panel>
          ) : undefined
        }
      />
      <Drawer open={!!selected} title={item?.title ?? "Available appointment"} onClose={() => setSelected("")}>
        {item ? <p>{item.context}</p> : <Notice>Example appointment details; no booking has been created.</Notice>}
      </Drawer>
    </>
  );
}
const entries: ScheduleEntry[] = [
  { id: "a", title: "Digital skills class", date: "2026-12-07", timeLabel: "9:00–10:00 AM", description: "Room A" },
  { id: "b", title: "Algebra study lab", date: "2026-12-08", timeLabel: "3:30–4:30 PM", description: "Library" },
  {
    id: "c",
    title: "Family conference",
    date: "2026-12-09",
    timeLabel: "11:00–11:30 AM",
    description: "Online meeting",
  },
  {
    id: "d",
    title: "Community open house",
    date: "2026-12-12",
    timeLabel: "10:00 AM–12:00 PM",
    description: "Main hall",
  },
  { id: "e", title: "Workshop", date: "2026-12-14", timeLabel: "2:00–3:00 PM", description: "Room B" },
];
function CalendarExample({ initialView = "month" }: { initialView?: CalendarPageProps["view"] }) {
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
      state={{
        kind: "ready",
        rows: entries.filter(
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
    await userEvent.click(canvas.getByRole("button", { name: "Family conference" }));
    await expect(canvas.getByRole("dialog", { name: "Family conference" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvas.getByRole("tab", { name: "Week" }));
    await expect(canvas.getByRole("region", { name: "Week calendar" })).toBeVisible();
  },
};
export const Events: Story = { render: () => <Directory kind="events" /> };
export const StudyGroups: Story = { render: () => <Directory kind="groups" /> };
export const Conferences: Story = { render: () => <Directory kind="conferences" /> };
export const DirectoryInteractive: Story = {
  render: () => <Directory kind="groups" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Search study groups" }), "algebra");
    await expect(canvas.queryByText("Digital skills study circle")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Algebra study lab" }));
    await expect(canvas.getByRole("dialog", { name: "Algebra study lab" })).toBeVisible();
  },
};
