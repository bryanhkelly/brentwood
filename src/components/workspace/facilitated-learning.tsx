import { useId, type ComponentProps, type ReactNode } from "react";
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
import { useBrentwood } from "../ui/full-context";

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
  const { strings } = useBrentwood();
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
  const { strings } = useBrentwood();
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
}) {
  const { strings } = useBrentwood();
  const locked =
    disabled || command.kind === "pending" || connection.kind === "checking" || connection.kind === "unavailable";
  const join = canPair && connection.kind === "not-connected" && !!onPair;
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
              if (!locked && code.trim()) onPair?.();
            }}
          >
            <Stack>
              <Field label={strings.classroom.facilitatorCode}>
                <Input
                  presentation="code"
                  value={code}
                  disabled={locked}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(event) => onCodeChange(event.target.value)}
                />
              </Field>
              <Button type="submit" disabled={locked || !code.trim()} className="self-start">
                {strings.classroom.pair}
              </Button>
            </Stack>
          </form>
        )}
        {connection.kind === "connected" && canLeave && onLeave && (
          <Button variant="outline" disabled={locked} onClick={onLeave} className="self-start">
            {strings.classroom.leave}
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
  const { strings } = useBrentwood();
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
  const { strings } = useBrentwood();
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
  const { strings } = useBrentwood();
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
  const { strings } = useBrentwood();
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

export type FacilitatorSessionPageProps = PageFrameOptions & {
  title?: string;
  subtitle: string;
  pairing: ComponentProps<typeof PairingCodePanel>;
  connection: ComponentProps<typeof DevicePairingPanel>;
  playback: ComponentProps<typeof SharedPlaybackControls>;
  prompt: ComponentProps<typeof ClassroomPromptComposer>;
  actions?: ReactNode;
  feedback?: ReactNode;
  participation?: ReactNode;
};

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
  frameId,
}: FacilitatorSessionPageProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader titleId={titleId} title={title} subtitle={subtitle} actions={actions} />
      <Stack gap="section">
        {feedback}
        <Grid columns={2}>
          <PairingCodePanel {...pairing} />
          <DevicePairingPanel {...connection} />
        </Grid>
        <Grid columns={2}>
          <SharedPlaybackControls {...playback} />
          <ClassroomPromptComposer {...prompt} />
        </Grid>
        {participation}
      </Stack>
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
  const { strings } = useBrentwood();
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

export type ClassroomConnectPageProps = PageFrameOptions & {
  title: string;
  connection: ComponentProps<typeof DevicePairingPanel>;
  response: ComponentProps<typeof ClassroomPromptResponse>;
  onOpenClass?: () => void;
};

export function ClassroomConnectPage({ title, connection, response, onOpenClass, frameId }: ClassroomConnectPageProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Classroom Connect"
        subtitle={title}
        actions={
          onOpenClass && (
            <Button variant="outline" onClick={onOpenClass}>
              Return to class
            </Button>
          )
        }
      />
      <Grid columns={2} gap="relaxed">
        <DevicePairingPanel {...connection} />
        <ClassroomPromptResponse {...response} />
      </Grid>
      <Typography as="p" variant="caption" tone="muted">
        Device pairing and submitted responses are not attendance or official assessment results.
      </Typography>
    </PageFrame>
  );
}
