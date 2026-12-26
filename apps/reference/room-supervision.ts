import { displayTimes } from "./dates.ts";
import { launchRooms, launchSchedule } from "../../src/reference/fixtures/site-launch-state.ts";
import { learners } from "../../src/reference/fixtures/pilot-teaching.ts";
import type { PilotState } from "./state.ts";

export const roomAssignments = [
  {
    id: "morning-lab",
    roomId: "room",
    date: "2026-12-07",
    start: "09:00",
    end: "12:00",
    label: "Morning learning lab",
    learnerIds: ["alex", "sam", "maya", "taylor"],
    instructorAssigned: false,
  },
  {
    id: "afternoon-lab",
    roomId: "room",
    date: "2026-12-07",
    start: "13:00",
    end: "15:00",
    label: "Afternoon supervised study",
    learnerIds: ["alex", "sam", "taylor"],
    instructorAssigned: true,
  },
  {
    id: "support-lab",
    roomId: "room-2",
    date: "2026-12-07",
    start: "09:00",
    end: "12:00",
    label: "Parallel learning support lab",
    learnerIds: ["jordan", "taylor"],
    instructorAssigned: false,
  },
] as const;
export type RoomAssignment = (typeof roomAssignments)[number];
export type Presence = "here" | "away" | "departed" | "absent";
export type RoomRecord = {
  id: string;
  learnerId: string;
  kind: "observation" | "support" | "facility" | "technology";
  detail: string;
  at: string;
};
export const assistanceTopics = [
  "Technology problem",
  "Finding materials",
  "Learning assistance",
  "Joining my class",
  "Need to leave the room",
  "Something else",
] as const;
export type AssistanceTopic = (typeof assistanceTopics)[number];
export type AssistanceStatus = "requested" | "acknowledged" | "assisting" | "resolved";
export type Assistance = {
  id: string;
  learnerId: string;
  topic: AssistanceTopic;
  detail: string;
  status: AssistanceStatus;
  at: string;
  updatedAt: string;
};
export const roomModes = [
  "Independent learning lab",
  "Shared instruction",
  "Hybrid learning",
  "Open learning center",
] as const;
export type RoomMode = (typeof roomModes)[number];
export const supervisors = ["Michelle Johnson", "David Roberts", "Angela Davis"] as const;
export type Supervisor = (typeof supervisors)[number];
export type Handoff = { from: Supervisor; to: Supervisor; requestedAt: string; acceptedAt?: string; note: string };
export type Release = { learnerId: string; at: string; kind: "pickup" | "transfer"; recipient: string };
export type RoomPeriod = {
  phase: "open" | "closed";
  openedAt: string;
  closedAt?: string;
  readiness: string[];
  presence: Record<string, { status: Presence; at: string }>;
  history: { learnerId: string; status: Presence; at: string }[];
  records: RoomRecord[];
  assistance: Assistance[];
  supervisor: Supervisor;
  handoffs: Handoff[];
  releases: Release[];
  mode: RoomMode;
};
export type RoomSupervision = Record<string, RoomPeriod>;
export const readinessChecks = [
  "Room and safety checked",
  "Equipment and connectivity ready",
  "Learning materials available",
];
export const presenceChoices: { id: Presence; label: string }[] = [
  { id: "here", label: "Here" },
  { id: "away", label: "Away" },
  { id: "departed", label: "Departed" },
  { id: "absent", label: "Absent" },
];
export function roomLearners(a: RoomAssignment) {
  return [...learners, { id: "taylor", label: "Taylor Brooks", detail: "Grade 10" }].filter((p) =>
    (a.learnerIds as readonly string[]).includes(p.id),
  );
}
export function roomName(s: PilotState, a: RoomAssignment) {
  return (
    launchRooms(s.launch).find((room) => room.id === a.roomId)?.room ??
    (a.roomId === "room-2" ? "Learning Room 2" : "Learning Room 1")
  );
}
export function nextRoom(s: PilotState) {
  return (
    roomAssignments.find((a) => s.roomSupervision[a.id]?.phase === "open") ??
    roomAssignments.find((a) => !s.roomSupervision[a.id]) ??
    roomAssignments[0]
  );
}
export function associatedRoom(s: PilotState) {
  const room = s.launch.operationsPlan?.sessionRooms?.m3;
  const session = launchSchedule(s.launch).find((x) => x.id === "m3");
  if (!room || !session || !launchRooms(s.launch).some((x) => x.id === room)) return undefined;
  return roomAssignments.find(
    (a) => a.roomId === room && a.date === session.date && a.start < session.end && a.end > session.start,
  );
}
export function canOperateRoom(a: RoomAssignment, mode: "instructor" | "facilitator", s: PilotState) {
  return mode === "facilitator" || (a.instructorAssigned && associatedRoom(s)?.id === a.id);
}
export function openRoom(at: string, a: RoomAssignment = roomAssignments[0]): RoomPeriod {
  return {
    phase: "open",
    openedAt: at,
    readiness: [],
    presence: {},
    history: [],
    records: [],
    assistance: [],
    supervisor: a.id === "support-lab" ? "Angela Davis" : "Michelle Johnson",
    handoffs: [],
    releases: [],
    mode: a.id === "support-lab" ? "Independent learning lab" : "Hybrid learning",
  };
}
export function activeRoomFor(s: PilotState, learnerId: string) {
  return roomAssignments.find((a) => {
    const p = s.roomSupervision[a.id];
    return p?.phase === "open" && ["here", "away"].includes(p.presence[learnerId]?.status ?? "");
  });
}
export function pendingHandoff(p: RoomPeriod) {
  return p.handoffs.find((h) => !h.acceptedAt);
}
export function requestHandoff(p: RoomPeriod, to: Supervisor, note: string, at: string): RoomPeriod {
  if (p.phase !== "open" || p.supervisor === to || !supervisors.includes(to) || pendingHandoff(p)) return p;
  return {
    ...p,
    handoffs: [...p.handoffs, { from: p.supervisor, to, requestedAt: at, note: note.trim().slice(0, 1000) }],
  };
}
export function acceptHandoff(p: RoomPeriod, actor: Supervisor, at: string): RoomPeriod {
  const h = pendingHandoff(p);
  if (p.phase !== "open" || !h || h.to !== actor || h.from !== p.supervisor) return p;
  return { ...p, supervisor: actor, handoffs: p.handoffs.map((x) => (x === h ? { ...x, acceptedAt: at } : x)) };
}
export function requestAssistance(
  p: RoomPeriod,
  learnerId: string,
  topic: AssistanceTopic,
  detail: string,
  id: string,
  at: string,
): RoomPeriod {
  if (
    p.phase !== "open" ||
    !["here", "away"].includes(p.presence[learnerId]?.status ?? "") ||
    !assistanceTopics.includes(topic) ||
    p.assistance.some((x) => x.id === id || (x.learnerId === learnerId && x.topic === topic && x.status !== "resolved"))
  )
    return p;
  return {
    ...p,
    assistance: [
      ...p.assistance,
      { id, learnerId, topic, detail: detail.trim().slice(0, 1000), status: "requested", at, updatedAt: at },
    ],
  };
}
export function advanceAssistance(p: RoomPeriod, id: string, at: string): RoomPeriod {
  const next = {
    requested: "acknowledged",
    acknowledged: "assisting",
    assisting: "resolved",
    resolved: "resolved",
  } as const;
  if (p.phase !== "open" || !p.assistance.some((x) => x.id === id && x.status !== "resolved")) return p;
  return {
    ...p,
    assistance: p.assistance.map((x) => (x.id === id ? { ...x, status: next[x.status], updatedAt: at } : x)),
  };
}
export function approvedPickup(learnerId: string) {
  return (
    {
      alex: "Morgan family guardian",
      sam: "Rivera family guardian",
      maya: "Chen family guardian",
      jordan: "Lee family guardian",
      taylor: "Brooks family guardian",
    } as Record<string, string>
  )[learnerId];
}
export function releaseLearner(
  p: RoomPeriod,
  a: RoomAssignment,
  learnerId: string,
  recipient: string,
  verified: boolean,
  at: string,
): RoomPeriod {
  if (
    !verified ||
    !recipient ||
    recipient !== approvedPickup(learnerId) ||
    !["here", "away"].includes(p.presence[learnerId]?.status ?? "")
  )
    return p;
  return recordPresence(p, a, learnerId, "departed", at, { learnerId, recipient, at, kind: "pickup" });
}
export function transferLearner(
  s: PilotState,
  from: RoomAssignment,
  to: RoomAssignment,
  learnerId: string,
  at: string,
): PilotState {
  const origin = s.roomSupervision[from.id],
    destination = s.roomSupervision[to.id];
  if (
    from.roomId === to.roomId ||
    origin?.phase !== "open" ||
    destination?.phase !== "open" ||
    !["here", "away"].includes(origin.presence[learnerId]?.status ?? "") ||
    !roomLearners(to).some((x) => x.id === learnerId) ||
    ["here", "away"].includes(destination.presence[learnerId]?.status ?? "")
  )
    return s;
  const released = recordPresence(origin, from, learnerId, "departed", at, {
    learnerId,
    recipient: roomName(s, to),
    at,
    kind: "transfer",
  });
  const arrived = recordPresence(destination, to, learnerId, "here", at);
  if (released === origin || arrived === destination) return s;
  const requests = released.assistance.filter((x) => x.learnerId === learnerId && x.status !== "resolved");
  return {
    ...s,
    roomSupervision: {
      ...s.roomSupervision,
      [from.id]: { ...released, assistance: released.assistance.filter((x) => !requests.includes(x)) },
      [to.id]: { ...arrived, assistance: [...arrived.assistance, ...requests] },
    },
  };
}
export function classRoomDistribution(s: PilotState, classId: string) {
  return roomAssignments.flatMap((a) => {
    const ids = [
      ...new Set(
        roomLearningPlan(s, a)
          .filter((x) => x.classId === classId)
          .flatMap((x) => x.learnerIds),
      ),
    ];
    return ids.length ? [{ assignment: a, ids, period: s.roomSupervision[a.id] }] : [];
  });
}
export function recordPresence(
  p: RoomPeriod,
  a: RoomAssignment,
  id: string,
  status: Presence,
  at: string,
  release?: Release,
): RoomPeriod {
  if (
    p.phase !== "open" ||
    !(a.learnerIds as readonly string[]).includes(id) ||
    !presenceChoices.some((x) => x.id === status) ||
    (status === "departed" &&
      (!release || release.learnerId !== id || !["here", "away"].includes(p.presence[id]?.status ?? ""))) ||
    (status === "away" && p.presence[id]?.status !== "here") ||
    (status === "absent" && p.history.some((x) => x.learnerId === id && ["here", "away"].includes(x.status))) ||
    p.presence[id]?.status === status
  )
    return p;
  return {
    ...p,
    presence: { ...p.presence, [id]: { status, at } },
    history: [...p.history, { learnerId: id, status, at }],
    releases: release ? [...p.releases, release] : p.releases,
  };
}
export function canCloseRoom(p: RoomPeriod, a: RoomAssignment) {
  return (
    p.phase === "open" &&
    !pendingHandoff(p) &&
    a.learnerIds.every((id) => ["departed", "absent"].includes(p.presence[id]?.status ?? ""))
  );
}
export function closeRoom(p: RoomPeriod, a: RoomAssignment, at: string): RoomPeriod {
  return canCloseRoom(p, a) ? { ...p, phase: "closed", closedAt: at } : p;
}
export type Plan = {
  id: string;
  classId: string;
  className: string;
  instructor: string;
  time: string;
  lesson: string;
  mode: string;
  materials: string[];
  guidance: string;
  learnerIds: string[];
  sessionId?: string;
};
export function roomLearningPlan(s: PilotState, a: RoomAssignment): Plan[] {
  const plans: Plan[] =
    a.id === "morning-lab"
      ? [
          {
            id: "math",
            classId: "algebra-ii",
            className: "Algebra II",
            instructor: "Dr. Evelyn Reed",
            time: "09:00–09:45",
            lesson: "Solving quadratic equations",
            mode: "Live online",
            learnerIds: ["taylor"],
            materials: ["Quadratic equations: worked example", "Independent practice worksheet"],
            guidance:
              "Ask learners to identify coefficients and show their working. Refer content questions to the instructor.",
          },
          {
            id: "biology",
            classId: "biology",
            className: "Biology",
            instructor: "Mr. Daniel Davis",
            time: "09:00–10:00",
            lesson: "Cellular respiration",
            mode: "Self-paced",
            learnerIds: ["sam"],
            materials: ["Cellular respiration overview", "Virtual lab instructions"],
            guidance: "Confirm the lab opens and headphones work. Learners follow the lab instructions independently.",
          },
          {
            id: "english",
            classId: "english-literature",
            className: "English Literature",
            instructor: "Ms. Renee Thompson",
            time: "10:00–10:45",
            lesson: "Analyzing literary themes",
            mode: "Live online",
            learnerIds: ["maya"],
            materials: ["Reading excerpt", "Theme and evidence discussion guide"],
            guidance: "Provide a quiet area for discussion. Learners identify evidence supporting a theme.",
          },
          {
            id: "practice",
            classId: "algebra-ii",
            className: "Algebra II",
            instructor: "Dr. Evelyn Reed",
            time: "10:15–11:00",
            lesson: "Quadratic equations practice",
            mode: "Independent practice",
            learnerIds: ["alex", "taylor"],
            materials: ["Practice worksheet", "Submission checklist"],
            guidance: "Help learners locate and submit their own work.",
          },
        ]
      : a.id === "support-lab"
        ? [
            {
              id: "support-biology",
              classId: "biology",
              className: "Biology",
              instructor: "Mr. Daniel Davis",
              time: "10:00–11:00",
              lesson: "Cellular respiration",
              mode: "Self-paced",
              learnerIds: ["jordan"],
              materials: ["Virtual lab instructions"],
              guidance: "Support access to the lab.",
            },
            {
              id: "support-practice",
              classId: "algebra-ii",
              className: "Algebra II",
              instructor: "Dr. Evelyn Reed",
              time: "11:00–12:00",
              lesson: "Quadratic equations review",
              mode: "Independent practice",
              learnerIds: ["taylor"],
              materials: ["Practice checklist"],
              guidance: "Taylor is scheduled to transfer from the morning lab for review.",
            },
          ]
        : [
            {
              id: "review",
              classId: "biology",
              className: "Biology",
              instructor: "Mr. Daniel Davis",
              time: "13:00–14:00",
              lesson: "Cellular respiration review",
              mode: "Independent practice",
              learnerIds: ["sam"],
              materials: ["Lab review checklist", "Respiration vocabulary"],
              guidance: "Encourage review of lab notes.",
            },
            {
              id: "review-math",
              classId: "algebra-ii",
              className: "Algebra II",
              instructor: "Dr. Evelyn Reed",
              time: "13:00–14:00",
              lesson: "Quadratic equations review",
              mode: "Self-paced",
              learnerIds: ["alex", "taylor"],
              materials: ["Worked example", "Practice checklist"],
              guidance: "Assist with access, not answers.",
            },
          ];
  const session = launchSchedule(s.launch).find(
    (x) => x.id === "m3" && x.date === a.date && x.start < a.end && x.end > a.start,
  );
  if (session)
    plans.push({
      id: session.id,
      classId: "digital",
      className: "AI & Digital Skills",
      instructor: "Assigned digital skills instructor",
      time: displayTimes(session.start, session.end),
      lesson: session.detail,
      mode: "Shared instruction",
      learnerIds: ["alex", "jordan", "maya"].filter((id) => (a.learnerIds as readonly string[]).includes(id)),
      materials: [
        "Digital evidence: compare sources and verify claims",
        "Evidence reflection: identify a claim, find evidence and explain reliability",
      ],
      guidance: "Support access to the display and reflection assignment. The instructor directs instruction.",
      sessionId: session.id,
    });
  return plans;
}
export function restoreRoomSupervision(raw: unknown): RoomSupervision {
  if (!raw || typeof raw !== "object") return {};
  const result: RoomSupervision = {};
  for (const a of roomAssignments) {
    const p = (raw as RoomSupervision)[a.id];
    if (!p || !["open", "closed"].includes(p.phase) || typeof p.openedAt !== "string") continue;
    const validId = (id: string) => (a.learnerIds as readonly string[]).includes(id);
    const validStatus = (status: unknown) => presenceChoices.some((x) => x.id === status);
    result[a.id] = {
      phase: p.phase,
      openedAt: p.openedAt,
      ...(typeof p.closedAt === "string" ? { closedAt: p.closedAt } : {}),
      readiness: Array.isArray(p.readiness) ? p.readiness.filter((x) => readinessChecks.includes(x)) : [],
      presence: Object.fromEntries(
        Object.entries(p.presence ?? {}).filter(
          ([id, x]) => validId(id) && x && validStatus(x.status) && typeof x.at === "string",
        ),
      ),
      history: Array.isArray(p.history)
        ? p.history
            .filter((x) => x && validId(x.learnerId) && validStatus(x.status) && typeof x.at === "string")
            .slice(-1000)
        : [],
      assistance: Array.isArray(p.assistance)
        ? p.assistance
            .filter(
              (x) =>
                x &&
                validId(x.learnerId) &&
                typeof x.id === "string" &&
                assistanceTopics.includes(x.topic) &&
                ["requested", "acknowledged", "assisting", "resolved"].includes(x.status) &&
                typeof x.detail === "string" &&
                typeof x.at === "string" &&
                typeof x.updatedAt === "string",
            )
            .slice(-200)
        : [],
      supervisor: supervisors.includes(p.supervisor)
        ? p.supervisor
        : a.id === "support-lab"
          ? "Angela Davis"
          : "Michelle Johnson",
      handoffs: Array.isArray(p.handoffs)
        ? p.handoffs
            .filter(
              (x) =>
                x &&
                supervisors.includes(x.from) &&
                supervisors.includes(x.to) &&
                typeof x.note === "string" &&
                typeof x.requestedAt === "string" &&
                (x.acceptedAt === undefined || typeof x.acceptedAt === "string"),
            )
            .slice(-100)
        : [],
      releases: Array.isArray(p.releases)
        ? p.releases
            .filter(
              (x) =>
                x &&
                validId(x.learnerId) &&
                ["pickup", "transfer"].includes(x.kind) &&
                typeof x.recipient === "string" &&
                typeof x.at === "string",
            )
            .slice(-500)
        : [],
      mode: roomModes.includes(p.mode)
        ? p.mode
        : a.id === "support-lab"
          ? "Independent learning lab"
          : "Hybrid learning",
      records: Array.isArray(p.records)
        ? p.records
            .filter(
              (x) =>
                x &&
                typeof x.id === "string" &&
                typeof x.detail === "string" &&
                typeof x.at === "string" &&
                (!x.learnerId || validId(x.learnerId)) &&
                ["observation", "support", "facility", "technology"].includes(x.kind),
            )
            .slice(-200)
        : [],
    };
  }
  return result;
}
