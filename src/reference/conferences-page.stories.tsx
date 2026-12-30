import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  ConferencesPage,
  Field,
  Input,
  Notice,
  Select,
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

type ExampleField = string | { label: string; options: readonly string[] };

const child = { label: "Child", options: ["Maya Morgan", "Leo Morgan"] };
const time = { label: "Time", options: ["Dec 22, 2026 · 5:00 PM, Room 14", "Dec 22, 2026 · 5:15 PM, Room 14"] };
const booking = { label: "Conference", options: ["Maya Morgan · Dec 21, 2026 · 4:00 PM"] };
const series = { label: "Conferences", options: ["Fall conferences"] };
const calendar = { label: "Calendar", options: ["School calendar"] };

/** A stand-in for the application's command form. People choose from their own records. */
function ExampleForm({
  fields,
  submitLabel,
  onSubmit,
  result,
}: {
  fields: readonly ExampleField[];
  submitLabel: string;
  onSubmit?: (values: string[]) => void;
  result?: ReactNode;
}) {
  const [values, setValues] = useState(() => fields.map(() => ""));
  const set = (index: number, value: string) => setValues(values.map((item, at) => (at === index ? value : item)));
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(values);
      }}
    >
      <Stack>
        {fields.map((field, index) =>
          typeof field === "string" ? (
            <Field key={field} label={field} required>
              <Input value={values[index]} onChange={(event) => set(index, event.target.value)} />
            </Field>
          ) : (
            <Field key={field.label} label={field.label} required>
              <Select value={values[index]} onChange={(event) => set(index, event.target.value)}>
                <option value="">Choose one</option>
                {field.options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </Select>
            </Field>
          ),
        )}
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
    window: "Dec 21, 2026 · 4:00 PM–4:15 PM",
    learner: "Maya Morgan",
    state: "Booked",
  },
];

function forms(book: (values: string[]) => void, booked?: boolean): ConferencesPageForms {
  return {
    availableSlots: <ExampleForm fields={[child]} submitLabel="Find times" />,
    book: (
      <ExampleForm
        fields={[time, child]}
        submitLabel="Book"
        onSubmit={book}
        result={booked ? <Notice tone="success">Changes saved.</Notice> : undefined}
      />
    ),
    reschedule: <ExampleForm fields={[booking, { ...time, label: "New time" }]} submitLabel="Change time" />,
    cancel: <ExampleForm fields={[booking]} submitLabel="Cancel conference" />,
    createSeries: <ExampleForm fields={["Name"]} submitLabel="Create draft" />,
    publishSeries: <ExampleForm fields={[series]} submitLabel="Open for booking" />,
    createSlot: <ExampleForm fields={[series, calendar, "Title"]} submitLabel="Add time" />,
    officeHours: <ExampleForm fields={[series, calendar, "Title"]} submitLabel="Add weekly times" />,
    prepare: <ExampleForm fields={[booking, "Preparation note"]} submitLabel="Save note" />,
    complete: <ExampleForm fields={[booking, "What was discussed"]} submitLabel="Save" />,
    readNotes: <ExampleForm fields={[booking]} submitLabel="Read notes" />,
  };
}

function Example() {
  const [bookings, setBookings] = useState(initialBookings);
  const [booked, setBooked] = useState(false);
  return (
    <ConferencesPage
      series={{ kind: "ready" }}
      seriesItems={[{ id: "series-1", title: "Fall conferences", state: "Published", slotCount: 24 }]}
      bookings={{ kind: "ready" }}
      bookingItems={bookings}
      forms={forms(([slot, learner]) => {
        setBookings([
          ...bookings,
          {
            id: "booking-" + (bookings.length + 1),
            title: "Fall conferences · Room 14",
            window: slot?.split(", Room")[0] ?? "",
            learner: learner ?? "",
            state: "Booked",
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
    const book = within(canvas.getByRole("region", { name: "Book a conference" }));
    await userEvent.selectOptions(book.getByRole("combobox", { name: /^Time/ }), time.options[0]!);
    await userEvent.selectOptions(book.getByRole("combobox", { name: /^Child/ }), "Leo Morgan");
    await userEvent.click(book.getByRole("button", { name: "Book" }));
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
      series={{ kind: "error", message: "Choose a workspace first." }}
      seriesItems={[]}
      onRetrySeries={() => {}}
      bookings={{ kind: "loading", message: "Loading conference bookings." }}
      bookingItems={[]}
      forms={forms(() => {})}
    />
  ),
};
