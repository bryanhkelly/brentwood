import { StaffResources } from "./resources";
import { useState } from "react";
import {
  Button,
  ClassAttendanceMatrix,
  DashboardShortcut,
  Field,
  Inline,
  Select,
  Textarea,
  Link,
  ProductIcon,
  Notice,
  Panel,
  StaffClassWorkspacePage,
  Stack,
  Typography,
  TeachingDashboardPage,
  type AttendanceRecord,
  type ScoreRecord,
} from "@becomuna/brentwood";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { activities, meetings } from "../../src/reference/fixtures/pilot-teaching";
import { launchSchedule } from "../../src/reference/fixtures/site-launch-state";
import { exampleClassArtwork } from "../../src/reference/fixtures/example-record-images";
import { enrolledPeople, instructorFor, type PilotState, type RoomOperationsState } from "./state";
import { licensedMaterials, licensingCourses } from "./licensing-state";
import { routes, staffClassPath } from "./routes";
import { ContextCalendar } from "./calendar";
import { assessmentTitle } from "./assessment-state";

export type StaffMode = "instructor" | "facilitator";

export function StaffHome({
  state,
  mode,
  open,
  openRoom,
  update,
}: {
  state: PilotState;
  mode: StaffMode;
  open: () => void;
  openRoom?: () => void;
  update?: (state: PilotState) => void;
}) {
  if (mode === "facilitator" && openRoom && update)
    return <FacilitatorHome state={state} openClass={open} openRoom={openRoom} update={update} />;
  const learners = enrolledPeople(state);
  const nextSession = launchSchedule(state.launch).find((meeting) => meeting.id === "m3")!;
  const recorded = learners.filter((row) => state.attendance[row.id + ":m3"]).length;
  return (
    <TeachingDashboardPage
      mode={mode}
      welcome={{
        title:
          mode === "instructor" ? "Welcome, " + instructorFor(state).name.split(" ")[0] + "." : "Your facilitation day",
        context: "Community learning · December 2026",
      }}
      quickActions={
        <>
          <DashboardShortcut title="Class workspace" icon={<ProductIcon name="class" />}>
            <Link href={"#" + staffClassPath(pilotClass.id, mode)} />
          </DashboardShortcut>
          <DashboardShortcut title="Attendance" icon={<ProductIcon name="calendar" />}>
            <Button onClick={open} />
          </DashboardShortcut>
          {mode === "instructor" && (
            <DashboardShortcut title="Assessment scoring" icon={<ProductIcon name="assessment" />}>
              <Link href={"#" + routes.scoring.path} />
            </DashboardShortcut>
          )}
          {mode === "instructor" && (
            <DashboardShortcut
              title="Messages"
              description="Open instructor conversations"
              icon={<ProductIcon name="communication" />}
            >
              <Link href={"#" + routes.messages.path} />
            </DashboardShortcut>
          )}
        </>
      }
      subtitle="Community learning · AI & Digital Skills"
      session={{
        title: pilotClass.title,
        detail:
          nextSession.label + " · " + nextSession.timeLabel + " · " + (nextSession.room ?? "Community learning center"),
        heading: "NEXT SESSION",
        status: { label: "Scheduled", tone: "neutral" },
        actionLabel: "Open class",
      }}
      metrics={[
        { label: "Enrolled learners", value: learners.length },
        { label: "Sessions", value: pilotLessons.length },
        { label: "Attendance recorded", value: recorded },
      ]}
      attendance={{
        value: recorded,
        max: learners.length,
        status: { label: recorded === learners.length ? "Recorded" : "Pending", tone: "info" },
      }}
      schedule={[
        {
          id: nextSession.id,
          time: nextSession.label + " · " + nextSession.timeLabel,
          title: pilotClass.title,
          description: nextSession.room ?? "Community learning center",
        },
      ]}
      onOpenSession={open}
      onOpenAttendance={open}
    />
  );
}

export function StaffClass({
  mode,
  state,
  update,
}: {
  mode: StaffMode;
  state: PilotState;
  update: (state: PilotState) => void;
}) {
  const learners = enrolledPeople(state);
  const sessions = launchSchedule(state.launch);
  const scheduleRange = sessions[0]!.label + " – " + sessions.at(-1)!.label;
  const [tab, setTab] = useState("overview");
  const [attendance, setAttendance] = useState(state.attendance);
  const [scores, setScores] = useState(state.scores);
  const [notice, setNotice] = useState("");
  const records: Record<string, Record<string, AttendanceRecord>> = Object.fromEntries(
    learners.map((row) => [
      row.id,
      Object.fromEntries(
        meetings.map((meeting) => [
          meeting.id,
          { value: attendance[row.id + ":" + meeting.id] ?? "", editable: meeting.id === "m3" },
        ]),
      ),
    ]),
  );
  const gradeActivities = [
    ...activities,
    ...(state.assessment.adopted
      ? [{ id: "assessment-pilot", label: assessmentTitle, max: 5, detail: "Reviewed assessment" }]
      : []),
    ...state.assignments
      .filter((record) => record.state === "published" && !activities.some((item) => item.id === record.id))
      .map((record) => ({ id: record.id, label: record.title, max: record.max, detail: record.instructions })),
  ];
  const scoreRecords: Record<string, Record<string, ScoreRecord>> = Object.fromEntries(
    learners.map((row) => [
      row.id,
      Object.fromEntries(
        gradeActivities.map((activity) => {
          if (activity.id === "assessment-pilot")
            return [
              activity.id,
              {
                value: row.id === "alex" ? state.assessment.score : "",
                state: row.id === "alex" ? (state.assessment.released ? "released" : "recorded") : "draft",
                editable: false,
              },
            ];
          const record = row.id === "alex" ? state.assignments.find((item) => item.id === activity.id) : undefined;
          const grade = record?.grades.at(-1);
          return [
            activity.id,
            {
              value: record ? (grade?.points ?? "") : (scores[row.id + ":" + activity.id] ?? ""),
              state: record
                ? grade?.released
                  ? "released"
                  : grade
                    ? "recorded"
                    : "draft"
                : activity.id === "a1"
                  ? "released"
                  : activity.id === "a2"
                    ? "recorded"
                    : "draft",
              editable: !record && activity.id === "a3",
            },
          ];
        }),
      ),
    ]),
  );
  const facilitator = mode === "facilitator";
  const materials = licensedMaterials(
    state.licensing,
    licensingCourses(state.educatorCurriculum, state.educatorAuthoredCourses),
  );
  return (
    <StaffClassWorkspacePage
      state={{
        kind: "ready",
        record: {
          name: pilotClass.title,
          imageSrc: exampleClassArtwork,
          subtitle: (facilitator ? "Room facilitator" : "Instructor") + " · Community learning",
          status: { label: "In progress", tone: "info" },
          facts: [
            { label: "Instructor", value: instructorFor(state).name },
            { label: "Delivery", value: pilotClass.delivery },
            { label: "Schedule", value: scheduleRange },
          ],
          summary: [
            { id: "enrolled", label: "Enrolled", value: String(learners.length) },
            { id: "sessions", label: "Sessions", value: String(pilotLessons.length) },
          ],
          roster: {
            rows: learners.map((row) => ({
              id: row.id,
              name: row.label,
              detail: row.detail,
              mode: "Noncredit",
              status: { label: "Enrolled", tone: "success" as const },
            })),
          },
          schedule: {
            rows: sessions.map((meeting) => ({
              id: meeting.id,
              name: meeting.detail,
              planned: meeting.label + " · " + meeting.timeLabel + (meeting.room ? " · " + meeting.room : ""),
              actual:
                meeting.id === "m3"
                  ? "Not recorded"
                  : (meetings.find((item) => item.id === meeting.id)?.label ?? "Recorded"),
            })),
          },
        },
      }}
      selectedTab={tab}
      onTabChange={(id) => {
        setTab(id);
        setNotice("");
      }}
      overviewContent={
        <Stack>
          <Panel title="Next session" description="Digital evidence">
            <Button variant="outline" onClick={() => setTab("attendance")}>
              Open attendance
            </Button>
          </Panel>
          {!facilitator && (
            <Panel title="Assignments and submissions">
              <Link href={"#" + routes.assignments.path}>Manage Class assignments</Link>
            </Panel>
          )}
          <ContextCalendar state={state} persona={facilitator ? "facilitation" : "teaching"} scope="class" />
        </Stack>
      }
      resources={
        !facilitator ? (
          <Stack gap="relaxed">
            <StaffResources state={state} update={update} />
            {materials.map(({ license, listing, items }) => (
              <Panel
                key={license.id}
                title={listing.title}
                description={
                  "Licensed supplemental curriculum · Version " +
                  listing.version +
                  " · " +
                  state.educatorPublicProfile.displayName
                }
              >
                <Stack>
                  {items.map((item) => (
                    <Panel key={item.id} title={item.title}>
                      <Typography as="p">{item.body}</Typography>
                    </Panel>
                  ))}
                </Stack>
              </Panel>
            ))}
          </Stack>
        ) : undefined
      }
      attendance={{
        matrix: {
          learners,
          meetings: sessions,
          records,
          options: [
            { id: "present", label: "Present" },
            { id: "late", label: "Late" },
            { id: "absent", label: "Absent" },
            { id: "excused", label: "Excused" },
          ],
          onChange: (learner, meeting, value) => {
            setAttendance((previous) => ({ ...previous, [learner + ":" + meeting]: value }));
            setNotice("");
          },
        },
        actions: (
          <Button
            onClick={() => {
              update({ ...state, attendance });
              setNotice("Attendance saved.");
            }}
          >
            Save attendance
          </Button>
        ),
        notice: notice === "Attendance saved." && <Notice tone="success">{notice}</Notice>,
      }}
      gradebook={
        facilitator
          ? undefined
          : {
              matrix: {
                learners,
                activities: gradeActivities,
                records: scoreRecords,
                keyboardNavigation: true,
                onChange: (learner, activity, value) => {
                  setScores((previous) => ({ ...previous, [learner + ":" + activity]: value }));
                  setNotice("");
                },
              },
              actions: (
                <Button
                  disabled={learners.some((row) => {
                    const value = scores[row.id + ":a3"] ?? "";
                    return value !== "" && (!/^\d+(\.\d+)?$/.test(value) || Number(value) > 15);
                  })}
                  onClick={() => {
                    update({ ...state, scores });
                    setNotice("Grading draft saved.");
                  }}
                >
                  Save grading draft
                </Button>
              ),
              notice: notice === "Grading draft saved." && <Notice tone="success">{notice}</Notice>,
            }
      }
    />
  );
}

const readinessChecks = [
  { id: "safety", label: "Room and safety checked" },
  { id: "equipment", label: "Equipment and connectivity ready" },
  { id: "materials", label: "Learning materials available" },
] as const;
const attendanceChoices = [
  { id: "present", label: "Present" },
  { id: "late", label: "Late" },
  { id: "absent", label: "Absent" },
  { id: "excused", label: "Excused" },
];
const demoDate = "2026-12-06"; // Same fixed scenario clock as the reference calendar.
export function selectedFacilitatorSession(state: PilotState) {
  const sessions = launchSchedule(state.launch);
  const operations = state.roomOperations;
  return (
    sessions.find((s) => operations.sessions[s.id] === "active") ??
    sessions.find((s) => s.id === operations.selected) ??
    sessions.find((s) => s.date >= demoDate && operations.sessions[s.id] !== "complete") ??
    sessions.find((s) => operations.sessions[s.id] !== "complete" && s.date >= demoDate) ??
    sessions[sessions.length - 1]!
  );
}

function roomKey(session: ReturnType<typeof selectedFacilitatorSession>) {
  return session.date + ":" + (session.room ?? "Community learning center");
}

function FacilitatorHome({
  state,
  openClass,
  openRoom,
  update,
}: {
  state: PilotState;
  openClass: () => void;
  openRoom: () => void;
  update: (state: PilotState) => void;
}) {
  const session = selectedFacilitatorSession(state);
  const operations = state.roomOperations;
  const phase = operations.sessions[session.id];
  const open = operations.rooms[roomKey(session)];
  const learners = enrolledPeople(state);
  const recorded = learners.filter((learner) => !!state.attendance[learner.id + ":" + session.id]).length;
  const upcoming = launchSchedule(state.launch).filter(
    (s) => s.date >= demoDate || operations.sessions[s.id] === "active",
  );
  return (
    <TeachingDashboardPage
      mode="facilitator"
      welcome={{ title: "Your facilitation day", context: "Community learning · Assigned room operations" }}
      subtitle="Prepare the room, support learners and finish each session."
      session={{
        title: pilotClass.title,
        detail: session.label + " · " + session.timeLabel + " · " + (session.room ?? "Community learning center"),
        heading: phase === "active" ? "LIVE SESSION" : phase === "complete" ? "COMPLETED SESSION" : "NEXT ASSIGNMENT",
        status: {
          label:
            phase === "active" ? "In session" : phase === "complete" ? "Complete" : open ? "Room open" : "Room closed",
          tone: phase === "active" || phase === "complete" ? "success" : "neutral",
        },
        actionLabel:
          phase === "active"
            ? "Return to live session"
            : phase === "complete"
              ? "Review session"
              : open
                ? "Prepare session"
                : "Open room",
        objective: session.detail,
      }}
      onOpenSession={openRoom}
      onOpenAttendance={openRoom}
      metrics={[
        { label: "Expected learners", value: learners.length },
        { label: "Attendance recorded", value: recorded },
        { label: "Session records", value: operations.records.filter((r) => r.sessionId === session.id).length },
      ]}
      attendance={{
        value: recorded,
        max: learners.length,
        status: {
          label: recorded === learners.length ? "Recorded" : "Pending",
          tone: recorded === learners.length ? "success" : "info",
        },
      }}
      schedule={upcoming.map((s) => ({
        id: s.id,
        title: pilotClass.title,
        time: s.label + " · " + s.timeLabel,
        description: (s.room ?? "Community learning center") + " · " + (operations.sessions[s.id] ?? "Scheduled"),
      }))}
      related={
        <Stack>
          <Panel title="Calendar assignments">
            <Stack>
              {upcoming.map((s) => (
                <Inline key={s.id} justify="between">
                  <Stack gap="compact">
                    <Typography as="p">{s.detail}</Typography>
                    <Typography as="p" tone="muted" variant="caption">
                      {s.label + " · " + s.timeLabel + " · " + (s.room ?? "Community learning center")}
                    </Typography>
                  </Stack>
                  <Button
                    variant="outline"
                    disabled={phase === "active" && session.id !== s.id}
                    onClick={() => {
                      update({ ...state, roomOperations: { ...operations, selected: s.id } });
                      openRoom();
                    }}
                  >
                    {" "}
                    {operations.sessions[s.id] === "complete" ? "Review" : "Open session"}{" "}
                  </Button>
                </Inline>
              ))}
              {!upcoming.length && (
                <Typography as="p" tone="muted">
                  No upcoming assignments.
                </Typography>
              )}
            </Stack>
          </Panel>
          <Inline>
            <Button variant="outline" onClick={openClass}>
              Open class
            </Button>
            <Link href={"#" + routes.calendar.path}>View calendar</Link>
          </Inline>
        </Stack>
      }
    />
  );
}

export function RoomOperationsPanel({ state, update }: { state: PilotState; update: (state: PilotState) => void }) {
  const session = selectedFacilitatorSession(state);
  const operations = state.roomOperations;
  const key = roomKey(session);
  const open = operations.rooms[key] === true;
  const checks = operations.readiness[key] ?? [];
  const phase = operations.sessions[session.id];
  const active = phase === "active";
  const complete = phase === "complete";
  const learners = enrolledPeople(state);
  const remaining = learners.filter((learner) => !state.attendance[learner.id + ":" + session.id]);
  const [kind, setKind] = useState<RoomOperationsState["records"][number]["kind"]>("observation");
  const [learnerId, setLearnerId] = useState("");
  const [detail, setDetail] = useState("");
  const [notice, setNotice] = useState("");
  const room = session.room ?? "Community learning center";
  const roomHasActive = launchSchedule(state.launch).some(
    (s) => roomKey(s) === key && operations.sessions[s.id] === "active",
  );
  function patch(p: Partial<RoomOperationsState>) {
    update({ ...state, roomOperations: { ...operations, ...p } });
  }
  function changeAttendance(learner: string, meeting: string, value: string) {
    if (!active) return;
    update({ ...state, attendance: { ...state.attendance, [learner + ":" + meeting]: value } });
  }
  return (
    <Stack gap="relaxed">
      <Panel title="Room operations" description={session.label + " · " + session.timeLabel + " · " + room}>
        <Stack>
          <Typography as="p">
            {complete
              ? "Session complete"
              : active
                ? "Session in progress"
                : open
                  ? "Room open · prepare for instruction"
                  : "Room closed"}
          </Typography>
          {!open && !complete && (
            <Button onClick={() => patch({ rooms: { ...operations.rooms, [key]: true } })}>Open room</Button>
          )}
          {open && !active && !complete && (
            <>
              <Typography as="h3" variant="subheading">
                Room readiness
              </Typography>
              {readinessChecks.map((check) => (
                <Button
                  key={check.id}
                  variant={checks.includes(check.id) ? "outline-selected" : "outline"}
                  aria-pressed={checks.includes(check.id)}
                  onClick={() =>
                    patch({
                      readiness: {
                        ...operations.readiness,
                        [key]: checks.includes(check.id)
                          ? checks.filter((id) => id !== check.id)
                          : [...checks, check.id],
                      },
                    })
                  }
                >
                  {check.label}
                </Button>
              ))}
              <Button
                disabled={
                  checks.length !== readinessChecks.length || Object.values(operations.sessions).includes("active")
                }
                onClick={() =>
                  patch({ selected: session.id, sessions: { ...operations.sessions, [session.id]: "active" } })
                }
              >
                Start session
              </Button>
            </>
          )}
          {active && (
            <Notice tone="info">
              Record attendance and support learners. Classroom connection is not proof of attendance.
            </Notice>
          )}
          {complete && <Notice tone="success">Session completed. Attendance remains available for review.</Notice>}
          {open && !roomHasActive && (
            <Inline>
              <Button
                variant="outline"
                onClick={() =>
                  patch({
                    rooms: { ...operations.rooms, [key]: false },
                    readiness: { ...operations.readiness, [key]: [] },
                  })
                }
              >
                Close room
              </Button>
            </Inline>
          )}
          <Link href={"#" + routes.facilitation.path}>Return to your day</Link>
        </Stack>
      </Panel>
      <Panel
        title="Session attendance"
        description={learners.length - remaining.length + " of " + learners.length + " recorded"}
      >
        <Stack>
          {active && (
            <Inline>
              <Button
                variant="outline"
                disabled={!remaining.length}
                onClick={() =>
                  update({
                    ...state,
                    attendance: {
                      ...state.attendance,
                      ...Object.fromEntries(remaining.map((learner) => [learner.id + ":" + session.id, "present"])),
                    },
                  })
                }
              >
                Mark remaining present
              </Button>
            </Inline>
          )}
          <ClassAttendanceMatrix
            learners={learners}
            meetings={[session]}
            options={attendanceChoices}
            records={Object.fromEntries(
              learners.map((learner) => [
                learner.id,
                { [session.id]: { value: state.attendance[learner.id + ":" + session.id] ?? "", editable: active } },
              ]),
            )}
            onChange={changeAttendance}
          />
          {active && (
            <Typography as="p" variant="caption" tone="muted">
              Changes save immediately to the shared reference scenario.
            </Typography>
          )}
        </Stack>
      </Panel>
      <Panel
        title="Observations and room issues"
        description="Record factual observations or request local follow-up. Demo records do not notify emergency services."
      >
        <Stack>
          <Field label="Record type">
            <Select
              value={kind}
              onChange={(event) => {
                setKind(event.target.value as typeof kind);
                setLearnerId("");
                setNotice("");
              }}
            >
              <option value="observation">Positive observation</option>
              <option value="learner-support">Learner support</option>
              <option value="facility">Facility issue</option>
              <option value="technology">Technology issue</option>
            </Select>
          </Field>
          {(kind === "observation" || kind === "learner-support") && (
            <Field label="Learner">
              <Select value={learnerId} onChange={(event) => setLearnerId(event.target.value)}>
                <option value="">Choose learner</option>
                {learners.map((learner) => (
                  <option key={learner.id} value={learner.id}>
                    {learner.label}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label="Factual description">
            <Textarea value={detail} onChange={(event) => setDetail(event.target.value)} />
          </Field>
          <Inline>
            <Button
              disabled={
                !open ||
                !detail.trim() ||
                ((kind === "observation" || kind === "learner-support") && (!active || !learnerId))
              }
              onClick={() => {
                patch({
                  records: [
                    ...operations.records,
                    {
                      id: crypto.randomUUID(),
                      sessionId: session.id,
                      room,
                      learnerId,
                      kind,
                      detail: detail.trim().slice(0, 2000),
                      recordedAt: new Date().toISOString(),
                    },
                  ],
                });
                setDetail("");
                setNotice("Record saved in the reference scenario.");
              }}
            >
              Save record
            </Button>
          </Inline>
          {notice && <Notice tone="success">{notice}</Notice>}
          {operations.records
            .filter((record) => record.sessionId === session.id)
            .map((record) => (
              <Panel
                key={record.id}
                title={
                  record.kind === "observation"
                    ? "Positive observation"
                    : record.kind === "learner-support"
                      ? "Learner support"
                      : record.kind === "facility"
                        ? "Facility issue"
                        : "Technology issue"
                }
                description={learners.find((learner) => learner.id === record.learnerId)?.label ?? record.room}
              >
                <Typography as="p">{record.detail}</Typography>
              </Panel>
            ))}
        </Stack>
      </Panel>
      {active && (
        <Panel
          title="Complete session"
          description={
            remaining.length
              ? remaining.length + " learners still need an attendance status."
              : "All attendance is recorded."
          }
        >
          <Button
            disabled={remaining.length > 0}
            onClick={() => patch({ sessions: { ...operations.sessions, [session.id]: "complete" } })}
          >
            Complete session
          </Button>
        </Panel>
      )}
    </Stack>
  );
}
