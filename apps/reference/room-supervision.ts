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
    learnerIds: ["alex", "jordan", "sam", "maya", "taylor"],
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
export type RoomPeriod = {
  phase: "open" | "closed";
  openedAt: string;
  closedAt?: string;
  readiness: string[];
  presence: Record<string, { status: Presence; at: string }>;
  history: { learnerId: string; status: Presence; at: string }[];
  records: RoomRecord[];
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
  return launchRooms(s.launch).find((room) => room.id === a.roomId)?.room ?? "Learning Room 1";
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
export function openRoom(at: string): RoomPeriod {
  return { phase: "open", openedAt: at, readiness: [], presence: {}, history: [], records: [] };
}
export function recordPresence(p: RoomPeriod, a: RoomAssignment, id: string, status: Presence, at: string): RoomPeriod {
  if (
    p.phase !== "open" ||
    !(a.learnerIds as readonly string[]).includes(id) ||
    !presenceChoices.some((x) => x.id === status) ||
    p.presence[id]?.status === status
  )
    return p;
  return {
    ...p,
    presence: { ...p.presence, [id]: { status, at } },
    history: [...p.history, { learnerId: id, status, at }],
  };
}
export function canCloseRoom(p: RoomPeriod, a: RoomAssignment) {
  return (
    p.phase === "open" && a.learnerIds.every((id) => ["departed", "absent"].includes(p.presence[id]?.status ?? ""))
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
            learnerIds: ["alex", "taylor"],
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
            learnerIds: ["jordan", "sam"],
            materials: ["Cellular respiration overview", "Virtual lab instructions"],
            guidance: "Confirm the lab opens and headphones work. Learners follow the lab instructions independently.",
          },
          {
            id: "english",
            classId: "english-literature",
            className: "English Literature",
            instructor: "Ms. Renee Thompson",
            time: "09:30–10:15",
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
      time: session.start + "–" + session.end,
      lesson: session.detail,
      mode: "Shared instruction",
      learnerIds: ["alex", "jordan", "sam", "maya"].filter((id) => (a.learnerIds as readonly string[]).includes(id)),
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
