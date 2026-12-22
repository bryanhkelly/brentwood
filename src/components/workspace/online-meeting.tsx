import { useId, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Switch } from "../ui/choice";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { Typography } from "../ui/typography";
import { useFormValidation } from "./form";
import { Notice } from "./notice";
import { RecordList, RecordRow } from "./record-list";
import { Panel, StatusBadge } from "./workspace-panel";

/** How people join a meeting online: not at all, Becomuna video, or a link to another video service. */
export type OnlineMeetingMode = "none" | "native" | "link";

/**
 * Why someone outside the Becomuna room cannot join yet. The caller decides it from the meeting's
 * times and the person's admission; Brentwood only words it.
 */
export type OnlineMeetingWaitReason = "opens-later" | "ended" | "admission-required" | "waiting" | "denied" | "removed";

/** What the viewer of the meeting gets, as the caller's authorization and schedule decide it. */
export type OnlineMeetingView =
  | { kind: "none" }
  | { kind: "link"; url: string }
  | { kind: "room" }
  | { kind: "waiting"; reason: OnlineMeetingWaitReason };

/** An organizer's Record or Stop recording command. Omit it for everyone who cannot record. */
export type OnlineMeetingRecordingControl = {
  /** The meeting is being recorded now. */
  recording: boolean;
  onStart: () => void;
  onStop: () => void;
  /** The recording command alone is in progress; defaults to the surrounding `pending`. */
  pending?: boolean;
};

/** The waiting room setting, for organizers of a meeting that may have one. */
export type OnlineMeetingWaitingRoom = {
  required: boolean;
  onChange: (required: boolean) => void;
};

const waitMessages: Record<OnlineMeetingWaitReason, string> = {
  "opens-later": "Online video opens 15 minutes before the event starts.",
  ended: "This event has ended.",
  "admission-required": "An organizer lets people in to this meeting.",
  waiting: "You are in the waiting room. An organizer will let you in.",
  denied: "An organizer did not let you into this meeting.",
  removed: "An organizer removed you from this meeting.",
};

/** Told to everyone who may join while the meeting is recorded. */
export function OnlineMeetingRecordingNotice() {
  return (
    <Notice tone="attention">
      This meeting is being recorded. Organizers can see the recording. By joining or staying, you agree to be recorded.
    </Notice>
  );
}

function RecordingCommand({ control, pending }: { control: OnlineMeetingRecordingControl; pending: boolean }) {
  const busy = control.pending ?? pending;
  return (
    <Button
      type="button"
      variant="outline"
      loading={busy}
      disabled={busy}
      onClick={control.recording ? control.onStop : control.onStart}
    >
      {control.recording ? "Stop recording" : "Record"}
    </Button>
  );
}

function WaitingRoomField({ waitingRoom, pending }: { waitingRoom: OnlineMeetingWaitingRoom; pending: boolean }) {
  return (
    <Field label="Waiting room" description="People wait until an organizer lets them in.">
      <Switch
        checked={waitingRoom.required}
        disabled={pending}
        onChange={(event) => waitingRoom.onChange(event.target.checked)}
      />
    </Field>
  );
}

/** The recording notice, the organizer's command and its outcome. */
function RecordingRegion({
  recording,
  control,
  pending,
  notice,
}: {
  recording: boolean;
  control: OnlineMeetingRecordingControl | undefined;
  pending: boolean;
  notice: ReactNode;
}) {
  if (!recording && !control && !notice) return null;
  return (
    <>
      {recording ? <OnlineMeetingRecordingNotice /> : null}
      {control ? (
        <Inline>
          <RecordingCommand control={control} pending={pending} />
        </Inline>
      ) : null}
      {notice}
    </>
  );
}

export type OnlineMeetingPanelProps = {
  meeting: OnlineMeetingView;
  /** Defaults to "Online meeting". */
  title?: string;
  description?: string;
  /** The live Becomuna room, owned by the application, shown when `meeting.kind` is `room`. */
  room?: ReactNode;
  /** The meeting is being recorded: everyone who may join is told. */
  recording?: boolean;
  recordingControl?: OnlineMeetingRecordingControl;
  /** The outcome of the last recording command. */
  recordingNotice?: ReactNode;
  /** A command is in progress; commands are disabled. */
  pending?: boolean;
  /** An organizer of a meeting with none is offered to set one up elsewhere, such as an Online tab. */
  onSetUp?: () => void;
  /** Someone waiting outside a meeting with a waiting room asks to be let in. */
  onAskToJoin?: () => void;
  /** Adds Becomuna video in place, where settings live in this panel. */
  onAdd?: () => void;
  /** Removes Becomuna video in place. */
  onRemove?: () => void;
  waitingRoom?: OnlineMeetingWaitingRoom;
  /** An `OnlineMeetingParticipantList` for organizers. */
  participants?: ReactNode;
  /** The outcome of the last meeting change. */
  notice?: ReactNode;
};

/**
 * One meeting as the people taking part see it: nothing yet, a Join meeting link to another
 * service, the Becomuna room, or why they wait, with the recording notice. Organizers may also get
 * its setup in place. The caller decides who sees what, and when, and supplies the live room.
 */
export function OnlineMeetingPanel({
  meeting,
  title = "Online meeting",
  description,
  room,
  recording = false,
  recordingControl,
  recordingNotice,
  pending = false,
  onSetUp,
  onAskToJoin,
  onAdd,
  onRemove,
  waitingRoom,
  participants,
  notice,
}: OnlineMeetingPanelProps) {
  const waitTone =
    meeting.kind === "waiting" && (meeting.reason === "denied" || meeting.reason === "removed") ? "attention" : "info";
  return (
    <Panel title={title} description={description}>
      <Stack>
        {meeting.kind === "none" && onSetUp ? <Typography>This event has no online meeting.</Typography> : null}
        {meeting.kind === "link" ? (
          <Inline>
            <Button asChild variant="secondary">
              <a href={meeting.url} target="_blank" rel="noopener noreferrer">
                Join meeting
              </a>
            </Button>
          </Inline>
        ) : null}
        {meeting.kind !== "none" && meeting.kind !== "link" ? (
          <RecordingRegion
            recording={recording}
            control={recordingControl}
            pending={pending}
            notice={recordingNotice}
          />
        ) : null}
        {meeting.kind === "room" ? room : null}
        {meeting.kind === "waiting" ? <Notice tone={waitTone}>{waitMessages[meeting.reason]}</Notice> : null}
        {meeting.kind === "waiting" && onAskToJoin ? (
          <Inline>
            <Button type="button" loading={pending} disabled={pending} onClick={onAskToJoin}>
              Ask to join
            </Button>
          </Inline>
        ) : null}
        {waitingRoom && meeting.kind !== "none" ? (
          <WaitingRoomField waitingRoom={waitingRoom} pending={pending} />
        ) : null}
        {meeting.kind !== "none" ? participants : null}
        {meeting.kind === "none" && (onSetUp || onAdd) ? (
          <Inline>
            {onSetUp ? (
              <Button type="button" variant="outline" onClick={onSetUp}>
                Set up online meeting
              </Button>
            ) : null}
            {onAdd ? (
              <Button type="button" variant="outline" loading={pending} disabled={pending} onClick={onAdd}>
                Add online video
              </Button>
            ) : null}
          </Inline>
        ) : null}
        {onRemove && meeting.kind !== "none" ? (
          <Inline>
            <Button type="button" variant="outline" loading={pending} disabled={pending} onClick={onRemove}>
              Remove online video
            </Button>
          </Inline>
        ) : null}
        {notice}
      </Stack>
    </Panel>
  );
}

/**
 * Whether Becomuna video can be chosen: it can, the organization has it off, or the meeting
 * comes from a connected service and cannot have both.
 */
export type OnlineMeetingNativeAvailability = "available" | "organization-off" | "connected-service";

export type OnlineMeetingSettingsProps = {
  /** The saved choice. */
  mode: OnlineMeetingMode;
  /** The saved meeting address, for a link. */
  linkUrl?: string;
  nativeVideo: OnlineMeetingNativeAvailability;
  /** The viewer may set a link to another service. */
  canEditLink: boolean;
  /** Who joins the Becomuna video, as organizers read it, such as "Invited and registered people". */
  audience: string;
  pending?: boolean;
  /** Saves the choice; `url` is the trimmed https address for a link. */
  onSave: (mode: OnlineMeetingMode, url?: string) => void;
  /** The outcome of the last change to how people join. */
  notice?: ReactNode;
  waitingRoom?: OnlineMeetingWaitingRoom;
  recording?: boolean;
  recordingControl?: OnlineMeetingRecordingControl;
  recordingNotice?: ReactNode;
  /** An `OnlineMeetingRecordingList`. */
  recordings?: ReactNode;
  /** An `OnlineMeetingParticipantList`. */
  participants?: ReactNode;
};

const httpsAddress = /^https:\/\/\S+$/;

/**
 * The organizer's settings for how people join a meeting online: Becomuna video, a link to another
 * video service, or neither; for Becomuna video, the waiting room, recording, the recordings and
 * the people in the meeting. The draft choice follows a saved change.
 */
export function OnlineMeetingSettings({
  mode,
  linkUrl = "",
  nativeVideo,
  canEditLink,
  audience,
  pending = false,
  onSave,
  notice,
  waitingRoom,
  recording = false,
  recordingControl,
  recordingNotice,
  recordings,
  participants,
}: OnlineMeetingSettingsProps) {
  const [choice, setChoice] = useState<OnlineMeetingMode>(mode);
  const [url, setUrl] = useState(linkUrl);
  const [seen, setSeen] = useState(`${mode}|${linkUrl}`);
  if (seen !== `${mode}|${linkUrl}`) {
    setSeen(`${mode}|${linkUrl}`);
    setChoice(mode);
    setUrl(linkUrl);
  }
  const nativeOffered = mode === "native" || nativeVideo === "available";
  const urlValid = httpsAddress.test(url.trim());
  const changed = choice !== mode || (choice === "link" && url.trim() !== linkUrl);
  const urlId = useId();
  const validation = useFormValidation(
    choice === "link" && !urlValid
      ? [{ id: urlId, label: "Meeting address", message: "Enter an address that starts with https://" }]
      : [],
  );
  const joinWindow = `${audience} join from 15 minutes before the event starts, until it ends.`;

  return (
    <Stack>
      <Panel
        title="How people join online"
        description="Choose one. People taking part see it on the event's overview."
      >
        <Stack>
          {nativeVideo === "connected-service" ? (
            <Notice tone="info">
              This event has a meeting from a connected service, so Becomuna video cannot be added.
            </Notice>
          ) : null}
          <Field
            label="Online meeting"
            description={
              nativeVideo === "organization-off" && !nativeOffered
                ? "Becomuna video is off for this organization. An organization manager turns it on in the organization's online video settings."
                : undefined
            }
          >
            <Select
              value={choice}
              disabled={pending}
              onChange={(event) => setChoice(event.target.value as OnlineMeetingMode)}
            >
              <option value="none">No online meeting</option>
              <option value="native" disabled={!nativeOffered}>
                Becomuna video
              </option>
              <option value="link" disabled={!canEditLink}>
                Link to another video service
              </option>
            </Select>
          </Field>
          {choice === "link" ? (
            <Field
              label="Meeting address"
              description="The https address from your video service. It is never put in calendar downloads."
              error={validation.error(urlId)}
            >
              <Input
                id={urlId}
                type="url"
                value={url}
                disabled={pending}
                onChange={(event) => setUrl(event.target.value)}
              />
            </Field>
          ) : null}
          {choice === "native" && mode !== "native" ? <Typography>{joinWindow}</Typography> : null}
          <Inline>
            <Button
              type="button"
              loading={pending}
              disabled={pending || !changed}
              onClick={() => {
                if (!validation.check()) return;
                validation.reset();
                onSave(choice, choice === "link" ? url.trim() : undefined);
              }}
            >
              Save
            </Button>
          </Inline>
          {notice}
        </Stack>
      </Panel>
      {mode === "native" ? (
        <Panel title="Becomuna video" description={`${joinWindow} Organizers present.`}>
          <Stack>
            {waitingRoom ? <WaitingRoomField waitingRoom={waitingRoom} pending={pending} /> : null}
            <RecordingRegion
              recording={recording}
              control={recordingControl}
              pending={pending}
              notice={recordingNotice}
            />
            {recordings}
            {participants}
          </Stack>
        </Panel>
      ) : null}
    </Stack>
  );
}

/** One person in a meeting, as the organizer's projection reports them. */
export type OnlineMeetingParticipant = {
  personId: string;
  displayName: string;
  invited: boolean;
  /** Present when the person registered; attendance commands act on it. */
  registrationId: string | null;
  registrationState: "registered" | "attended" | "cancelled" | "no_show" | null;
  admission: "waiting" | "admitted" | "denied" | "removed" | null;
  presenter: boolean;
  /** The person has joined at least once. */
  joined: boolean;
  connected: boolean;
  connectedSeconds: number;
};

/** An organizer's decision about one person. */
export type OnlineMeetingParticipantDecision = {
  state: "admitted" | "denied" | "removed";
  presenter: boolean;
};

const minutes = (seconds: number) => {
  const value = Math.round(seconds / 60);
  return value === 1 ? "1 minute" : `${value} minutes`;
};

const registrationLabels = { attended: "Attended", no_show: "No-show", registered: "Registered" } as const;

function participantDetail(person: OnlineMeetingParticipant) {
  const facts = [
    person.invited ? "Invited" : null,
    person.registrationState && person.registrationState !== "cancelled"
      ? registrationLabels[person.registrationState]
      : null,
    person.joined ? `In the meeting ${minutes(person.connectedSeconds)}` : null,
  ].filter(Boolean);
  return facts.length ? facts.join(" · ") : undefined;
}

function participantStatus(person: OnlineMeetingParticipant) {
  if (person.admission === "waiting") return <StatusBadge tone="attention">Waiting</StatusBadge>;
  if (person.admission === "removed") return <StatusBadge tone="danger">Removed</StatusBadge>;
  if (person.admission === "denied") return <StatusBadge tone="neutral">Not admitted</StatusBadge>;
  if (person.connected) {
    return <StatusBadge tone="success">{person.presenter ? "Speaking" : "Connected"}</StatusBadge>;
  }
  if (person.presenter) return <StatusBadge tone="info">Speaker</StatusBadge>;
  return undefined;
}

export type OnlineMeetingParticipantListProps = {
  participants: readonly OnlineMeetingParticipant[];
  pending?: boolean;
  onDecide: (personId: string, decision: OnlineMeetingParticipantDecision) => void;
  onMute: (personId: string) => void;
  /** Absent where the meeting has no registrations. */
  onAttendance?: (registrationId: string, state: "registered" | "attended" | "no_show") => void;
};

/**
 * The people in a meeting, for its organizers: who waits, who joined and for how long, with
 * admission, speaker, mute, removal and attendance commands. A join is not attendance; organizers
 * record it.
 */
export function OnlineMeetingParticipantList({
  participants,
  pending = false,
  onDecide,
  onMute,
  onAttendance,
}: OnlineMeetingParticipantListProps) {
  return (
    <RecordList
      label="People in the meeting"
      headingLevel="h3"
      presentation="plain"
      empty="Nobody has joined or asked to join yet."
    >
      {participants.map((person) => {
        const badge = participantStatus(person);
        const facts = participantDetail(person);
        const out = person.admission === "removed" || person.admission === "denied";
        const waiting = person.admission === "waiting";
        const registrationId = person.registrationState !== "cancelled" ? person.registrationId : null;
        const decide = (state: OnlineMeetingParticipantDecision["state"], presenter = false) =>
          onDecide(person.personId, { state, presenter });
        return (
          <RecordRow
            key={person.personId}
            title={person.displayName}
            detail={facts}
            status={badge}
            actions={
              <Inline>
                {waiting ? (
                  <>
                    <Button type="button" size="sm" disabled={pending} onClick={() => decide("admitted")}>
                      Let in
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={pending}
                      onClick={() => decide("denied")}
                    >
                      Decline
                    </Button>
                  </>
                ) : null}
                {!out && !waiting ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    onClick={() => decide("admitted", !person.presenter)}
                  >
                    {person.presenter ? "Stop speaking" : "Make speaker"}
                  </Button>
                ) : null}
                {person.connected ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    onClick={() => onMute(person.personId)}
                  >
                    Mute
                  </Button>
                ) : null}
                {!out ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={pending}
                    onClick={() => decide("removed")}
                  >
                    Remove
                  </Button>
                ) : null}
                {registrationId && onAttendance ? (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      variant={person.registrationState === "attended" ? "outline-selected" : "outline"}
                      disabled={pending}
                      onClick={() =>
                        onAttendance(
                          registrationId,
                          person.registrationState === "attended" ? "registered" : "attended",
                        )
                      }
                    >
                      Attended
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={person.registrationState === "no_show" ? "outline-selected" : "outline"}
                      disabled={pending}
                      onClick={() =>
                        onAttendance(registrationId, person.registrationState === "no_show" ? "registered" : "no_show")
                      }
                    >
                      No-show
                    </Button>
                  </>
                ) : null}
              </Inline>
            }
          />
        );
      })}
    </RecordList>
  );
}

/** One recording of a meeting; dates arrive formatted by the caller's date policy. */
export type OnlineMeetingRecording = {
  recordingId: string;
  state: "starting" | "recording" | "stopping" | "available" | "failed" | "expired";
  /** When it was requested, formatted. */
  requestedLabel: string;
  startedBy: string;
  durationMs: number | null;
  /** When an available file is deleted, formatted. */
  keptUntilLabel: string | null;
  failure: string | null;
};

const length = (ms: number | null) => {
  if (ms === null) return null;
  const value = Math.max(1, Math.round(ms / 60_000));
  return value === 1 ? "1 minute" : `${value} minutes`;
};

function recordingBadge(state: OnlineMeetingRecording["state"]) {
  switch (state) {
    case "starting":
    case "recording":
      return <StatusBadge tone="attention">Recording</StatusBadge>;
    case "stopping":
      return <StatusBadge tone="info">Saving</StatusBadge>;
    case "available":
      return <StatusBadge tone="success">Ready</StatusBadge>;
    case "failed":
      return <StatusBadge tone="danger">Failed</StatusBadge>;
    default:
      return <StatusBadge tone="neutral">Deleted</StatusBadge>;
  }
}

export type OnlineMeetingRecordingListProps = {
  recordings: readonly OnlineMeetingRecording[];
  pending?: boolean;
  onDownload: (recordingId: string) => void;
};

/** A meeting's recordings, for its organizers, with a download for each ready file. */
export function OnlineMeetingRecordingList({
  recordings,
  pending = false,
  onDownload,
}: OnlineMeetingRecordingListProps) {
  return (
    <RecordList label="Recordings" headingLevel="h3" presentation="plain" empty="This meeting has not been recorded.">
      {recordings.map((item) => {
        const facts = [
          `Started by ${item.startedBy}`,
          length(item.durationMs),
          item.state === "available" && item.keptUntilLabel ? `Kept until ${item.keptUntilLabel}` : null,
          item.state === "failed" ? item.failure : null,
        ].filter(Boolean);
        return (
          <RecordRow
            key={item.recordingId}
            title={item.requestedLabel}
            detail={facts.join(" · ")}
            status={recordingBadge(item.state)}
            actions={
              item.state === "available" ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={pending}
                  onClick={() => onDownload(item.recordingId)}
                >
                  Download
                </Button>
              ) : undefined
            }
          />
        );
      })}
    </RecordList>
  );
}
