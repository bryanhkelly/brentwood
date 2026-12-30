import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  Field,
  Notice,
  OnlineMeetingPanel,
  OnlineMeetingParticipantList,
  OnlineMeetingRecordingList,
  OnlineMeetingSettings,
  Select,
  Stack,
  Surface,
  Typography,
  type OnlineMeetingMode,
  type OnlineMeetingParticipant,
  type OnlineMeetingParticipantDecision,
  type OnlineMeetingRecording,
  type OnlineMeetingRecordingMode,
} from "../../index";
import { deferredContentLoaded } from "../../testing/deferred-content";

const meta = {
  title: "07 Product pages/Shared/Online meeting",
  parameters: { layout: "padded" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Stands in for the live room, which the application supplies. */
function FictionalRoom() {
  return (
    <Surface>
      <Typography>Ana Reyes (presenting) · Marcus Hill · You</Typography>
    </Surface>
  );
}

const people: OnlineMeetingParticipant[] = [
  {
    personId: "p1",
    displayName: "Ana Reyes",
    invited: true,
    registrationId: null,
    registrationState: null,
    admission: "admitted",
    presenter: true,
    joined: true,
    connected: true,
    connectedSeconds: 1500,
  },
  {
    personId: "p2",
    displayName: "Marcus Hill",
    invited: false,
    registrationId: "r2",
    registrationState: "registered",
    admission: "admitted",
    presenter: false,
    joined: true,
    connected: true,
    connectedSeconds: 1260,
  },
  {
    personId: "p3",
    displayName: "Lena Ortiz",
    invited: false,
    registrationId: "r3",
    registrationState: "registered",
    admission: "waiting",
    presenter: false,
    joined: false,
    connected: false,
    connectedSeconds: 0,
  },
  {
    personId: "p4",
    displayName: "Tom Becker",
    invited: false,
    registrationId: "r4",
    registrationState: "attended",
    admission: "removed",
    presenter: false,
    joined: true,
    connected: false,
    connectedSeconds: 60,
  },
];

const recordings: OnlineMeetingRecording[] = [
  {
    recordingId: "rec2",
    state: "recording",
    requestedLabel: "Jan 14, 2027 · 7:05 PM",
    startedBy: "Ana Reyes",
    durationMs: null,
    keptUntilLabel: null,
    failure: null,
    mode: "host",
    recorded: "Ana Reyes",
  },
  {
    recordingId: "rec1",
    state: "available",
    requestedLabel: "Jan 7, 2027 · 7:02 PM",
    startedBy: "Ana Reyes",
    durationMs: 3_420_000,
    keptUntilLabel: "Apr 7, 2027",
    failure: null,
    mode: "room",
    recorded: null,
  },
  {
    recordingId: "rec0",
    state: "failed",
    requestedLabel: "Dec 31, 2026 · 7:00 PM",
    startedBy: "Marcus Hill",
    durationMs: null,
    keptUntilLabel: null,
    failure: "The recording service did not start.",
    mode: "room",
    recorded: null,
  },
];

/** Applies organizer decisions to fictional local state. */
function usePeople() {
  const [list, setList] = useState(people);
  const update = (personId: string, change: Partial<OnlineMeetingParticipant>) =>
    setList((current) => current.map((person) => (person.personId === personId ? { ...person, ...change } : person)));
  return {
    list,
    decide: (personId: string, decision: OnlineMeetingParticipantDecision) =>
      update(personId, { admission: decision.state, presenter: decision.presenter }),
    attendance: (registrationId: string, state: "registered" | "attended" | "no_show") =>
      setList((current) =>
        current.map((person) =>
          person.registrationId === registrationId ? { ...person, registrationState: state } : person,
        ),
      ),
  };
}

/** Nothing set up yet; the organizer is offered to set it up on the settings tab. */
export const NoMeeting: Story = {
  render: () => <OnlineMeetingPanel meeting={{ kind: "none" }} onSetUp={fn()} />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByText("This event has no online meeting.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Set up online meeting" })).toBeEnabled();
  },
};

/** A meeting on another video service opens in a new tab. */
export const LinkToAnotherService: Story = {
  render: () => <OnlineMeetingPanel meeting={{ kind: "link", url: "https://video.example.com/j/482" }} />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const link = within(canvasElement).getByRole("link", { name: "Join meeting" });
    await expect(link).toHaveAttribute("href", "https://video.example.com/j/482");
    await expect(link).toHaveAttribute("target", "_blank");
  },
};

/** Inside the Becomuna room while it is recorded: the notice comes before the room. */
export const BecomunaRoomRecorded: Story = {
  render: () => <OnlineMeetingPanel meeting={{ kind: "room" }} room={<FictionalRoom />} recording={{ mode: "room" }} />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/This meeting is being recorded/)).toBeVisible();
    await expect(canvas.getByText(/Ana Reyes \(presenting\)/)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /Record/ })).not.toBeInTheDocument();
  },
};

/** Only the host is recorded: nobody else is, and the notice says so. */
export const HostOnlyRecorded: Story = {
  render: () => (
    <OnlineMeetingPanel
      meeting={{ kind: "room" }}
      room={<FictionalRoom />}
      recording={{ mode: "host", host: "Ana Reyes" }}
    />
  ),
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Ana Reyes, the host, is being recorded/)).toBeVisible();
    await expect(canvas.getByText(/Nobody else is recorded/)).toBeVisible();
  },
};

/** An organizer in the room records and stops recording from the overview. */
export const OrganizerRecords: Story = {
  render: function Render() {
    const [mode, setMode] = useState<OnlineMeetingRecordingMode | null>(null);
    return (
      <OnlineMeetingPanel
        meeting={{ kind: "room" }}
        room={<FictionalRoom />}
        recording={mode ? { mode, host: "Ana Reyes" } : null}
        recordingControl={{
          recording: mode !== null,
          onStart: setMode,
          onStop: () => setMode(null),
          host: "Ana Reyes",
          recordsSelf: true,
          canRecordMeeting: true,
        }}
      />
    );
  },
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Record only me" }));
    await expect(canvas.getByText(/Ana Reyes, the host, is being recorded/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Stop recording" }));
    await userEvent.click(canvas.getByRole("button", { name: "Record whole meeting" }));
    await expect(canvas.getByText(/This meeting is being recorded/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Stop recording" }));
    await expect(canvas.queryByText(/being recorded/)).not.toBeInTheDocument();
  },
};

/** Every reason someone outside the room waits, with Ask to join where it applies. */
export const WaitingRoom: Story = {
  render: function Render() {
    const [asked, setAsked] = useState(false);
    return (
      <Stack>
        <OnlineMeetingPanel
          title="Asking to join"
          meeting={{ kind: "waiting", reason: asked ? "waiting" : "admission-required" }}
          {...(asked ? {} : { onAskToJoin: () => setAsked(true) })}
        />
        <OnlineMeetingPanel title="Before it opens" meeting={{ kind: "waiting", reason: "opens-later" }} />
        <OnlineMeetingPanel title="Not let in" meeting={{ kind: "waiting", reason: "denied" }} />
        <OnlineMeetingPanel
          title="Removed"
          meeting={{ kind: "waiting", reason: "removed" }}
          recording={{ mode: "room" }}
        />
        <OnlineMeetingPanel title="Ended" meeting={{ kind: "waiting", reason: "ended" }} />
      </Stack>
    );
  },
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Online video opens 15 minutes before the event starts.")).toBeVisible();
    await expect(canvas.getByText("An organizer removed you from this meeting.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Ask to join" }));
    await expect(canvas.getByText("You are in the waiting room. An organizer will let you in.")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Ask to join" })).not.toBeInTheDocument();
  },
};

/** An appointment's owner keeps the meeting's setup in the panel itself. */
export const AppointmentOwner: Story = {
  render: function Render() {
    const [added, setAdded] = useState(false);
    return (
      <OnlineMeetingPanel
        title="Online video"
        description="Video hosted by Becomuna. Invitees who have not declined join from 15 minutes before it starts."
        meeting={added ? { kind: "room" } : { kind: "none" }}
        room={<FictionalRoom />}
        onAdd={() => setAdded(true)}
        onRemove={() => setAdded(false)}
        notice={added ? <Notice tone="success">The online video change was saved.</Notice> : null}
      />
    );
  },
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Add online video" }));
    await expect(canvas.getByText("The online video change was saved.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove online video" }));
    await expect(canvas.getByRole("button", { name: "Add online video" })).toBeVisible();
  },
};

/** Choosing a link checks the address before it can be saved. */
export const SettingsLinkToAnotherService: Story = {
  render: function Render() {
    const [saved, setSaved] = useState<{ mode: OnlineMeetingMode; url: string }>({ mode: "none", url: "" });
    return (
      <OnlineMeetingSettings
        mode={saved.mode}
        linkUrl={saved.url}
        nativeVideo="organization-off"
        canEditLink
        audience="Invited and registered people"
        onSave={(mode, url) => setSaved({ mode, url: url ?? "" })}
        notice={saved.mode === "link" ? <Notice tone="success">The online meeting change was saved.</Notice> : null}
      />
    );
  },
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("option", { name: "Becomuna video" })).toBeDisabled();
    await expect(canvas.getByText(/Becomuna video is off for this organization/)).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Online meeting" }), "link");
    const address = canvas.getByRole("textbox", { name: "Meeting address" });
    await userEvent.type(address, "video.example.com/j/482");
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(canvas.getByText("Enter an address that starts with https://")).toBeVisible();
    await expect(address).toHaveFocus();
    await expect(canvas.queryByText("The online meeting change was saved.")).not.toBeInTheDocument();
    await userEvent.clear(address);
    await userEvent.type(address, "https://video.example.com/j/482");
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(canvas.getByText("The online meeting change was saved.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Save" })).toBeDisabled();
  },
};

/** A meeting from a connected service cannot also have Becomuna video. */
export const SettingsConnectedService: Story = {
  render: () => (
    <OnlineMeetingSettings
      mode="none"
      nativeVideo="connected-service"
      canEditLink={false}
      audience="Invited and registered people"
      onSave={fn()}
    />
  ),
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/meeting from a connected service/)).toBeVisible();
    await expect(canvas.getByRole("option", { name: "Becomuna video" })).toBeDisabled();
    await expect(canvas.getByRole("option", { name: "Link to another video service" })).toBeDisabled();
  },
};

/** Becomuna video in use: waiting room, recording, the recordings and the people in the meeting. */
export const SettingsBecomunaVideo: Story = {
  render: function Render() {
    const [waiting, setWaiting] = useState(true);
    const [recording, setRecording] = useState(true);
    const crowd = usePeople();
    const download = fn();
    return (
      <OnlineMeetingSettings
        mode="native"
        nativeVideo="available"
        canEditLink
        audience="People of the organization, invited and registered people"
        onSave={fn()}
        meetingHost={
          <Field
            label="Meeting host"
            description="Runs the meeting like an organizer; a host-only recording records them."
          >
            <Select defaultValue="ana">
              <option value="ana">Ana Reyes</option>
              <option value="marcus">Marcus Hill</option>
            </Select>
          </Field>
        }
        waitingRoom={{ required: waiting, onChange: setWaiting }}
        recording={recording ? { mode: "room" } : null}
        recordingControl={{
          recording,
          onStart: () => setRecording(true),
          onStop: () => setRecording(false),
          host: "Ana Reyes",
          canRecordMeeting: true,
        }}
        recordings={<OnlineMeetingRecordingList recordings={recordings} onDownload={download} />}
        participants={
          <OnlineMeetingParticipantList
            participants={crowd.list}
            onDecide={crowd.decide}
            onMute={fn()}
            onAttendance={crowd.attendance}
          />
        }
      />
    );
  },
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Becomuna video" })).toBeVisible();
    await expect(canvas.getByRole("combobox", { name: "Meeting host" })).toHaveValue("ana");
    await expect(canvas.getByRole("switch", { name: "Waiting room" })).toBeChecked();
    await expect(canvas.getByText(/This meeting is being recorded/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Stop recording" }));
    await expect(canvas.getByRole("button", { name: "Record only Ana Reyes" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Record whole meeting" })).toBeVisible();
    await expect(canvas.getByText(/Only Ana Reyes · Started by Ana Reyes/)).toBeVisible();
    await expect(canvas.getByText(/Whole meeting · Started by Ana Reyes · 57 minutes/)).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Recordings" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Download" })).toBeEnabled();
    await expect(canvas.getByText(/The recording service did not start/)).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "People in the meeting" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Let in" }));
    await expect(canvas.queryByText("Waiting")).not.toBeInTheDocument();
    await expect(canvas.getByText("Removed")).toBeVisible();
  },
};

/** Nobody yet and nothing recorded. */
export const SettingsEmpty: Story = {
  render: () => (
    <OnlineMeetingSettings
      mode="native"
      nativeVideo="available"
      canEditLink
      audience="Invited and registered people"
      onSave={fn()}
      waitingRoom={{ required: false, onChange: fn() }}
      recordingControl={{ recording: false, onStart: fn(), onStop: fn() }}
      recordings={<OnlineMeetingRecordingList recordings={[]} onDownload={fn()} />}
      participants={<OnlineMeetingParticipantList participants={[]} onDecide={fn()} onMute={fn()} />}
    />
  ),
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByText("This meeting has not been recorded.")).toBeVisible();
    await expect(canvas.getByText("Nobody has joined or asked to join yet.")).toBeVisible();
  },
};
