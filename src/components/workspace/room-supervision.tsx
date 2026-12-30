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
import { DeferredContent } from "./deferred-feature-boundary";
import type {
  RoomSupervisionControls,
  LearnerReleasePanelContentProps,
  RoomHandoffPanelContentProps,
  InstructionDeviceTableContentProps,
} from "./room-supervision-content";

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

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: RoomSupervisionControls = {
  useScopedBrentwood,
  scopedStrings,
  Panel,
  Stack,
  Field,
  Select,
  CheckboxField,
  Inline,
  Button,
  Notice,
  useFormValidation,
  Typography,
  Surface,
  Textarea,
  DirectoryTable,
  StatusBadge,
};

const loadLearnerReleasePanel = () =>
  import("./room-supervision-content").then((module) => ({ default: module.LearnerReleasePanel }));
/** Records release of a learner to an authorized adult. The authorized list and the verification
 * outcome are owner data; an empty list blocks release instead of allowing an unverified one. */
export function LearnerReleasePanel(props: LearnerReleasePanelContentProps) {
  return <DeferredContent load={loadLearnerReleasePanel} props={{ ...props, controls }} />;
}

export type RoomHandoffCandidate = { id: string; name: string; disabled?: boolean };
export type PendingRoomHandoff = { from: string; to: string; note?: string; requestedLabel?: string };

const loadRoomHandoffPanel = () =>
  import("./room-supervision-content").then((module) => ({ default: module.RoomHandoffPanel }));
/** Transfer of physical-room responsibility between adults. Request and acceptance are separate,
 * caller-authorized commands; only the incoming adult may accept (`canAccept`). Where the owner's
 * model is a single command by the incoming adult, supply `takeover` instead of the request flow. */
export function RoomHandoffPanel(props: RoomHandoffPanelContentProps) {
  return <DeferredContent load={loadRoomHandoffPanel} props={{ ...props, controls }} />;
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

const loadInstructionDeviceTable = () =>
  import("./room-supervision-content").then((module) => ({ default: module.InstructionDeviceTable }));
/** Site administration of registered classroom displays and shared devices. Registration and retirement
 * are caller-owned commands; contact times are owner observations, not proof of use. */
export function InstructionDeviceTable(props: InstructionDeviceTableContentProps) {
  return <DeferredContent load={loadInstructionDeviceTable} props={{ ...props, controls }} />;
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
