import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Field,
  Input,
  PersonalCalendarNewPage,
  type NewPersonalAppointmentDraft,
  type PageCommandState,
  type PersonalCalendarNewPageProps,
} from "../index";

const meta = {
  title: "07 Product pages/Shared/New appointment",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const empty: NewPersonalAppointmentDraft = {
  title: "",
  start: "2026-12-21T15:00",
  end: "2026-12-21T16:00",
  repeat: "none",
  interval: "1",
  count: "10",
};

const invitees = (
  <Field label="Invitees" description="Search by name. Invitees see the organizer and themselves, not each other.">
    <Input placeholder="Search people by name" />
  </Field>
);

function Example(overrides: Partial<PersonalCalendarNewPageProps>) {
  const [draft, setDraft] = useState(empty);
  const [add, setAdd] = useState<PageCommandState>({ kind: "idle" });
  return (
    <PersonalCalendarNewPage
      calendarHref="#calendar"
      timezone="America/New_York"
      personalContext
      hasOperation
      invitees={invitees}
      draft={draft}
      onDraftChange={(next) => {
        setDraft(next);
        setAdd({ kind: "idle" });
      }}
      dirty={add.kind !== "accepted" && JSON.stringify(draft) !== JSON.stringify(empty)}
      add={add}
      onAdd={() =>
        setAdd(
          draft.repeat !== "none" && Number(draft.count) > 52
            ? { kind: "failed", detail: "Changes were not saved. Enter a whole number from 2 to 52." }
            : { kind: "accepted", detail: "Appointment added." },
        )
      }
      {...overrides}
    />
  );
}

export const Default: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: /Title/ }), "Study session");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Repeats" }), "weekly");
    await userEvent.clear(canvas.getByRole("spinbutton", { name: /Number of appointments/ }));
    await userEvent.type(canvas.getByRole("spinbutton", { name: /Number of appointments/ }), "60");
    await userEvent.click(canvas.getByRole("button", { name: "Add appointment" }));
    await expect(await canvas.findByText(/Enter a whole number from 2 to 52/)).toBeVisible();
    await userEvent.clear(canvas.getByRole("spinbutton", { name: /Number of appointments/ }));
    await userEvent.type(canvas.getByRole("spinbutton", { name: /Number of appointments/ }), "6");
    await userEvent.click(canvas.getByRole("button", { name: "Add appointment" }));
    await expect(await canvas.findByText("Appointment added.")).toBeVisible();
  },
};

export const NoOperation: Story = {
  render: () => <Example hasOperation={false} />,
};

export const OtherAccountContext: Story = {
  render: () => <Example personalContext={false} />,
};

export const Saving: Story = {
  render: () => <Example add={{ kind: "pending" }} />,
};
