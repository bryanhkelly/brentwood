import { executeObservedCommand } from "./observed-command";
import { attendanceCells, attendanceCodes } from "./class-instruction-state";
import { classInstructionOperations as operations } from "./class-instruction-operations";
import { StaffResources } from "./resources";
import { InstitutionalCurriculum } from "./class-materials";
import { TeachingBreadcrumb, TeachingClassSwitcher, TeachingQueuePreview } from "./teaching";
import { teachingPortfolio, teachingWork } from "./teaching-state";
import { InstructionalIntelligencePanel } from "./instructional-intelligence-panel";
import { useState } from "react";
import {
  Avatar,
  Button,
  EntityCard,
  Grid,
  Inline,
  Link,
  Notice,
  Panel,
  StaffClassWorkspacePage,
  Stack,
  StatusBadge,
  TeachingDashboardPage,
  type AttendanceRecord,
  type ScoreRecord,
} from "@becomuna/brentwood";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { activities, meetings } from "../../src/reference/fixtures/pilot-teaching";
import { launchSchedule } from "../../src/reference/fixtures/site-launch-state";
import { exampleClassArtwork } from "../../src/reference/fixtures/example-record-images";
import { enrolledPeople, instructorFor, type PilotState } from "./state";
import {
  calendarRecordPath,
  personRecordPath,
  onboardingPaths,
  routes,
  staffClassPath,
  liveRoomPath,
  teacherAssignmentPath,
} from "./routes";
import { FacilitatorHome, InstructorRoomAwareness } from "./live-room";
import { associatedRoom } from "./room-supervision";
import { ContextCalendar } from "./calendar";
import { assessmentTitle } from "./assessment-state";
import { assignmentPastDue, assignmentSubmission, releasedGrade, submissionAttempt } from "./assignment-state";
import { communityToday } from "./community-schedule";

export type StaffMode = "instructor" | "facilitator";

export function StaffHome({
  state,
  mode,
  open,
  go,
}: {
  state: PilotState;
  mode: StaffMode;
  open: () => void;
  go: (path: string) => void;
}) {
  if (mode === "facilitator") return <FacilitatorHome state={state} go={go} />;
  const learners = enrolledPeople(state);
  const nextSession = launchSchedule(state.launch).find((meeting) => meeting.id === "m3")!;
  const recorded = learners.filter((row) => attendanceCells(state)[row.id + ":m3"]).length;
  const portfolio = teachingPortfolio(state, "teaching");
  return (
    <TeachingDashboardPage
      mode={mode}
      welcome={{
        title: "Welcome, " + instructorFor(state).name.split(" ")[0] + ".",
        context: "Community learning · December 2026",
      }}
      subtitle="Community learning · AI & Digital Skills"
      session={{
        title: pilotClass.title,
        detail:
          nextSession.label + " · " + nextSession.timeLabel + " · " + (nextSession.room ?? "Community learning center"),
        heading: "Next session",
        objective: meetings.find((meeting) => meeting.id === nextSession.id)?.detail,
        organization: pilotClass.delivery,
        imageSrc: exampleClassArtwork,
        metrics: [
          { label: "Enrolled learners", value: learners.length },
          { label: "Attendance outcomes recorded", value: recorded + " of " + learners.length },
          {
            label: "Open class work",
            value: teachingWork(state, "teaching").filter((work) => work.classId === pilotClass.id).length,
          },
        ],
        status: { label: "Scheduled", tone: "neutral" },
        actionLabel: "Open class",
      }}
      metrics={[
        { label: "Assigned classes", value: portfolio.length },
        { label: "Class enrollments", value: portfolio.reduce((sum, row) => sum + row.learners, 0) },
        { label: "Outstanding work", value: teachingWork(state, "teaching").length },
      ]}
      attendance={{
        value: recorded,
        max: learners.length,
        status: { label: recorded === learners.length ? "Recorded" : "Pending", tone: "info" },
      }}
      schedule={[
        {
          id: nextSession.id,
          date: nextSession.date,
          timeLabel: nextSession.label + " · " + nextSession.timeLabel,
          title: pilotClass.title,
          description: nextSession.room ?? "Community learning center",
          recordHref: "#" + calendarRecordPath(nextSession.id, "class"),
        },
      ]}
      onOpenSession={open}
      onOpenAttendance={() => go(staffClassPath(pilotClass.id, mode, "attendance"))}
      tasks={<TeachingQueuePreview state={state} teachingRole="teaching" />}
      related={
        <Stack gap="relaxed">
          <Panel title="My classes" actions={<Link href={"#" + routes.myTeaching.path}>View teaching portfolio</Link>}>
            <Grid columns={2} mobilePaging={portfolio.length > 1 ? "Assigned class cards" : undefined}>
              {portfolio.map((entry) => (
                <EntityCard
                  key={entry.id}
                  navigation="card"
                  title={entry.title}
                  href={"#" + entry.path}
                  leading={<Avatar name={entry.title} shape="square" fallbackIcon="class" />}
                  status={<StatusBadge tone="neutral">{entry.status}</StatusBadge>}
                  meta={entry.learners + (entry.learners === 1 ? " learner" : " learners")}
                >
                  {entry.description}
                </EntityCard>
              ))}
            </Grid>
          </Panel>
          <InstructionalIntelligencePanel state={state} teachingRole="teaching" />
          <Panel title="Staff onboarding">
            <Link href={"#" + onboardingPaths.staff}>Review orientation and qualifications</Link>
          </Panel>
        </Stack>
      }
    />
  );
}

export function StaffClass({
  mode,
  initialTab,
  state,
  update,
  go,
}: {
  mode: StaffMode;
  initialTab?: string;
  state: PilotState;
  update: (state: PilotState) => void;
  go: (path: string) => void;
}) {
  const learners = enrolledPeople(state);
  const sessions = launchSchedule(state.launch);
  const scheduleRange = sessions[0]!.label + " – " + sessions.at(-1)!.label;
  const [tab, setTab] = useState(initialTab ?? "overview");
  const [attendance, setAttendance] = useState<Record<string, string>>(() => attendanceCells(state));
  const [notice, setNotice] = useState("");
  const records: Record<string, Record<string, AttendanceRecord>> = Object.fromEntries(
    learners.map((row) => [
      row.id,
      Object.fromEntries(
        meetings.map((meeting) => [
          meeting.id,
          {
            value: attendance[row.id + ":" + meeting.id] ?? "",
            editable: mode === "instructor" && meeting.id === "m3",
          },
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
                state: row.id === "alex" ? (state.assessment.released ? "released" : "recorded") : "not-recorded",
                editable: false,
              },
            ];
          const record = state.assignments.find((item) => item.id === activity.id);
          const submission = record && assignmentSubmission(record, row.id);
          const grade = record && (submission?.grades.at(-1) ?? releasedGrade(record, row.id));
          // Missing work, ungraded submissions and recorded scores stay distinct; zero remains a value.
          const missing = !!record && assignmentPastDue(record, row.id, communityToday());
          return [
            activity.id,
            {
              value: grade?.points ?? "",
              state: grade?.released
                ? "released"
                : grade
                  ? "recorded"
                  : submission?.response
                    ? "draft"
                    : "not-recorded",
              ...(missing
                ? { displayLabel: "Missing" }
                : !grade && submission?.response
                  ? { displayLabel: "Submitted" }
                  : {}),
              editable: false,
            },
          ];
        }),
      ),
    ]),
  );
  const submissionRows = state.assignments
    .filter((record) => record.state === "published")
    .flatMap((record) =>
      learners.flatMap((learner) => {
        const submission = assignmentSubmission(record, learner.id);
        if (!submission.response) return [];
        const grade = submission.grades.at(-1);
        return [
          {
            id: record.id + ":" + learner.id,
            learner: learner.label,
            activity: record.title,
            submitted: "Attempt " + submissionAttempt(submission),
            status: {
              label: submission.revisionRequest
                ? "Revision requested"
                : grade?.released
                  ? "Released"
                  : grade
                    ? "Awaiting release"
                    : "Awaiting review",
              tone: grade?.released ? ("success" as const) : ("attention" as const),
            },
            reviewAllowed: true,
          },
        ];
      }),
    );
  const facilitator = mode === "facilitator";
  const linkedLearners = learners.map((row) => ({ ...row, href: "#" + personRecordPath(row.id) }));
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
            {
              label: "Instructor",
              value: (
                <Link variant="entity" href="#/people/teacher">
                  {instructorFor(state).name}
                </Link>
              ),
            },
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
              href: "#" + personRecordPath(row.id),
              openAllowed: true,
              detail: row.detail,
              mode: "Noncredit",
              status: { label: "Enrolled", tone: "success" as const },
            })),
          },
          schedule: {
            rows: sessions.map((meeting) => ({
              id: meeting.id,
              name: meeting.detail,
              href: "#" + calendarRecordPath(meeting.id, "class"),
              openAllowed: true,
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
      breadcrumbs={!facilitator && <TeachingBreadcrumb teachingRole="teaching" />}
      actions={
        !facilitator && (
          <Inline>
            <Button onClick={() => go(routes.virtualMeeting.path)}>Start virtual meeting</Button>
            <TeachingClassSwitcher state={state} teachingRole="teaching" classId={pilotClass.id} go={go} />
          </Inline>
        )
      }
      onTabChange={(id) => {
        setTab(id);
        setNotice("");
      }}
      overviewContent={
        <Stack>
          {!facilitator && (
            <InstructionalIntelligencePanel state={state} teachingRole="teaching" classId={pilotClass.id} expanded />
          )}
          <Panel title="Next session" description="Digital evidence">
            <Button variant="outline" onClick={() => setTab("attendance")}>
              Open attendance
            </Button>
          </Panel>
          {!facilitator && <InstructorRoomAwareness state={state} />}
          {!facilitator && associatedRoom(state) && (
            <Panel
              title="Associated learning room"
              description="Room authority is assigned separately from instruction."
            >
              <Link href={"#" + liveRoomPath(associatedRoom(state)!.id, "instructor")}>View associated room</Link>
            </Panel>
          )}
          {!facilitator && (
            <Panel title="Classroom Connect">
              <Link href={"#" + routes.session.path}>Open instructional controls</Link>
            </Panel>
          )}
          {!facilitator && (
            <Panel title="Instructional preparation">
              <Stack>
                <Link href={"#" + staffClassPath(pilotClass.id, "instructor", "resources")}>
                  Curriculum and teacher add-ons
                </Link>
                <Link href={"#/learning/classes/" + pilotClass.id + "?tab=resources"}>Preview learner materials</Link>
              </Stack>
            </Panel>
          )}
          {!facilitator && (
            <Panel title="Assignments and submissions">
              <Link href={"#" + routes.teacherAssignments.path}>Manage Class assignments</Link>
            </Panel>
          )}
          <ContextCalendar state={state} persona={facilitator ? "facilitation" : "teaching"} scope="class" />
        </Stack>
      }
      resources={
        !facilitator ? (
          <Stack gap="relaxed">
            <InstitutionalCurriculum state={state} instructor />
            <StaffResources state={state} update={update} />
          </Stack>
        ) : undefined
      }
      attendance={{
        matrix: {
          learners: linkedLearners,
          meetings: sessions.map((meeting) => ({ ...meeting, href: "#" + calendarRecordPath(meeting.id, "class") })),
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
        actions: facilitator ? undefined : (
          <Button
            onClick={() => {
              // Each changed cell goes through the shared Class attendance command as the lead instructor.
              const saved = attendanceCells(state);
              let next = state;
              for (const [key, value] of Object.entries(attendance)) {
                if ((saved[key] ?? "") === value) continue;
                const [learnerId, meetingId] = key.split(":");
                const input = {
                  classId: pilotClass.id,
                  actorId: "teacher",
                  sessionId: meetingId!,
                  learnerId: learnerId!,
                };
                const code = attendanceCodes.find((entry) => entry === value);
                const result = code
                  ? executeObservedCommand(operations.recordAttendance, next, { ...input, code }, undefined)
                  : executeObservedCommand(operations.clearAttendance, next, input, undefined);
                if (result.status === "rejected") {
                  setNotice(result.error.message);
                  return;
                }
                next = result.state;
              }
              update(next);
              setNotice("Attendance saved.");
            }}
          >
            Save attendance
          </Button>
        ),
        notice: notice === "Attendance saved." && <Notice tone="success">{notice}</Notice>,
      }}
      submissions={
        facilitator
          ? undefined
          : {
              state: { kind: "ready", rows: submissionRows },
              onReview: (id) => {
                const [assignmentId, learnerId] = id.split(":");
                if (assignmentId && learnerId) go(teacherAssignmentPath(assignmentId, learnerId));
              },
            }
      }
      gradebook={
        facilitator
          ? undefined
          : {
              matrix: {
                learners: linkedLearners,
                activities: gradeActivities.map((activity) => ({
                  ...activity,
                  href:
                    "#" +
                    (activity.id === "assessment-pilot" ? routes.scoring.path : teacherAssignmentPath(activity.id)),
                })),
                records: scoreRecords,
                keyboardNavigation: true,
              },
              actions: (
                <Button variant="outline" onClick={() => setTab("submissions")}>
                  Review submissions
                </Button>
              ),
              notice: (
                <Notice>Grade changes are recorded and released through the selected learner's submission.</Notice>
              ),
            }
      }
    />
  );
}
