import { useState } from "react";
import {
  Stack,
  RoomSupervisionRoster,
  LearnerReleasePanel,
  RoomHandoffPanel,
  InstructionDeviceTable,
  SessionCountdown,
  type RoomRosterLearner,
  type PairingCommandState,
  type InstructionDeviceRow,
  type PendingRoomHandoff,
} from "../../index";

const initialLearners: RoomRosterLearner[] = [
  {
    id: "maya",
    name: "Maya Example",
    detail: "Grade 7",
    status: "here",
    sinceLabel: "9:02 AM",
    departure: "release-required",
  },
  {
    id: "jordan",
    name: "Jordan Sample",
    detail: "Adult learner",
    status: "here",
    sinceLabel: "9:05 AM",
    departure: "self",
  },
  { id: "riley", name: "Riley Demo", detail: "Grade 7", status: "expected", departure: "release-required" },
];

export function Supervision() {
  const [learners, setLearners] = useState(initialLearners);
  const [releasing, setReleasing] = useState<RoomRosterLearner>();
  const [adultId, setAdultId] = useState(""),
    [verified, setVerified] = useState(false),
    [command, setCommand] = useState<PairingCommandState>({ kind: "idle" });
  const set = (id: string, status: RoomRosterLearner["status"], sinceLabel: string) =>
    setLearners((rows) => rows.map((row) => (row.id === id ? { ...row, status, sinceLabel } : row)));
  return (
    <Stack gap="section">
      <RoomSupervisionRoster
        learners={learners}
        canRecord
        command={command}
        onCheckIn={(learner) => set(learner.id, "here", "10:15 AM")}
        onCheckOut={(learner) => {
          set(learner.id, "departed", "10:20 AM");
          setCommand({ kind: "accepted", detail: learner.name + " checked out." });
        }}
        onRelease={(learner) => {
          setReleasing(learner);
          setAdultId("");
          setVerified(false);
        }}
      />
      {releasing && (
        <LearnerReleasePanel
          learnerName={releasing.name}
          adults={releasing.id === "maya" ? [{ id: "parent", name: "Sam Example", relationship: "Parent" }] : []}
          adultId={adultId}
          onAdultChange={setAdultId}
          verified={verified}
          onVerifiedChange={setVerified}
          command={{ kind: "idle" }}
          onCancel={() => setReleasing(undefined)}
          onConfirm={() => {
            set(releasing.id, "departed", "10:25 AM");
            setCommand({ kind: "accepted", detail: releasing.name + " released to an authorized adult." });
            setReleasing(undefined);
          }}
        />
      )}
    </Stack>
  );
}

export function Handoff({ canAccept = false }: { canAccept?: boolean }) {
  const [recipientId, setRecipientId] = useState(""),
    [note, setNote] = useState(""),
    [pending, setPending] = useState<PendingRoomHandoff>(),
    [responsible, setResponsible] = useState("Alex Facilitator"),
    [history, setHistory] = useState<{ id: string; label: string }[]>([]);
  const candidates = [
    { id: "alex", name: "Alex Facilitator", disabled: responsible === "Alex Facilitator" },
    { id: "casey", name: "Casey Supervisor", disabled: responsible === "Casey Supervisor" },
  ];
  return (
    <RoomHandoffPanel
      responsibleAdult={responsible}
      counts={{ here: 2, away: 0, openRequests: 1 }}
      pending={pending}
      candidates={candidates}
      recipientId={recipientId}
      onRecipientChange={setRecipientId}
      note={note}
      onNoteChange={setNote}
      canRequest
      canAccept={canAccept}
      command={{ kind: "idle" }}
      history={history}
      onRequest={() => {
        const to = candidates.find((candidate) => candidate.id === recipientId)?.name ?? "";
        setPending({ from: responsible, to, note, requestedLabel: "Requested 10:30 AM" });
      }}
      onAccept={() => {
        if (!pending) return;
        setHistory((rows) => [
          ...rows,
          { id: String(rows.length), label: pending.from + " to " + pending.to + " · Accepted" },
        ]);
        setResponsible(pending.to);
        setPending(undefined);
      }}
      onDecline={() => setPending(undefined)}
    />
  );
}

const initialDevices: InstructionDeviceRow[] = [
  {
    id: "d1",
    label: "Room 104 display",
    kindLabel: "Classroom display",
    siteLabel: "Example Center",
    status: "active",
    lastSeenLabel: "Today 9:58 AM",
  },
  { id: "d2", label: "Cart tablet 3", kindLabel: "Shared tablet", siteLabel: "Example Center", status: "unpaired" },
];

export function Devices() {
  const [devices, setDevices] = useState(initialDevices);
  return (
    <InstructionDeviceTable
      devices={devices}
      canManage
      onRegister={() =>
        setDevices((rows) => [
          ...rows,
          {
            id: "d" + (rows.length + 1),
            label: "New display",
            kindLabel: "Classroom display",
            siteLabel: "Example Center",
            status: "unpaired",
          },
        ])
      }
      onRetire={(device) =>
        setDevices((rows) => rows.map((row) => (row.id === device.id ? { ...row, status: "retired" } : row)))
      }
    />
  );
}

export function Countdown() {
  return (
    <Stack>
      <SessionCountdown remainingSeconds={272} state="running" />
      <SessionCountdown remainingSeconds={0} state="ended" presentation="display" />
    </Stack>
  );
}

export function Takeover() {
  const [reason, setReason] = useState(""),
    [responsible, setResponsible] = useState("Alex Facilitator");
  return (
    <RoomHandoffPanel
      responsibleAdult={responsible}
      command={{ kind: "idle" }}
      takeover={
        responsible === "Alex Facilitator"
          ? { reason, onReasonChange: setReason, onTakeOver: () => setResponsible("Casey Supervisor") }
          : undefined
      }
    />
  );
}
