import { useState } from "react";
import {
  Button,
  Inline,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  RecordFacts,
  ScoreRecordField,
  Stack,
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
  const ready = academicReady(record, completed);
  const result = academicResult(record);
  const apply = (action: "save" | "release" | "reopen" | "adopt" | "credit" | "report" | "transcript") => {
    const next = changeAcademicRecord(record, completed, action, scores);
    if (next !== record) update({ ...state, academicRecord: next });
  };
  return (
    <PageFrame width="wide">
      <PageHeader
        title={mode === "teacher" ? "Secondary Academy gradebook" : "Secondary Academy academic records"}
        eyebrow={mode === "teacher" ? "Instructor" : "Registrar"}
        subtitle="Grades 6–12 Academy · Alex Morgan · December 2026"
        actions={
          <Button variant="outline" onClick={() => go("/organizations/secondary-academy")}>
            Academy profile
          </Button>
        }
      />
      <Stack gap="relaxed">
        <Notice>
          Fictional records only. A result of 60% or above is eligible for an explicit 0.5 example credit award.
          Released learning results, official grades, credit awards and record issuance are separate decisions.
        </Notice>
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
                    <Button disabled={!record.released} variant="outline" onClick={() => apply("reopen")}>
                      Start grade correction
                    </Button>
                    <Button variant="outline" onClick={() => go("/academic-records/demo-secondary")}>
                      Open registrar review
                    </Button>
                  </Inline>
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
                    <Button disabled={!ready || record.released} onClick={() => apply("release")}>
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
