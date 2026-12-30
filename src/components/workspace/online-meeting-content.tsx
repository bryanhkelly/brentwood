import { useId, useState, type ComponentType } from "react";
import type {
  OnlineMeetingMode,
  OnlineMeetingParticipant,
  OnlineMeetingParticipantDecision,
  OnlineMeetingParticipantListProps,
  OnlineMeetingRecording,
  OnlineMeetingRecordingListProps,
  OnlineMeetingSettingsProps,
  OnlineMeetingWaitingRoom,
} from "./online-meeting";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type OnlineMeetingControls = {
  useFormValidation: typeof import("./form").useFormValidation;
  Stack: typeof import("../ui/layout").Stack;
  Panel: typeof import("./workspace-panel").Panel;
  Notice: typeof import("./notice").Notice;
  Field: typeof import("../ui/field").Field;
  Select: typeof import("../ui/select").Select;
  Input: typeof import("../ui/input").Input;
  Typography: typeof import("../ui/typography").Typography;
  Inline: typeof import("../ui/layout").Inline;
  Button: typeof import("../ui/button").Button;
  WaitingRoomField: ComponentType<{ waitingRoom: OnlineMeetingWaitingRoom; pending: boolean }>;
  OnlineMeetingRecordingStatus: typeof import("./online-meeting").OnlineMeetingRecordingStatus;
  RecordList: typeof import("./record-list").RecordList;
  RecordRow: typeof import("./record-list").RecordRow;
  StatusBadge: typeof import("./workspace-panel").StatusBadge;
};

const httpsAddress = /^https:\/\/\S+$/;

export function OnlineMeetingSettings({
  controls,
  mode,
  linkUrl = "",
  nativeVideo,
  canEditLink,
  audience,
  pending = false,
  onSave,
  notice,
  waitingRoom,
  recording = null,
  recordingControl,
  recordingNotice,
  meetingHost,
  recordings,
  participants,
}: OnlineMeetingSettingsProps & { controls: OnlineMeetingControls }) {
  const {
    useFormValidation,
    Stack,
    Panel,
    Notice,
    Field,
    Select,
    Input,
    Typography,
    Inline,
    Button,
    WaitingRoomField,
    OnlineMeetingRecordingStatus,
  } = controls;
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
            {meetingHost}
            {waitingRoom ? <WaitingRoomField waitingRoom={waitingRoom} pending={pending} /> : null}
            <OnlineMeetingRecordingStatus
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

function participantStatus(person: OnlineMeetingParticipant, { StatusBadge }: OnlineMeetingControls) {
  if (person.admission === "waiting") return <StatusBadge tone="attention">Waiting</StatusBadge>;
  if (person.admission === "removed") return <StatusBadge tone="danger">Removed</StatusBadge>;
  if (person.admission === "denied") return <StatusBadge tone="neutral">Not admitted</StatusBadge>;
  if (person.connected) {
    return <StatusBadge tone="success">{person.presenter ? "Speaking" : "Connected"}</StatusBadge>;
  }
  if (person.presenter) return <StatusBadge tone="info">Speaker</StatusBadge>;
  return undefined;
}

export function OnlineMeetingParticipantList({
  controls,
  participants,
  pending = false,
  onDecide,
  onMute,
  onAttendance,
}: OnlineMeetingParticipantListProps & { controls: OnlineMeetingControls }) {
  const { RecordList, RecordRow, Inline, Button } = controls;
  return (
    <RecordList
      label="People in the meeting"
      headingLevel="h3"
      presentation="plain"
      empty="Nobody has joined or asked to join yet."
    >
      {participants.map((person) => {
        const badge = participantStatus(person, controls);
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

const length = (ms: number | null) => {
  if (ms === null) return null;
  const value = Math.max(1, Math.round(ms / 60_000));
  return value === 1 ? "1 minute" : `${value} minutes`;
};

function recordingBadge(state: OnlineMeetingRecording["state"], { StatusBadge }: OnlineMeetingControls) {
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

export function OnlineMeetingRecordingList({
  controls,
  recordings,
  pending = false,
  onDownload,
}: OnlineMeetingRecordingListProps & { controls: OnlineMeetingControls }) {
  const { RecordList, RecordRow, Button } = controls;
  return (
    <RecordList label="Recordings" headingLevel="h3" presentation="plain" empty="This meeting has not been recorded.">
      {recordings.map((item) => {
        const facts = [
          item.mode === "host" ? `Only ${item.recorded ?? "the host"}` : "Whole meeting",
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
            status={recordingBadge(item.state, controls)}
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
