import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  Panel,
  PersonalCalendarEventPage,
  type PageCommandState,
  type PersonalAppointment,
  type PersonalAppointmentDraft,
  type PersonalAppointmentResponse,
  type PersonalCalendarEventPageProps,
} from "../index";

const meta = {
  title: "07 Product pages/Shared/Appointment",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const appointment: PersonalAppointment = {
  title: "Advising check-in",
  statusLabel: "scheduled",
  organizationName: "Northside Learning Center",
  organizationHref: "#organization",
  startsAt: "2026-12-21T18:30:00Z",
  startsLabel: "Monday, December 21, 2026 at 1:30 PM",
  endsAt: "2026-12-21T19:00:00Z",
  endsLabel: "Monday, December 21, 2026 at 2:00 PM",
  timezone: "America/New_York",
  repeatsLabel: "Weekly, 6 appointments",
  yourResponseLabel: "Accepted",
  participants: [
    { id: "p1", name: "Jordan Lee", role: "organizer", responseLabel: "Accepted" },
    {
      id: "p2",
      name: "Sam Rivera",
      role: "invitee",
      responseLabel: "Tentative",
      respondedAt: "2026-12-16T14:00:00Z",
      respondedLabel: "Dec 16, 2026, 9:00 AM",
    },
  ],
};

const meetingLink = (
  <Panel title="Meeting link">
    <div>
      <Button asChild variant="secondary">
        <a href="#meeting">Join meeting</a>
      </Button>
    </div>
  </Panel>
);

function Example({
  organizer,
  overrides = {},
}: {
  organizer: boolean;
  overrides?: Partial<PersonalCalendarEventPageProps>;
}) {
  const [event, setEvent] = useState<PersonalAppointment>(
    organizer ? appointment : { ...appointment, yourResponseLabel: "Invited" },
  );
  const [response, setResponse] = useState<PersonalAppointmentResponse | "invited">("invited");
  const [draft, setDraft] = useState<PersonalAppointmentDraft>({
    title: appointment.title,
    start: "2026-12-21T13:30",
    end: "2026-12-21T14:00",
    scope: "this",
  });
  const [reply, setReply] = useState<PageCommandState>({ kind: "idle" });
  const [change, setChange] = useState<PageCommandState>({ kind: "idle" });
  const [cancellation, setCancellation] = useState<PageCommandState>({ kind: "idle" });
  const [seriesCancellation, setSeriesCancellation] = useState<PageCommandState>({ kind: "idle" });
  const open = event.statusLabel === "scheduled";
  return (
    <PersonalCalendarEventPage
      calendarHref="#calendar"
      personalContext
      appointment={{ kind: "ready" }}
      event={event}
      open={open}
      onAddToCalendar={() => {}}
      meetingLink={meetingLink}
      canReply={!organizer && open}
      currentResponse={response}
      reply={reply}
      onReply={(value) => {
        setResponse(value);
        setEvent({ ...event, yourResponseLabel: value[0]!.toUpperCase() + value.slice(1) });
        setReply({ kind: "accepted", detail: "Response saved." });
      }}
      canManage={organizer && open}
      followingCount={6}
      draft={draft}
      onDraftChange={setDraft}
      dirty={draft.title !== event.title}
      change={change}
      onSaveChange={() => {
        setEvent({ ...event, title: draft.title });
        setChange({ kind: "accepted", detail: "Appointment updated." });
      }}
      cancellation={cancellation}
      onCancel={() => {
        setEvent({ ...event, statusLabel: "cancelled" });
        setCancellation({ kind: "accepted", detail: "Appointment cancelled." });
      }}
      seriesCancellation={seriesCancellation}
      onCancelFollowing={() => setSeriesCancellation({ kind: "failed", detail: "Changes were not saved. Try again." })}
      {...overrides}
    />
  );
}

export const Organizer: Story = {
  render: () => <Example organizer />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const title = canvas.getByRole("textbox", { name: /Title/ });
    await userEvent.clear(title);
    await userEvent.type(title, "Advising follow-up");
    await userEvent.click(canvas.getByRole("button", { name: "Save changes" }));
    await expect(canvas.getByText("Appointment updated.")).toBeVisible();
    await expect(canvas.getByRole("heading", { level: 1, name: "Advising follow-up" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel appointment" }));
    const dialog = within(canvas.getByRole("dialog", { name: "Cancel this appointment?" }));
    await userEvent.click(dialog.getByRole("button", { name: "Cancel appointment" }));
    await expect(canvas.queryByRole("button", { name: "Add to calendar" })).not.toBeInTheDocument();
  },
};

/** An appointment of the person's own, related to a program and to no organization record. */
export const RelatedToProgram: Story = {
  render: () => (
    <Example
      organizer
      overrides={{
        event: {
          ...appointment,
          organizationName: undefined,
          organizationHref: undefined,
          related: { kindLabel: "Program", label: "Community Reading" },
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Community Reading")).toBeVisible();
    await expect(canvas.queryByText("Organization")).not.toBeInTheDocument();
  },
};

export const Invitee: Story = {
  render: () => <Example organizer={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Accept" }));
    await expect(canvas.getByRole("button", { name: "Accept" })).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByText("Response saved.")).toBeVisible();
  },
};

export const OtherAccountContext: Story = {
  render: () => <Example organizer overrides={{ personalContext: false }} />,
};

export const Loading: Story = {
  render: () => (
    <Example
      organizer
      overrides={{ appointment: { kind: "loading", message: "Loading this appointment." }, event: undefined }}
    />
  ),
};

export const Unavailable: Story = {
  render: () => <Example organizer overrides={{ event: undefined }} />,
};
