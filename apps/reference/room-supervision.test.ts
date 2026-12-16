import { attendanceCells } from "./class-instruction-state.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { initialState, restoreState } from "./state.ts";
import {
  roomAssignments,
  roomLearners,
  roomLearningPlan,
  openRoom,
  recordPresence,
  closeRoom,
  canCloseRoom,
  canOperateRoom,
  approvedPickup,
  releaseLearner,
  requestAssistance,
  advanceAssistance,
  requestHandoff,
  acceptHandoff,
  activeRoomFor,
  transferLearner,
  classRoomDistribution,
} from "./room-supervision.ts";
test("physical room presence and multi-class plans are independent of instructional attendance", () => {
  const s = initialState(),
    a = roomAssignments[0],
    at = "2026-12-07T17:00:00Z";
  assert.ok(roomLearners(a).some((x) => x.id === "taylor"));
  assert.ok(new Set(roomLearningPlan(s, a).map((x) => x.classId)).size >= 3);
  assert.ok(roomLearningPlan(s, a).filter((x) => x.time.startsWith("09:00")).length >= 2);
  let p = recordPresence(openRoom(at), a, "alex", "here", at);
  assert.equal(canCloseRoom(p, a), false);
  assert.equal(closeRoom(p, a, at), p);
  assert.equal(recordPresence(p, a, "not-assigned", "here", at), p);
  assert.equal(attendanceCells(s)["alex:m3"], undefined);
  assert.equal(recordPresence(p, a, "alex", "departed", at), p);
  assert.equal(recordPresence(p, a, "alex", "absent", at), p);
  p = releaseLearner(p, a, "alex", approvedPickup("alex")!, true, at);
  for (const id of a.learnerIds.filter((x) => x !== "alex")) p = recordPresence(p, a, id, "absent", at);
  p = closeRoom(p, a, at);
  assert.equal(p.phase, "closed");
  assert.equal(recordPresence(p, a, "alex", "here", at), p);
  assert.deepEqual(restoreState(JSON.stringify({ ...s, roomSupervision: { [a.id]: p } })).roomSupervision[a.id], p);
  assert.equal(canOperateRoom(a, "instructor", s), false);
});

test("room assistance, verified release, handoff and transfer preserve instructional records", () => {
  const s = initialState(),
    a = roomAssignments[0],
    b = roomAssignments[2],
    at = "2026-12-07T17:00:00Z";
  let p = recordPresence(openRoom(at, a), a, "taylor", "here", at);
  p = requestAssistance(p, "taylor", "Technology problem", "Headset", "request-1", at);
  assert.equal(p.assistance[0]?.status, "requested");
  assert.equal(requestAssistance(p, "taylor", "Technology problem", "", "duplicate", at), p);
  p = advanceAssistance(p, "request-1", at);
  p = requestHandoff(p, "David Roberts", "Headset issue", at);
  assert.equal(acceptHandoff(p, "Angela Davis", at), p);
  p = acceptHandoff(p, "David Roberts", at);
  assert.equal(p.supervisor, "David Roberts");
  assert.equal(p.presence.taylor?.status, "here");
  assert.equal(releaseLearner(p, a, "taylor", "Unknown adult", true, at), p);
  const before = { ...s, roomSupervision: { [a.id]: p, [b.id]: openRoom(at, b) } };
  const after = transferLearner(before, a, b, "taylor", at);
  assert.equal(activeRoomFor(after, "taylor")?.id, b.id);
  assert.equal(after.roomSupervision[a.id]?.presence.taylor?.status, "departed");
  assert.equal(after.roomSupervision[b.id]?.assistance[0]?.status, "acknowledged");
  assert.deepEqual(after.classInstruction, before.classInstruction);
  assert.equal(classRoomDistribution(s, "digital").length, 2);
  assert.deepEqual(restoreState(JSON.stringify(after)).roomSupervision, after.roomSupervision);
});
