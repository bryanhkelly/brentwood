import { attendanceCells } from "./class-instruction-state";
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
  SelectionCard,
  Stack,
  Textarea,
  Typography,
  TeachingDashboardPage,
  useFormValidation,
  CheckboxField,
  PageSection,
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
  activeRoomFor,
  approvedPickup,
  releaseLearner,
  transferLearner,
  pendingHandoff,
  requestHandoff,
  acceptHandoff,
  supervisors,
  roomModes,
  assistanceTopics,
  advanceAssistance,
  requestAssistance,
  classRoomDistribution,
  type Supervisor,
  type AssistanceTopic,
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
      metricsAction={<Link href={"#" + routes.scopedReporting.path}>View reporting</Link>}
      metrics={[
        { label: "Expected learners", value: people.length },
        { label: "Learners here", value: people.filter((x) => p?.presence[x.id]?.status === "here").length },
        { label: "Scheduled classes", value: new Set(roomLearningPlan(state, a).map((x) => x.classId)).size },
      ]}
      schedule={roomAssignments.map((x) => ({
        id: x.id,
        date: x.date,
        timeLabel: "Dec 7 · " + x.start + "–" + x.end,
        title: x.label,
        description: roomName(state, x),
        recordHref: "#" + liveRoomPath(x.id),
      }))}
      tasks={
        <Panel title="Room tasks">
          <Stack gap="compact">
            {p?.phase === "closed" ? (
              <Typography as="p" tone="muted">
                This room period is closed. Review its record for historical outcomes.
              </Typography>
            ) : people.some((person) => !p?.presence[person.id]) ? (
              <>
                <Typography as="p">
                  {people.filter((person) => !p?.presence[person.id]).length} expected learners still need a presence
                  record.
                </Typography>
                <Link href={"#" + liveRoomPath(a.id)}>Open room roster</Link>
              </>
            ) : (
              <Typography as="p" tone="muted">
                No outstanding presence records for this room period.
              </Typography>
            )}
            <Link href={"#" + routes.calendar.path}>View room calendar</Link>
          </Stack>
        </Panel>
      }
    />
  );
}
const views = [
  "Learners",
  "Attention",
  "Classes",
  "Schedule",
  "Resources",
  "Activity log",
  "Safety & handoff",
  "Room details",
] as const;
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
  if (
    !a ||
    (mode === "instructor" &&
      associatedRoom(state)?.id !== a.id &&
      !roomLearningPlan(state, a).some((x) => x.classId === "digital"))
  )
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
  const recordCheck = useFormValidation([
    ...((kind === "observation" || kind === "support") && !learner
      ? [{ id: "room-record-learner", label: "Learner", message: "Choose the learner this is about." }]
      : []),
    ...(detail.trim()
      ? []
      : [{ id: "room-record-detail", label: "Factual description", message: "Describe what happened." }]),
  ]);
  const [releaseId, setReleaseId] = useState(""),
    [verified, setVerified] = useState(false);
  const [handoffTo, setHandoffTo] = useState<Supervisor>("David Roberts"),
    [handoffNote, setHandoffNote] = useState("");
  const [transferId, setTransferId] = useState("");
  const [destination, setDestination] = useState("");
  const [transferConfirmed, setTransferConfirmed] = useState(false);
  const releaseCheck = useFormValidation(
    verified
      ? []
      : [
          {
            id: "release-verified",
            label: "Release verification",
            message: "Verify the adult's identity and authorization first.",
          },
        ],
  );
  const transferCheck = useFormValidation([
    ...(destination
      ? []
      : [
          {
            id: "transfer-destination",
            label: "Destination room",
            message: "Choose the room the learner is going to.",
          },
        ]),
    ...(transferConfirmed
      ? []
      : [
          {
            id: "transfer-confirmed",
            label: "Receipt confirmation",
            message: "Confirm the receiving adult has the learner.",
          },
        ]),
  ]);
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
        subtitle={a.label + " · December 7 · " + a.start + "–" + a.end}
        breadcrumbs={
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
              <Button disabled={conflict} onClick={() => save(openRoom(new Date().toISOString(), a))}>
                Open room
              </Button>
            )}
            {conflict && !p && (
              <Notice tone="info">Close the previous operating period before opening this room.</Notice>
            )}
            {editable && (
              <PageSection title="Room readiness" gap="compact" headingLevel="h3">
                <Stack gap="compact">
                  {readinessChecks.map((check) => (
                    <SelectionCard
                      key={check}
                      kind="checkbox"
                      title={check}
                      checked={p.readiness.includes(check)}
                      compact
                      onChange={(checked) =>
                        save({
                          ...p,
                          readiness: checked
                            ? [...new Set([...p.readiness, check])]
                            : p.readiness.filter((x) => x !== check),
                        })
                      }
                    />
                  ))}
                </Stack>
              </PageSection>
            )}
            {authorized && p && (
              <Typography as="p">
                Responsible adult: {p.supervisor} · {p.mode}
              </Typography>
            )}
            {authorized && p && (
              <Inline>
                <Button variant="outline" onClick={() => setView("Attention")}>
                  Needs attention ({p.assistance.filter((x) => x.status !== "resolved").length})
                </Button>
                <Button variant="outline" onClick={() => setView("Safety & handoff")}>
                  Emergency roster & handoff
                </Button>
              </Inline>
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
            .filter((x) => authorized || !["Activity log", "Attention", "Safety & handoff"].includes(x))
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
                <Panel key={person.id} title={person.label} description={person.detail}>
                  <Stack gap="compact">
                    <Typography as="p" role="status">
                      Current presence:{" "}
                      {presenceChoices.find((choice) => choice.id === p?.presence[person.id]?.status)?.label ??
                        "Not recorded"}
                    </Typography>
                    <Inline role="group" aria-label={person.label + " — room presence"}>
                      {presenceChoices.map((choice) => (
                        <Button
                          key={choice.id}
                          variant="outline"
                          disabled={
                            !editable ||
                            p?.presence[person.id]?.status === choice.id ||
                            (choice.id === "away" && p?.presence[person.id]?.status !== "here") ||
                            (choice.id === "departed" &&
                              !["here", "away"].includes(p?.presence[person.id]?.status ?? "")) ||
                            (choice.id === "absent" &&
                              !!p?.history.some(
                                (x) => x.learnerId === person.id && ["here", "away"].includes(x.status),
                              )) ||
                            (choice.id === "here" &&
                              !!activeRoomFor(state, person.id) &&
                              activeRoomFor(state, person.id)?.id !== a.id)
                          }
                          onClick={() => {
                            if (!editable) return;
                            if (choice.id === "departed") {
                              setReleaseId(person.id);
                              setVerified(false);
                              return;
                            }
                            save(recordPresence(p, a, person.id, choice.id, new Date().toISOString()));
                          }}
                        >
                          {choice.id === "departed" ? "Record departure" : "Mark " + choice.label.toLowerCase()}
                        </Button>
                      ))}
                    </Inline>
                    {editable && releaseId === person.id && (
                      <Panel
                        title="Confirm authorized departure"
                        description="Verify the adult and release authorization before recording departure."
                      >
                        <Stack>
                          <Typography as="p">
                            Authorized adult: {approvedPickup(person.id) ?? "None recorded"}
                          </Typography>
                          <CheckboxField
                            id="release-verified"
                            label="Identity and release authorization verified"
                            required
                            error={releaseCheck.error("release-verified")}
                            checked={verified}
                            onChange={(e) => setVerified(e.target.checked)}
                          />
                          <Inline>
                            <Button
                              disabled={!approvedPickup(person.id)}
                              onClick={() => {
                                if (!releaseCheck.check()) return;
                                save(
                                  releaseLearner(
                                    p,
                                    a,
                                    person.id,
                                    approvedPickup(person.id)!,
                                    verified,
                                    new Date().toISOString(),
                                  ),
                                );
                                setReleaseId("");
                                setVerified(false);
                              }}
                            >
                              Confirm departure
                            </Button>
                            <Button variant="outline" onClick={() => setReleaseId("")}>
                              Cancel
                            </Button>
                          </Inline>
                        </Stack>
                      </Panel>
                    )}
                    {editable && ["here", "away"].includes(p.presence[person.id]?.status ?? "") && (
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setTransferId(person.id);
                          setDestination("");
                          setTransferConfirmed(false);
                        }}
                      >
                        Transfer learner
                      </Button>
                    )}
                    {editable && transferId === person.id && (
                      <Panel title="Transfer supervision">
                        <Stack>
                          <Field label="Destination room" required error={transferCheck.error("transfer-destination")}>
                            <Select
                              id="transfer-destination"
                              value={destination}
                              onChange={(e) => setDestination(e.target.value)}
                            >
                              <option value="">Choose open assigned room</option>
                              {roomAssignments
                                .filter(
                                  (x) =>
                                    x.roomId !== a.roomId &&
                                    state.roomSupervision[x.id]?.phase === "open" &&
                                    roomLearners(x).some((y) => y.id === person.id),
                                )
                                .map((x) => (
                                  <option key={x.id} value={x.id}>
                                    {roomName(state, x)}
                                  </option>
                                ))}
                            </Select>
                          </Field>
                          <CheckboxField
                            id="transfer-confirmed"
                            required
                            error={transferCheck.error("transfer-confirmed")}
                            label="Receiving responsible adult confirmed receipt"
                            checked={transferConfirmed}
                            onChange={(e) => setTransferConfirmed(e.target.checked)}
                          />
                          <Inline>
                            <Button
                              onClick={() => {
                                if (!transferCheck.check()) return;
                                const target = roomAssignments.find((x) => x.id === destination);
                                if (target) {
                                  const next = transferLearner(state, a, target, person.id, new Date().toISOString());
                                  if (next !== state) {
                                    update(next);
                                    setTransferId("");
                                  }
                                }
                              }}
                            >
                              Confirm transfer
                            </Button>
                            <Button variant="outline" onClick={() => setTransferId("")}>
                              Cancel
                            </Button>
                          </Inline>
                        </Stack>
                      </Panel>
                    )}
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
                              {attendanceCells(state)[person.id + ":" + x.sessionId] || "Not recorded"}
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
        {view === "Attention" && authorized && (
          <Panel
            title="Needs your attention"
            description="Only explicit learner requests and unrecorded physical presence are shown. Scheduled activity does not establish disengagement."
          >
            <Stack>
              {p?.assistance
                .filter((x) => x.status !== "resolved")
                .map((x) => (
                  <Panel
                    key={x.id}
                    title={(people.find((y) => y.id === x.learnerId)?.label ?? x.learnerId) + " · " + x.topic}
                    description={x.status + " · Learner request"}
                  >
                    <Stack>
                      <Typography as="p">{x.detail || "No additional details"}</Typography>
                      <Inline>
                        <Button
                          disabled={!editable}
                          onClick={() => {
                            if (p) save(advanceAssistance(p, x.id, new Date().toISOString()));
                          }}
                        >
                          {x.status === "requested"
                            ? "Acknowledge"
                            : x.status === "acknowledged"
                              ? "Start assisting"
                              : "Resolve request"}
                        </Button>
                      </Inline>
                    </Stack>
                  </Panel>
                ))}
              {editable &&
                people
                  .filter((x) => !p.presence[x.id])
                  .map((x) => (
                    <Inline key={x.id} justify="between">
                      <Typography as="p">{x.label} · Expected; presence not recorded</Typography>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setView("Learners");
                          setSelected(x.id);
                        }}
                      >
                        Review roster
                      </Button>
                    </Inline>
                  ))}
              {!p?.assistance.some((x) => x.status !== "resolved") &&
                (!editable || people.every((x) => p.presence[x.id])) && (
                  <Typography as="p">No current attention items.</Typography>
                )}
              {!!p?.assistance.some((x) => x.status === "resolved") && (
                <Panel title="Resolved requests">
                  <Stack>
                    {p.assistance
                      .filter((x) => x.status === "resolved")
                      .map((x) => (
                        <Typography as="p" key={x.id}>
                          {people.find((y) => y.id === x.learnerId)?.label ?? x.learnerId} · {x.topic}
                        </Typography>
                      ))}
                  </Stack>
                </Panel>
              )}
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
            description="Facilitator-visible content, without answer keys or grading controls."
          >
            <Stack>{plan.map(material)}</Stack>
          </Panel>
        )}
        {view === "Activity log" && authorized && (
          <Panel
            title="Observations and room issues"
            description="Record factual observations. Emergency notifications are not enabled."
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
                    <Field label="Learner" required error={recordCheck.error("room-record-learner")}>
                      <Select id="room-record-learner" value={learner} onChange={(e) => setLearner(e.target.value)}>
                        <option value="">Choose learner</option>
                        {people.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  )}
                  <Field label="Factual description" required error={recordCheck.error("room-record-detail")}>
                    <Textarea id="room-record-detail" value={detail} onChange={(e) => setDetail(e.target.value)} />
                  </Field>
                  <Button
                    onClick={() => {
                      if (!recordCheck.check()) return;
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
        {view === "Safety & handoff" && authorized && (
          <Stack>
            <Panel
              title="Emergency roster"
              description="Locally recorded physical presence, not class attendance. Reconcile against actual people in the room. This reference does not notify emergency services."
            >
              <Stack>
                {people.map((x) => (
                  <Inline key={x.id} justify="between">
                    <Typography as="p">{x.label}</Typography>
                    <Typography as="p">{p?.presence[x.id]?.status ?? "Unconfirmed"}</Typography>
                  </Inline>
                ))}
                <Typography as="p" tone="muted" variant="caption">
                  Here and away require reconciliation before room closure. Records remain available in this browser
                  while disconnected if the application is already loaded.
                </Typography>
              </Stack>
            </Panel>
            <Panel
              title="Room responsibility handoff"
              description="The room stays open and all learner records and unresolved requests remain intact."
            >
              <Stack>
                {p && <Typography as="p">Current responsible adult: {p.supervisor}</Typography>}
                {editable && pendingHandoff(p) && (
                  <Panel title="Pending handoff" description={pendingHandoff(p)!.from + " → " + pendingHandoff(p)!.to}>
                    <Stack>
                      <Typography as="p">{pendingHandoff(p)!.note || "No note"}</Typography>
                      <Notice tone="info">
                        Confirm the receiving adult has accepted responsibility. A live handoff requires the separately
                        authenticated recipient.
                      </Notice>
                      <Button onClick={() => save(acceptHandoff(p, pendingHandoff(p)!.to, new Date().toISOString()))}>
                        Accept as {pendingHandoff(p)!.to}
                      </Button>
                    </Stack>
                  </Panel>
                )}
                {editable && !pendingHandoff(p) && (
                  <>
                    <Field label="Incoming facilitator">
                      <Select value={handoffTo} onChange={(e) => setHandoffTo(e.target.value as Supervisor)}>
                        {supervisors.map((x) => (
                          <option key={x} value={x} disabled={x === p.supervisor}>
                            {x}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Handoff notes">
                      <Textarea value={handoffNote} onChange={(e) => setHandoffNote(e.target.value)} />
                    </Field>
                    <Typography as="p">
                      Here: {people.filter((x) => p.presence[x.id]?.status === "here").length} · Away:{" "}
                      {people.filter((x) => p.presence[x.id]?.status === "away").length} · Open support requests:{" "}
                      {p.assistance.filter((x) => x.status !== "resolved").length}
                    </Typography>
                    <Button
                      disabled={handoffTo === p.supervisor}
                      onClick={() => save(requestHandoff(p, handoffTo, handoffNote, new Date().toISOString()))}
                    >
                      Request handoff
                    </Button>
                  </>
                )}
                {p?.handoffs
                  .filter((x) => x.acceptedAt)
                  .map((x) => (
                    <Typography key={x.requestedAt} as="p">
                      {x.from + " → " + x.to + " · Accepted"}
                    </Typography>
                  ))}
              </Stack>
            </Panel>
            <Panel title="Departure and transfer history">
              <Stack>
                {p?.releases.map((x, i) => (
                  <Typography key={i} as="p">
                    {people.find((y) => y.id === x.learnerId)?.label + " · " + x.kind + " · " + x.recipient}
                  </Typography>
                ))}
                {!p?.releases.length && <Typography as="p">No departures recorded.</Typography>}
              </Stack>
            </Panel>
          </Stack>
        )}
        {view === "Room details" && (
          <Panel title="Room details">
            <Stack>
              <Typography as="p">Community Learning Center · {room}</Typography>
              {editable && (
                <Field label="Room operating mode">
                  <Select value={p.mode} onChange={(e) => save({ ...p, mode: e.target.value as RoomPeriod["mode"] })}>
                    {roomModes.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </Select>
                </Field>
              )}
              {editable && p.mode !== "Independent learning lab" && (
                <Typography as="p" tone="muted">
                  Shared instruction is directed by the instructor; coordinate local equipment and display access.
                </Typography>
              )}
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

export function ActiveRoomContext({ state, persona }: { state: PilotState; persona: string }) {
  const rooms = roomAssignments.filter(
    (a) =>
      state.roomSupervision[a.id]?.phase === "open" &&
      (persona === "facilitation" || (persona === "teaching" && canOperateRoom(a, "instructor", state))),
  );
  if (persona === "dashboard") {
    const a = activeRoomFor(state, "alex");
    return a ? (
      <Notice announcement="off">
        <Inline justify="between">
          <Typography as="p">{roomName(state, a)} · Local room support available</Typography>
          <Link href={"#" + routes.roomHelp.path}>Request room assistance</Link>
        </Inline>
      </Notice>
    ) : null;
  }
  return rooms.length ? (
    <Stack gap="compact">
      {rooms.map((a) => (
        <Notice key={a.id} announcement="off" tone="success">
          <Inline justify="between">
            <Typography as="p">
              {roomName(state, a)} · Open ·{" "}
              {roomLearners(a).filter((x) => state.roomSupervision[a.id]?.presence[x.id]?.status === "here").length}{" "}
              here
            </Typography>
            <Link href={"#" + liveRoomPath(a.id, persona === "teaching" ? "instructor" : "facilitator")}>
              Return to room
            </Link>
          </Inline>
        </Notice>
      ))}
    </Stack>
  ) : null;
}
export function LearnerRoomHelp({ state, update }: { state: PilotState; update: (s: PilotState) => void }) {
  const a = activeRoomFor(state, "alex"),
    p = a ? state.roomSupervision[a.id] : undefined;
  const [topic, setTopic] = useState<AssistanceTopic>("Technology problem"),
    [detail, setDetail] = useState("");
  return (
    <PageFrame>
      <PageHeader
        title="Request room assistance"
        subtitle="Ask your responsible adult for local support. For urgent issues, speak to the responsible adult directly."
      />
      <Stack>
        {!a || !p ? (
          <Notice tone="info">
            No open room with confirmed physical presence. Speak to your site or instructor for help.
          </Notice>
        ) : (
          <Panel title={roomName(state, a)} description={"Responsible adult: " + p.supervisor}>
            <Stack>
              <Field label="Assistance topic">
                <Select
                  value={topic}
                  onChange={(event) => {
                    const next = assistanceTopics.find((item) => item === event.target.value);
                    if (next) setTopic(next);
                  }}
                >
                  {assistanceTopics.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Optional details">
                <Textarea value={detail} onChange={(e) => setDetail(e.target.value)} />
              </Field>
              <Button
                disabled={p.assistance.some(
                  (x) => x.learnerId === "alex" && x.topic === topic && x.status !== "resolved",
                )}
                onClick={() => {
                  update({
                    ...state,
                    roomSupervision: {
                      ...state.roomSupervision,
                      [a.id]: requestAssistance(
                        p,
                        "alex",
                        topic,
                        detail,
                        crypto.randomUUID(),
                        new Date().toISOString(),
                      ),
                    },
                  });
                  setDetail("");
                }}
              >
                Send room request
              </Button>
              <Typography as="p" tone="muted" variant="caption">
                Local reference request only. No external notification is sent.
              </Typography>
              {p.assistance
                .filter((x) => x.learnerId === "alex")
                .map((x) => (
                  <Panel key={x.id} title={x.topic} description={x.status}>
                    <Typography as="p">{x.detail || "No additional details"}</Typography>
                  </Panel>
                ))}
            </Stack>
          </Panel>
        )}
        <Link href={"#" + routes.dashboard.path}>Return home</Link>
      </Stack>
    </PageFrame>
  );
}
export function InstructorRoomAwareness({ state }: { state: PilotState }) {
  const rows = classRoomDistribution(state, "digital");
  return (
    <Panel
      title="Learning locations"
      description="Scheduled room distribution for this class. Physical presence and instructional attendance are separate."
    >
      <Stack>
        {rows.map(({ assignment, ids, period }) => (
          <Inline key={assignment.id} justify="between">
            <Stack gap="compact">
              <Link href={"#" + liveRoomPath(assignment.id, "instructor")}>{roomName(state, assignment)}</Link>
              <Typography as="p" tone="muted">
                {assignment.label +
                  " · " +
                  (period?.supervisor ?? (assignment.id === "support-lab" ? "Angela Davis" : "Michelle Johnson"))}
              </Typography>
            </Stack>
            <Typography as="p">
              {ids.length} scheduled · {ids.filter((id) => period?.presence[id]?.status === "here").length} here
              (recorded)
            </Typography>
          </Inline>
        ))}
        {!rows.length && <Typography as="p">No scheduled room groups for this session.</Typography>}
      </Stack>
    </Panel>
  );
}
