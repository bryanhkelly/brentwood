import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ContentTabs } from "./content-tabs";
import { AgendaList, WeeklyAgenda } from "./schedule-week";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";

const meta = { title: "03 Components/Schedule week" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const days = [
  { date: "2026-12-07", label: "Monday, December 7", shortLabel: "Mon 7", today: true },
  { date: "2026-12-08", label: "Tuesday, December 8", shortLabel: "Tue 8" },
  { date: "2026-12-09", label: "Wednesday, December 9", shortLabel: "Wed 9" },
];
const entries = [
  { id: "e1", date: "2026-12-07", title: "Digital information skills", timeLabel: "9:00 AM" },
  { id: "e2", date: "2026-12-09", title: "Creative problem solving", timeLabel: "10:00 AM" },
];

function Example() {
  const [selectedDate, setSelectedDate] = useState("2026-12-07");
  const [tab, setTab] = useState("agenda");
  const [opened, setOpened] = useState("");
  return (
    <Stack className="max-w-3xl bg-background p-4 text-foreground">
      <ContentTabs
        label="Schedule views"
        selected={tab}
        onChange={setTab}
        tabs={[
          {
            id: "agenda",
            label: "Agenda",
            content: (
              <WeeklyAgenda
                days={days}
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
                entries={entries}
                onEntryOpen={(entry) => setOpened(entry.title)}
              />
            ),
          },
          {
            id: "notes",
            label: "Notes",
            content: (
              <Typography as="p" variant="body">
                Local notes only.
              </Typography>
            ),
          },
        ]}
      />
      <Typography as="p" variant="caption" role="status">
        {opened ? `Opened ${opened}` : "No event open"}
      </Typography>
    </Stack>
  );
}

export const DateAndTabKeyboard: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: /Mon 7/ })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "View details for Digital information skills" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Opened Digital information skills");
    await userEvent.click(canvas.getByRole("button", { name: /Wed 9/ }));
    await expect(canvas.getByText("Creative problem solving")).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Agenda" }));
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Notes" })).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByText("Local notes only.")).toBeVisible();
  },
};

function CompactAgendaExample() {
  const [opened, setOpened] = useState("");
  return (
    <Stack className="max-w-3xl bg-background p-4 text-foreground">
      <AgendaList
        days={days}
        showDate
        entries={[
          {
            id: "class",
            date: "2026-12-07",
            title: "Digital information skills",
            timeLabel: "9:00–10:00 AM",
            activity: "class-session",
            sourceLabel: "Classes",
            recordHref: "#class-session",
          },
          {
            id: "deadline",
            date: "2026-12-09",
            title: "Reflection due",
            timeLabel: "Due December 9",
            activity: "assignment",
            sourceLabel: "Assignments",
          },
        ]}
        onEntryOpen={(entry) => setOpened(entry.title)}
      />
      <Typography as="p" variant="caption" role="status">
        {opened ? `Opened ${opened}` : "No activity open"}
      </Typography>
    </Stack>
  );
}

export const CompactActivityAgenda: Story = {
  render: () => <CompactAgendaExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("list")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Digital information skills" })).toHaveAttribute(
      "href",
      "#class-session",
    );
    await expect(canvas.getByText("Due December 9")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "View details for Reflection due" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Opened Reflection due");
  },
};

/** Without `days`, a dated agenda formats each calendar date in the provider locale; `dateLabel` overrides it. */
export const DatedAgendaWithoutDays: Story = {
  render: () => (
    <Stack className="max-w-3xl bg-background p-4 text-foreground">
      <AgendaList
        showDate
        entries={[
          {
            id: "fair",
            date: "2026-12-18",
            title: "Family learning fair",
            timeLabel: "6:00–8:00 PM",
            activity: "community-event",
            sourceLabel: "Published",
          },
          {
            id: "open-house",
            date: "2027-01-09",
            dateLabel: "Saturday after winter break",
            title: "Open house",
            timeLabel: "10:00 AM–noon",
            activity: "community-event",
          },
        ]}
      />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Fri, Dec 18, 2026/)).toBeVisible();
    await expect(canvas.queryByText(/2026-12-18/)).toBeNull();
    await expect(canvas.getByText(/Saturday after winter break/)).toBeVisible();
    await expect(canvas.getByText("6:00–8:00 PM")).toBeVisible();
  },
};
