import type {
  ClassroomConnectionState,
  ClassroomPromptDraft,
  PairingCommandState,
  PlaybackCommandKind,
  PlaybackCommandState,
  PlaybackMediaOption,
  PlaybackObservation,
} from "./facilitated-learning";
import type { PatternStrings } from "../ui/pattern-strings";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type FacilitatedLearningControls = {
  useScopedBrentwood: typeof import("../ui/core-context").useScopedBrentwood;
  scopedStrings: Pick<PatternStrings, "status" | "common" | "classroom">;
  Surface: typeof import("../ui/layout").Surface;
  Stack: typeof import("../ui/layout").Stack;
  Typography: typeof import("../ui/typography").Typography;
  ClassroomConnectionStatus: typeof import("./facilitated-learning").ClassroomConnectionStatus;
  Field: typeof import("../ui/field").Field;
  Input: typeof import("../ui/input").Input;
  Notice: typeof import("./notice").Notice;
  Button: typeof import("../ui/button").Button;
  Select: typeof import("../ui/select").Select;
  Inline: typeof import("../ui/layout").Inline;
  Textarea: typeof import("../ui/textarea").Textarea;
};

export type DevicePairingPanelContentProps = {
  code: string;
  onCodeChange: (code: string) => void;
  connection: ClassroomConnectionState;
  command: PairingCommandState;
  onPair?: () => void;
  onLeave?: () => void;
  onRecheck?: () => void;
  canPair?: boolean;
  canLeave?: boolean;
  disabled?: boolean;
  /** Device selection inside the join form. */
  device?: ClassroomDeviceChoice;
  /** The caller's join readiness (code, run and device policy); defaults to a non-empty code. */
  ready?: boolean;
  /** Code field label; defaults to the facilitator code label. */
  codeLabel?: string;
  /** Guidance for an entered code the caller cannot use. */
  codeHint?: string;
  pairLabel?: string;
  leaveLabel?: string;
};
export type SharedPlaybackControlsContentProps = {
  media: readonly PlaybackMediaOption[];
  selectedId: string;
  onMediaChange: (id: string) => void;
  position: string;
  onPositionChange: (position: string) => void;
  observation: PlaybackObservation;
  command: PlaybackCommandState;
  onCommand: (kind: PlaybackCommandKind, mediaId: string, positionSeconds?: number) => void;
  enabled?: boolean;
  onRefresh?: () => void;
};
export type ClassroomPromptComposerContentProps = {
  value: ClassroomPromptDraft;
  onChange: (value: ClassroomPromptDraft) => void;
  command: PairingCommandState;
  onRelease: () => void;
  canRelease?: boolean;
  valid?: boolean;
  disabled?: boolean;
  /** A previous release is unconfirmed: the draft is frozen and the command repeats it. */
  retry?: boolean;
  error?: string;
};

/** How the learner's device joins: a personal device at an allowed location, or this site-registered device. */
type ClassroomDeviceChoice = {
  mode: "personal" | "registered";
  onModeChange: (mode: "personal" | "registered") => void;
  /** Learning locations whose room policy allows personal devices. */
  locations: readonly { id: string; name: string }[];
  location: string;
  onLocationChange: (id: string) => void;
  /** Personal device categories the selected location allows. */
  categories: readonly string[];
  category: string;
  onCategoryChange: (category: string) => void;
  /** Label of this browser's site registration; absent when the browser is not a registered classroom device. */
  registeredDevice?: string;
  /** The room policy authorizes no personal devices. */
  personalUnavailable?: boolean;
};

export function DevicePairingPanel({
  controls,
  code,
  onCodeChange,
  connection,
  command,
  onPair,
  onLeave,
  onRecheck,
  canPair = false,
  canLeave = false,
  disabled = false,
  device,
  ready,
  codeLabel,
  codeHint,
  pairLabel,
  leaveLabel,
}: DevicePairingPanelContentProps & { controls: FacilitatedLearningControls }) {
  const {
    useScopedBrentwood,
    scopedStrings,
    Surface,
    Stack,
    Typography,
    ClassroomConnectionStatus,
    Field,
    Input,
    Notice,
    Button,
  } = controls;
  const { strings } = useScopedBrentwood(scopedStrings);
  const locked =
    disabled || command.kind === "pending" || connection.kind === "checking" || connection.kind === "unavailable";
  const join = canPair && connection.kind === "not-connected" && !!onPair;
  const canSubmit = ready ?? !!code.trim();
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Typography as="h2" variant="subheading">
          {strings.classroom.join}
        </Typography>
        <ClassroomConnectionStatus
          state={connection}
          onRecheck={onRecheck}
          disabled={disabled || command.kind === "pending"}
        />
        {join && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!locked && canSubmit) onPair?.();
            }}
          >
            <Stack>
              <Field label={codeLabel ?? strings.classroom.facilitatorCode}>
                <Input
                  presentation="code"
                  value={code}
                  disabled={locked}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(event) => onCodeChange(event.target.value)}
                />
              </Field>
              {codeHint && <Notice tone="attention">{codeHint}</Notice>}
              {device && <DeviceChoiceFields controls={controls} device={device} disabled={locked} />}
              <Button type="submit" disabled={locked || !canSubmit} className="self-start">
                {pairLabel ?? strings.classroom.pair}
              </Button>
            </Stack>
          </form>
        )}
        {connection.kind === "connected" && canLeave && onLeave && (
          <Button variant="outline" disabled={locked} onClick={onLeave} className="self-start">
            {leaveLabel ?? strings.classroom.leave}
          </Button>
        )}
        {command.kind === "pending" && (
          <Typography as="p" role="status">
            {strings.classroom.requestPending}
          </Typography>
        )}
        {"detail" in command && <Notice tone={command.kind === "failed" ? "danger" : "info"}>{command.detail}</Notice>}
      </Stack>
    </Surface>
  );
}

function DeviceChoiceFields({
  controls,
  device,
  disabled,
}: { device: ClassroomDeviceChoice; disabled: boolean } & { controls: FacilitatedLearningControls }) {
  const { Field, Select, Notice } = controls;
  return (
    <>
      <Field label="Device type">
        <Select
          value={device.mode}
          disabled={disabled}
          onChange={(event) => device.onModeChange(event.target.value === "registered" ? "registered" : "personal")}
        >
          <option value="personal">My own device</option>
          <option value="registered">Site-registered device</option>
        </Select>
      </Field>
      {device.mode === "personal" ? (
        <>
          <Field label="Learning location">
            <Select
              value={device.location}
              disabled={disabled}
              onChange={(event) => device.onLocationChange(event.target.value)}
            >
              <option value="">Choose a location</option>
              {device.locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Personal device">
            <Select
              value={device.category}
              disabled={disabled || !device.location}
              onChange={(event) => device.onCategoryChange(event.target.value)}
            >
              <option value="">Choose a device</option>
              {device.categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </Field>
          {device.personalUnavailable && (
            <Notice tone="attention">
              This room does not allow personal devices. Ask your facilitator for a classroom device.
            </Notice>
          )}
        </>
      ) : device.registeredDevice ? (
        <Notice tone="info">This is the site-registered device {device.registeredDevice}.</Notice>
      ) : (
        <Notice tone="attention">
          This browser is not registered as a classroom device. A site device manager registers it in Site settings.
        </Notice>
      )}
    </>
  );
}

export function SharedPlaybackControls({
  controls,
  media,
  selectedId,
  onMediaChange,
  position,
  onPositionChange,
  observation,
  command,
  onCommand,
  enabled = false,
  onRefresh,
}: SharedPlaybackControlsContentProps & { controls: FacilitatedLearningControls }) {
  const {
    useScopedBrentwood,
    scopedStrings,
    Surface,
    Stack,
    Typography,
    Button,
    Field,
    Select,
    Input,
    Inline,
    Notice,
  } = controls;
  const { strings } = useScopedBrentwood(scopedStrings);
  const selected = media.find((item) => item.id === selectedId && !item.disabled);
  const locked = !enabled || command.kind === "pending" || observation.kind === "unavailable";
  const seconds = Number(position),
    validPosition = position.trim() !== "" && Number.isFinite(seconds) && seconds >= 0;
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Typography as="h2" variant="subheading">
          {strings.classroom.sharedPlayback}
        </Typography>
        <div role="status" aria-atomic="true">
          <Typography as="p" variant="caption">
            {strings.classroom.observedDisplay(observation.kind)}
          </Typography>
          {observation.detail && <Typography as="p">{observation.detail}</Typography>}
          {"observedLabel" in observation && observation.observedLabel && (
            <Typography as="p" variant="caption" tone="muted">
              {observation.observedLabel}
            </Typography>
          )}
        </div>
        {onRefresh && (
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            disabled={command.kind === "pending"}
            onClick={onRefresh}
          >
            {strings.classroom.refreshDisplay}
          </Button>
        )}
        <Field label={strings.classroom.approvedRecording}>
          <Select value={selectedId} disabled={locked} onChange={(event) => onMediaChange(event.target.value)}>
            <option value="">{strings.classroom.chooseRecording}</option>
            {selectedId && !media.some((item) => item.id === selectedId) && (
              <option value={selectedId} disabled>
                {strings.classroom.previousRecordingUnavailable}
              </option>
            )}
            {media.map((item) => (
              <option key={item.id} value={item.id} disabled={item.disabled}>
                {item.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={strings.classroom.position}>
          <Input
            type="number"
            min={0}
            step="any"
            value={position}
            disabled={locked || !selected}
            onChange={(event) => onPositionChange(event.target.value)}
          />
        </Field>
        <Inline>
          {(Object.keys(strings.status.playback) as PlaybackCommandKind[]).map((kind) => (
            <Button
              key={kind}
              size="sm"
              variant={kind === "play" ? "default" : "outline"}
              disabled={
                locked || !selected?.commands.includes(kind) || ((kind === "seek" || kind === "load") && !validPosition)
              }
              onClick={() => {
                if (
                  !locked &&
                  selected?.commands.includes(kind) &&
                  (!(kind === "seek" || kind === "load") || validPosition)
                )
                  onCommand(kind, selected.id, kind === "seek" || kind === "load" ? seconds : undefined);
              }}
            >
              {strings.status.playback[kind]}
            </Button>
          ))}
        </Inline>
        {command.kind === "pending" && <p role="status">{strings.classroom.commandPending}</p>}
        {"detail" in command && <Notice tone={command.kind === "failed" ? "danger" : "info"}>{command.detail}</Notice>}
        <Typography as="p" variant="caption" tone="muted">
          {strings.classroom.commandBoundary}
        </Typography>
      </Stack>
    </Surface>
  );
}

export function ClassroomPromptComposer({
  controls,
  value,
  onChange,
  command,
  onRelease,
  canRelease = false,
  valid = false,
  disabled = false,
  retry = false,
  error,
}: ClassroomPromptComposerContentProps & { controls: FacilitatedLearningControls }) {
  const {
    useScopedBrentwood,
    scopedStrings,
    Surface,
    Stack,
    Typography,
    Field,
    Input,
    Textarea,
    Select,
    Button,
    Notice,
  } = controls;
  const { strings } = useScopedBrentwood(scopedStrings);
  const blocked = disabled || command.kind === "pending" || !canRelease;
  const locked = blocked || retry;
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Typography as="h2" variant="subheading">
          {strings.classroom.askRoom}
        </Typography>
        <Typography as="p" variant="caption" tone="muted">
          {strings.classroom.privateResponses}
        </Typography>
        <Field label={strings.classroom.promptTitle}>
          <Input
            value={value.title}
            disabled={locked}
            onChange={(event) => onChange({ ...value, title: event.target.value })}
          />
        </Field>
        <Field label={strings.classroom.question} error={error}>
          <Textarea
            value={value.prompt}
            disabled={locked}
            onChange={(event) => onChange({ ...value, prompt: event.target.value })}
          />
        </Field>
        <Field label={strings.classroom.answerFormat}>
          <Select
            value={value.kind}
            disabled={locked}
            onChange={(event) => onChange({ ...value, kind: event.target.value === "text" ? "text" : "single" })}
          >
            <option value="single">{strings.classroom.singleChoice}</option>
            <option value="text">{strings.classroom.shortResponse}</option>
          </Select>
        </Field>
        {value.kind === "single" && (
          <Field label={strings.classroom.choices}>
            <Textarea
              value={value.choices}
              disabled={locked}
              onChange={(event) => onChange({ ...value, choices: event.target.value })}
            />
          </Field>
        )}
        <Button
          disabled={blocked || !valid || !value.title.trim() || !value.prompt.trim()}
          loading={command.kind === "pending"}
          loadingLabel={strings.classroom.releasing}
          className="self-start"
          onClick={onRelease}
        >
          {retry ? strings.classroom.retryRelease : strings.classroom.releaseQuestion}
        </Button>
        {"detail" in command && <Notice tone={command.kind === "failed" ? "danger" : "info"}>{command.detail}</Notice>}
      </Stack>
    </Surface>
  );
}
