import type { ReactNode } from "react";
import { DeferredContent } from "./deferred-feature-boundary";

/** How many people chose each answer. Never who chose what. */
export type ClassRoomResult = { label: string; count: number };

/** The viewer's own answer. Omit it for a teacher or a room screen, which only look. */
export type ClassRoomAnswer = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  /** The answer was received; it cannot be changed. */
  sent?: boolean;
  pending?: boolean;
  disabled?: boolean;
  error?: string;
};

/** A command in a class panel. */
export type ClassRoomCommand = { label: string; onSelect: () => void; primary?: boolean };

/** What the class does next, as planned. */
export type ClassRoomPlanned = {
  id: string;
  title: string;
  detail?: string;
  kind: "video" | "question" | "task";
  action: ClassRoomCommand;
};

/** One learner's attendance as the teacher marks it. */
export type ClassRoomAttendee = {
  id: string;
  name: string;
  /** Where they are, such as Online or In Harbor Hall. Never a mark. */
  place?: string;
  /** What is recorded or chosen. */
  mark?: string;
  /** Asked only when the mark needs a reason. */
  reason?: string;
  needsReason?: boolean;
};

export type ClassRoomActivityProps = {
  /** Who asks, such as the teacher's name. */
  from?: string;
  title: string;
  text?: string;
  choices?: readonly string[];
  answer?: ClassRoomAnswer;
  results?: readonly ClassRoomResult[];
  /** How many have answered, already worded. */
  answered?: string;
  closed?: boolean;
  large?: boolean;
};

export type ClassRoomActivitiesProps = {
  current?: { title: string; detail?: string; commands: readonly ClassRoomCommand[] };
  /** Hands that are up, the longest first. */
  hands?: readonly { id: string; name: string; onLower: () => void }[];
  planned?: readonly ClassRoomPlanned[];
  /** The form for a question made up in class, shown when the teacher asks for it. */
  composer?: ReactNode;
  /** A command is being sent, so the others wait. */
  busy?: boolean;
  notice?: ReactNode;
  onEnd?: () => void;
};

export type ClassRoomAttendanceProps = {
  people: readonly ClassRoomAttendee[];
  marks: readonly { value: string; label: string }[];
  onMark: (id: string, mark: string) => void;
  onReason: (id: string, reason: string) => void;
  /** Called once every absence has its reason. */
  onSave: () => void;
  saving?: boolean;
  /** Attendance cannot be recorded now; `notice` says why. */
  disabled?: boolean;
  notice?: ReactNode;
};

const loadClassRoomActivity = () =>
  import("./class-room-panels-content").then((module) => ({ default: module.ClassRoomActivity }));
/**
 * What a class looks at together: a question with its choices, the viewer's own answer, or the
 * counts once the teacher shows them. `large` is for a screen across a room.
 */
export function ClassRoomActivity(props: ClassRoomActivityProps) {
  return <DeferredContent load={loadClassRoomActivity} props={props} />;
}

const loadClassRoomActivities = () =>
  import("./class-room-panels-content").then((module) => ({ default: module.ClassRoomActivities }));
/** For the teacher: what everyone sees now, hands that are up, what comes next, and ending the class. */
export function ClassRoomActivities(props: ClassRoomActivitiesProps) {
  return <DeferredContent load={loadClassRoomActivities} props={props} />;
}

const loadClassRoomAttendance = () =>
  import("./class-room-panels-content").then((module) => ({ default: module.ClassRoomAttendance }));
/** For the teacher: mark who is here without leaving the class. Joining never marks anybody. */
export function ClassRoomAttendance(props: ClassRoomAttendanceProps) {
  return <DeferredContent load={loadClassRoomAttendance} props={props} />;
}
