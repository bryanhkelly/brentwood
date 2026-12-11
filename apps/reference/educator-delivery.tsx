import { useState } from "react";
import { TeachingBreadcrumb, TeachingClassSwitcher } from "./teaching";
import { PinnedCurriculum } from "./class-materials";
import {
  ActionDialog,
  Button,
  ClassRegistrationPage,
  LearnerClassPage,
  Link,
  NotFoundPage,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  StaffClassWorkspacePage,
  Stack,
  Typography,
  type AttendanceRecord,
} from "@becomuna/brentwood";
import { InstructionalIntelligencePanel } from "./instructional-intelligence-panel";
import { exampleClassArtwork } from "../../src/reference/fixtures/example-record-images";
import {
  canSimulatePayment,
  completePracticeActivity,
  money,
  practiceCurriculumVersion,
  practiceMeetings,
  practiceSiteName,
  registerPracticeLearner,
  savePracticeAttendance,
  simulatePayment,
  tuitionLabel,
} from "./educator-state";
import { classPath, educatorClassPath, educatorCoursePath, routes } from "./routes";
import { siteProjection, type PilotState } from "./state";

type Props = { id: string; state: PilotState; update: (next: PilotState) => void; go: (path: string) => void };
const learner = { id: "alex", label: "Alex Morgan", detail: "Community learner" };

function Unpublished({ go }: Pick<Props, "go">) {
  return (
    <PageFrame>
      <PageHeader title="Class unavailable" />
      <Notice>The independent educator has not published this class.</Notice>
      <Button onClick={() => go(routes.offerings.path)}>Review offerings</Button>
    </PageFrame>
  );
}

export function EducatorRegistration({ id, state, update, go }: Props) {
  const [confirm, setConfirm] = useState(false);
  const practice = state.practice.offerings.find((item) => item.id === id);
  if (practice?.status !== "published") return <Unpublished go={go} />;
  return (
    <>
      <ClassRegistrationPage
        state={{
          kind: "ready",
          data: {
            title: practice.title,
            imageSrc: exampleClassArtwork,
            subtitle:
              practiceSiteName(practice.site, siteProjection(state).site) +
              " · " +
              state.educatorPublicProfile.displayName,
            status: practice.registered ? { label: "Enrolled", tone: "success" } : { label: "Open", tone: "info" },
            availability: [
              { label: "Available seats", value: String(practice.capacity - Number(practice.registered)) },
              { label: "Schedule", value: "Four weekly sessions from " + practice.start },
            ],
            participant: learner.label,
            registrationStatus: practice.registered ? "Enrolled" : "Not registered",
            participation: "Noncredit · " + tuitionLabel(practice.tuition),
            participationTitle: practice.registered ? "Registration confirmed" : undefined,
            commands: practice.registered ? (
              <Stack>
                <Notice tone="success">Your place is confirmed.</Notice>
                <Button onClick={() => go(classPath(id))}>Open my class</Button>
              </Stack>
            ) : (
              <Button
                disabled={practice.tuition > 0 && !canSimulatePayment(state.practice, practice)}
                onClick={() =>
                  practice.tuition > 0
                    ? setConfirm(true)
                    : update({ ...state, practice: registerPracticeLearner(state.practice, id) })
                }
              >
                {practice.tuition > 0 ? "Review simulated payment" : "Confirm registration"}
              </Button>
            ),
          },
        }}
        actions={
          <Button asChild variant="outline">
            <Link href={"#" + routes.publicEducator.path}>View instructor</Link>
          </Button>
        }
        notice={
          practice.tuition > 0 ? (
            <Notice>Payment processing is not enabled. No payment details are collected.</Notice>
          ) : undefined
        }
      />
      <ActionDialog
        open={confirm}
        title="Confirm simulated tuition payment"
        description={
          "Record a payment of " + money(practice.tuition * 100) + " and confirm enrollment. No money will be charged."
        }
        confirmLabel="Simulate payment"
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          update({ ...state, practice: simulatePayment(state.practice, id) });
          setConfirm(false);
        }}
      />
    </>
  );
}

export function EducatorDelivery({ id, state, update, go }: Props) {
  const selected = state.practice.offerings.find((item) => item.id === id);
  const [tab, setTab] = useState("overview");
  const [attendance, setAttendance] = useState(selected?.attendance ?? {});
  const [saved, setSaved] = useState(false);
  const practice = state.practice.offerings.find((item) => item.id === id);
  if (practice?.status !== "published") return <Unpublished go={go} />;
  const learners = practice.registered ? [learner] : [];
  const meetings = practiceMeetings(practice.start);
  const pinned = practiceCurriculumVersion(practice, state.educatorCurriculum, state.educatorAuthoredCourses);
  const records: Record<string, Record<string, AttendanceRecord>> = {
    [learner.id]: Object.fromEntries(
      meetings.map((meeting) => [meeting.id, { value: attendance[meeting.id] ?? "", editable: true }]),
    ),
  };
  const site = practiceSiteName(practice.site, siteProjection(state).site);
  return (
    <StaffClassWorkspacePage
      state={{
        kind: "ready",
        record: {
          name: practice.title,
          imageSrc: exampleClassArtwork,
          subtitle: "Independent educator · " + site,
          status: { label: "Published", tone: "success" },
          facts: [
            { label: "Instructor", value: state.educatorPublicProfile.displayName },
            { label: "Delivery", value: "In person · Room A" },
            { label: "Curriculum version", value: String(practice.version) },
          ],
          summary: [
            { id: "enrolled", label: "Enrolled", value: String(learners.length) },
            { id: "sessions", label: "Sessions", value: String(meetings.length) },
            {
              id: "activity",
              label: "Recorded learner activities",
              value: (practice.completedActivityIds?.length ?? 0) + " / " + (pinned?.items.length ?? 0),
            },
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
            rows: meetings.map((meeting) => ({
              id: meeting.id,
              name: meeting.detail,
              planned: meeting.label,
              actual: "Not recorded",
            })),
          },
        },
      }}
      selectedTab={tab}
      onTabChange={setTab}
      breadcrumbs={<TeachingBreadcrumb teachingRole="practice" />}
      actions={<TeachingClassSwitcher state={state} teachingRole="practice" classId={id} go={go} />}
      overviewContent={
        <Panel title="Class preparation" description="Review the pinned curriculum and roster before instruction.">
          <Stack>
            <InstructionalIntelligencePanel state={state} teachingRole="practice" classId={id} expanded />
            {pinned ? (
              <PinnedCurriculum title={practice.title} version={pinned} />
            ) : (
              <Notice>No pinned curriculum is available.</Notice>
            )}
            {practice.registered && (
              <Panel title="Learner participation">
                <Stack gap="compact">
                  {pinned?.items.map((item) => (
                    <Typography key={item.id} as="p">
                      {item.title +
                        " · " +
                        (practice.completedActivityIds?.includes(item.id) ? "Completed" : "Not completed")}
                    </Typography>
                  ))}
                </Stack>
              </Panel>
            )}
            <Notice>Changes in the curriculum editor do not change this published Class version.</Notice>
            <Button variant="outline" onClick={() => go(educatorCoursePath(practice.course))}>
              Open curriculum editor
            </Button>
          </Stack>
        </Panel>
      }
      attendance={{
        matrix: {
          learners,
          meetings,
          records,
          options: [
            { id: "present", label: "Present" },
            { id: "late", label: "Late" },
            { id: "absent", label: "Absent" },
          ],
          onChange: (_learner, meeting, value) => {
            setAttendance((previous) => ({ ...previous, [meeting]: value }));
            setSaved(false);
          },
        },
        actions: (
          <Button
            disabled={!practice.registered}
            onClick={() => {
              update({ ...state, practice: savePracticeAttendance(state.practice, id, attendance) });
              setSaved(true);
            }}
          >
            Save attendance
          </Button>
        ),
        notice: saved && <Notice tone="success">Attendance saved.</Notice>,
      }}
    />
  );
}

/** The enrolled learner consumes the same immutable course version as the instructor. */
export function EducatorLearnerClass({
  id,
  state,
  update,
  go,
  lessonId,
  focused = false,
}: Props & { lessonId?: string; focused?: boolean }) {
  const offering = state.practice.offerings.find((item) => item.id === id);
  const pinned =
    offering && practiceCurriculumVersion(offering, state.educatorCurriculum, state.educatorAuthoredCourses);
  const items = pinned?.items ?? [];
  const completed = offering?.completedActivityIds ?? [];
  // Position is stable within an immutable pinned version, even for legacy content IDs.
  const activityPath = (index: number) => "activity-" + (index + 1);
  const [initialIndex] = useState(() =>
    Math.max(
      0,
      items.findIndex((item) => !completed.includes(item.id)),
    ),
  );
  const selectedIndex = lessonId ? items.findIndex((_, index) => activityPath(index) === lessonId) : initialIndex;
  const selected = items[selectedIndex];
  if (!offering || offering.status !== "published" || !offering.registered || !pinned || !selected) {
    return (
      <NotFoundPage
        message="Enroll in this published Class before opening its pinned learning activities."
        onReturn={() => go(educatorClassPath(id, "registration"))}
      />
    );
  }
  const done = completed.includes(selected.id);
  return (
    <LearnerClassPage
      focused={focused}
      state={{
        kind: "ready",
        title: offering.title,
        description: "Teacher-authored curriculum · " + practiceSiteName(offering.site, siteProjection(state).site),
        imageSrc: exampleClassArtwork,
        instructors: [
          {
            id: "independent-educator",
            name: state.educatorPublicProfile.displayName,
            detail: "Independent educator",
            profileAllowed: true,
            profileHref: "#/people/independent-educator",
          },
        ],
        headerMetadata: [{ label: "Pinned curriculum", value: "Version " + pinned.id }],
        session: { title: selected.title, detail: "Activity " + (selectedIndex + 1) },
        delivery: {
          kind: "independent",
          title: "Independent study",
          detail: "Record explicit activity participation. This does not award a grade, credit or attendance.",
          actions: (
            <Button
              disabled={done}
              onClick={() =>
                update({
                  ...state,
                  practice: completePracticeActivity(
                    state.practice,
                    id,
                    selected.id,
                    state.educatorCurriculum,
                    state.educatorAuthoredCourses,
                  ),
                })
              }
            >
              {done ? "Activity completed" : "Mark activity complete"}
            </Button>
          ),
        },
        activities: items.map((item, index) => ({
          id: activityPath(index),
          title: item.title,
          detail: item.kind === "assessment" ? "Assessment activity" : "Instructional content",
          href: "#" + classPath(id, { lesson: activityPath(index), tab: "overview" }),
          state: completed.includes(item.id) ? "complete" : "available",
          openAllowed: true,
        })),
        selectedActivityId: activityPath(selectedIndex),
        progress: { label: "Class progress", value: completed.length, max: items.length },
        sessionTabId: "overview",
        selectedTab: "overview",
        tabs: [
          {
            id: "overview",
            label: "Overview",
            content: (
              <Panel title={selected.title}>
                <Stack>
                  <Typography as="p">{selected.body}</Typography>
                  {selected.kind === "assessment" && (
                    <Notice>Assessment participation is not an official scored result.</Notice>
                  )}
                </Stack>
              </Panel>
            ),
          },
        ],
      }}
      onSelectActivity={(lesson) => go(classPath(id, { lesson, tab: "overview" }))}
      onTabChange={() => undefined}
      onOpenInstructor={() => go(routes.publicEducator.path)}
    />
  );
}
