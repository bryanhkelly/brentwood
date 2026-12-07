import { useState } from "react";
import { TeachingClassSwitcher } from "./teaching";
import {
  ActionDialog,
  Button,
  ClassRegistrationPage,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  StaffClassWorkspacePage,
  Stack,
  Typography,
  type AttendanceRecord,
} from "@becomuna/brentwood";
import { exampleClassArtwork } from "../../src/reference/fixtures/example-record-images";
import {
  canSimulatePayment,
  money,
  practiceMeetings,
  practiceSiteName,
  registerPracticeLearner,
  savePracticeAttendance,
  simulatePayment,
  tuitionLabel,
} from "./educator-state";
import { educatorCourses } from "./curriculum";
import { educatorCoursePath, routes } from "./routes";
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
            commands: (
              <Button
                disabled={
                  practice.registered || (practice.tuition > 0 && !canSimulatePayment(state.practice, practice))
                }
                onClick={() =>
                  practice.tuition > 0
                    ? setConfirm(true)
                    : update({ ...state, practice: registerPracticeLearner(state.practice, id) })
                }
              >
                {practice.registered
                  ? "Registration confirmed"
                  : practice.tuition > 0
                    ? "Review simulated payment"
                    : "Confirm registration"}
              </Button>
            ),
          },
        }}
        actions={
          <Button variant="outline" onClick={() => go(routes.publicEducator.path)}>
            View instructor
          </Button>
        }
        notice={
          practice.tuition > 0 ? (
            <Notice>Reference demonstration only. No payment details are collected and no money moves.</Notice>
          ) : undefined
        }
      />
      <ActionDialog
        open={confirm}
        title="Confirm simulated tuition payment"
        description={
          "Record a fictional payment of " +
          money(practice.tuition * 100) +
          " and confirm enrollment. No money will be charged."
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
  const pinned = educatorCourses(state)
    .find((item) => item.id === practice.course)
    ?.curriculum.versions.find((item) => item.id === practice.version);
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
      actions={<TeachingClassSwitcher state={state} teachingRole="practice" classId={id} go={go} />}
      overviewContent={
        <Panel title="Class preparation" description="Review the pinned curriculum and roster before instruction.">
          <Stack>
            {(pinned?.items ?? []).map((item) => (
              <Panel key={item.id} title={item.title}>
                <Typography as="p">{item.body}</Typography>
              </Panel>
            ))}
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
