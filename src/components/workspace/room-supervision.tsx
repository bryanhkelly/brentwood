import { useId } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { useFormValidation } from "./form";
import { useScopedBrentwood } from "../ui/core-context";
import { formsStrings } from "../ui/pattern-strings";
import { defaultDomainStrings, registerDomainStrings } from "../ui/domain-strings";
registerDomainStrings();
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";
import { Notice } from "./notice";
import { CheckboxField } from "./checkbox-field";
import { DirectoryTable, type DirectoryRowAction } from "./directory-table";
import type { QueryViewState } from "./query-state";
import type { PairingCommandState } from "./facilitated-learning";

const scopedStrings = { forms: formsStrings, classroom: defaultDomainStrings.classroom };

export type RoomPresenceStatus = "expected" | "here" | "away" | "departed" | "absent";
/** One learner in a physical room. `departure` is resolved by the owner (for example the adult age rule);
 * the roster never infers it from age, enrollment or attendance. Leave it out when the owner does not
 * resolve departure: check-out is then offered without any claim about who may leave. */
export type RoomRosterLearner = {
  id: string;
  name: string;
  detail?: string;
  status: RoomPresenceStatus;
  sinceLabel?: string;
  departure?: "self" | "release-required";
  /** A command for this learner is awaiting readback. */
  pending?: boolean;
};
const presenceTones: Record<RoomPresenceStatus, StatusTone> = {
  expected: "neutral",
  here: "success",
  away: "attention",
  departed: "neutral",
  absent: "neutral",
};
const inRoom = (learner: RoomRosterLearner) => learner.status === "here" || learner.status === "away";

/** Physical-room presence board. Check-in, check-out and release are caller-owned commands; the
 * roster shows readback only. Learners who require release are routed to `onRelease`, never to check-out. */
export function RoomSupervisionRoster({
  title,
  learners,
  state,
  onRetry,
  canRecord = false,
  onCheckIn,
  onCheckOut,
  onRelease,
  command = { kind: "idle" },
}: {
  title?: string;
  learners: readonly RoomRosterLearner[];
  state?: QueryViewState;
  onRetry?: () => void;
  canRecord?: boolean;
  onCheckIn?: (learner: RoomRosterLearner) => void;
  onCheckOut?: (learner: RoomRosterLearner) => void;
  onRelease?: (learner: RoomRosterLearner) => void;
  command?: PairingCommandState;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const s = strings.classroom.supervision;
  const locked = (learner: RoomRosterLearner) => !canRecord || !!learner.pending || command.kind === "pending";
  const count = (status: RoomPresenceStatus) => learners.filter((learner) => learner.status === status).length;
  const actions: DirectoryRowAction<RoomRosterLearner>[] = [
    ...(onCheckIn
      ? [
          {
            id: "check-in",
            label: s.checkIn,
            allowed: (learner: RoomRosterLearner) => !inRoom(learner),
            disabled: locked,
            onClick: onCheckIn,
          },
        ]
      : []),
    ...(onCheckOut
      ? [
          {
            id: "check-out",
            label: s.checkOut,
            allowed: (learner: RoomRosterLearner) => inRoom(learner) && learner.departure !== "release-required",
            disabled: locked,
            onClick: onCheckOut,
          },
        ]
      : []),
    ...(onRelease
      ? [
          {
            id: "release",
            label: s.release,
            allowed: (learner: RoomRosterLearner) => inRoom(learner) && learner.departure === "release-required",
            disabled: locked,
            onClick: onRelease,
          },
        ]
      : []),
  ];
  return (
    <Stack>
      <Inline justify="between">
        <Typography as="h2" variant="subheading">
          {title ?? s.roster}
        </Typography>
        <Typography as="p" role="status" aria-atomic="true">
          {s.summary(count("here"), count("away"), count("departed"))}
        </Typography>
      </Inline>
      <DirectoryTable
        label={title ?? s.roster}
        caption={s.rosterCaption}
        rows={learners}
        rowKey={(learner) => learner.id}
        rowLabel={(learner) => learner.name}
        state={state}
        onRetry={onRetry}
        empty={<Typography as="p">{s.noLearners}</Typography>}
        columns={[
          {
            id: "learner",
            title: s.learner,
            render: (learner) => (
              <Stack gap="compact">
                <span>{learner.name}</span>
                {learner.detail && (
                  <Typography as="span" variant="caption" tone="muted">
                    {learner.detail}
                  </Typography>
                )}
              </Stack>
            ),
          },
          {
            id: "presence",
            title: s.presence,
            render: (learner) => (
              <StatusBadge tone={presenceTones[learner.status]}>{s.presenceStatus[learner.status]}</StatusBadge>
            ),
          },
          { id: "since", title: s.since, render: (learner) => learner.sinceLabel ?? "" },
          ...(learners.some((learner) => learner.departure)
            ? [
                {
                  id: "departure",
                  title: s.departure,
                  render: (learner: RoomRosterLearner) =>
                    learner.departure === "self" ? s.selfDeparture : learner.departure ? s.releaseRequired : "",
                },
              ]
            : []),
        ]}
        rowActions={actions}
      />
      {command.kind === "pending" && (
        <Typography as="p" role="status">
          {strings.classroom.requestPending}
        </Typography>
      )}
      {"detail" in command && <Notice tone={command.kind === "failed" ? "danger" : "info"}>{command.detail}</Notice>}
      <Typography as="p" variant="caption" tone="muted">
        {s.boundary}
      </Typography>
    </Stack>
  );
}

export type AuthorizedAdult = { id: string; name: string; relationship?: string };
/** Records release of a learner to an authorized adult. The authorized list and the verification
 * outcome are owner data; an empty list blocks release instead of allowing an unverified one. */
export function LearnerReleasePanel({
  learnerName,
  adults,
  adultId,
  onAdultChange,
  verified,
  onVerifiedChange,
  command,
  onConfirm,
  onCancel,
  error,
}: {
  learnerName: string;
  adults: readonly AuthorizedAdult[];
  adultId: string;
  onAdultChange: (id: string) => void;
  verified: boolean;
  onVerifiedChange: (verified: boolean) => void;
  command: PairingCommandState;
  onConfirm: () => void;
  onCancel: () => void;
  error?: string;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const s = strings.classroom.supervision;
  const pending = command.kind === "pending";
  const selected = adults.some((adult) => adult.id === adultId);
  return (
    <Panel title={s.releaseTitle(learnerName)} description={s.releaseDescription}>
      <Stack>
        {adults.length ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!pending && selected && verified) onConfirm();
            }}
          >
            <Stack>
              <Field label={s.authorizedAdult}>
                <Select value={adultId} disabled={pending} onChange={(event) => onAdultChange(event.target.value)}>
                  <option value="">{s.chooseAdult}</option>
                  {adults.map((adult) => (
                    <option key={adult.id} value={adult.id}>
                      {adult.relationship ? adult.name + " · " + adult.relationship : adult.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <CheckboxField
                label={s.verified}
                required
                checked={verified}
                disabled={pending}
                error={error}
                onChange={(event) => onVerifiedChange(event.target.checked)}
              />
              <Inline>
                <Button type="submit" disabled={!selected || !verified} loading={pending} loadingLabel={s.releasing}>
                  {s.confirmRelease}
                </Button>
                <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
                  {s.cancel}
                </Button>
              </Inline>
            </Stack>
          </form>
        ) : (
          <>
            <Notice tone="attention">{s.noAuthorizedAdult}</Notice>
            <Button variant="outline" className="self-start" onClick={onCancel}>
              {s.cancel}
            </Button>
          </>
        )}
        {"detail" in command && <Notice tone={command.kind === "failed" ? "danger" : "info"}>{command.detail}</Notice>}
      </Stack>
    </Panel>
  );
}

export type RoomHandoffCandidate = { id: string; name: string; disabled?: boolean };
export type PendingRoomHandoff = { from: string; to: string; note?: string; requestedLabel?: string };
/** Transfer of physical-room responsibility between adults. Request and acceptance are separate,
 * caller-authorized commands; only the incoming adult may accept (`canAccept`). Where the owner's
 * model is a single command by the incoming adult, supply `takeover` instead of the request flow. */
export function RoomHandoffPanel({
  responsibleAdult,
  counts,
  pending,
  candidates = [],
  recipientId = "",
  onRecipientChange,
  note = "",
  onNoteChange,
  onRequest,
  onAccept,
  onDecline,
  canRequest = false,
  canAccept = false,
  takeover,
  command,
  history = [],
}: {
  responsibleAdult: string;
  counts?: { here: number; away: number; openRequests: number };
  pending?: PendingRoomHandoff;
  candidates?: readonly RoomHandoffCandidate[];
  recipientId?: string;
  onRecipientChange?: (id: string) => void;
  note?: string;
  onNoteChange?: (note: string) => void;
  /** The incoming adult takes over directly, giving a required reason. */
  takeover?: { reason: string; onReasonChange: (reason: string) => void; onTakeOver: () => void };
  onRequest?: () => void;
  onAccept?: () => void;
  onDecline?: () => void;
  canRequest?: boolean;
  canAccept?: boolean;
  command: PairingCommandState;
  history?: readonly { id: string; label: string }[];
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const s = strings.classroom.supervision;
  const busy = command.kind === "pending";
  const recipient = candidates.find((candidate) => candidate.id === recipientId && !candidate.disabled);
  const historyId = useId();
  const reasonId = useId();
  const takeoverCheck = useFormValidation(
    takeover && !takeover.reason.trim()
      ? [{ id: reasonId, label: s.takeoverReason, message: s.takeoverReason + " " + strings.forms.required }]
      : [],
  );
  return (
    <Panel title={s.handoff} description={s.handoffDescription}>
      <Stack>
        <div role="status" aria-atomic="true">
          <Typography as="p" weight="medium">
            {s.responsibleAdult(responsibleAdult)}
          </Typography>
          {counts && (
            <Typography as="p" variant="caption" tone="muted">
              {s.handoffCounts(counts.here, counts.away, counts.openRequests)}
            </Typography>
          )}
        </div>
        {pending ? (
          <Surface tone="subtle" padding="standard">
            <Stack gap="compact">
              <Typography as="p" weight="medium">
                {s.pendingHandoff(pending.from, pending.to)}
              </Typography>
              {pending.requestedLabel && (
                <Typography as="p" variant="caption" tone="muted">
                  {pending.requestedLabel}
                </Typography>
              )}
              <Typography as="p">{pending.note?.trim() || s.noNote}</Typography>
              {canAccept && onAccept ? (
                <Inline>
                  <Button loading={busy} loadingLabel={strings.classroom.requestPending} onClick={onAccept}>
                    {s.acceptHandoff}
                  </Button>
                  {onDecline && (
                    <Button variant="outline" disabled={busy} onClick={onDecline}>
                      {s.declineHandoff}
                    </Button>
                  )}
                </Inline>
              ) : (
                <Typography as="p" variant="caption" tone="muted">
                  {s.handoffRecipientOnly}
                </Typography>
              )}
            </Stack>
          </Surface>
        ) : takeover ? (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (!busy && takeoverCheck.check()) takeover.onTakeOver();
            }}
          >
            <Stack>
              <Field label={s.takeoverReason} required error={takeoverCheck.error(reasonId)}>
                <Textarea
                  id={reasonId}
                  maxLength={1000}
                  value={takeover.reason}
                  readOnly={busy}
                  onChange={(event) => takeover.onReasonChange(event.target.value)}
                />
              </Field>
              <Button
                type="submit"
                className="self-start"
                loading={busy}
                loadingLabel={strings.classroom.requestPending}
              >
                {s.takeOver(responsibleAdult)}
              </Button>
            </Stack>
          </form>
        ) : (
          canRequest &&
          onRequest && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!busy && recipient) onRequest();
              }}
            >
              <Stack>
                <Field label={s.incoming}>
                  <Select
                    value={recipientId}
                    disabled={busy}
                    onChange={(event) => onRecipientChange?.(event.target.value)}
                  >
                    <option value="">{s.chooseIncoming}</option>
                    {candidates.map((candidate) => (
                      <option key={candidate.id} value={candidate.id} disabled={candidate.disabled}>
                        {candidate.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={s.handoffNote}>
                  <Textarea value={note} disabled={busy} onChange={(event) => onNoteChange?.(event.target.value)} />
                </Field>
                <Button
                  type="submit"
                  className="self-start"
                  disabled={!recipient}
                  loading={busy}
                  loadingLabel={strings.classroom.requestPending}
                >
                  {s.requestHandoff}
                </Button>
              </Stack>
            </form>
          )
        )}
        {"detail" in command && <Notice tone={command.kind === "failed" ? "danger" : "info"}>{command.detail}</Notice>}
        {history.length > 0 && (
          <section aria-labelledby={historyId}>
            <Typography as="h3" id={historyId} variant="label">
              {s.handoffHistory}
            </Typography>
            <ul>
              {history.map((entry) => (
                <li key={entry.id}>
                  <Typography as="span">{entry.label}</Typography>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Stack>
    </Panel>
  );
}

export type InstructionDeviceStatus = "active" | "unpaired" | "retired";
export type InstructionDeviceRow = {
  id: string;
  label: string;
  kindLabel: string;
  siteLabel: string;
  status: InstructionDeviceStatus;
  lastSeenLabel?: string;
};
const deviceTones: Record<InstructionDeviceStatus, StatusTone> = {
  active: "success",
  unpaired: "attention",
  retired: "neutral",
};
/** Site administration of registered classroom displays and shared devices. Registration and retirement
 * are caller-owned commands; contact times are owner observations, not proof of use. */
export function InstructionDeviceTable({
  devices,
  state,
  onRetry,
  onRegister,
  onRetire,
  canManage = false,
}: {
  devices: readonly InstructionDeviceRow[];
  state?: QueryViewState;
  onRetry?: () => void;
  onRegister?: () => void;
  onRetire?: (device: InstructionDeviceRow) => void;
  canManage?: boolean;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const s = strings.classroom.supervision;
  return (
    <Stack>
      <Inline justify="between">
        <Typography as="h2" variant="subheading">
          {s.devices}
        </Typography>
        {canManage && onRegister && <Button onClick={onRegister}>{s.registerDevice}</Button>}
      </Inline>
      <DirectoryTable
        label={s.devices}
        caption={s.devicesCaption}
        rows={devices}
        rowKey={(device) => device.id}
        rowLabel={(device) => device.label}
        state={state}
        onRetry={onRetry}
        empty={<Typography as="p">{s.noDevices}</Typography>}
        columns={[
          { id: "device", title: s.device, render: (device) => device.label },
          { id: "kind", title: s.deviceKind, render: (device) => device.kindLabel },
          { id: "site", title: s.site, render: (device) => device.siteLabel },
          {
            id: "status",
            title: s.deviceStatus,
            render: (device) => (
              <StatusBadge tone={deviceTones[device.status]}>{s.deviceStatusLabels[device.status]}</StatusBadge>
            ),
          },
          { id: "seen", title: s.lastSeen, render: (device) => device.lastSeenLabel ?? s.notSeen },
        ]}
        rowActions={
          canManage && onRetire
            ? [
                {
                  id: "retire",
                  label: s.retireDevice,
                  destructive: true,
                  allowed: (device) => device.status !== "retired",
                  onClick: onRetire,
                },
              ]
            : undefined
        }
      />
    </Stack>
  );
}

export type SessionCountdownState = "running" | "paused" | "ended";
function formatRemaining(total: number) {
  const seconds = Math.max(0, Math.floor(total));
  const hours = Math.floor(seconds / 3600),
    minutes = Math.floor((seconds % 3600) / 60),
    rest = seconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return hours ? hours + ":" + pad(minutes) + ":" + pad(rest) : minutes + ":" + pad(rest);
}
/** Activity timer. The caller owns the clock and supplies remaining seconds, so the facilitator console
 * and the classroom display show the same server-anchored value. The time is not announced every tick;
 * the state change is. */
export function SessionCountdown({
  label,
  remainingSeconds,
  state,
  presentation = "standard",
}: {
  label?: string;
  remainingSeconds: number;
  state: SessionCountdownState;
  presentation?: "standard" | "display";
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const s = strings.classroom.supervision;
  const time = formatRemaining(state === "ended" ? 0 : remainingSeconds);
  return (
    <Surface tone={presentation === "display" ? "plain" : "subtle"} padding="standard">
      <Stack gap="compact" align={presentation === "display" ? "center" : undefined}>
        <Inline>
          <Typography as="p" variant="label">
            {label ?? s.countdown}
          </Typography>
          <span role="status">
            <StatusBadge tone={state === "ended" ? "attention" : state === "paused" ? "neutral" : "info"}>
              {s.countdownState[state]}
            </StatusBadge>
          </span>
        </Inline>
        <Typography
          as="p"
          variant={presentation === "display" ? "page" : "metric"}
          role="timer"
          aria-label={s.remaining(time)}
        >
          {time}
        </Typography>
      </Stack>
    </Surface>
  );
}
