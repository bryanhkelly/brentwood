import { useId } from "react";
import type {
  AuthorizedAdult,
  InstructionDeviceRow,
  InstructionDeviceStatus,
  PendingRoomHandoff,
  RoomHandoffCandidate,
} from "./room-supervision";
import type { PairingCommandState } from "./facilitated-learning";
import type { QueryViewState } from "./query-state";
import type { StatusTone } from "./workspace-panel";
import type { PatternStrings } from "../ui/pattern-strings";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type RoomSupervisionControls = {
  useScopedBrentwood: typeof import("../ui/core-context").useScopedBrentwood;
  scopedStrings: Pick<PatternStrings, "forms" | "classroom">;
  Panel: typeof import("./workspace-panel").Panel;
  Stack: typeof import("../ui/layout").Stack;
  Field: typeof import("../ui/field").Field;
  Select: typeof import("../ui/select").Select;
  CheckboxField: typeof import("./checkbox-field").CheckboxField;
  Inline: typeof import("../ui/layout").Inline;
  Button: typeof import("../ui/button").Button;
  Notice: typeof import("./notice").Notice;
  useFormValidation: typeof import("./form").useFormValidation;
  Typography: typeof import("../ui/typography").Typography;
  Surface: typeof import("../ui/layout").Surface;
  Textarea: typeof import("../ui/textarea").Textarea;
  DirectoryTable: typeof import("./directory-table").DirectoryTable;
  StatusBadge: typeof import("./workspace-panel").StatusBadge;
};

export type LearnerReleasePanelContentProps = {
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
};
export type RoomHandoffPanelContentProps = {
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
};
export type InstructionDeviceTableContentProps = {
  devices: readonly InstructionDeviceRow[];
  state?: QueryViewState;
  onRetry?: () => void;
  onRegister?: () => void;
  onRetire?: (device: InstructionDeviceRow) => void;
  canManage?: boolean;
};

export function LearnerReleasePanel({
  controls,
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
}: LearnerReleasePanelContentProps & { controls: RoomSupervisionControls }) {
  const { useScopedBrentwood, scopedStrings, Panel, Stack, Field, Select, CheckboxField, Inline, Button, Notice } =
    controls;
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

export function RoomHandoffPanel({
  controls,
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
}: RoomHandoffPanelContentProps & { controls: RoomSupervisionControls }) {
  const {
    useScopedBrentwood,
    scopedStrings,
    useFormValidation,
    Panel,
    Stack,
    Typography,
    Surface,
    Inline,
    Button,
    Field,
    Textarea,
    Select,
    Notice,
  } = controls;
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

const deviceTones: Record<InstructionDeviceStatus, StatusTone> = {
  active: "success",
  unpaired: "attention",
  retired: "neutral",
};

export function InstructionDeviceTable({
  controls,
  devices,
  state,
  onRetry,
  onRegister,
  onRetire,
  canManage = false,
}: InstructionDeviceTableContentProps & { controls: RoomSupervisionControls }) {
  const { useScopedBrentwood, scopedStrings, Stack, Inline, Typography, Button, DirectoryTable, StatusBadge } =
    controls;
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
