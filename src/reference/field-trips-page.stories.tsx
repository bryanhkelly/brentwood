import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  FieldTripsPage,
  type FieldTripAttendance,
  type FieldTripDetail,
  type FieldTripInviteDraft,
  type FieldTripProposalDraft,
  type FieldTripRow,
  type PageCommandState,
} from "../index";
import { useExampleOperationForm } from "./fixtures/operation-form-example";

const meta = {
  title: "07 Product pages/Administration/Field trips",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <FieldTripsPage
      site="Example site"
      destination="Community science museum"
      approved={flag}
      consent="Not collected"
      onApprove={() => setFlag(true)}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };

type LocalTrip = FieldTripRow & {
  permissionText: string;
  canAuthorize: boolean;
  canComplete: boolean;
  participants: FieldTripDetail["participants"];
};

const emptyProposal: FieldTripProposalDraft = {
  title: "",
  destination: "",
  startsAt: "2027-04-12T09:00",
  endsAt: "2027-04-12T14:00",
  permissionText: "",
  permissionVersion: "2027.1",
};

const emptyInvite: FieldTripInviteDraft = { enrollmentId: "" };

const seeded: LocalTrip[] = [
  {
    id: "museum",
    title: "Science museum visit",
    destination: "Community science museum",
    state: "Planned",
    window: "Apr 12, 2027, 9:00 AM to 2:00 PM",
    invited: "2",
    confirmed: "0",
    permissionText: "Guardians confirm travel, supervision and emergency contact for this visit.",
    canAuthorize: true,
    canComplete: false,
    participants: [
      { id: "maya", name: "Maya Ortiz", state: "Invited", canDecide: true, canRecordAttendance: false },
      { id: "leo", name: "Leo Ortiz", state: "Invited", canDecide: true, canRecordAttendance: false },
    ],
  },
  {
    id: "farm",
    title: "Working farm morning",
    destination: "Riverbend farm",
    state: "Authorized",
    window: "May 3, 2027, 8:30 AM to 12:00 PM",
    invited: "1",
    confirmed: "1",
    permissionText: "Guardians confirm outdoor activity and closed-toe shoes.",
    canAuthorize: false,
    canComplete: true,
    participants: [
      { id: "maya-farm", name: "Maya Ortiz", state: "Confirmed", canDecide: false, canRecordAttendance: true },
    ],
  },
];

function Workspace({ guardian = false }: { guardian?: boolean }) {
  const [trips, setTrips] = useState(seeded);
  const [selectedId, setSelectedId] = useState<string | undefined>("museum");
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const selected = trips.find((trip) => trip.id === selectedId);
  const proposeForm = useExampleOperationForm(emptyProposal, {
    required: ["title", "destination", "startsAt", "endsAt", "permissionText", "permissionVersion"],
    accepted: "Field trip proposed.",
    onSubmit: (draft) => {
      const id = draft.title.trim().toLowerCase().replaceAll(" ", "-") || "proposed";
      setTrips((current) => [
        ...current,
        {
          id,
          title: draft.title,
          destination: draft.destination,
          state: "Planned",
          window: draft.startsAt.replace("T", " ") + " to " + draft.endsAt.replace("T", " "),
          invited: "0",
          confirmed: "0",
          permissionText: draft.permissionText,
          canAuthorize: true,
          canComplete: false,
          participants: [],
        },
      ]);
      setSelectedId(id);
    },
  });
  const inviteForm = useExampleOperationForm(emptyInvite, {
    required: ["enrollmentId"],
    accepted: "Enrollment invited.",
    onSubmit: (draft) => {
      if (!selectedId) return "Select a field trip first.";
      setTrips((current) =>
        current.map((trip) =>
          trip.id === selectedId
            ? {
                ...trip,
                invited: String(Number(trip.invited) + 1),
                participants: [
                  ...trip.participants,
                  {
                    id: draft.enrollmentId,
                    name: "Invited learner",
                    state: "Invited",
                    canDecide: guardian,
                    canRecordAttendance: !guardian && trip.state === "Authorized",
                  },
                ],
              }
            : trip,
        ),
      );
    },
  });
  const updateSelected = (change: (trip: LocalTrip) => LocalTrip, detail: string) => {
    if (!selectedId) return;
    setTrips((current) => current.map((trip) => (trip.id === selectedId ? change(trip) : trip)));
    setCommand({ kind: "accepted", detail });
  };
  return (
    <FieldTripsPage
      workspace={{
        trips: { kind: "ready", isEmpty: trips.length === 0 },
        items: trips,
        selectedId,
        onSelect: setSelectedId,
        selected: selected
          ? {
              id: selected.id,
              title: selected.title,
              destination: selected.destination,
              state: selected.state,
              window: selected.window,
              permissionText: selected.permissionText,
              participants: selected.participants.map((participant) => ({
                ...participant,
                canDecide: guardian ? participant.canDecide : false,
                canRecordAttendance: guardian ? false : participant.canRecordAttendance,
              })),
              canAuthorize: !guardian && selected.canAuthorize,
              canComplete: !guardian && selected.canComplete,
            }
          : undefined,
        command,
        proposeForm: guardian ? undefined : proposeForm,
        inviteForm: guardian ? undefined : inviteForm,
        inviteOptions: [{ value: "noor", label: "Noor Haddad, Grade 5" }],
        onAuthorize: (id) =>
          updateSelected(
            (trip) =>
              trip.id === id ? { ...trip, state: "Authorized", canAuthorize: false, canComplete: true } : trip,
            "Field trip authorized.",
          ),
        onRecordAttendance: (participantId, attendance: FieldTripAttendance) =>
          updateSelected(
            (trip) => ({
              ...trip,
              participants: trip.participants.map((participant) =>
                participant.id === participantId
                  ? {
                      ...participant,
                      state: attendance === "present" ? "Attended" : attendance === "absent" ? "Absent" : "Excused",
                    }
                  : participant,
              ),
            }),
            "Attendance recorded.",
          ),
        onComplete: (id) =>
          updateSelected(
            (trip) => (trip.id === id ? { ...trip, state: "Completed", canComplete: false } : trip),
            "Field trip completed.",
          ),
        onSignPermission: (participantId) =>
          updateSelected(
            (trip) => ({
              ...trip,
              confirmed: String(Number(trip.confirmed) + 1),
              participants: trip.participants.map((participant) =>
                participant.id === participantId
                  ? { ...participant, state: "Confirmed", canDecide: false }
                  : participant,
              ),
            }),
            "Permission signed.",
          ),
        onDeclinePermission: (participantId) =>
          updateSelected(
            (trip) => ({
              ...trip,
              participants: trip.participants.map((participant) =>
                participant.id === participantId
                  ? { ...participant, state: "Declined", canDecide: false }
                  : participant,
              ),
            }),
            "Permission declined.",
          ),
      }}
    />
  );
}

export const Interactive: Story = {
  render: () => <Workspace />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Field trips" })).toBeVisible();
    const trips = within(canvas.getByRole("table", { name: "Field trips" }));
    await expect(trips.getByText("Science museum visit")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Authorize trip" }));
    await expect(canvas.getByText("Field trip authorized.")).toBeVisible();
    await userEvent.type(canvas.getByLabelText(/^Title/), "Harbor walk");
    await userEvent.type(canvas.getByLabelText(/^Destination/), "Harbor overlook");
    await userEvent.type(canvas.getByLabelText(/^Permission text/), "Guardians confirm the walking route.");
    await userEvent.click(canvas.getByRole("button", { name: "Propose trip" }));
    await expect(canvas.getByText("Field trip proposed.")).toBeVisible();
    await expect(within(canvas.getByRole("table", { name: "Field trips" })).getByText("Harbor walk")).toBeVisible();
  },
};

export const GuardianPermission: Story = {
  render: () => <Workspace guardian />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Sign permission for Maya Ortiz" }));
    await expect(canvas.getByText("Permission signed.")).toBeVisible();
    const participants = within(canvas.getByRole("table", { name: "Participants" }));
    await expect(participants.getByText("Confirmed")).toBeVisible();
  },
};

export const Empty: Story = {
  render: () => (
    <FieldTripsPage
      workspace={{
        trips: { kind: "ready", isEmpty: true },
        items: [],
        onSelect: () => {},
        command: { kind: "idle" },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No field trips yet")).toBeVisible();
  },
};
