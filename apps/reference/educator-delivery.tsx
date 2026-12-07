import { useState } from "react";
import {
  Button,
  ClassRegistrationPage,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  StaffClassWorkspacePage,
  type AttendanceRecord,
} from "@becomuna/brentwood";
import { exampleClassArtwork } from "../../src/reference/fixtures/example-record-images";
import { practiceMeetings, registerPracticeLearner } from "./educator-state";
import { routes } from "./routes";
import { siteProjection, type PilotState } from "./state";

type Props = { state: PilotState; update: (next: PilotState) => void; go: (path: string) => void };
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

export function EducatorRegistration({ state, update, go }: Props) {
  const practice = state.practice;
  if (practice.proposal?.status !== "published") return <Unpublished go={go} />;
  return (
    <ClassRegistrationPage
      state={{
        kind: "ready",
        data: {
          title: practice.proposal.title,
          imageSrc: exampleClassArtwork,
          subtitle: siteProjection(state).site + " · " + state.educatorPublicProfile.displayName,
          status: practice.registered ? { label: "Enrolled", tone: "success" } : { label: "Open", tone: "info" },
          availability: [
            { label: "Available seats", value: practice.registered ? "19" : "20" },
            { label: "Schedule", value: "Four Saturdays · January 2027" },
          ],
          participant: learner.label,
          registrationStatus: practice.registered ? "Enrolled" : "Not registered",
          participation: "Noncredit · No tuition",
          commands: (
            <Button
              disabled={practice.registered}
              onClick={() => update({ ...state, practice: registerPracticeLearner(practice) })}
            >
              {practice.registered ? "Registration confirmed" : "Confirm registration"}
            </Button>
          ),
        },
      }}
      actions={<Button variant="outline" onClick={() => go(routes.publicEducator.path)}>View instructor</Button>}
    />
  );
}

export function EducatorDelivery({ state, update, go }: Props) {
  const [tab, setTab] = useState("overview");
  const [attendance, setAttendance] = useState(state.practice.attendance);
  const [saved, setSaved] = useState(false);
  const practice = state.practice;
  if (practice.proposal?.status !== "published") return <Unpublished go={go} />;
  const learners = practice.registered ? [learner] : [];
  const records: Record<string, Record<string, AttendanceRecord>> = {
    [learner.id]: Object.fromEntries(
      practiceMeetings.map((meeting) => [meeting.id, { value: attendance[meeting.id] ?? "", editable: true }]),
    ),
  };
  const site = siteProjection(state).site;
  return (
    <StaffClassWorkspacePage
      state={{
        kind: "ready",
        record: {
          name: practice.proposal.title,
          imageSrc: exampleClassArtwork,
          subtitle: "Independent educator · " + site,
          status: { label: "Published", tone: "success" },
          facts: [
            { label: "Instructor", value: state.educatorPublicProfile.displayName },
            { label: "Delivery", value: "In person · Room A" },
            { label: "Curriculum version", value: String(practice.proposal.version) },
          ],
          summary: [
            { id: "enrolled", label: "Enrolled", value: String(learners.length) },
            { id: "sessions", label: "Sessions", value: String(practiceMeetings.length) },
          ],
          roster: { rows: learners.map((row) => ({
            id: row.id,
            name: row.label,
            detail: row.detail,
            mode: "Noncredit",
            status: { label: "Enrolled", tone: "success" as const },
          })) },
          schedule: {
            rows: practiceMeetings.map((meeting) => ({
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
      overviewContent={
        <Panel title="Class preparation" description="Review the pinned curriculum and roster before instruction.">
          <Button variant="outline" onClick={() => go(routes.educatorCurriculum.path)}>Open curriculum editor</Button>
        </Panel>
      }
      attendance={{
        matrix: {
          learners,
          meetings: practiceMeetings,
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
          <Button disabled={!practice.registered} onClick={() => {
            update({ ...state, practice: { ...practice, attendance } });
            setSaved(true);
          }}>
            Save attendance
          </Button>
        ),
        notice: saved && <Notice tone="success">Attendance saved.</Notice>,
      }}
    />
  );
}
