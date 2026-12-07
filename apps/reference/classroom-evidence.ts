import { classroomPromptKey, type ClassroomProjection } from "../../src/reference/fixtures/classroom-state.ts";

type Receipt = { releaseKey: string; prompt: string; response: string };
type Participation = "observed" | "check_in" | "check_out" | "assisted";
export type ClassroomEvidence = {
  responses: Receipt[];
  participation: Participation[];
  connection: "disconnected" | "connected";
  heartbeats: number;
};

export function initialClassroomEvidence(): ClassroomEvidence {
  return { responses: [], participation: [], connection: "disconnected", heartbeats: 0 };
}

export function connectDevice(state: ClassroomEvidence): ClassroomEvidence {
  return state.connection === "connected" ? state : { ...state, connection: "connected", heartbeats: 0 };
}

export function disconnectDevice(state: ClassroomEvidence): ClassroomEvidence {
  return state.connection === "disconnected" ? state : { ...state, connection: "disconnected" };
}

export function heartbeatDevice(state: ClassroomEvidence): ClassroomEvidence {
  return state.connection === "connected" ? { ...state, heartbeats: state.heartbeats + 1 } : state;
}

export function recordClassroomResponse(
  state: ClassroomEvidence,
  prompt: ClassroomProjection["prompt"],
  answer: string,
): ClassroomEvidence {
  const key = classroomPromptKey(prompt);
  if (
    state.connection !== "connected" ||
    !prompt ||
    !answer.trim() ||
    state.responses.some((item) => item.releaseKey === key) ||
    (prompt.choices?.length && !prompt.choices.some((_, index) => String(index) === answer))
  )
    return state;
  return {
    ...state,
    responses: [...state.responses, { releaseKey: key, prompt: prompt.text, response: answer.trim().slice(0, 1000) }],
  };
}

export function recordParticipation(state: ClassroomEvidence, kind: Participation): ClassroomEvidence {
  if (state.participation.includes(kind)) return state;
  if (kind === "check_out" && !state.participation.includes("check_in")) return state;
  return { ...state, participation: [...state.participation, kind] };
}

export function restoreClassroomEvidence(raw: unknown, connected: boolean): ClassroomEvidence {
  const seed = initialClassroomEvidence();
  if (!raw || typeof raw !== "object") return connected ? connectDevice(seed) : seed;
  const value = raw as Partial<ClassroomEvidence>;
  const responses: Receipt[] = [];
  for (const item of Array.isArray(value.responses) ? value.responses : []) {
    if (
      item &&
      typeof item.releaseKey === "string" &&
      typeof item.prompt === "string" &&
      typeof item.response === "string" &&
      item.response.trim() &&
      !responses.some((prior) => prior.releaseKey === item.releaseKey)
    ) {
      responses.push({
        releaseKey: item.releaseKey.slice(0, 6000),
        prompt: item.prompt.slice(0, 1000),
        response: item.response.slice(0, 1000),
      });
    }
  }
  const participation = (["observed", "check_in", "check_out", "assisted"] as const).filter(
    (kind) => Array.isArray(value.participation) && value.participation.includes(kind),
  );
  return {
    responses,
    participation: participation.filter((kind) => kind !== "check_out" || participation.includes("check_in")),
    connection: connected ? "connected" : "disconnected",
    heartbeats: Number.isSafeInteger(value.heartbeats) && value.heartbeats! >= 0 ? value.heartbeats! : 0,
  };
}
