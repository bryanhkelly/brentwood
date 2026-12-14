import { useState } from "react";
import {
  DashboardPanel,
  DashboardPreviewList,
  Notice,
  PageFrame,
  PageHeader,
  Stack,
  StaffClassWorkspacePage,
} from "@becomuna/brentwood";
import {
  attendanceCodes,
  canInstruct,
  classRoster,
  classSessions,
  completionEligible,
  instructionFor,
  programClass,
  recordClassAttendance,
  setClassCompletion,
  type AttendanceCode,
} from "./class-instruction-state";
import { facultyName, siteLabel, type PilotState } from "./state";
import { programClassTeachingPath } from "./routes";

const codeLabels: Record<AttendanceCode, string> = {
  present: "Present",
  late: "Late",
  absent: "Absent",
  excused: "Excused",
};

/** Teaching home for an acting staff member: the Program Classes they lead, from shared Class records. */
export function StaffTeachingHome({ state, staffId }: { state: PilotState; staffId: string }) {
  const staff = state.staffInvitations.find((item) => item.id === staffId);
  const led = state.programPlans.filter((plan) => plan.classRecord?.deployment.facultyId === staffId);
  const active = staff?.status === "active" && staff.role === "Instructor";
  return (
    <PageFrame width="dashboard">
      <PageHeader
        title={"Teaching · " + facultyName(state, staffId)}
        subtitle={staff ? staff.role + " · " + siteLabel(state, staff.site) : "Staff record unavailable"}
      />
      <Stack gap="relaxed">
        {!active && (
          <Notice tone="attention">
            This person does not have active Instructor access. Their Classes are read-only until access is restored.
          </Notice>
        )}
        <DashboardPanel title="My classes">
          <DashboardPreviewList
            emptyMessage="No Classes are assigned to you yet."
            items={led.map((plan) => ({
              id: plan.id,
              title: plan.title,
              description:
                siteLabel(state, plan.classRecord!.deployment.site ?? "center") +
                " · " +
                classRoster(state, plan.id).length +
                " learners",
              meta: plan.classRecord!.published ? "Published" : "Not published",
              href: "#" + programClassTeachingPath(plan.id),
            }))}
          />
        </DashboardPanel>
      </Stack>
    </PageFrame>
  );
}

/** Instructor workspace for any Program Class: roster, session attendance and attendance-based completion. */
export function ProgramClassTeaching({
  state,
  update,
  classId,
  actorId,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  classId: string;
  actorId: string;
}) {
  const [tab, setTab] = useState("overview");
  const found = programClass(state, classId);
  const allowed = canInstruct(state, classId, actorId);
  if (!found || !allowed)
    return (
      <StaffClassWorkspacePage
        state={{
          kind: "restricted",
          message: found
            ? "Only the Class's lead instructor, with active access at its site, can teach a published Class."
            : "This Class is unavailable.",
        }}
        selectedTab={tab}
        onTabChange={setTab}
      />
    );
  const { planned, record } = found;
  const roster = classRoster(state, classId);
  const sessions = classSessions(state, classId);
  const instruction = instructionFor(state, classId);
  const completed = roster.filter((learner) => instruction.completions[learner.id]).length;
  return (
    <StaffClassWorkspacePage
      state={{
        kind: "ready",
        record: {
          name: planned.title,
          subtitle: "Instructor · " + siteLabel(state, record.deployment.site ?? "center"),
          status: { label: record.registrationOpen ? "Registration open" : "Published", tone: "success" },
          facts: [
            { label: "Lead instructor", value: facultyName(state, record.deployment.facultyId) },
            { label: "Capacity", value: String(record.deployment.capacity) },
            { label: "Completion", value: "Attendance at every session" },
          ],
          summary: [
            { id: "enrolled", label: "Enrolled", value: String(roster.length) },
            { id: "completed", label: "Completed", value: String(completed) },
          ],
          roster: {
            rows: roster.map((learner) => ({
              id: learner.id,
              name: learner.name,
              mode: "Noncredit",
              status: instruction.completions[learner.id]
                ? { label: "Completed", tone: "success" as const }
                : { label: "Enrolled", tone: "info" as const },
            })),
            rowActions: [
              {
                id: "complete",
                label: "Confirm completion",
                allowed: (row: { id: string }) =>
                  !instruction.completions[row.id] && completionEligible(state, classId, row.id),
                onClick: (row: { id: string }) => update(setClassCompletion(state, classId, row.id, true, actorId)),
              },
              {
                id: "reopen",
                label: "Reopen completion",
                allowed: (row: { id: string }) => Boolean(instruction.completions[row.id]),
                onClick: (row: { id: string }) => update(setClassCompletion(state, classId, row.id, false, actorId)),
              },
            ],
          },
          schedule: {
            rows: sessions.map((session) => ({
              id: session.id,
              name: session.label,
              planned: "Scheduled",
              actual: "",
            })),
          },
        },
      }}
      selectedTab={tab}
      onTabChange={setTab}
      attendance={{
        notice: !roster.length ? <Notice>No learners are registered yet.</Notice> : undefined,
        matrix: {
          learners: roster.map((learner) => ({ id: learner.id, label: learner.name })),
          meetings: sessions.map((session) => ({ id: session.id, label: session.label })),
          records: Object.fromEntries(
            roster.map((learner) => [
              learner.id,
              Object.fromEntries(
                sessions.map((session) => {
                  const code = instruction.attendance[session.id]?.[learner.id];
                  return [
                    session.id,
                    { value: code ?? "", displayLabel: code ? codeLabels[code] : "Not recorded", editable: true },
                  ];
                }),
              ),
            ]),
          ),
          options: attendanceCodes.map((code) => ({ id: code, label: codeLabels[code] })),
          onChange: (learnerId, sessionId, value) =>
            update(
              recordClassAttendance(
                state,
                classId,
                sessionId,
                learnerId,
                attendanceCodes.find((code) => code === value) ?? null,
                actorId,
              ),
            ),
        },
      }}
    />
  );
}
