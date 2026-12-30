import { executeObservedCommand } from "./observed-command";
import { useState } from "react";
import {
  AttendancePage,
  Button,
  Field,
  Inline,
  LearnerRecordsPage,
  Notice,
  Panel,
  RecordFacts,
  Select,
  Stack,
  Textarea,
  useFormValidation,
} from "@becomuna/brentwood";
import {
  currentDailyRecords,
  dailyDate,
  dailyLabel,
  dailyPeople,
  dailyStates,
  type DailyAttendanceState,
  type DailyStatus,
} from "./daily-attendance-state";
import { dailyAttendanceOperations as operations } from "./daily-attendance-operations";
import { type CommandContract } from "./interaction-contract";

function status(value: DailyStatus) {
  return { label: dailyLabel(value), tone: value === "present" ? ("success" as const) : ("attention" as const) };
}

export function DailyAttendanceExperience({
  state,
  update,
  staff,
  family = false,
  navigation,
}: {
  state: DailyAttendanceState;
  update: (next: DailyAttendanceState) => void;
  staff: boolean;
  family?: boolean;
  navigation?: React.ReactNode;
}) {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState("");
  const [person, setPerson] = useState("alex");
  const [day, setDay] = useState("2026-12-07");
  const [value, setValue] = useState<DailyStatus>("present");
  const [evidence, setEvidence] = useState("");
  const [reason, setReason] = useState("");
  const [reviewReason, setReviewReason] = useState("");
  const [closureReason, setClosureReason] = useState("");
  const [accepted, setAccepted] = useState<string>();
  const evidenceCheck = useFormValidation(
    evidence.trim()
      ? []
      : [{ id: "excuse-reason", label: "Excuse reason", message: "Explain why the absence should be excused." }],
  );
  const attendanceCheck = useFormValidation(
    evidence.trim()
      ? []
      : [
          {
            id: "attendance-evidence",
            label: "How attendance was checked",
            message: "Enter how you know this is correct.",
          },
        ],
  );
  const reviewCheck = useFormValidation(
    reviewReason.trim()
      ? []
      : [{ id: "excuse-review-reason", label: "Excuse review reason", message: "Enter the reason for your decision." }],
  );
  const closureCheck = useFormValidation(
    closureReason.trim()
      ? []
      : [
          {
            id: "obsolete-excuse-closure-reason",
            label: "Excuse closure reason",
            message: "Explain why the obsolete request is being closed.",
          },
        ],
  );
  const reasonCheck = useFormValidation(
    reason.trim()
      ? []
      : [{ id: "absence-reason", label: "Absence notice reason", message: "Enter the reason for the absence." }],
  );
  function run<Input>(contract: CommandContract<DailyAttendanceState, Input, void>, input: Input) {
    const result = executeObservedCommand(contract, state, input, undefined);
    if (result.status !== "applied") return false;
    update(result.state);
    return true;
  }
  const current = currentDailyRecords(state);
  const record = current.find((item) => item.id === selected);
  const records = staff ? current : current.filter((item) => item.person === "alex");
  const save = () => {
    if (
      run(operations.record, {
        person: record?.person ?? person,
        date: record?.date ?? day,
        status: value,
        evidence,
        priorId: record?.id,
      })
    ) {
      setAccepted(record ? "Correction accepted." : "Attendance accepted.");
      setSelected("");
    }
  };
  const notes = (
    <Panel title="Absence notices" description="A notice is not an official attendance record.">
      <Stack>
        {state.notices.map((notice, index) => (
          <Panel key={index} title={dailyDate(notice.date)}>
            <Stack>
              <RecordFacts
                items={[
                  { label: "Reason", value: notice.reason },
                  { label: "Status", value: notice.state },
                ]}
              />
              {staff && notice.state === "submitted" && (
                <Button onClick={() => run(operations.resolveNotice, { index, resolution: "acknowledged" })}>
                  Acknowledge absence notice
                </Button>
              )}
              {!staff && notice.state !== "withdrawn" && (
                <Button
                  variant="outline"
                  onClick={() => run(operations.resolveNotice, { index, resolution: "withdrawn" })}
                >
                  Withdraw absence notice
                </Button>
              )}
            </Stack>
          </Panel>
        ))}
        {!staff && !state.notices.some((notice) => notice.state !== "withdrawn") && (
          <>
            <Field label="Absence notice reason" required error={reasonCheck.error("absence-reason")}>
              <Textarea id="absence-reason" value={reason} onChange={(event) => setReason(event.target.value)} />
            </Field>
            <Button onClick={() => reasonCheck.check() && run(operations.submitNotice, { date: "2026-12-07", reason })}>
              Report absence for Dec 7
            </Button>
          </>
        )}
      </Stack>
    </Panel>
  );
  const excuses = (
    <Panel title="Attendance excuse requests">
      <Stack>
        {state.excuses.length === 0 && <Notice>No excuse requests recorded.</Notice>}
        {state.excuses.map((request) => (
          <Panel key={request.id} title={"Alex Morgan · " + request.id}>
            <Stack>
              <RecordFacts
                items={[
                  { label: "Reason", value: request.reason },
                  {
                    label: "Decision",
                    value: request.decision === "closed" ? "Closed after attendance correction" : request.decision,
                  },
                  ...(request.reviewReason
                    ? [
                        {
                          label: request.decision === "closed" ? "Closure reason" : "Review reason",
                          value: request.reviewReason,
                        },
                      ]
                    : []),
                ]}
              />
              {request.decision === "closed" && (
                <Notice>
                  The school corrected this attendance record, so your request was closed. The corrected record stands.
                </Notice>
              )}
              {staff && request.decision === "pending" && current.some((item) => item.id === request.attendanceId) && (
                <>
                  <Field label="Excuse review reason" required error={reviewCheck.error("excuse-review-reason")}>
                    <Textarea
                      id="excuse-review-reason"
                      value={reviewReason}
                      onChange={(event) => setReviewReason(event.target.value)}
                    />
                  </Field>
                  <Inline>
                    <Button
                      onClick={() =>
                        reviewCheck.check() &&
                        run(operations.reviewExcuse, { id: request.id, decision: "approved", reason: reviewReason })
                      }
                    >
                      Approve excuse
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() =>
                        reviewCheck.check() &&
                        run(operations.reviewExcuse, { id: request.id, decision: "denied", reason: reviewReason })
                      }
                    >
                      Deny excuse
                    </Button>
                  </Inline>
                </>
              )}
              {staff && request.decision === "pending" && !current.some((item) => item.id === request.attendanceId) && (
                <>
                  <Notice>
                    This request refers to a superseded attendance record. Approving or denying it cannot change the
                    current attendance. Close the obsolete request with a rationale.
                  </Notice>
                  <Field
                    label="Excuse closure reason"
                    required
                    error={closureCheck.error("obsolete-excuse-closure-reason")}
                  >
                    <Textarea
                      id="obsolete-excuse-closure-reason"
                      value={closureReason}
                      onChange={(event) => setClosureReason(event.target.value)}
                    />
                  </Field>
                  <Button
                    variant="outline"
                    onClick={() =>
                      closureCheck.check() && run(operations.closeObsolete, { id: request.id, reason: closureReason })
                    }
                  >
                    Close obsolete excuse
                  </Button>
                </>
              )}
            </Stack>
          </Panel>
        ))}
      </Stack>
    </Panel>
  );
  if (!staff) {
    return (
      <LearnerRecordsPage
        view="attendance"
        family={family}
        navigation={navigation}
        state={{
          kind: "ready",
          rows: records.map((item) => ({
            id: item.id,
            title: "Official daily attendance",
            period: dailyDate(item.date),
            detail: "Revision " + item.revision,
            status: status(item.state),
          })),
        }}
        filters={
          <Stack>
            {notes}
            <Panel title="Request an attendance excuse">
              <Stack>
                {records
                  .filter(
                    (item) =>
                      ["absent", "late", "partial"].includes(item.state) &&
                      !state.excuses.some((request) => request.attendanceId === item.id),
                  )
                  .map((item) => (
                    <Button
                      key={item.id}
                      variant="outline"
                      onClick={() => {
                        setSelected(item.id);
                        setEvidence("");
                      }}
                    >
                      Request excuse · {dailyDate(item.date)}
                    </Button>
                  ))}
                {record && (
                  <>
                    <Field label="Excuse reason" required error={evidenceCheck.error("excuse-reason")}>
                      <Textarea
                        id="excuse-reason"
                        value={evidence}
                        onChange={(event) => setEvidence(event.target.value)}
                      />
                    </Field>
                    <Button
                      onClick={() => {
                        if (!evidenceCheck.check()) return;
                        if (run(operations.requestExcuse, { attendanceId: record.id, reason: evidence }))
                          setSelected("");
                      }}
                    >
                      Submit excuse request
                    </Button>
                  </>
                )}
              </Stack>
            </Panel>
            {excuses}
          </Stack>
        }
      />
    );
  }
  return (
    <AttendancePage
      context="Valor Academy · December 2026 · Pacific time"
      state={{
        kind: "ready",
        rows: records
          .filter((item) => filter === "all" || dailyLabel(item.state) === filter)
          .map((item) => ({
            id: item.id,
            learner: dailyPeople.find((person) => person.id === item.person)!.name,
            context: "Grade 10",
            date: dailyDate(item.date),
            status: status(item.state),
            revision: "Current · version " + item.revision,
            evidence: item.evidence,
            currency: "Current",
            correctionAllowed: true,
          })),
      }}
      summary={[
        { label: "Current records", value: String(records.length) },
        { label: "Present", value: String(records.filter((item) => item.state === "present").length) },
        {
          label: "Late / absent",
          value: String(records.filter((item) => ["late", "absent"].includes(item.state)).length),
        },
        { label: "Excused", value: String(records.filter((item) => item.state === "excused").length) },
      ]}
      filters={
        <Field label="Attendance state">
          <Select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">All states</option>
            {dailyStates.map((item) => (
              <option key={item}>{dailyLabel(item)}</option>
            ))}
          </Select>
        </Field>
      }
      actions={
        <Button
          onClick={() => {
            setSelected("new");
            setAccepted(undefined);
            setEvidence("");
            setValue("present");
          }}
        >
          Record daily attendance
        </Button>
      }
      onCorrect={(id) => {
        setSelected(id);
        setAccepted(undefined);
        setEvidence("");
        setValue(current.find((item) => item.id === id)!.state);
      }}
      editor={
        <Stack>
          {notes}
          {excuses}
        </Stack>
      }
      recording={
        selected || accepted
          ? {
              mode: record ? "correct" : "record",
              correction: record
                ? "Correcting " +
                  dailyDate(record.date) +
                  " for " +
                  dailyPeople.find((item) => item.id === record.person)!.name +
                  "."
                : undefined,
              onCancelCorrection: () => setSelected(""),
              form: selected ? (
                <Stack>
                  {!record ? (
                    <>
                      <Field label="Learner">
                        <Select value={person} onChange={(event) => setPerson(event.target.value)}>
                          {dailyPeople.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}
                            </option>
                          ))}
                        </Select>
                      </Field>
                      <Field label="Attendance date">
                        <Select value={day} onChange={(event) => setDay(event.target.value)}>
                          <option value="2026-12-07">Dec 7, 2026</option>
                          <option value="2026-12-04">Dec 4, 2026</option>
                        </Select>
                      </Field>
                    </>
                  ) : (
                    <RecordFacts
                      items={state.records
                        .filter((item) => item.person === record.person && item.date === record.date)
                        .map((item) => ({
                          label: "Revision " + item.revision,
                          value: dailyLabel(item.state) + " · " + item.evidence,
                        }))}
                    />
                  )}
                  <Field label="New attendance state">
                    <Select value={value} onChange={(event) => setValue(event.target.value as DailyStatus)}>
                      {dailyStates.map((item) => (
                        <option key={item} value={item}>
                          {dailyLabel(item)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field
                    label="How attendance was checked"
                    required
                    error={attendanceCheck.error("attendance-evidence")}
                  >
                    <Textarea
                      id="attendance-evidence"
                      value={evidence}
                      onChange={(event) => setEvidence(event.target.value)}
                    />
                  </Field>
                  {!record && current.some((item) => item.person === person && item.date === day) && (
                    <Notice>Use correction for an existing record.</Notice>
                  )}
                  <Button
                    disabled={!record && current.some((item) => item.person === person && item.date === day)}
                    onClick={() => attendanceCheck.check() && save()}
                  >
                    {record ? "Save correction" : "Save attendance record"}
                  </Button>
                </Stack>
              ) : undefined,
              command: accepted ? { kind: "accepted", detail: accepted } : undefined,
            }
          : undefined
      }
    />
  );
}
