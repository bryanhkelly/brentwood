import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Field } from "../ui/field";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { AssessmentResponseField, type AssessmentQuestion, type AssessmentResponse } from "./education-records";
import { Stack, Inline, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { WorkspaceNotice } from "./notice";
import { QRCodePanel, type QRCodeState } from "./link-sharing";

export type ClassroomConnectionState =
  | { kind: "checking" | "not-connected" }
  | { kind: "connected"; roomLabel: string; observedLabel?: string }
  | { kind: "ended" | "unavailable"; detail: string };
const connectionLabels: Record<ClassroomConnectionState["kind"], { label: string; tone: StatusTone }> = {
  checking: { label: "Checking connection", tone: "info" },
  "not-connected": { label: "Not connected", tone: "neutral" },
  connected: { label: "Connected", tone: "success" },
  ended: { label: "Room no longer active", tone: "neutral" },
  unavailable: { label: "Access unavailable", tone: "attention" },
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
  const status = connectionLabels[state.kind];
  return (
    <Surface tone="subtle" padding="standard">
      <Stack gap="compact">
        <div role="status" aria-atomic="true">
          <Inline>
            <Typography as="p" variant="subheading">
              Classroom connection
            </Typography>
            <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
          </Inline>
          {state.kind === "connected" && (
            <>
              <p className="text-sm">{state.roomLabel}</p>
              {state.observedLabel && <p className="text-xs text-muted-foreground">{state.observedLabel}</p>}
            </>
          )}
          {"detail" in state && <p className="text-sm">{state.detail}</p>}
        </div>
        <Typography as="p" variant="caption" tone="muted">
          Device connection does not verify attendance, viewing or completion.
        </Typography>
        {onRecheck && (
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            disabled={disabled || state.kind === "checking"}
            onClick={onRecheck}
          >
            Recheck connection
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
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Typography as="h2" variant="subheading">
          Pair a learner device
        </Typography>
        {offer.kind === "active" ? (
          <>
            <div className="min-w-0 border border-border bg-card p-3">
              <Typography as="p" variant="caption">
                Pairing code
              </Typography>
              <p className="break-all font-mono text-2xl font-semibold tracking-wider">{offer.code}</p>
              <Typography as="p" variant="caption" tone="muted">
                Expires: {offer.expiresLabel}
              </Typography>
            </div>
            <QRCodePanel
              title="Classroom join"
              state={offer.qr}
              allowed
              onGenerate={disabled ? undefined : onGenerateQr}
              onRetry={disabled ? undefined : onRetryQr}
            />
            <Typography as="p" variant="caption" tone="muted">
              Scan or enter the current code on your authorized device.
            </Typography>
          </>
        ) : (
          <WorkspaceNotice tone="attention">{offer.detail}</WorkspaceNotice>
        )}
        {onGenerate && (
          <Button variant="outline" className="self-start" disabled={disabled} onClick={onGenerate}>
            Generate new code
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
  const locked =
    disabled || command.kind === "pending" || connection.kind === "checking" || connection.kind === "unavailable";
  const join = canPair && connection.kind === "not-connected" && !!onPair;
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Typography as="h2" variant="subheading">
          Join a facilitated classroom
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
              <Field label="Facilitator pairing code">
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
                Pair device
              </Button>
            </Stack>
          </form>
        )}
        {connection.kind === "connected" && canLeave && onLeave && (
          <Button variant="outline" disabled={locked} onClick={onLeave} className="self-start">
            Leave room
          </Button>
        )}
        {command.kind === "pending" && (
          <p role="status" className="text-sm">
            Request pending…
          </p>
        )}
        {"detail" in command && (
          <WorkspaceNotice tone={command.kind === "failed" ? "danger" : "info"}>{command.detail}</WorkspaceNotice>
        )}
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
const playbackLabels: Record<PlaybackCommandKind, string> = {
  load: "Load video",
  play: "Play",
  pause: "Pause",
  seek: "Seek",
  stop: "Stop",
};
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
  const selected = media.find((item) => item.id === selectedId && !item.disabled);
  const locked = !enabled || command.kind === "pending" || observation.kind === "unavailable";
  const seconds = Number(position),
    validPosition = position.trim() !== "" && Number.isFinite(seconds) && seconds >= 0;
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Typography as="h2" variant="subheading">
          Shared display playback
        </Typography>
        <div role="status" aria-atomic="true">
          <Typography as="p" variant="caption">
            Observed display: {observation.kind}
          </Typography>
          {observation.detail && <p className="text-sm">{observation.detail}</p>}
          {"observedLabel" in observation && observation.observedLabel && (
            <p className="text-xs text-muted-foreground">{observation.observedLabel}</p>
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
            Refresh display status
          </Button>
        )}
        <Field label="Approved recording">
          <Select value={selectedId} disabled={locked} onChange={(event) => onMediaChange(event.target.value)}>
            <option value="">Choose a recording</option>
            {selectedId && !media.some((item) => item.id === selectedId) && (
              <option value={selectedId} disabled>
                Previous recording unavailable
              </option>
            )}
            {media.map((item) => (
              <option key={item.id} value={item.id} disabled={item.disabled}>
                {item.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Position in seconds">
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
          {(Object.keys(playbackLabels) as PlaybackCommandKind[]).map((kind) => (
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
              {playbackLabels[kind]}
            </Button>
          ))}
        </Inline>
        {command.kind === "pending" && <p role="status">Command pending…</p>}
        {"detail" in command && (
          <WorkspaceNotice tone={command.kind === "failed" ? "danger" : "info"}>{command.detail}</WorkspaceNotice>
        )}
        <Typography as="p" variant="caption" tone="muted">
          An accepted command is not confirmation of playback.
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
  return (
    <section aria-label={title} className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          {title}
        </Typography>
        {state.kind === "ready" ? (
          <div className="min-w-0">
            {children ?? <WorkspaceNotice tone="attention">Presentation content unavailable.</WorkspaceNotice>}
          </div>
        ) : (
          <Surface tone="subtle" padding="relaxed">
            <Stack align="center" className="min-h-40 justify-center text-center">
              <p role="status">{state.detail}</p>
              {state.kind === "activation-required" && onActivate && (
                <Button onClick={onActivate}>Activate display</Button>
              )}
              {state.kind === "unavailable" && onRecheck && (
                <Button variant="outline" onClick={onRecheck}>
                  Recheck display access
                </Button>
              )}
            </Stack>
          </Surface>
        )}
      </Stack>
    </section>
  );
}

export type ClassroomPromptDraft = { prompt: string; kind: "single" | "text"; choices: string };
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
  error,
}: {
  value: ClassroomPromptDraft;
  onChange: (value: ClassroomPromptDraft) => void;
  command: PairingCommandState;
  onRelease: () => void;
  canRelease?: boolean;
  valid?: boolean;
  disabled?: boolean;
  error?: string;
}) {
  const locked = disabled || command.kind === "pending" || !canRelease;
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Typography as="h2" variant="subheading">
          Ask the room
        </Typography>
        <Typography as="p" variant="caption" tone="muted">
          Participants respond privately on their own devices.
        </Typography>
        <Field label="Question" error={error}>
          <Textarea
            value={value.prompt}
            disabled={locked}
            onChange={(event) => onChange({ ...value, prompt: event.target.value })}
          />
        </Field>
        <Field label="Answer format">
          <Select
            value={value.kind}
            disabled={locked}
            onChange={(event) => onChange({ ...value, kind: event.target.value === "text" ? "text" : "single" })}
          >
            <option value="single">Single choice</option>
            <option value="text">Short written response</option>
          </Select>
        </Field>
        {value.kind === "single" && (
          <Field label="Choices, one per line">
            <Textarea
              value={value.choices}
              disabled={locked}
              onChange={(event) => onChange({ ...value, choices: event.target.value })}
            />
          </Field>
        )}
        <Button
          disabled={locked || !valid || !value.prompt.trim()}
          loading={command.kind === "pending"}
          loadingLabel="Releasing…"
          className="self-start"
          onClick={onRelease}
        >
          Release question
        </Button>
        {"detail" in command && (
          <WorkspaceNotice tone={command.kind === "failed" ? "danger" : "info"}>{command.detail}</WorkspaceNotice>
        )}
      </Stack>
    </Surface>
  );
}
export type ClassroomPromptState =
  { kind: "waiting" | "closed" | "unavailable"; detail: string } | { kind: "open"; question: AssessmentQuestion };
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
  value: AssessmentResponse;
  onChange: (value: AssessmentResponse) => void;
  command: PairingCommandState;
  onSubmit: () => void;
  canSubmit?: boolean;
  valid?: boolean;
  error?: string;
}) {
  const locked = !canSubmit || command.kind === "pending" || command.kind === "accepted";
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Typography as="h2" variant="subheading">
          Your classroom response
        </Typography>
        {state.kind === "open" ? (
          <>
            <AssessmentResponseField
              question={state.question}
              value={value}
              onChange={onChange}
              disabled={locked}
              error={error}
            />
            <Button
              className="self-start"
              disabled={locked || !valid}
              loading={command.kind === "pending"}
              loadingLabel="Submitting…"
              onClick={onSubmit}
            >
              Submit response
            </Button>
            {"detail" in command && (
              <WorkspaceNotice tone={command.kind === "failed" ? "danger" : "info"}>{command.detail}</WorkspaceNotice>
            )}
          </>
        ) : (
          <p role="status">{state.detail}</p>
        )}
      </Stack>
    </Surface>
  );
}
