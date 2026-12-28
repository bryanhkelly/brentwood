import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Field } from "../ui/field";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { QuestionResponseField } from "./question-response-field";
import type { QuestionDefinition, QuestionResponseValue } from "./questionnaire-model";
import { Grid, Stack, Inline, Surface } from "../ui/layout";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { Typography } from "../ui/typography";
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";
import { Notice } from "./notice";
import { QRCodePanel, type QRCodeState } from "./link-sharing";
import { useScopedBrentwood } from "../ui/core-context";
import { statusStrings, commonStrings } from "../ui/pattern-strings";
import { defaultDomainStrings, registerDomainStrings } from "../ui/domain-strings";
registerDomainStrings();
import { Link } from "../ui/link";
import { ActionDialog } from "./action-dialog";
import { EmptyState } from "./empty-state";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordFacts, type RecordFact } from "./record-layout";
import { queryProps, type WindowState } from "./window-state";

const scopedStrings = { status: statusStrings, common: commonStrings, classroom: defaultDomainStrings.classroom };

export type ClassroomConnectionState =
  | { kind: "checking" | "not-connected" }
  | { kind: "connected"; roomLabel: string; observedLabel?: string }
  | { kind: "ended" | "unavailable"; detail: string };
const connectionLabels: Record<ClassroomConnectionState["kind"], { tone: StatusTone }> = {
  checking: { tone: "info" },
  "not-connected": { tone: "neutral" },
  connected: { tone: "success" },
  ended: { tone: "neutral" },
  unavailable: { tone: "attention" },
};
/** An observed device connection, not attendance or proof of viewing. */
export function ClassroomConnectionStatus({
  state,
  onRecheck,
  disabled = false,
}: {
  state: ClassroomConnectionState;
  onRecheck?: () => void;
  disabled?: boolean;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const status = { ...connectionLabels[state.kind], label: strings.status.classroomConnection[state.kind] };
  return (
    <Surface tone="subtle" padding="standard">
      <Stack gap="compact">
        <div role="status" aria-atomic="true">
          <Inline>
            <Typography as="p" variant="subheading">
              {strings.classroom.connection}
            </Typography>
            <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
          </Inline>
          {state.kind === "connected" && (
            <>
              <Typography as="p">{state.roomLabel}</Typography>
              {state.observedLabel && (
                <Typography as="p" variant="caption" tone="muted">
                  {state.observedLabel}
                </Typography>
              )}
            </>
          )}
          {"detail" in state && <Typography as="p">{state.detail}</Typography>}
        </div>
        <Typography as="p" variant="caption" tone="muted">
          {strings.classroom.connectionBoundary}
        </Typography>
        {onRecheck && (
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            disabled={disabled || state.kind === "checking"}
            onClick={onRecheck}
          >
            {strings.classroom.recheck}
          </Button>
        )}
      </Stack>
    </Surface>
  );
}
export type PairingOffer =
  | { kind: "unavailable" | "expired"; detail: string }
  | { kind: "active"; code: string; expiresLabel: string; qr: QRCodeState };
/** The caller supplies current expiry state and locally generated QR. Expired
 * codes and images are not retained or exposed. No secret creation or clock authority. */
export function PairingCodePanel({
  offer,
  onGenerate,
  onGenerateQr,
  onRetryQr,
  disabled = false,
}: {
  offer: PairingOffer;
  onGenerate?: () => void;
  onGenerateQr?: () => void;
  onRetryQr?: () => void;
  disabled?: boolean;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Typography as="h2" variant="subheading">
          {strings.classroom.pairDevice}
        </Typography>
        {offer.kind === "active" ? (
          <>
            <div className="min-w-0 border border-border bg-card p-[var(--space-standard)]">
              <Typography as="p" variant="caption">
                {strings.classroom.pairingCode}
              </Typography>
              <p className="break-all font-mono text-2xl font-semibold tracking-wider">{offer.code}</p>
              <Typography as="p" variant="caption" tone="muted">
                {strings.classroom.expires(offer.expiresLabel)}
              </Typography>
            </div>
            <QRCodePanel
              title={strings.classroom.joinTitle}
              state={offer.qr}
              allowed
              onGenerate={disabled ? undefined : onGenerateQr}
              onRetry={disabled ? undefined : onRetryQr}
            />
            <Typography as="p" variant="caption" tone="muted">
              {strings.classroom.scanHint}
            </Typography>
          </>
        ) : (
          <Notice tone="attention">{offer.detail}</Notice>
        )}
        {onGenerate && (
          <Button variant="outline" className="self-start" disabled={disabled} onClick={onGenerate}>
            {strings.classroom.newCode}
          </Button>
        )}
      </Stack>
    </Surface>
  );
}
export type PairingCommandState = { kind: "idle" | "pending" } | { kind: "failed" | "accepted"; detail: string };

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

/** Pair/leave intents remain separate from the authoritative connection readback. */
export function DevicePairingPanel({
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
}: {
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
}) {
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
              {device && <DeviceChoiceFields device={device} disabled={locked} />}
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
function DeviceChoiceFields({ device, disabled }: { device: ClassroomDeviceChoice; disabled: boolean }) {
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
              Personal devices are not authorized by the current room policy. Ask your facilitator for a registered
              device.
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

export type PlaybackCommandKind = "load" | "play" | "pause" | "seek" | "stop";
export type PlaybackMediaOption = {
  id: string;
  label: string;
  disabled?: boolean;
  commands: readonly PlaybackCommandKind[];
};
export type PlaybackObservation =
  | { kind: "unavailable"; detail: string }
  | { kind: "ready" | "playing" | "paused" | "stopped"; detail?: string; observedLabel?: string };
export type PlaybackCommandState = { kind: "idle" | "pending" } | { kind: "accepted" | "failed"; detail: string };
/** Owner-supplied capability flags, command intent and independent display observation.
 * No optimistic playback status or media authorization inference. */
export function SharedPlaybackControls({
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
}: {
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
}) {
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
export type PresentationDisplayState =
  { kind: "ready" } | { kind: "waiting" | "activation-required" | "unavailable" | "ended"; detail: string };
/** Public presentation slot. Supply only public-safe authorized media/prompts.
 * Private facilitator controls and responses belong outside the display. */
export function PresentationDisplay({
  title,
  state,
  children,
  onActivate,
  onRecheck,
}: {
  title: string;
  state: PresentationDisplayState;
  children?: ReactNode;
  onActivate?: () => void;
  onRecheck?: () => void;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  return (
    <section aria-label={title} className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          {title}
        </Typography>
        {state.kind === "ready" ? (
          <div className="min-w-0">
            {children ?? <Notice tone="attention">{strings.classroom.presentationUnavailable}</Notice>}
          </div>
        ) : (
          <Surface tone="subtle" padding="relaxed">
            <Stack align="center" className="min-h-40 justify-center text-center">
              <p role="status">{state.detail}</p>
              {state.kind === "activation-required" && onActivate && (
                <Button onClick={onActivate}>{strings.classroom.activateDisplay}</Button>
              )}
              {state.kind === "unavailable" && onRecheck && (
                <Button variant="outline" onClick={onRecheck}>
                  {strings.classroom.recheckDisplay}
                </Button>
              )}
            </Stack>
          </Surface>
        )}
      </Stack>
    </section>
  );
}

export type ClassroomPromptDraft = { title: string; prompt: string; kind: "single" | "text"; choices: string };
/** Public-safe draft composition. The owner validates and releases the prompt;
 * this surface has no roster, individual response, aggregate or private review slots. */
export function ClassroomPromptComposer({
  value,
  onChange,
  command,
  onRelease,
  canRelease = false,
  valid = false,
  disabled = false,
  retry = false,
  error,
}: {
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
}) {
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
export type ClassroomPromptState =
  { kind: "waiting" | "closed" | "unavailable"; detail: string } | { kind: "open"; question: QuestionDefinition };
/** Private learner response. No answer evaluation, roster, or proof of attendance. */
export function ClassroomPromptResponse({
  state,
  value,
  onChange,
  command,
  onSubmit,
  canSubmit = false,
  valid = false,
  error,
}: {
  state: ClassroomPromptState;
  value: QuestionResponseValue;
  onChange: (value: QuestionResponseValue) => void;
  command: PairingCommandState;
  onSubmit: () => void;
  canSubmit?: boolean;
  valid?: boolean;
  error?: string;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const locked = !canSubmit || command.kind === "pending" || command.kind === "accepted";
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Typography as="h2" variant="subheading">
          {strings.classroom.yourResponse}
        </Typography>
        {state.kind === "open" ? (
          <>
            <QuestionResponseField
              question={{ ...state.question, disabled: locked || state.question.disabled }}
              value={value}
              onValueChange={onChange}
              error={error}
            />
            <Button
              className="self-start"
              disabled={locked || !valid}
              loading={command.kind === "pending"}
              loadingLabel={strings.common.submitting}
              onClick={onSubmit}
            >
              {strings.classroom.submitResponse}
            </Button>
            {"detail" in command && (
              <Notice tone={command.kind === "failed" ? "danger" : "info"}>{command.detail}</Notice>
            )}
          </>
        ) : (
          <p role="status">{state.detail}</p>
        )}
      </Stack>
    </Surface>
  );
}

/** Opening and finishing the live run. Each command needs a receipt; a retry repeats the same request. */
type FacilitatorRunControls = {
  hasRun: boolean;
  running: boolean;
  pending?: "open" | "finish";
  /** Another console command is pending, so run commands wait. */
  busy?: boolean;
  retryOpen?: boolean;
  retryFinish?: boolean;
  /** Why the run cannot open yet, such as an unsynchronized activity plan. */
  openBlockedReason?: string;
  onOpen: () => void;
  onFinish: () => void;
};

/** Server-recorded connections and released activities; never inferred presence or attendance. */
type FacilitatorLiveClassroom =
  | { kind: "idle" }
  | { kind: "unavailable" }
  | {
      kind: "ready";
      openConnections: string;
      recentContacts: string;
      activities: readonly {
        id: string;
        title: string;
        /** Response count and open state, already formatted. */
        summary: string;
        open: boolean;
        /** Public-safe aggregate results, such as a compact ReportChart. */
        results?: ReactNode;
        closePending?: boolean;
      }[];
      /** Closing is possible only while the run is live and no other command is pending. */
      canClose: boolean;
      onClose: (id: string) => void;
    };

type FacilitatorParticipant = {
  id: string;
  name: string;
  /** Participant reference, already formatted. */
  reference: string;
  /** Device contact, such as "Recent device contact"; absent before the run opens. */
  contact?: string;
  connections: readonly { id: string; label: string; pending?: boolean }[];
  supportHref?: string;
  /** Current attendance revision state, or why it is unknown. */
  attendanceStatus: string;
  /** Chosen attendance decision. */
  attendance: string;
  /** Independent verification explanation, when verification is required. */
  explanation: string;
  attendancePending?: boolean;
  participationPending?: boolean;
  canRecordAttendance: boolean;
  canRecordParticipation: boolean;
  canDisconnect: boolean;
  /** Another console command is pending, so this row's controls wait. */
  locked?: boolean;
};

/** Session roster with separate presence, participation and attendance commands. */
type FacilitatorParticipants = {
  state: WindowState<FacilitatorParticipant>;
  onRetry?: () => void;
  attendanceOptions: readonly { value: string; label: string }[];
  verification?: { open: boolean };
  onAttendanceChange: (id: string, value: string) => void;
  onExplanationChange: (id: string, value: string) => void;
  onRecordAttendance: (id: string) => void;
  onRecordParticipation: (id: string) => void;
  onDisconnect: (connectionId: string) => void;
};

/** Sharing Classroom Connect entry with learners. Copying is caller-owned. */
type FacilitatorJoinSharing = {
  onCopyCode?: () => void;
  onCopyLink?: () => void;
  onCopyEntry?: () => void;
};

/** The facilitator's view of the public presentation. Content must be public-safe. */
type FacilitatorDisplay = {
  title: string;
  state: PresentationDisplayState;
  content?: ReactNode;
  join?: { code: string; qr: QRCodeState; expiresLabel: string };
  /** Receives the display element; the caller requests full screen and reports failure. */
  onFullscreen?: (element: HTMLElement | null) => void;
  fullscreenDisabled?: boolean;
  onCopyLink?: () => void;
  /** Public presentation window destination, opened in a new tab. */
  windowHref?: string;
};

export type FacilitatorSessionPageProps = PageFrameOptions & {
  title?: string;
  subtitle: string;
  /** Pairing code generation. */
  pairing?: ComponentProps<typeof PairingCodePanel>;
  /** The facilitator's own device connection. */
  connection?: ComponentProps<typeof DevicePairingPanel>;
  /** Shared playback controls. */
  playback?: ComponentProps<typeof SharedPlaybackControls>;
  /** Activity release. */
  prompt?: ComponentProps<typeof ClassroomPromptComposer>;
  actions?: ReactNode;
  feedback?: ReactNode;
  participation?: ReactNode;
  /** The authorized session read; the console renders only once it is ready. */
  state?: QueryViewState;
  onRetry?: () => void;
  /** Session facts, such as state, times, class, site and run. */
  facts?: readonly RecordFact[];
  /** Caller-owned meeting launch for this session. */
  meeting?: ReactNode;
  /** Caller-owned room supervision. */
  supervision?: ReactNode;
  /** Caller-owned session activity plan. */
  plan?: ReactNode;
  /** Caller-owned rehearsal. */
  rehearsal?: ReactNode;
  run?: FacilitatorRunControls;
  /** Ask before opening or finishing the run; the run callbacks run only after confirmation. */
  confirmRun?: boolean;
  /** Caller-owned shared media controls, used in place of `playback`. */
  media?: ReactNode;
  liveClassroom?: FacilitatorLiveClassroom;
  /** Caller-owned assisted response for the released prompt. */
  assistedResponse?: ReactNode;
  /** Independent attendance verification window facts. */
  verification?: readonly RecordFact[];
  /** Persisted attendance revisions, newest first. */
  attendanceReceipts?: readonly {
    id: string;
    name: string;
    state: string;
    revision: string;
    observed: string;
    current: boolean;
  }[];
  /** Accepted or failed attendance recording. */
  attendanceCommand?: PageCommandState;
  /** Current attendance could not be read, so corrections wait. */
  attendanceUnavailable?: boolean;
  participants?: FacilitatorParticipants;
  share?: FacilitatorJoinSharing;
  /** Caller-owned session conversation. */
  conversation?: ReactNode;
  display?: FacilitatorDisplay;
  /** Accepted or failed console command feedback. */
  command?: PageCommandState;
};

function RunControlsPanel({
  run,
  onOpen,
  onFinish,
}: {
  run: FacilitatorRunControls;
  onOpen: () => void;
  onFinish: () => void;
}) {
  const waiting = !!run.pending || !!run.busy;
  return (
    <Panel
      title="Run control"
      description="Every action requires an API receipt and can be safely refreshed."
      actions={
        <Inline>
          <Button
            loading={run.pending === "open"}
            disabled={run.hasRun || waiting || !!run.openBlockedReason}
            onClick={onOpen}
          >
            {run.retryOpen ? "Retry open run" : "Open run"}
          </Button>
          <Button
            variant="outline"
            loading={run.pending === "finish"}
            disabled={!run.running || waiting}
            onClick={onFinish}
          >
            {run.retryFinish ? "Retry finish run" : "Finish run"}
          </Button>
        </Inline>
      }
    >
      <Stack>
        <Typography as="p">Actual room or device placement is not inferred from a reservation.</Typography>
        {run.openBlockedReason && <Notice tone="attention">{run.openBlockedReason}</Notice>}
      </Stack>
    </Panel>
  );
}

function LiveClassroomPanel({ live }: { live: FacilitatorLiveClassroom }) {
  return (
    <Panel
      title="Live classroom"
      description="Server-recorded connections and responses, not inferred presence or attendance."
    >
      {live.kind === "unavailable" ? (
        <Notice tone="attention">Classroom state unavailable. Retrying.</Notice>
      ) : live.kind === "idle" ? (
        <Typography as="p">Open the instructional run to monitor classroom activity.</Typography>
      ) : (
        <Stack>
          <RecordFacts
            items={[
              { label: "Recorded open connections", value: live.openConnections },
              { label: "Recent device contacts", value: live.recentContacts },
            ]}
          />
          <ul className="space-y-[var(--space-relaxed)]">
            {live.activities.map((activity) => (
              <li key={activity.id}>
                <Stack gap="compact">
                  <Typography as="p" weight="strong">
                    {activity.title}
                  </Typography>
                  <Typography as="p" tone="muted">
                    {activity.summary}
                  </Typography>
                  {activity.results}
                  {activity.open && (
                    <Button
                      variant="outline"
                      className="self-start"
                      disabled={!live.canClose}
                      loading={activity.closePending}
                      onClick={() => live.onClose(activity.id)}
                    >
                      Close activity<span className="sr-only"> {activity.title}</span>
                    </Button>
                  )}
                </Stack>
              </li>
            ))}
          </ul>
        </Stack>
      )}
    </Panel>
  );
}

function ParticipantsPanel({ participants }: { participants: FacilitatorParticipants }) {
  const { state, onRetry, attendanceOptions, verification } = participants;
  const rows = state.kind === "ready" ? state.rows : [];
  return (
    <Panel
      title="Participants"
      description="Physical presence, session participation and official attendance are separate actions with separate receipts."
    >
      <QueryState
        {...queryProps(state, "Loading session participants…", state.kind === "ready" && !rows.length, onRetry)}
        empty={<EmptyState title="No session participants" />}
      >
        <Stack>
          <ul className="space-y-[var(--space-relaxed)]">
            {rows.map((row) => (
              <li key={row.id} className="border-t border-border pt-[var(--space-standard)]">
                <Stack gap="compact">
                  <Typography as="p" weight="strong">
                    {row.name}
                  </Typography>
                  <Typography as="p" variant="caption" tone="muted">
                    {row.reference}
                    {row.contact ? " · " + row.contact : ""}
                  </Typography>
                  <Inline>
                    {row.connections.map((connection) => (
                      <Button
                        key={connection.id}
                        size="sm"
                        variant="outline"
                        disabled={!row.canDisconnect || row.locked}
                        loading={connection.pending}
                        onClick={() => participants.onDisconnect(connection.id)}
                      >
                        {"Disconnect " + connection.label}
                      </Button>
                    ))}
                    {row.supportHref && (
                      <Link href={row.supportHref} variant="inline">
                        Support and safety<span className="sr-only"> for {row.name}</span>
                      </Link>
                    )}
                  </Inline>
                  <Inline align="end">
                    <StatusBadge tone="neutral">{row.attendanceStatus}</StatusBadge>
                    <Select
                      aria-label={"Attendance for " + row.name}
                      disabled={row.locked || row.attendancePending}
                      value={row.attendance}
                      onChange={(event) => participants.onAttendanceChange(row.id, event.target.value)}
                    >
                      <option value="">Choose a decision</option>
                      {attendanceOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                    {verification && (
                      <Textarea
                        aria-label={"Verification explanation for " + row.name}
                        placeholder="How you independently verified attendance"
                        maxLength={2000}
                        disabled={row.locked || row.attendancePending || !verification.open}
                        value={row.explanation}
                        onChange={(event) => participants.onExplanationChange(row.id, event.target.value)}
                      />
                    )}
                    <Button
                      size="sm"
                      loading={row.attendancePending}
                      disabled={!row.canRecordAttendance}
                      onClick={() => participants.onRecordAttendance(row.id)}
                    >
                      Record attendance
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      loading={row.participationPending}
                      disabled={!row.canRecordParticipation}
                      onClick={() => participants.onRecordParticipation(row.id)}
                    >
                      Record observed participation
                    </Button>
                  </Inline>
                </Stack>
              </li>
            ))}
          </ul>
        </Stack>
      </QueryState>
    </Panel>
  );
}

function SharingPanel({ share }: { share: FacilitatorJoinSharing }) {
  const any = share.onCopyCode || share.onCopyLink || share.onCopyEntry;
  return (
    <Panel
      title="Share Classroom Connect"
      description="The join code exists only in this page state. Learners open this classroom before entering the pairing code."
      actions={
        any && (
          <Inline gap="compact">
            {share.onCopyCode && (
              <Button variant="outline" onClick={share.onCopyCode}>
                Copy join code
              </Button>
            )}
            {share.onCopyLink && (
              <Button variant="outline" onClick={share.onCopyLink}>
                Copy join link
              </Button>
            )}
            {share.onCopyEntry && (
              <Button variant="outline" onClick={share.onCopyEntry}>
                Copy classroom entry link
              </Button>
            )}
          </Inline>
        )
      }
    >
      <Stack gap="compact">
        <Typography as="p">
          Learners scan the QR code or open the full join link. They can also open the classroom entry page and enter
          the pairing code. Sign-in and eligible device selection are still required.
        </Typography>
        <Notice tone="attention">
          Device policies determine whether personal or registered devices can join. An open connection is not
          attendance or a learning outcome.
        </Notice>
      </Stack>
    </Panel>
  );
}

function DisplayPanel({ display }: { display: FacilitatorDisplay }) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const element = useRef<HTMLDivElement>(null);
  return (
    <Panel
      title="Classroom display"
      description="Project the accepted prompt and current join code without exposing the roster or staff controls."
      actions={
        <Inline gap="compact">
          {display.onFullscreen && (
            <Button
              variant="outline"
              disabled={display.fullscreenDisabled}
              onClick={() => display.onFullscreen?.(element.current)}
            >
              Fullscreen display
            </Button>
          )}
          {display.onCopyLink && (
            <Button variant="outline" onClick={display.onCopyLink}>
              Copy presentation link
            </Button>
          )}
          {display.windowHref && (
            <Button asChild variant="outline">
              <a href={display.windowHref} target="_blank" rel="noopener noreferrer">
                Open presentation window
              </a>
            </Button>
          )}
        </Inline>
      }
    >
      <div ref={element}>
        <PresentationDisplay title={display.title} state={display.state}>
          <Stack gap="relaxed">
            {display.content}
            {display.join && (
              <Stack gap="compact">
                <Typography as="h3" variant="subheading">
                  Join Classroom Connect
                </Typography>
                <QRCodePanel title={strings.classroom.joinTitle} state={display.join.qr} allowed />
                <Typography as="p" variant="section">
                  {display.join.code}
                </Typography>
                <Typography as="p" tone="muted">
                  Scan the QR code or open the classroom entry link on your eligible device before entering the code.
                  Code expires in {display.join.expiresLabel}.
                </Typography>
              </Stack>
            )}
          </Stack>
        </PresentationDisplay>
      </div>
    </Panel>
  );
}

/** The facilitator console uses the canonical classroom controls. Command outcomes, access and evidence are caller-owned. */
export function FacilitatorSessionPage({
  title = "Facilitator session",
  subtitle,
  pairing,
  connection,
  playback,
  prompt,
  actions,
  feedback,
  participation,
  state,
  onRetry,
  facts,
  meeting,
  supervision,
  plan,
  rehearsal,
  run,
  confirmRun = false,
  media,
  liveClassroom,
  assistedResponse,
  verification,
  attendanceReceipts,
  attendanceCommand,
  attendanceUnavailable,
  participants,
  share,
  conversation,
  display,
  command,
  frameId,
}: FacilitatorSessionPageProps) {
  const titleId = useId();
  const [confirming, setConfirming] = useState<"open" | "finish">();
  const consoleContent = (
    <Stack gap="section">
      {feedback}
      {run && (
        <Notice tone="info">
          Opening or finishing a run does not mark attendance, participation, completion or a grade. The presentation
          panel is a read-only view of the current server-recorded prompt.
        </Notice>
      )}
      {meeting}
      {facts && <RecordFacts columns={3} items={facts} />}
      {supervision}
      {plan}
      {rehearsal}
      {pairing && connection && (
        <Grid columns={2}>
          <PairingCodePanel {...pairing} />
          <DevicePairingPanel {...connection} />
        </Grid>
      )}
      {run && (
        <RunControlsPanel
          run={run}
          onOpen={() => (confirmRun ? setConfirming("open") : run.onOpen())}
          onFinish={() => (confirmRun ? setConfirming("finish") : run.onFinish())}
        />
      )}
      {media}
      {playback && prompt ? (
        <Grid columns={2}>
          <SharedPlaybackControls {...playback} />
          <ClassroomPromptComposer {...prompt} />
        </Grid>
      ) : (
        <>
          {playback && <SharedPlaybackControls {...playback} />}
          {prompt && <ClassroomPromptComposer {...prompt} />}
        </>
      )}
      {liveClassroom && <LiveClassroomPanel live={liveClassroom} />}
      {assistedResponse}
      {verification && (
        <Panel
          title="Independent verification"
          description="Facilitated attendance requires the exact run and your own explanation while verification is open."
        >
          <RecordFacts items={verification} />
        </Panel>
      )}
      {!!attendanceReceipts?.length && (
        <Panel
          title="Persisted attendance receipts"
          description="Corrections name the current revision as their expected head."
        >
          <ul className="space-y-[var(--space-standard)]">
            {attendanceReceipts.map((receipt) => (
              <li key={receipt.id}>
                <Inline>
                  <StatusBadge tone={receipt.current ? "success" : "neutral"}>
                    {receipt.current ? "Current" : "Superseded"}
                  </StatusBadge>
                  <Typography as="span" weight="strong">
                    {receipt.name}
                  </Typography>
                  <Typography as="span" variant="caption" tone="muted">
                    {receipt.state} · {receipt.revision} · {receipt.observed}
                  </Typography>
                </Inline>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      {attendanceCommand && <PageCommandNotice state={attendanceCommand} />}
      {attendanceUnavailable && (
        <Notice tone="attention">
          Current attendance could not be loaded, so corrections are unavailable until it is refreshed.
        </Notice>
      )}
      {participants && <ParticipantsPanel participants={participants} />}
      {participation}
      {pairing && !connection && <PairingCodePanel {...pairing} />}
      {share && <SharingPanel share={share} />}
      {conversation}
      {display && <DisplayPanel display={display} />}
      {command && <PageCommandNotice state={command} />}
    </Stack>
  );
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader titleId={titleId} title={title} subtitle={subtitle} actions={actions} />
      {state ? (
        <QueryState
          state={state}
          onRetry={onRetry}
          empty={
            <EmptyState
              title="Session not available"
              description="No facilitated session with this occurrence is in the current authorization."
            />
          }
        >
          {consoleContent}
        </QueryState>
      ) : (
        consoleContent
      )}
      {run && (
        <ActionDialog
          open={!!confirming}
          title={confirming === "finish" ? "Finish this instructional run?" : "Open this scheduled instructional run?"}
          description={
            confirming === "finish"
              ? "Finishing does not mark attendance or grades."
              : "Learners can connect and respond once the run is open."
          }
          confirmLabel={confirming === "finish" ? "Finish run" : "Open run"}
          onClose={() => setConfirming(undefined)}
          onConfirm={() => {
            if (confirming === "finish") run.onFinish();
            else if (confirming === "open") run.onOpen();
            setConfirming(undefined);
          }}
        />
      )}
    </PageFrame>
  );
}

export type ClassroomDisplayPageProps = PageFrameOptions & {
  state: PresentationDisplayState;
  title?: string;
  subtitle?: string;
  /** Released activity title, shown above the current question. */
  activityTitle?: string;
  prompt?: { text: string; choices?: readonly string[] };
  /** Join code with an optional locally generated QR image. */
  join?: { code: string; expiresLabel: string; qr?: QRCodeState };
  media?: ReactNode;
  /** Public-safe aggregate results, such as a compact ReportChart. Never individual answers. */
  results?: ReactNode;
  /** A caller-clocked SessionCountdown with `presentation="display"`. */
  timer?: ReactNode;
  /** `projector` enlarges the join code and question for viewing across a room. */
  scale?: "standard" | "projector";
  onActivate?: () => void;
  onRecheck?: () => void;
  onFullscreen?: () => void;
  onExit?: () => void;
};

/** Dedicated public-safe presentation. The ready projection contains no roster, answers or attendance. */
export function ClassroomDisplayPage({
  state,
  title,
  subtitle,
  activityTitle,
  prompt,
  join,
  media,
  results,
  timer,
  scale = "standard",
  onActivate,
  onRecheck,
  onFullscreen,
  onExit,
  frameId,
}: ClassroomDisplayPageProps) {
  const titleId = useId();
  const { strings } = useScopedBrentwood(scopedStrings);
  const projector = scale === "projector";
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title={title ?? "Classroom display"}
        subtitle={subtitle ?? "Watch together. Answer on your own device."}
        actions={
          <Inline>
            {onFullscreen && (
              <Button variant="outline" onClick={onFullscreen}>
                Full screen
              </Button>
            )}
            {onExit && (
              <Button variant="outline" onClick={onExit}>
                Return to facilitator
              </Button>
            )}
          </Inline>
        }
      />
      <PresentationDisplay title="Classroom presentation" state={state} onActivate={onActivate} onRecheck={onRecheck}>
        <Stack gap="relaxed">
          {timer}
          {media}
          <Grid columns={2}>
            <Panel title="Join on your device">
              {join ? (
                <Stack align={projector ? "center" : undefined}>
                  <Typography as="p" variant={projector ? "page" : "section"} className="break-all">
                    {join.code}
                  </Typography>
                  <Typography as="p" tone="muted">
                    Expires {join.expiresLabel}
                  </Typography>
                  {join.qr && <QRCodePanel title={strings.classroom.joinTitle} state={join.qr} allowed />}
                </Stack>
              ) : (
                <Typography as="p">Enter the current code from the facilitator console.</Typography>
              )}
            </Panel>
            <Panel title="Current question">
              {prompt ? (
                <Stack>
                  {activityTitle && (
                    <Typography as="p" variant="label" tone="muted">
                      {activityTitle}
                    </Typography>
                  )}
                  <Typography as="h3" variant={projector ? "section" : "subheading"}>
                    {prompt.text}
                  </Typography>
                  {!!prompt.choices?.length && (
                    <ol className="list-decimal space-y-[var(--space-compact)] ps-5">
                      {prompt.choices.map((choice, index) => (
                        <li key={index}>
                          <Typography as="span" variant={projector ? "subheading" : "body"}>
                            {choice}
                          </Typography>
                        </li>
                      ))}
                    </ol>
                  )}
                  <Typography as="p" tone="muted">
                    Respond privately on your paired device.
                  </Typography>
                </Stack>
              ) : (
                <Typography as="p">Waiting for your facilitator to release a question.</Typography>
              )}
            </Panel>
          </Grid>
          {results && <Panel title="Results">{results}</Panel>}
          <Typography as="p" variant="caption" tone="muted">
            No learner names, raw answers or attendance records are projected.
          </Typography>
        </Stack>
      </PresentationDisplay>
    </PageFrame>
  );
}

/** One released classroom activity as the learner sees it. Responses are private to the learner. */
type ClassroomLearnerActivity = {
  id: string;
  title: string;
  body: string;
  /** `recorded`: the server holds this learner's response. `closed`: the facilitator closed the activity. */
  state: "open" | "recorded" | "closed";
  /** Choices of a single-choice poll; absent for a written response. */
  options?: readonly string[];
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  /** The learner may respond now (connected, contact confirmed, activity open). */
  enabled: boolean;
  pending?: boolean;
  /** An earlier submission is unconfirmed: the answer is frozen and the command repeats it. */
  retry?: boolean;
  error?: string;
  /** Public-safe aggregate results shown once the activity closes, such as a compact ReportChart. Never individual answers. */
  results?: ReactNode;
};

export type ClassroomConnectPageProps = PageFrameOptions & {
  title: string;
  connection: ComponentProps<typeof DevicePairingPanel>;
  /** A single released prompt. Use `activities` for several released activities. */
  response?: ComponentProps<typeof ClassroomPromptResponse>;
  onOpenClass?: () => void;
  /** Header actions, such as a return link. */
  actions?: ReactNode;
  /** Released activities in order; replaces the single `response`. */
  activities?: readonly ClassroomLearnerActivity[];
  /** Caller-owned shared playback, shown while media is in focus. */
  playback?: ReactNode;
  /** Caller-owned session conversation. */
  conversation?: ReactNode;
};

function LearnerActivityPanel({ activity }: { activity: ClassroomLearnerActivity }) {
  const locked = !!activity.retry || !activity.enabled || !!activity.pending;
  return (
    <Panel title={activity.title}>
      <Stack>
        <Typography as="p" className="whitespace-pre-wrap [overflow-wrap:anywhere]">
          {activity.body}
        </Typography>
        {activity.state === "recorded" ? (
          <Notice tone="success">Response recorded.</Notice>
        ) : activity.state === "closed" ? (
          <>
            <Notice tone="info">This activity has closed.</Notice>
            {activity.results}
          </>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (activity.enabled && !activity.pending && activity.value.trim()) activity.onSubmit();
            }}
          >
            <Stack>
              <Field label="Your response" required>
                {activity.options?.length ? (
                  <Select
                    value={activity.value}
                    required
                    disabled={locked}
                    onChange={(event) => activity.onChange(event.target.value)}
                  >
                    <option value="">Choose one response</option>
                    {activity.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <Textarea
                    required
                    maxLength={4000}
                    value={activity.value}
                    readOnly={locked}
                    onChange={(event) => activity.onChange(event.target.value)}
                  />
                )}
              </Field>
              <Button
                type="submit"
                className="self-start"
                loading={activity.pending}
                disabled={!activity.enabled || !!activity.pending || !activity.value.trim()}
              >
                {activity.retry ? "Retry response" : "Submit response"}
              </Button>
            </Stack>
          </form>
        )}
        {activity.error && activity.state !== "recorded" && (
          <Notice tone="danger" announcement="assertive">
            {activity.error}
          </Notice>
        )}
      </Stack>
    </Panel>
  );
}

export function ClassroomConnectPage({
  title,
  connection,
  response,
  onOpenClass,
  actions,
  activities,
  playback,
  conversation,
  frameId,
}: ClassroomConnectPageProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Classroom Connect"
        subtitle={title}
        actions={
          (actions || onOpenClass) && (
            <Inline>
              {actions}
              {onOpenClass && (
                <Button variant="outline" onClick={onOpenClass}>
                  Return to class
                </Button>
              )}
            </Inline>
          )
        }
      />
      {activities ? (
        <Stack gap="relaxed">
          <DevicePairingPanel {...connection} />
          {playback}
          {activities.map((activity) => (
            <LearnerActivityPanel key={activity.id} activity={activity} />
          ))}
          {conversation}
        </Stack>
      ) : (
        <Grid columns={2} gap="relaxed">
          <DevicePairingPanel {...connection} />
          {response && <ClassroomPromptResponse {...response} />}
        </Grid>
      )}
      <Typography as="p" variant="caption" tone="muted">
        Device pairing and submitted responses are not attendance or official assessment results.
      </Typography>
    </PageFrame>
  );
}
