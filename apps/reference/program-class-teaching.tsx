import { executeObservedCommand } from "./observed-command";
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
  StatusTimeline,
} from "@becomuna/brentwood";
import {
  assessmentChangeBlocked,
  scheduleChangeBlocked,
  scheduledSessions,
  attendanceCodes,
  classWaitlist,
  canInstruct,
  classRoster,
  classSessions,
  completionEligible,
  conversationWorkspace,
  completionReopenError,
  instructionFor,
  programClass,
  type AttendanceCode,
} from "./class-instruction-state";
import { classInstructionOperations as operations } from "./class-instruction-operations";
import { commandAvailability, type CommandContract } from "./interaction-contract";
import { facultyName, siteLabel, type PilotState } from "./state";
import { ClassDiscussionThreads } from "./class-discussion-threads";
import { ProgramClassCurriculum } from "./class-materials";
import { personRecordPath, programClassTeachingPath } from "./routes";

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
  storageFailed = false,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  classId: string;
  actorId: string;
  storageFailed?: boolean;
}) {
  const [tab, setTab] = useState("overview");
  const [reopen, setReopen] = useState<{ learnerId: string; reason: string } | null>(null);
  const reopenError = reopen ? completionReopenError(reopen.reason) : "";
  const reopenCheck = useFormValidation(
    reopenError ? [{ id: "completion-reopen-reason", label: "Reason", message: reopenError }] : [],
  );
  const [sessionDraft, setSessionDraft] = useState<{ date: string; start: string; end: string } | null>(null);
  const [assessmentDraft, setAssessmentDraft] = useState<{ title: string; maxPoints: string; passing: string } | null>(
    null,
  );
  const found = programClass(state, classId);
  const allowed = canInstruct(state, classId, actorId);
  function run<Input>(contract: CommandContract<PilotState, Input, void>, input: Input) {
    const result = executeObservedCommand(contract, state, input, undefined);
    if (result.status !== "applied") return false;
    update(result.state);
    return true;
  }
  const assessmentInput = assessmentDraft
    ? {
        classId,
        actorId,
        draft: {
          title: assessmentDraft.title,
          maxPoints: Number(assessmentDraft.maxPoints),
          passing: Number(assessmentDraft.passing),
        },
      }
    : null;
  const assessmentCheck = useFormValidation(
    assessmentInput && !commandAvailability(operations.defineAssessment, state, assessmentInput, undefined).available
      ? [
          {
            id: "assessment-title",
            label: "Assessment title",
            message:
              "Enter a title, a maximum of 1 to 100 whole points at or above any recorded score, and a passing score within it.",
          },
        ]
      : [],
  );
  const sessionInput = sessionDraft ? { classId, actorId, draft: sessionDraft } : null;
  const sessionCheck = useFormValidation(
    sessionInput && !commandAvailability(operations.addSession, state, sessionInput, undefined).available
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
  const { planned, record } = found;
  const roster = classRoster(state, classId);
  const sessions = classSessions(state, classId);
  const instruction = instructionFor(state, classId);
  const blocked = scheduleChangeBlocked(state, classId);
  const assessmentBlocked = assessmentChangeBlocked(state, classId);
  const completed = roster.filter((learner) => instruction.completions[learner.id]).length;
  const siteTimezone =
    state.institutions.sites.find((row) => row.id === (record.deployment.site ?? "center"))?.timezone ?? "UTC";
  const learnerName = (id: string) => roster.find((learner) => learner.id === id)?.name ?? "A former learner";
  return (
    <>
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
              {
                label: "Completion",
                value: instruction.assessment
                  ? "Attendance at every session and " +
                    instruction.assessment.passing +
                    " of " +
                    instruction.assessment.maxPoints +
                    " points on " +
                    instruction.assessment.title
                  : "Attendance at every session",
              },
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
                ...(learner.id.startsWith("learner-")
                  ? { href: "#" + personRecordPath(learner.id), openAllowed: true }
                  : {}),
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
                  onClick: (row: { id: string }) =>
                    run(operations.confirmCompletion, {
                      classId,
                      actorId,
                      learnerId: row.id,
                      at: new Date().toISOString(),
                    }),
                },
                {
                  id: "reopen",
                  label: "Reopen completion",
                  allowed: (row: { id: string }) => Boolean(instruction.completions[row.id]),
                  onClick: (row: { id: string }) => {
                    reopenCheck.reset();
                    setReopen({ learnerId: row.id, reason: "" });
                  },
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
                  allowed: (row: { id: string }) =>
                    commandAvailability(
                      operations.cancelSession,
                      state,
                      { classId, actorId, sessionId: row.id },
                      undefined,
                    ).available,
                  onClick: (row: { id: string }) =>
                    run(operations.cancelSession, { classId, actorId, sessionId: row.id }),
                },
              ],
            },
          },
        }}
        selectedTab={tab}
        onTabChange={setTab}
        resources={<ProgramClassCurriculum state={state} classId={classId} />}
        discussions={
          <ClassDiscussionThreads
            state={state}
            update={update}
            storageFailed={storageFailed}
            classId={classId}
            workspace={conversationWorkspace({ role: "instructor", id: actorId })}
          />
        }
        additionalTabs={[
          {
            id: "completion-history",
            label: "Completion history",
            content: (
              <DashboardPanel title="Completion history">
                <StatusTimeline
                  label="Completion history"
                  emptyMessage="No completion decisions yet."
                  timeZone={siteTimezone}
                  entries={[...(instruction.completionHistory ?? [])].reverse().map((event, index) => ({
                    id: "completion-event-" + index,
                    title: learnerName(event.learnerId),
                    occurredAt: event.at,
                    description:
                      (event.action === "reopened" ? "Certificate revoked: " + event.reason : "Certificate issued") +
                      " · " +
                      facultyName(state, event.actorId),
                    status: event.action === "confirmed" ? "Completion confirmed" : "Completion reopened",
                    tone: event.action === "confirmed" ? ("success" as const) : ("attention" as const),
                  }))}
                />
              </DashboardPanel>
            ),
          },
        ]}
        gradebook={{
          notice: assessmentBlocked ? (
            <Notice tone="attention">{assessmentBlocked}</Notice>
          ) : !instruction.assessment ? (
            <Notice>No assessment is set up. Completion is based on attendance only.</Notice>
          ) : undefined,
          matrix: {
            learners: roster.map((learner) => ({ id: learner.id, label: learner.name })),
            activities: instruction.assessment
              ? [{ id: "assessment", label: instruction.assessment.title, max: instruction.assessment.maxPoints }]
              : [],
            records: Object.fromEntries(
              roster.map((learner) => {
                const points = instruction.scores?.[learner.id];
                return [
                  learner.id,
                  {
                    assessment: {
                      value: points === undefined ? "" : String(points),
                      state: points === undefined ? ("not-recorded" as const) : ("recorded" as const),
                      editable: !instruction.completions[learner.id],
                    },
                  },
                ];
              }),
            ),
            onChange: (learnerId, _activity, value) => {
              const points = value.trim() === "" ? null : Number(value);
              if (points !== null && !Number.isSafeInteger(points)) return;
              run(operations.recordScore, { classId, actorId, learnerId, points });
            },
          },
          actions: (
            <Button
              variant="outline"
              disabled={!!assessmentBlocked}
              onClick={() => {
                assessmentCheck.reset();
                setAssessmentDraft({
                  title: instruction.assessment?.title ?? "",
                  maxPoints: String(instruction.assessment?.maxPoints ?? 10),
                  passing: String(instruction.assessment?.passing ?? 7),
                });
              }}
            >
              {instruction.assessment ? "Edit assessment" : "Set up assessment"}
            </Button>
          ),
        }}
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
            onChange: (learnerId, sessionId, value) => {
              const code = attendanceCodes.find((entry) => entry === value);
              const input = { classId, actorId, learnerId, sessionId };
              if (code) run(operations.recordAttendance, { ...input, code });
              else run(operations.clearAttendance, input);
            },
          },
        }}
      />
      <ActionDialog
        open={reopen !== null}
        destructive
        title="Reopen completion"
        description={
          learnerName(reopen?.learnerId ?? "") +
          "'s certificate will be revoked. The decision and its reason stay in the completion history, and completion can be confirmed again."
        }
        confirmLabel="Reopen completion"
        onClose={() => setReopen(null)}
        onConfirm={() => {
          if (!reopen || !reopenCheck.check()) return;
          if (
            run(operations.reopenCompletion, {
              classId,
              actorId,
              learnerId: reopen.learnerId,
              at: new Date().toISOString(),
              reason: reopen.reason,
            })
          ) {
            setReopen(null);
          }
        }}
      >
        {reopen && (
          <Field label="Reason" description="Required." error={reopenCheck.error("completion-reopen-reason")}>
            <Input
              id="completion-reopen-reason"
              value={reopen.reason}
              maxLength={500}
              autoComplete="off"
              onChange={(event) => setReopen({ ...reopen, reason: event.target.value })}
            />
          </Field>
        )}
      </ActionDialog>
      <ActionDialog
        open={assessmentDraft !== null}
        title="Set up assessment"
        description="Learners need at least the passing score, as well as attendance, to complete."
        confirmLabel="Save assessment"
        onClose={() => setAssessmentDraft(null)}
        onConfirm={() => {
          if (!assessmentInput || !assessmentCheck.check()) return;
          if (run(operations.defineAssessment, assessmentInput)) setAssessmentDraft(null);
        }}
      >
        {assessmentDraft && (
          <Stack>
            <Field label="Assessment title" description="Required." error={assessmentCheck.error("assessment-title")}>
              <Input
                id="assessment-title"
                value={assessmentDraft.title}
                maxLength={80}
                onChange={(event) => setAssessmentDraft({ ...assessmentDraft, title: event.target.value })}
              />
            </Field>
            <Grid columns={2}>
              <Field label="Maximum points" description="Required.">
                <Input
                  type="number"
                  inputMode="numeric"
                  value={assessmentDraft.maxPoints}
                  onChange={(event) => setAssessmentDraft({ ...assessmentDraft, maxPoints: event.target.value })}
                />
              </Field>
              <Field label="Passing score" description="Required.">
                <Input
                  type="number"
                  inputMode="numeric"
                  value={assessmentDraft.passing}
                  onChange={(event) => setAssessmentDraft({ ...assessmentDraft, passing: event.target.value })}
                />
              </Field>
            </Grid>
          </Stack>
        )}
      </ActionDialog>
      <ActionDialog
        open={sessionDraft !== null}
        title="Add session"
        description="Add a session to this Class. Learners must attend every scheduled session to complete."
        confirmLabel="Add session"
        onClose={() => setSessionDraft(null)}
        onConfirm={() => {
          if (!sessionInput || !sessionCheck.check()) return;
          if (run(operations.addSession, sessionInput)) setSessionDraft(null);
        }}
      >
        {sessionDraft && (
          <Grid columns={3}>
            <Field label="Session date" description="Required." error={sessionCheck.error("session-date")}>
              <Input
                id="session-date"
                type="date"
                value={sessionDraft.date}
                onChange={(event) => setSessionDraft({ ...sessionDraft, date: event.target.value })}
              />
            </Field>
            <Field label="Start" description="Required.">
              <Input
                type="time"
                value={sessionDraft.start}
                onChange={(event) => setSessionDraft({ ...sessionDraft, start: event.target.value })}
              />
            </Field>
            <Field label="End" description="Required.">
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
