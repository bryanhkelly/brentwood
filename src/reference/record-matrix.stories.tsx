import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionFooter,
  Button,
  Input,
  PageFrame,
  PageHeader,
  RecordMatrix,
  Select,
  Stack,
  Typography,
  WorkspaceNotice,
} from "../index";

const meta = { title: "06 Page archetypes/Record matrix", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const rows = [
  { id: "alex", label: "Alex Morgan" },
  { id: "jordan", label: "Jordan Lee" },
  { id: "maya", label: "Maya Bennett" },
];
const scoreColumns = [
  { id: "check", label: "Knowledge check", detail: "Out of 10" },
  { id: "practice", label: "Practice activity", detail: "Out of 20" },
  { id: "reflection", label: "Reflection", detail: "Out of 10" },
];
const attendanceColumns = [
  { id: "monday", label: "Monday", detail: "December 7" },
  { id: "wednesday", label: "Wednesday", detail: "December 9" },
  { id: "friday", label: "Friday", detail: "December 11" },
];
type Values = Record<string, string>;
const initialScores: Values = {
  "alex:check": "8",
  "alex:practice": "17",
  "alex:reflection": "",
  "jordan:check": "0",
  "jordan:practice": "15",
  "maya:check": "9",
};
const initialAttendance: Values = { "alex:monday": "Present", "jordan:monday": "Absent", "maya:monday": "Present" };
const maxScore = (id: string) => (id === "practice" ? 20 : 10);

function MatrixExample({ attendance = false }: { attendance?: boolean }) {
  const columns = attendance ? attendanceColumns : scoreColumns;
  const [saved, setSaved] = useState<Values>(attendance ? initialAttendance : initialScores);
  const [draft, setDraft] = useState<Values>(saved);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const key = (row: string, col: string) => row + ":" + col;
  const dirty = rows.some((row) =>
    columns.some((col) => (draft[key(row.id, col.id)] ?? "") !== (saved[key(row.id, col.id)] ?? "")),
  );
  function invalid(value: string, column: string) {
    return (
      !attendance &&
      value !== "" &&
      (!Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > maxScore(column))
    );
  }
  function update(id: string, value: string) {
    setDraft((previous) => ({ ...previous, [id]: value }));
    setMessage("");
  }
  const title = attendance ? "Attendance matrix" : "Score matrix";
  return (
    <PageFrame width="wide" aria-labelledby="matrix-title">
      <PageHeader
        titleId="matrix-title"
        title={title}
        eyebrow="Example class operations"
        subtitle={
          attendance
            ? "Record attendance for each class meeting."
            : "Review and record scores for credit or noncredit learning activities."
        }
      />
      <Stack gap="relaxed" className="mt-6">
        <Typography as="p" variant="body" tone="muted">
          {attendance
            ? "Not recorded is distinct from absent."
            : "An empty score means not recorded. A score of zero is a recorded result."}
        </Typography>
        {message && <WorkspaceNotice tone="success">{message}</WorkspaceNotice>}
        {error && <WorkspaceNotice tone="danger">Correct the highlighted scores before saving.</WorkspaceNotice>}
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const bad = rows
              .flatMap((row) => columns.map((column) => ({ row, column })))
              .find(({ row, column }) => invalid(draft[key(row.id, column.id)] ?? "", column.id));
            if (bad) {
              setError(true);
              const id = key(bad.row.id, bad.column.id);
              event.currentTarget.querySelector<HTMLInputElement>('[data-score-id="' + id + '"]')?.focus();
              return;
            }
            setError(false);
            setSaved({ ...draft });
            setMessage(attendance ? "Attendance saved." : "Scores saved.");
          }}
        >
          <RecordMatrix
            label={title}
            caption="Illustrative participant records"
            rowLabel="Participant"
            rows={rows}
            columns={columns}
            renderCell={(row, column) => {
              const id = key(row.id, column.id);
              const value = draft[id] ?? "";
              const label = row.label + " — " + column.label;
              if (attendance)
                return (
                  <Select
                    aria-label={label}
                    value={value}
                    onChange={(event) => update(id, event.target.value)}
                    className="min-w-36"
                  >
                    <option value="">Not recorded</option>
                    <option>Present</option>
                    <option>Absent</option>
                    <option>Excused</option>
                  </Select>
                );
              const bad = invalid(value, column.id);
              const errorId = "score-error-" + row.id + "-" + column.id;
              return (
                <Stack gap="compact" className="w-32">
                  <Input
                    type="number"
                    min={0}
                    max={maxScore(column.id)}
                    step="any"
                    aria-label={label + " score"}
                    data-score-id={id}
                    aria-invalid={bad || undefined}
                    aria-describedby={bad ? errorId : undefined}
                    value={value}
                    onChange={(event) => update(id, event.target.value)}
                    placeholder="—"
                    className="w-full tabular-nums"
                  />
                  {bad && (
                    <span id={errorId} className="text-xs text-destructive">
                      Enter 0–{maxScore(column.id)}.
                    </span>
                  )}
                </Stack>
              );
            }}
          />
          <ActionFooter>
            <Button type="submit" disabled={!dirty}>
              Save changes
            </Button>
            <Button
              variant="outline"
              disabled={!dirty}
              onClick={() => {
                setDraft({ ...saved });
                setMessage("");
                setError(false);
              }}
            >
              Discard changes
            </Button>
          </ActionFooter>
        </form>
        <Typography as="p" variant="caption" tone="muted">
          Local example only. The design system does not calculate grades, enforce academic policy or persist
          attendance.
        </Typography>
      </Stack>
    </PageFrame>
  );
}
export const Scores: Story = {
  render: () => <MatrixExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const matrix = within(canvas.getByRole("table", { name: "Score matrix" }));
    await expect(matrix.getByRole("rowheader", { name: "Alex Morgan" })).toBeVisible();
    const score = matrix.getByRole("spinbutton", { name: "Alex Morgan — Knowledge check score" });
    const next = matrix.getByRole("spinbutton", { name: "Alex Morgan — Practice activity score" });
    await expect(matrix.getByRole("spinbutton", { name: "Jordan Lee — Knowledge check score" })).toHaveValue(0);
    await expect(matrix.getByRole("spinbutton", { name: "Alex Morgan — Reflection score" })).toHaveValue(null);
    score.focus();
    await userEvent.tab();
    await expect(next).toHaveFocus();
    await userEvent.clear(score);
    await userEvent.type(score, "11");
    await userEvent.click(canvas.getByRole("button", { name: "Save changes" }));
    await expect(score).toHaveFocus();
    await expect(score).toHaveAttribute("aria-invalid", "true");
    await expect(score).toHaveAccessibleDescription("Enter 0–10.");
    await expect(canvas.getByRole("alert")).toHaveTextContent("Correct the highlighted scores");
    await userEvent.clear(score);
    await userEvent.type(score, "9");
    await userEvent.click(canvas.getByRole("button", { name: "Save changes" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Scores saved.");
    await userEvent.clear(score);
    await userEvent.click(canvas.getByRole("button", { name: "Discard changes" }));
    await expect(score).toHaveValue(9);
  },
};
export const Attendance: Story = {
  render: () => <MatrixExample attendance />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Alex Morgan — Wednesday" });
    await expect(field).toHaveValue("");
    await userEvent.selectOptions(field, "Present");
    await userEvent.click(canvas.getByRole("button", { name: "Save changes" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Attendance saved.");
    await userEvent.selectOptions(field, "Absent");
    await userEvent.click(canvas.getByRole("button", { name: "Discard changes" }));
    await expect(field).toHaveValue("Present");
  },
};
export const ScoreVisualReview: Story = { render: () => <MatrixExample /> };
export const AttendanceVisualReview: Story = { render: () => <MatrixExample attendance /> };
