import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  AvailabilityPicker,
  TimeZoneField,
  RecurrenceFields,
  ScheduleExceptionCollection,
  ScheduleConflictList,
  Stack,
  Button,
  type AvailabilityDay,
  type RecurrenceDraft,
  type ScheduleException,
} from "../../index";
import { deferredContentLoaded } from "../../testing/deferred-content";
const meta = { title: "03 Components/Scheduling fields", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const days: AvailabilityDay[] = [
  {
    id: "d1",
    label: "Wed, Dec 9",
    slots: [
      { id: "a", label: "9:00 AM", state: "available" },
      { id: "b", label: "10:00 AM", state: "held" },
      { id: "c", label: "11:00 AM", state: "conflict", detail: "Instructor unavailable" },
    ],
  },
  { id: "d2", label: "Thu, Dec 10", slots: [{ id: "d", label: "2:00 PM", state: "available" }] },
];
function Availability() {
  const [selected, setSelected] = useState(""),
    [timezone, setTimezone] = useState("America/Los_Angeles");
  return (
    <Stack className="max-w-2xl">
      <h2 className="text-lg font-semibold">Scheduling availability</h2>
      <TimeZoneField
        value={timezone}
        onChange={setTimezone}
        options={[
          { id: "America/Los_Angeles", label: "Pacific time" },
          { id: "America/New_York", label: "Eastern time" },
        ]}
      />
      <AvailabilityPicker days={days} selectedId={selected} onChange={setSelected} timezone={timezone} />
      <Button disabled={!selected}>Review selected time</Button>
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Availability /> };
export const ChooseAvailableTime: Story = {
  render: () => <Availability />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "10:00 AM" })).toBeDisabled();
    await expect(canvas.getByRole("radio", { name: "11:00 AM" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Review selected time" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("radio", { name: "9:00 AM" }));
    await expect(canvas.getByRole("radio", { name: "9:00 AM" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "2:00 PM" }));
    await expect(canvas.getByRole("radio", { name: "9:00 AM" })).not.toBeChecked();
    await expect(canvas.getByRole("button", { name: "Review selected time" })).toBeEnabled();
    await userEvent.selectOptions(canvas.getByLabelText("Time zone"), "America/New_York");
    await expect(canvas.getByText("Time zone: America/New_York")).toBeVisible();
  },
};
function Recurrence() {
  const [value, setValue] = useState<RecurrenceDraft>({
    frequency: "none",
    interval: "1",
    weekdays: [],
    end: "never",
    endDate: "",
    count: "",
  });
  return <RecurrenceFields value={value} onChange={setValue} />;
}
export const EditRecurrence: Story = {
  render: () => <Recurrence />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.queryByLabelText("Repeat interval")).not.toBeInTheDocument();
    await userEvent.selectOptions(canvas.getByLabelText("Repeat"), "weekly");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Monday" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Wednesday" }));
    await userEvent.selectOptions(canvas.getByLabelText("Ends"), "count");
    await userEvent.type(canvas.getByLabelText("Occurrence count"), "8");
    await expect(canvas.getByLabelText("Occurrence count")).toHaveValue(8);
    await userEvent.selectOptions(canvas.getByLabelText("Ends"), "date");
    await expect(canvas.queryByLabelText("Occurrence count")).not.toBeInTheDocument();
    await expect(canvas.getByLabelText("End date")).toBeVisible();
    await userEvent.selectOptions(canvas.getByLabelText("Ends"), "count");
    await expect(canvas.getByLabelText("Occurrence count")).toHaveValue(8);
    await expect(canvas.getByRole("checkbox", { name: "Monday" })).toBeChecked();
  },
};
function Exceptions() {
  const [items, setItems] = useState<ScheduleException[]>([
    { id: "1", occurrenceLabel: "Dec 9 session", kind: "cancelled", removable: true },
    {
      id: "2",
      occurrenceLabel: "Dec 10 session",
      kind: "rescheduled",
      detail: "Moved to 3:00 PM",
      removable: false,
    },
  ]);
  return (
    <ScheduleExceptionCollection
      items={items}
      onRemove={(id) => setItems((previous) => previous.filter((item) => item.id !== id))}
    />
  );
}
export const ExceptionsAndRestrictions: Story = {
  render: () => <Exceptions />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Remove Dec 10 session" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Remove Dec 9 session" }));
    await expect(canvas.queryByText("Dec 9 session")).not.toBeInTheDocument();
    await expect(canvas.getByText("Dec 10 session")).toBeVisible();
  },
};
export const ConflictsAndEmpty: Story = {
  render: () => (
    <Stack>
      <AvailabilityPicker days={[]} timezone="Pacific time" onChange={() => {}} />
      <ScheduleConflictList
        items={[
          { id: "1", title: "Room already booked", detail: "Choose another available room.", severity: "blocking" },
          { id: "2", title: "Travel time", detail: "Review the preceding appointment.", severity: "warning" },
        ]}
      />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No times available")).toBeVisible();
    await expect(canvas.getByRole("alert")).toHaveTextContent("Room already booked");
    await expect(canvas.getByText("Travel time")).toBeVisible();
  },
};
