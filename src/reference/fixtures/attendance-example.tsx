import { useState } from "react";
import { AttendancePage, Button, Drawer, Field, Notice, Select, Stack } from "../../index";
import { examplePortrait } from "./example-record-images";

const initialRows = [
  {
    id: "a1",
    learner: "Alex Morgan",
    photoSrc: examplePortrait,
    context: "Grade 10",
    date: "Dec 4, 2026",
    status: { label: "Present", tone: "success" },
    revision: "Current · initial",
    evidence: "Recorded presence",
    correctionAllowed: true,
  },
  {
    id: "a2",
    learner: "Jordan Lee",
    context: "Grade 10",
    date: "Dec 4, 2026",
    status: { label: "Late", tone: "attention" },
    revision: "Current · corrected",
    evidence: "Verified check-in",
    correctionAllowed: true,
  },
  {
    id: "a3",
    learner: "Sam Rivera",
    context: "Grade 10",
    date: "Dec 4, 2026",
    status: { label: "Absent", tone: "attention" },
    revision: "Current · initial",
    evidence: "Recorded observation",
    correctionAllowed: true,
  },
  {
    id: "a4",
    learner: "Maya Chen",
    context: "Grade 10",
    date: "Dec 4, 2026",
    status: { label: "Excused", tone: "neutral" },
    revision: "Current · corrected",
    evidence: "Authorized explanation",
    correctionAllowed: false,
  },
] as const;
export function AttendanceExample() {
  const [filter, setFilter] = useState("all");
  const [correction, setCorrection] = useState<string>();
  const selected = initialRows.find((row) => row.id === correction);
  return (
    <>
      <AttendancePage
        context="Valor Academy · December 4, 2026 · Pacific time"
        state={{ kind: "ready", rows: initialRows.filter((row) => filter === "all" || row.status.label === filter) }}
        summary={[
          { label: "Loaded current records", value: "4" },
          { label: "Present", value: "1" },
          { label: "Late / absent", value: "2" },
          { label: "Excused", value: "1" },
        ]}
        filters={
          <Field label="Attendance state">
            <Select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="all">All states</option>
              <option>Present</option>
              <option>Late</option>
              <option>Absent</option>
              <option>Excused</option>
            </Select>
          </Field>
        }
        onCorrect={setCorrection}
      />
      <Drawer open={!!selected} title="Correct daily attendance" onClose={() => setCorrection(undefined)}>
        {selected && (
          <Stack>
            <p>
              {selected.learner} · {selected.date}
            </p>
            <Notice tone="info">
              Correction requires authoritative evidence and supersession. This example only opens the correction
              workflow.
            </Notice>
            <Button variant="outline" onClick={() => setCorrection(undefined)}>
              Cancel correction
            </Button>
          </Stack>
        )}
      </Drawer>
    </>
  );
}
