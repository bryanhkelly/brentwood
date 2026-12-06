import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  ContextTray,
  Field,
  Inline,
  PageFrame,
  PageHeader,
  RecordFacts,
  Select,
  Stack,
  StatusBadge,
  Typography,
  WorkspaceNotice,
} from "../index";
import { ScheduleWeek, type ScheduleDay, type ScheduleEntry } from "../index";

const meta = { title: "06 Page archetypes/Schedule", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const weeks = [0, 1].map((week) =>
  dayNames.map((name, i): ScheduleDay => {
    const day = 7 + week * 7 + i;
    return {
      date: "2026-12-" + String(day).padStart(2, "0"),
      label: name + ", December " + day,
      shortLabel: name.slice(0, 3) + " " + day,
      today: week === 0 && i === 0,
    };
  }),
);
const records = [
  {
    id: "s1",
    date: "2026-12-07",
    title: "Digital skills class",
    timeLabel: "9:00–10:00 AM",
    description: "Learning room A",
    type: "Class",
    state: "Scheduled",
  },
  {
    id: "s2",
    date: "2026-12-07",
    title: "Family conference",
    timeLabel: "11:00–11:30 AM",
    description: "Online meeting",
    type: "Conference",
    state: "Scheduled",
  },
  {
    id: "s3",
    date: "2026-12-09",
    title: "Community workshop",
    timeLabel: "2:00–3:00 PM",
    description: "Learning room B",
    type: "Workshop",
    state: "Scheduled",
  },
  {
    id: "s4",
    date: "2026-12-14",
    title: "Digital skills class",
    timeLabel: "9:00–10:00 AM",
    description: "Learning room A",
    type: "Class",
    state: "Scheduled",
  },
];
function ScheduleExample() {
  const [week, setWeek] = useState(0);
  const [date, setDate] = useState(weeks[0]![0]!.date);
  const [filter, setFilter] = useState("all");
  const [opened, setOpened] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const days = weeks[week]!;
  const visible: ScheduleEntry[] = records
    .filter((record) => filter === "all" || record.type === filter)
    .map((record) => ({ ...record, status: <StatusBadge>{record.state}</StatusBadge> }));
  const event = records.find((record) => record.id === opened);
  function move(next: number) {
    setWeek(next);
    setDate(weeks[next]![0]!.date);
    setMessage("");
  }
  return (
    <PageFrame width="wide" aria-labelledby="schedule-title">
      <PageHeader
        titleId="schedule-title"
        title="Schedule"
        eyebrow="Example operations"
        subtitle="View class sessions, conferences and community events. All times Pacific."
      />
      <Stack gap="relaxed" className="mt-6">
        <Inline justify="between" align="end" gap="standard">
          <Stack gap="compact">
            <Typography as="h2" variant="section">
              December {week === 0 ? "7–13" : "14–20"}, 2026
            </Typography>
            <Inline>
              <Button variant="outline" disabled={week === 0} onClick={() => move(0)}>
                Previous week
              </Button>
              <Button variant="outline" disabled={week === 1} onClick={() => move(1)}>
                Next week
              </Button>
            </Inline>
          </Stack>
          <Field label="Event type">
            <Select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="all">All events</option>
              <option>Class</option>
              <option>Conference</option>
              <option>Workshop</option>
            </Select>
          </Field>
        </Inline>
        {message && <WorkspaceNotice tone="info">{message}</WorkspaceNotice>}
        <ScheduleWeek
          days={days}
          selectedDate={date}
          onDateChange={setDate}
          entries={visible}
          onEntryOpen={(entry) => setOpened(entry.id)}
        />
      </Stack>
      <ContextTray title={event?.title ?? "Event details"} open={!!event} onClose={() => setOpened(null)}>
        {event && (
          <Stack gap="relaxed">
            <RecordFacts
              label="Event details"
              items={[
                { label: "Date", value: event.date },
                { label: "Time", value: event.timeLabel + " Pacific" },
                { label: "Location", value: event.description },
                { label: "Type", value: event.type },
              ]}
            />
            <Button
              variant="outline"
              onClick={() => {
                setOpened(null);
                setMessage("Event details reviewed.");
              }}
            >
              Done
            </Button>
          </Stack>
        )}
      </ContextTray>
    </PageFrame>
  );
}
export const Interactive: Story = {
  render: () => <ScheduleExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Schedule");
    await expect(canvas.getByRole("button", { name: /Mon 7/ })).toHaveAccessibleName("Mon 7 2 events");
    await userEvent.click(canvas.getByRole("button", { name: "View details for Family conference" }));
    const dialog = canvas.getByRole("dialog", { name: "Family conference" });
    await expect(within(dialog).getByText("Online meeting")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "View details for Family conference" })).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: /Tue 8/ }));
    await expect(canvas.getByText("No scheduled events")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Wed 9/ }));
    await expect(canvas.getByRole("button", { name: "View details for Community workshop" })).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Event type" }), "Class");
    await expect(canvas.getByText("No scheduled events")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next week" }));
    await expect(canvas.getByRole("button", { name: /Mon 14/ })).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("button", { name: "View details for Digital skills class" })).toBeVisible();
  },
};
export const VisualReview: Story = { render: () => <ScheduleExample /> };
