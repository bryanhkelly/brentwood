import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  ActionFooter,
  Button,
  Field,
  PageFrame,
  PageHeader,
  RecordFacts,
  Select,
  SelectionCard,
  Stack,
  StatusBadge,
  Typography,
  WorkspaceNotice,
} from "../index";

const meta = {
  title: "05 Interaction patterns/Appointment selection",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const slots = [
  { id: "a", date: "December 9", time: "9:00–9:30 AM", available: true },
  { id: "b", date: "December 9", time: "10:00–10:30 AM", available: false },
  { id: "c", date: "December 9", time: "11:00–11:30 AM", available: true },
  { id: "d", date: "December 10", time: "2:00–2:30 PM", available: true },
];
function Appointment() {
  const group = useId();
  const [date, setDate] = useState("December 9");
  const [choice, setChoice] = useState("");
  const [review, setReview] = useState(false);
  const [booked, setBooked] = useState<string | null>(null);
  const [cancel, setCancel] = useState(false);
  const selected = slots.find((slot) => slot.id === (booked ?? choice));
  return (
    <PageFrame width="reading" aria-labelledby="appointment-title">
      <PageHeader
        titleId="appointment-title"
        eyebrow="Example family scheduling"
        title="Choose a conference time"
        subtitle="Select an available appointment with your instructor. All times Pacific."
      />
      <Stack gap="relaxed" className="mt-6">
        {booked && selected ? (
          <Stack gap="relaxed">
            <WorkspaceNotice tone="success">Example appointment confirmed.</WorkspaceNotice>
            <RecordFacts
              label="Confirmed appointment"
              columns={1}
              items={[
                { label: "Date", value: selected.date },
                { label: "Time", value: selected.time + " Pacific" },
                { label: "Status", value: <StatusBadge tone="success">Confirmed</StatusBadge> },
              ]}
            />
            <Button variant="outline" className="self-start" onClick={() => setCancel(true)}>
              Cancel appointment
            </Button>
          </Stack>
        ) : (
          <>
            <Field label="Appointment date">
              <Select
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  setChoice("");
                }}
              >
                <option>December 9</option>
                <option>December 10</option>
              </Select>
            </Field>
            <fieldset className="min-w-0">
              <legend className="mb-3 font-semibold">Available times</legend>
              <Stack gap="compact">
                {slots
                  .filter((slot) => slot.date === date)
                  .map((slot) => (
                    <SelectionCard
                      key={slot.id}
                      kind="radio"
                      name={group}
                      value={slot.id}
                      title={slot.time}
                      detail={slot.available ? "Available" : "Unavailable"}
                      disabled={!slot.available}
                      checked={choice === slot.id}
                      onChange={(checked) => {
                        if (checked) setChoice(slot.id);
                      }}
                      compact
                    />
                  ))}
              </Stack>
            </fieldset>
            <ActionFooter>
              <Button disabled={!selected?.available} onClick={() => setReview(true)}>
                Review appointment
              </Button>
            </ActionFooter>
          </>
        )}
        <Typography as="p" variant="caption" tone="muted">
          Fictional availability. Confirmation does not create an actual reservation.
        </Typography>
      </Stack>
      <ActionDialog
        open={review}
        title="Confirm appointment"
        description="Review the example time before confirming."
        confirmLabel="Confirm time"
        onClose={() => setReview(false)}
        onConfirm={() => {
          if (selected?.available) {
            setBooked(selected.id);
            setReview(false);
          }
        }}
      >
        {selected && (
          <RecordFacts
            items={[
              { label: "Date", value: selected.date },
              { label: "Time", value: selected.time + " Pacific" },
            ]}
          />
        )}
      </ActionDialog>
      <ActionDialog
        open={cancel}
        title="Cancel appointment"
        description="Release this example appointment and return to available times."
        confirmLabel="Cancel appointment"
        destructive
        onClose={() => setCancel(false)}
        onConfirm={() => {
          setCancel(false);
          setBooked(null);
          setChoice("");
        }}
      />
    </PageFrame>
  );
}
export const Interactive: Story = {
  render: () => <Appointment />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const unavailable = canvas.getByRole("radio", { name: "10:00–10:30 AM" });
    await expect(unavailable).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Review appointment" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("radio", { name: "9:00–9:30 AM" }));
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Appointment date" }), "December 10");
    await expect(canvas.getByRole("button", { name: "Review appointment" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("radio", { name: "2:00–2:30 PM" }));
    await userEvent.click(canvas.getByRole("button", { name: "Review appointment" }));
    let dialog = within(canvas.getByRole("dialog", { name: "Confirm appointment" }));
    await expect(dialog.getByText("2:00–2:30 PM Pacific")).toBeVisible();
    await userEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    await expect(canvas.getByRole("radio", { name: "2:00–2:30 PM" })).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Review appointment" }));
    dialog = within(canvas.getByRole("dialog", { name: "Confirm appointment" }));
    await userEvent.click(dialog.getByRole("button", { name: "Confirm time" }));
    await expect(canvas.getByText("Example appointment confirmed.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel appointment" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Cancel appointment" })).getByRole("button", {
        name: "Cancel appointment",
      }),
    );
    await expect(canvas.getByRole("button", { name: "Review appointment" })).toBeDisabled();
  },
};
export const VisualReview: Story = { render: () => <Appointment /> };
