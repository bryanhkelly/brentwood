import { useState } from "react";
import {
  Button,
  Field,
  Inline,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  RecordFacts,
  ScoreRecordField,
  Stack,
  Textarea,
  useFormValidation,
} from "@becomuna/brentwood";
import {
  academicAssessments,
  academicReady,
  academicResult,
  currentAcademicCredit,
  changeAcademicRecord,
  validAcademicScore,
} from "./academic-state";
import type { PilotState } from "./state";
import { routes } from "./routes";

export function AcademicRecordExperience({
  mode,
  state,
  update,
  go,
}: {
  mode: "teacher" | "registrar";
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const record = state.academicRecord;
  const completed = state.ecosystem["demo-secondary"];
  const [scores, setScores] = useState(record.scores);
  const [correctionReason, setCorrectionReason] = useState("");
  const correctionCheck = useFormValidation(
    correctionReason.trim()
      ? []
      : [
          {
            id: "academic-correction-reason",
            label: "Grade correction reason",
            message: "Explain why the released grade needs correction.",
          },
        ],
  );
  const releasable = academicReady(record, completed);
  const result = academicResult(record);
  const latestCorrection = record.history.filter((event) => event.action === "reopen").at(-1);
  const apply = (action: "save" | "release" | "reopen" | "cancel" | "adopt" | "credit" | "report" | "transcript") => {
    const next = changeAcademicRecord(record, completed, action, scores, correctionReason);
    if (next !== record) {
      update({ ...state, academicRecord: next });
      if (action === "reopen") setCorrectionReason("");
      if (action === "cancel" && record.releasedGrade) setScores(record.releasedGrade.scores);
    }
  };
  return (
    <PageFrame width="wide">
      <PageHeader
        title={mode === "teacher" ? "Secondary Academy gradebook" : "Secondary Academy academic records"}
        subtitle="Grades 6–12 Academy · Alex Morgan · December 2026"
        actions={
          <Button variant="outline" onClick={() => go("/organizations/secondary-academy")}>
            Academy profile
          </Button>
        }
      />
      <Stack gap="relaxed">
        <Notice>
          A result of 60% or above is eligible for an explicit 0.5 credit award. Released learning results, official
          grades, credit awards and record issuance are separate decisions.
        </Notice>
        {!record.released && record.releasedGrade && (
          <Notice tone="attention">
            A grade correction is in progress. Existing report cards and transcripts remain available until corrected
            versions are issued.
          </Notice>
        )}
        {!completed ? (
          <Notice tone="attention">Approved admission is required before creating academic records.</Notice>
        ) : (
          <>
            <Panel title="Academic evidence">
              <Stack>
                <RecordFacts
                  items={academicAssessments.map((item) => ({
                    label: item.lesson,
                    value: completed.includes(item.lesson) ? "Completed" : "Not completed",
                  }))}
                />
                {academicAssessments.map((item) => (
                  <ScoreRecordField
                    key={item.id}
                    label={item.title}
                    max={item.max}
                    record={{
                      value: mode === "teacher" ? (scores[item.id] ?? "") : (record.scores[item.id] ?? ""),
                      state: record.released ? "released" : record.scores[item.id] ? "recorded" : "draft",
                      editable: mode === "teacher" && !record.released,
                      error: scores[item.id] && !validAcademicScore(scores[item.id]) ? "Enter 0–100." : undefined,
                    }}
                    onChange={(value) => setScores((previous) => ({ ...previous, [item.id]: value }))}
                  />
                ))}
                {mode === "teacher" && (
                  <Stack>
                    {record.released && (
                      <Field
                        label="Grade correction reason"
                        required
                        error={correctionCheck.error("academic-correction-reason")}
                      >
                        <Textarea
                          id="academic-correction-reason"
                          value={correctionReason}
                          onChange={(event) => setCorrectionReason(event.target.value)}
                        />
                      </Field>
                    )}
                    <Inline>
                      <Button
                        disabled={
                          record.released ||
                          academicAssessments.some((item) => scores[item.id] && !validAcademicScore(scores[item.id]))
                        }
                        onClick={() => apply("save")}
                      >
                        Save academic scores
                      </Button>
                      {record.released ? (
                        <Button variant="outline" onClick={() => correctionCheck.check() && apply("reopen")}>
                          Start grade correction
                        </Button>
                      ) : (
                        record.releasedGrade && (
                          <Button variant="outline" onClick={() => apply("cancel")}>
                            Cancel grade correction
                          </Button>
                        )
                      )}
                      <Button variant="outline" onClick={() => go("/academic-records/demo-secondary")}>
                        Open registrar review
                      </Button>
                    </Inline>
                  </Stack>
                )}
              </Stack>
            </Panel>
            {mode === "registrar" && (
              <Panel title="Release and issuance">
                <Stack>
                  <RecordFacts
                    items={[
                      { label: "Result", value: result === null ? "Not available" : result + "%" },
                      { label: "Grades", value: record.released ? "Released" : "Not released" },
                      {
                        label: "Official grade",
                        value: record.officialGrade ? record.officialGrade.result + "%" : "Not adopted",
                      },
                      { label: "Official credit", value: currentAcademicCredit(record) + " example credits" },
                      { label: "Report card", value: record.reportCard ? "Released" : "Not released" },
                      { label: "Transcript", value: record.transcript ? "Issued" : "Not issued" },
                    ]}
                  />
                  <Inline>
                    <Button disabled={!releasable || record.released} onClick={() => apply("release")}>
                      Release academic grades
                    </Button>
                    <Button
                      disabled={changeAcademicRecord(record, completed, "adopt") === record}
                      onClick={() => apply("adopt")}
                    >
                      Adopt official academic grade
                    </Button>
                    <Button
                      disabled={changeAcademicRecord(record, completed, "credit") === record}
                      onClick={() => apply("credit")}
                    >
                      Award academic credit
                    </Button>
                    <Button
                      disabled={changeAcademicRecord(record, completed, "report") === record}
                      onClick={() => apply("report")}
                    >
                      {record.reportCard ? "Correct report card" : "Release report card"}
                    </Button>
                    <Button
                      disabled={changeAcademicRecord(record, completed, "transcript") === record}
                      onClick={() => apply("transcript")}
                    >
                      {record.transcript ? "Issue corrected transcript" : "Issue academic transcript"}
                    </Button>
                  </Inline>
                  <RecordFacts
                    items={[
                      { label: "Report card revisions", value: String(record.reports.length) },
                      { label: "Transcript issuances", value: String(record.transcripts.length) },
                      {
                        label: "Latest correction rationale",
                        value: latestCorrection?.reason ?? "No correction recorded",
                      },
                    ]}
                  />
                  <Button variant="outline" onClick={() => go(routes.learning.path)}>
                    Open learner workspace
                  </Button>
                </Stack>
              </Panel>
            )}
          </>
        )}
      </Stack>
    </PageFrame>
  );
}
