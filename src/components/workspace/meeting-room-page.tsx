import type { ComponentProps } from "react";
import { DeferredContent } from "./deferred-feature-boundary";
import type * as Content from "./meeting-room-content";

export type {
  MeetingRoomPerson,
  MeetingRoomDevice,
  MeetingRoomControl,
  MeetingRoomControls,
  MeetingRoomPanel,
  MeetingRoomContent,
} from "./meeting-room-content";

const loadMeetingRoom = () => import("./meeting-room-content").then((module) => ({ default: module.MeetingRoom }));
/**
 * A full-screen live meeting: everyone's picture, a shared screen, the people in it and the viewer's controls.
 * The caller owns the connection, who may join and the media; nothing here records attendance.
 */
export function MeetingRoom(props: ComponentProps<typeof Content.MeetingRoom>) {
  return <DeferredContent load={loadMeetingRoom} props={props} />;
}

const loadClassroomScreen = () =>
  import("./meeting-room-content").then((module) => ({ default: module.ClassroomScreen }));
/**
 * The screen at the front of a room: what the class is looking at, the teacher and the people online.
 * It has no controls; the teacher decides what it shows.
 */
export function ClassroomScreen(props: ComponentProps<typeof Content.ClassroomScreen>) {
  return <DeferredContent load={loadClassroomScreen} props={props} />;
}

const loadMeetingRoomPreview = () =>
  import("./meeting-room-content").then((module) => ({ default: module.MeetingRoomPreview }));
/** Before joining: see yourself, choose the microphone and camera, and see who is already there. */
export function MeetingRoomPreview(props: ComponentProps<typeof Content.MeetingRoomPreview>) {
  return <DeferredContent load={loadMeetingRoomPreview} props={props} />;
}
