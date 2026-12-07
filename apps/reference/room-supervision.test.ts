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
  assert.equal(s.attendance["alex:m3"], undefined);
  p = recordPresence(p, a, "alex", "departed", at);
  for (const id of a.learnerIds.filter((x) => x !== "alex")) p = recordPresence(p, a, id, "absent", at);
  p = closeRoom(p, a, at);
  assert.equal(p.phase, "closed");
  assert.equal(recordPresence(p, a, "alex", "here", at), p);
  assert.deepEqual(restoreState(JSON.stringify({ ...s, roomSupervision: { [a.id]: p } })).roomSupervision[a.id], p);
  assert.equal(canOperateRoom(a, "instructor", s), false);
});
