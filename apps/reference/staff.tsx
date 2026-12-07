import { StaffResources } from "./resources";
import { TeachingClassSwitcher, TeachingQueuePreview } from "./teaching";
import { teachingPortfolio, teachingWork } from "./teaching-state";
import { useState } from "react";
import {
  Button,
  DashboardShortcut,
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
import { enrolledPeople, instructorFor, type PilotState } from "./state";
import { licensedMaterials, licensingCourses } from "./licensing-state";
import {
  calendarRecordPath,
  personRecordPath,
  routes,
  staffClassPath,
  liveRoomPath,
  teacherAssignmentPath,
} from "./routes";
import { FacilitatorHome, InstructorRoomAwareness } from "./live-room";
import { associatedRoom } from "./room-supervision";
import { ContextCalendar } from "./calendar";
import { assessmentTitle } from "./assessment-state";
import { assignmentSubmission, releasedGrade, submissionAttempt } from "./assignment-state";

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
  const recorded = learners.filter((row) => state.attendance[row.id + ":m3"]).length;
  const portfolio = teachingPortfolio(state, "teaching");
  return (
    <TeachingDashboardPage
      mode={mode}
      welcome={{
        title: "Welcome, " + instructorFor(state).name.split(" ")[0] + ".",
        context: "Community learning · December 2026",
      }}
      quickActions={
        <>
          <DashboardShortcut title="My Teaching" icon={<ProductIcon name="class" />}>
            <Link href={"#" + routes.myTeaching.path} />
          </DashboardShortcut>
          <DashboardShortcut title="Work queue" icon={<ProductIcon name="evidence" />}>
            <Link href={"#" + routes.teachingQueue.path} />
          </DashboardShortcut>
          <DashboardShortcut title="Class workspace" icon={<ProductIcon name="class" />}>
            <Link href={"#" + staffClassPath(pilotClass.id, mode)} />
          </DashboardShortcut>
          <DashboardShortcut title="Session attendance" icon={<ProductIcon name="calendar" />}>
            <Link href={"#" + staffClassPath(pilotClass.id, mode, "attendance")} />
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
          time: nextSession.label + " · " + nextSession.timeLabel,
          title: pilotClass.title,
          description: nextSession.room ?? "Community learning center",
        },
      ]}
      onOpenSession={open}
      onOpenAttendance={() => go(staffClassPath(pilotClass.id, mode, "attendance"))}
      related={<TeachingQueuePreview state={state} teachingRole="teaching" />}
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
  const [attendance, setAttendance] = useState(state.attendance);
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
                state: row.id === "alex" ? (state.assessment.released ? "released" : "recorded") : "draft",
                editable: false,
              },
            ];
          const record = state.assignments.find((item) => item.id === activity.id);
          const grade = record && (assignmentSubmission(record, row.id).grades.at(-1) ?? releasedGrade(record, row.id));
          return [
            activity.id,
            {
              value: grade?.points ?? "",
              state: grade?.released ? "released" : grade ? "recorded" : "draft",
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
      actions={
        !facilitator && <TeachingClassSwitcher state={state} teachingRole="teaching" classId={pilotClass.id} go={go} />
      }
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
              update({ ...state, attendance });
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
