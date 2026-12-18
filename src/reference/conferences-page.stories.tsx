import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  ConferencesPage,
  Field,
  Input,
  Notice,
  Stack,
  type ConferenceBookingItem,
  type ConferencesPageForms,
} from "../index";

const meta = {
  title: "07 Product pages/Shared/Parent-teacher conferences",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** A stand-in for the application's command form. */
function ExampleForm({
  fields,
  submitLabel,
  onSubmit,
  result,
}: {
  fields: readonly string[];
  submitLabel: string;
  onSubmit?: (values: string[]) => void;
  result?: ReactNode;
}) {
  const [values, setValues] = useState(() => fields.map(() => ""));
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(values);
      }}
    >
      <Stack>
        {fields.map((label, index) => (
          <Field key={label} label={label} required>
            <Input
              value={values[index]}
              onChange={(event) => setValues(values.map((value, at) => (at === index ? event.target.value : value)))}
            />
          </Field>
        ))}
        {result}
        <div>
          <Button type="submit">{submitLabel}</Button>
        </div>
      </Stack>
    </form>
  );
}

const initialBookings: ConferenceBookingItem[] = [
  {
    id: "booking-1",
    title: "Fall conferences · Room 12",
    window: "Dec 21, 2026, 4:00 PM - Dec 21, 2026, 4:15 PM",
    learnerId: "person-maya",
    state: "booked",
  },
];

function forms(book: (values: string[]) => void, booked?: boolean): ConferencesPageForms {
  return {
    availableSlots: <ExampleForm fields={["Dependent learner ID"]} submitLabel="Read authorized slots" />,
    book: (
      <ExampleForm
        fields={["Slot ID", "Dependent learner ID"]}
        submitLabel="Book slot"
        onSubmit={book}
        result={booked ? <Notice tone="success">Changes saved.</Notice> : undefined}
      />
    ),
    reschedule: (
      <ExampleForm
        fields={["Booking ID", "Replacement slot ID", "Dependent learner ID"]}
        submitLabel="Replace booking"
      />
    ),
    cancel: <ExampleForm fields={["Booking ID"]} submitLabel="Cancel booking" />,
    createSeries: <ExampleForm fields={["Series title"]} submitLabel="Create draft series" />,
    publishSeries: <ExampleForm fields={["Series ID"]} submitLabel="Publish series" />,
    createSlot: <ExampleForm fields={["Series ID", "Calendar ID", "Slot title"]} submitLabel="Create slot" />,
    officeHours: <ExampleForm fields={["Series ID", "Calendar ID", "Slot title"]} submitLabel="Create office hours" />,
    prepare: <ExampleForm fields={["Booking ID", "Preparation note"]} submitLabel="Record preparation" />,
    complete: <ExampleForm fields={["Booking ID", "Outcome note"]} submitLabel="Record outcome" />,
    readNotes: <ExampleForm fields={["Booking ID"]} submitLabel="Read notes" />,
  };
}

function Example() {
  const [bookings, setBookings] = useState(initialBookings);
  const [booked, setBooked] = useState(false);
  return (
    <ConferencesPage
      series={{ kind: "ready" }}
      seriesItems={[{ id: "series-1", title: "Fall conferences", state: "published", slotCount: 24 }]}
      bookings={{ kind: "ready" }}
      bookingItems={bookings}
      forms={forms(([slotId, learnerId]) => {
        setBookings([
          ...bookings,
          {
            id: "booking-" + (bookings.length + 1),
            title: "Fall conferences · " + slotId,
            window: "Dec 22, 2026, 5:00 PM - Dec 22, 2026, 5:15 PM",
            learnerId: learnerId ?? "",
            state: "booked",
          },
        ]);
        setBooked(true);
      }, booked)}
    />
  );
}

export const Default: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const book = within(canvas.getByRole("region", { name: "Book conference" }));
    await userEvent.type(book.getByRole("textbox", { name: /Slot ID/ }), "Room 14");
    await userEvent.type(book.getByRole("textbox", { name: /Dependent learner ID/ }), "person-leo");
    await userEvent.click(book.getByRole("button", { name: "Book slot" }));
    await expect(book.getByText("Changes saved.")).toBeVisible();
    await expect(canvas.getByText("Fall conferences · Room 14")).toBeVisible();
  },
};

export const Empty: Story = {
  render: () => (
    <ConferencesPage
      series={{ kind: "ready" }}
      seriesItems={[]}
      bookings={{ kind: "ready" }}
      bookingItems={[]}
      forms={forms(() => {})}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No conference series")).toBeVisible();
    await expect(canvas.getByText("No conference bookings")).toBeVisible();
  },
};

export const LoadingAndError: Story = {
  render: () => (
    <ConferencesPage
      series={{ kind: "error", message: "Select an operation workspace first." }}
      seriesItems={[]}
      onRetrySeries={() => {}}
      bookings={{ kind: "loading", message: "Loading conference bookings." }}
      bookingItems={[]}
      forms={forms(() => {})}
    />
  ),
};
