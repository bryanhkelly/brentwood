import { useState } from "react";
import {
  Button,
  Field,
  Inline,
  Link,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  Select,
  Stack,
  Textarea,
  Typography,
  TeachingDashboardPage,
} from "@becomuna/brentwood";
import {
  roomAssignments,
  roomLearners,
  roomName,
  nextRoom,
  associatedRoom,
  roomLearningPlan,
  readinessChecks,
  presenceChoices,
  openRoom,
  recordPresence,
  canCloseRoom,
  closeRoom,
  canOperateRoom,
  type RoomAssignment,
  type RoomPeriod,
  type RoomRecord,
  type Plan,
} from "./room-supervision";
import { liveRoomPath, routes } from "./routes";
import type { PilotState } from "./state";

export function FacilitatorHome({ state, go }: { state: PilotState; go: (path: string) => void }) {
  const a = nextRoom(state),
    p = state.roomSupervision[a.id],
    people = roomLearners(a);
  return (
    <TeachingDashboardPage
      mode="facilitator"
      roomSupervision
      welcome={{ title: "Your facilitation day", context: "Community learning · Physical room supervision" }}
      subtitle="Open your room, check in learners and support their individual learning plans."
      session={{
        title: roomName(state, a),
        detail: a.label + " · Dec 7 · " + a.start + "–" + a.end,
        heading: "ROOM ASSIGNMENT",
        status: {
          label: p?.phase === "open" ? "Open" : p?.phase === "closed" ? "Closed" : "Scheduled",
          tone: p?.phase === "open" ? "success" : "neutral",
        },
        actionLabel: p?.phase === "open" ? "Return to live room" : p?.phase === "closed" ? "Review room" : "Open room",
      }}
      onOpenSession={() => go(liveRoomPath(a.id))}
      metrics={[
        { label: "Expected learners", value: people.length },
        { label: "Learners here", value: people.filter((x) => p?.presence[x.id]?.status === "here").length },
        { label: "Scheduled classes", value: new Set(roomLearningPlan(state, a).map((x) => x.classId)).size },
      ]}
      schedule={roomAssignments.map((x) => ({
        id: x.id,
        time: "Dec 7 · " + x.start + "–" + x.end,
        title: x.label,
        description: roomName(state, x),
      }))}
      related={
        <Stack>
          <Panel title="Room assignments">
            <Stack>
              {roomAssignments.map((x) => (
                <Inline key={x.id} justify="between">
                  <Stack gap="compact">
                    <Link href={"#" + liveRoomPath(x.id)}>{x.label}</Link>
                    <Typography as="p" tone="muted">
                      {roomName(state, x) + " · " + x.start + "–" + x.end}
                    </Typography>
                  </Stack>
                  <Typography as="p">{state.roomSupervision[x.id]?.phase ?? "Scheduled"}</Typography>
                </Inline>
              ))}
            </Stack>
          </Panel>
          <Link href={"#" + routes.calendar.path}>View room calendar</Link>
        </Stack>
      }
    />
  );
}
const views = ["Learners", "Classes", "Schedule", "Resources", "Activity log", "Room details"] as const;
export function LiveRoom({
  id,
  mode,
  state,
  update,
}: {
  id?: string;
  mode: "instructor" | "facilitator";
  state: PilotState;
  update: (s: PilotState) => void;
}) {
  const a = id ? roomAssignments.find((x) => x.id === id) : nextRoom(state);
  if (!a || (mode === "instructor" && associatedRoom(state)?.id !== a.id))
    return (
      <PageFrame>
        <PageHeader title="Room not available" />
        <Notice tone="info">Choose an assigned or associated room.</Notice>
        <Link href={"#" + routes.teaching.path}>Return to teaching</Link>
      </PageFrame>
    );
  return <RoomWorkspace key={a.id + mode} a={a} mode={mode} state={state} update={update} />;
}
function RoomWorkspace({
  a,
  mode,
  state,
  update,
}: {
  a: RoomAssignment;
  mode: "instructor" | "facilitator";
  state: PilotState;
  update: (s: PilotState) => void;
}) {
  const p = state.roomSupervision[a.id],
    authorized = canOperateRoom(a, mode, state),
    editable = authorized && p?.phase === "open",
    room = roomName(state, a);
  const plan = roomLearningPlan(state, a).filter((x) => authorized || x.classId === "digital"),
    people = roomLearners(a).filter((x) => authorized || plan.some((y) => y.learnerIds.includes(x.id)));
  const [view, setView] = useState<(typeof views)[number]>("Learners"),
    [selected, setSelected] = useState("");
  const [kind, setKind] = useState<RoomRecord["kind"]>("observation"),
    [learner, setLearner] = useState(""),
    [detail, setDetail] = useState("");
  const conflict = roomAssignments.some(
    (x) => x.id !== a.id && x.roomId === a.roomId && state.roomSupervision[x.id]?.phase === "open",
  );
  function save(value: RoomPeriod) {
    if (authorized) update({ ...state, roomSupervision: { ...state.roomSupervision, [a.id]: value } });
  }
  function material(x: Plan) {
    return (
      <Panel
        key={x.id}
        title={x.className + " · " + x.lesson}
        description={x.mode + " · " + x.time + " · " + x.instructor}
      >
        <Stack gap="compact">
          <Typography as="p">{x.guidance}</Typography>
          {x.materials.map((item) => (
            <Typography key={item} as="p">
              • {item}
            </Typography>
          ))}
          <Typography as="p" variant="caption" tone="muted">
            Scheduled material, not evidence of attendance or current activity.
          </Typography>
        </Stack>
      </Panel>
    );
  }
  return (
    <PageFrame width="wide">
      <PageHeader
        title="Live Room"
        eyebrow={room}
        subtitle={a.label + " · December 7 · " + a.start + "–" + a.end}
        actions={
          <Link href={"#" + (mode === "instructor" ? routes.teaching.path : routes.facilitation.path)}>
            Return to your day
          </Link>
        }
      />
      <Stack gap="relaxed">
        <Panel
          title={room}
          description={
            p?.phase === "open" ? "Room open" : p?.phase === "closed" ? "Room closed" : "Room not yet opened"
          }
        >
          <Stack>
            {!authorized && (
              <Notice tone="info">
                Associated class view only. Room operations require a separate room responsibility assignment.
              </Notice>
            )}
            {authorized && !p && (
              <Button disabled={conflict} onClick={() => save(openRoom(new Date().toISOString()))}>
                Open room
              </Button>
            )}
            {conflict && !p && (
              <Notice tone="info">Close the previous operating period before opening this room.</Notice>
            )}
            {editable && (
              <Stack gap="compact">
                <Typography as="h3" variant="subheading">
                  Room readiness
                </Typography>
                <Inline>
                  {readinessChecks.map((check) => (
                    <Button
                      key={check}
                      variant={p.readiness.includes(check) ? "outline-selected" : "outline"}
                      aria-pressed={p.readiness.includes(check)}
                      onClick={() =>
                        save({
                          ...p,
                          readiness: p.readiness.includes(check)
                            ? p.readiness.filter((x) => x !== check)
                            : [...p.readiness, check],
                        })
                      }
                    >
                      {check}
                    </Button>
                  ))}
                </Inline>
              </Stack>
            )}
            <Inline>
              {presenceChoices.map((choice) => (
                <Typography key={choice.id} as="p">
                  {choice.label}: {people.filter((x) => p?.presence[x.id]?.status === choice.id).length}
                </Typography>
              ))}
              <Typography as="p">Not recorded: {people.filter((x) => !p?.presence[x.id]).length}</Typography>
            </Inline>
            {editable && (
              <>
                <Button
                  variant="outline"
                  disabled={!canCloseRoom(p, a)}
                  onClick={() => save(closeRoom(p, a, new Date().toISOString()))}
                >
                  Close room
                </Button>
                <Typography as="p" tone="muted" variant="caption">
                  Reconcile every expected learner as departed or absent. Closing a room does not end any class.
                </Typography>
              </>
            )}
          </Stack>
        </Panel>
        <Inline role="group" aria-label="Room workspace views">
          {views
            .filter((x) => authorized || x !== "Activity log")
            .map((x) => (
              <Button
                key={x}
                variant={view === x ? "outline-selected" : "outline"}
                aria-pressed={view === x}
                onClick={() => {
                  setView(x);
                  setSelected("");
                }}
              >
                {x}
              </Button>
            ))}
        </Inline>
        {view === "Learners" && (
          <Panel
            title="Physical room roster"
            description="Presence is separate from class attendance. Assigned learning plans are not inferred current activity."
          >
            <Stack>
              {people.map((person) => (
                <Panel
                  key={person.id}
                  title={person.label}
                  description={person.detail + " · " + (p?.presence[person.id]?.status ?? "Not recorded")}
                >
                  <Stack gap="compact">
                    <Inline role="group" aria-label={person.label + " — room presence"}>
                      {presenceChoices.map((choice) => (
                        <Button
                          key={choice.id}
                          variant={
                            p?.presence[person.id]?.status === choice.id ? "selection-chip-selected" : "selection-chip"
                          }
                          aria-pressed={p?.presence[person.id]?.status === choice.id}
                          disabled={!editable}
                          onClick={() => {
                            if (editable) save(recordPresence(p, a, person.id, choice.id, new Date().toISOString()));
                          }}
                        >
                          {choice.label}
                        </Button>
                      ))}
                    </Inline>
                    {plan
                      .filter((x) => x.learnerIds.includes(person.id))
                      .map((x) => (
                        <Stack key={x.id} gap="compact">
                          <Typography as="p" variant="subheading">
                            {x.className + " · " + x.lesson}
                          </Typography>
                          <Typography as="p" tone="muted" variant="caption">
                            {x.time + " · " + x.mode + " · " + x.instructor}
                          </Typography>
                          {x.sessionId && (
                            <Typography as="p" variant="caption">
                              Instructional attendance:{" "}
                              {state.attendance[person.id + ":" + x.sessionId] || "Not recorded"}
                            </Typography>
                          )}
                        </Stack>
                      ))}
                    <Button
                      variant="ghost"
                      aria-expanded={selected === person.id}
                      onClick={() => setSelected(selected === person.id ? "" : person.id)}
                    >
                      {selected === person.id ? "Hide learning plan" : "View learning plan"}
                    </Button>
                    {selected === person.id && (
                      <Stack>{plan.filter((x) => x.learnerIds.includes(person.id)).map(material)}</Stack>
                    )}
                  </Stack>
                </Panel>
              ))}
            </Stack>
          </Panel>
        )}
        {view === "Classes" && (
          <Panel
            title="Classes represented in this room"
            description="Independent instructional experiences can run simultaneously."
          >
            <Stack>
              {[...new Set(plan.map((x) => x.classId))].map((id) => {
                const items = plan.filter((x) => x.classId === id);
                return (
                  <Panel key={id} title={items[0]!.className} description={items[0]!.instructor}>
                    <Stack>
                      {items.map((x) => (
                        <Stack key={x.id} gap="compact">
                          <Typography as="p">{x.time + " · " + x.lesson}</Typography>
                          <Typography as="p" tone="muted">
                            {people
                              .filter((y) => x.learnerIds.includes(y.id))
                              .map((y) => y.label)
                              .join(", ")}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Panel>
                );
              })}
            </Stack>
          </Panel>
        )}
        {view === "Schedule" && (
          <Panel title="Today's learning schedule">
            <Stack>{[...plan].sort((x, y) => x.time.localeCompare(y.time)).map(material)}</Stack>
          </Panel>
        )}
        {view === "Resources" && (
          <Panel
            title="Authorized learning materials"
            description="Fictional facilitator-visible content, without answer keys or grading controls."
          >
            <Stack>{plan.map(material)}</Stack>
          </Panel>
        )}
        {view === "Activity log" && authorized && (
          <Panel
            title="Observations and room issues"
            description="Record factual observations. This demo does not dispatch emergency notifications."
          >
            <Stack>
              {editable && (
                <>
                  <Field label="Record type">
                    <Select
                      value={kind}
                      onChange={(e) => {
                        setKind(e.target.value as RoomRecord["kind"]);
                        setLearner("");
                      }}
                    >
                      <option value="observation">Positive observation</option>
                      <option value="support">Learner support</option>
                      <option value="facility">Facility issue</option>
                      <option value="technology">Technology issue</option>
                    </Select>
                  </Field>
                  {(kind === "observation" || kind === "support") && (
                    <Field label="Learner">
                      <Select value={learner} onChange={(e) => setLearner(e.target.value)}>
                        <option value="">Choose learner</option>
                        {people.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  )}
                  <Field label="Factual description">
                    <Textarea value={detail} onChange={(e) => setDetail(e.target.value)} />
                  </Field>
                  <Button
                    disabled={!detail.trim() || ((kind === "observation" || kind === "support") && !learner)}
                    onClick={() => {
                      save({
                        ...p,
                        records: [
                          ...p.records,
                          {
                            id: crypto.randomUUID(),
                            learnerId: learner,
                            kind,
                            detail: detail.trim().slice(0, 2000),
                            at: new Date().toISOString(),
                          },
                        ],
                      });
                      setDetail("");
                    }}
                  >
                    Save record
                  </Button>
                </>
              )}
              {p?.records.map((x) => (
                <Panel key={x.id} title={x.kind} description={people.find((y) => y.id === x.learnerId)?.label ?? room}>
                  <Typography as="p">{x.detail}</Typography>
                </Panel>
              ))}
              {p?.history.map((x, i) => (
                <Typography key={i} as="p">
                  {people.find((y) => y.id === x.learnerId)?.label +
                    " · " +
                    x.status +
                    " · " +
                    new Date(x.at).toLocaleTimeString()}
                </Typography>
              ))}
            </Stack>
          </Panel>
        )}
        {view === "Room details" && (
          <Panel title="Room details">
            <Stack>
              <Typography as="p">Community Learning Center · {room}</Typography>
              <Typography as="p">
                Operating period: {a.start}–{a.end}
              </Typography>
              <Typography as="p">
                Physical supervision, learner support and facility readiness. Instructional sessions are managed
                separately by instructors.
              </Typography>
            </Stack>
          </Panel>
        )}
      </Stack>
    </PageFrame>
  );
}
