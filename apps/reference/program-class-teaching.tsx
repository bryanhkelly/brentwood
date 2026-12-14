import { useState } from "react";
import {
  ActionDialog,
  Button,
  DashboardPanel,
  DashboardPreviewList,
  Field,
  Grid,
  Input,
  Notice,
  useFormValidation,
  PageFrame,
  PageHeader,
  Stack,
  StaffClassWorkspacePage,
} from "@becomuna/brentwood";
import {
  addClassSession,
  cancelClassSession,
  scheduleChangeBlocked,
  scheduledSessions,
  attendanceCodes,
  classWaitlist,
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
  const led = state.programPlans.flatMap((plan) =>
    plan.classRecords.filter((record) => record.deployment.facultyId === staffId),
  );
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
            items={led.map((record) => ({
              id: record.id,
              title: record.title,
              description:
                siteLabel(state, record.deployment.site ?? "center") +
                " · " +
                classRoster(state, record.id).length +
                " learners",
              meta: record.published ? "Published" : "Not published",
              href: "#" + programClassTeachingPath(record.id),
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
  const [sessionDraft, setSessionDraft] = useState<{ date: string; start: string; end: string } | null>(null);
  const found = programClass(state, classId);
  const allowed = canInstruct(state, classId, actorId);
  const sessionResult = sessionDraft ? addClassSession(state, classId, sessionDraft, actorId) : state;
  const sessionCheck = useFormValidation(
    sessionDraft && sessionResult === state
      ? [
          {
            id: "session-date",
            label: "Session date",
            message: "Enter a date and an end time after the start time that is not already scheduled.",
          },
        ]
      : [],
  );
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
  const { record } = found;
  const roster = classRoster(state, classId);
  const sessions = classSessions(state, classId);
  const instruction = instructionFor(state, classId);
  const blocked = scheduleChangeBlocked(state, classId);
  const completed = roster.filter((learner) => instruction.completions[learner.id]).length;
  return (
    <>
      <StaffClassWorkspacePage
        state={{
          kind: "ready",
          record: {
            name: record.title,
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
              { id: "waitlist", label: "Waitlist", value: String(classWaitlist(state, classId).length) },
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
              rows: scheduledSessions(state, classId).map((session) => {
                const recorded = Object.keys(instruction.attendance[session.id] ?? {}).length;
                return {
                  id: session.id,
                  name: session.label,
                  planned: session.cancelled ? "Cancelled" : "Scheduled",
                  actual: recorded ? recorded + " attendance recorded" : "Not recorded",
                };
              }),
              actions: (
                <Stack>
                  {blocked && <Notice tone="attention">{blocked}</Notice>}
                  <Button
                    disabled={!!blocked}
                    onClick={() => {
                      sessionCheck.reset();
                      setSessionDraft({ date: "", start: "18:00", end: "19:30" });
                    }}
                  >
                    Add session
                  </Button>
                </Stack>
              ),
              rowActions: [
                {
                  id: "cancel",
                  label: "Cancel session",
                  allowed: (row: { id: string }) => cancelClassSession(state, classId, row.id, actorId) !== state,
                  onClick: (row: { id: string }) => update(cancelClassSession(state, classId, row.id, actorId)),
                },
              ],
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
      <ActionDialog
        open={sessionDraft !== null}
        title="Add session"
        description="Add a session to this Class. Learners must attend every scheduled session to complete."
        confirmLabel="Add session"
        onClose={() => setSessionDraft(null)}
        onConfirm={() => {
          if (!sessionCheck.check()) return;
          update(sessionResult);
          setSessionDraft(null);
        }}
      >
        {sessionDraft && (
          <Grid columns={3}>
            <Field label="Session date" required error={sessionCheck.error("session-date")}>
              <Input
                id="session-date"
                type="date"
                value={sessionDraft.date}
                onChange={(event) => setSessionDraft({ ...sessionDraft, date: event.target.value })}
              />
            </Field>
            <Field label="Start" required>
              <Input
                type="time"
                value={sessionDraft.start}
                onChange={(event) => setSessionDraft({ ...sessionDraft, start: event.target.value })}
              />
            </Field>
            <Field label="End" required>
              <Input
                type="time"
                value={sessionDraft.end}
                onChange={(event) => setSessionDraft({ ...sessionDraft, end: event.target.value })}
              />
            </Field>
          </Grid>
        )}
      </ActionDialog>
    </>
  );
}
