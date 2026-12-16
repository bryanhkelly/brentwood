import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  LearningActivityList,
  QuestionResponseField,
  ClassScoreMatrix,
  ClassAttendanceMatrix,
  LearningCredentialCard,
  Stack,
  type QuestionResponseValue,
  type ScoreRecord,
  type AttendanceRecord,
} from "../../index";
const meta = { title: "03 Components/Education records", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const learners = [
  { id: "a", label: "Alex Morgan" },
  { id: "b", label: "Jordan Lee" },
];
function Scores() {
  const [records, setRecords] = useState<Record<string, Record<string, ScoreRecord>>>({
    a: { activity: { value: "0", state: "draft", editable: true } },
    b: { activity: { value: "", state: "not-recorded" } },
  });
  return (
    <Stack>
      <h2 className="text-lg font-semibold">Noncredit class scores</h2>
      <ClassScoreMatrix
        learners={learners}
        activities={[{ id: "activity", label: "Practice", max: 10 }]}
        records={records}
        onChange={(learner, activity, value) =>
          setRecords((previous) => ({
            ...previous,
            [learner]: { ...previous[learner], [activity]: { ...previous[learner]![activity]!, value } },
          }))
        }
      />
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Scores /> };
export const ZeroAndMissingScores: Story = {
  render: () => <Scores />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const score = canvas.getByRole("spinbutton", { name: "Alex Morgan — Practice" });
    await expect(score).toHaveValue(0);
    await expect(canvas.getByText("Not recorded")).toBeVisible();
    await userEvent.clear(score);
    await userEvent.type(score, "8.5");
    await expect(score).toHaveValue(8.5);
    await expect(canvas.getByText("Draft", { exact: true })).toBeVisible();
    await expect(canvas.queryByRole("spinbutton", { name: "Jordan Lee — Practice" })).not.toBeInTheDocument();
  },
};
function Attendance() {
  const [records, setRecords] = useState<Record<string, Record<string, AttendanceRecord>>>({
    a: { meeting: { value: "", editable: true } },
    b: { meeting: { value: "legacy-code" } },
  });
  return (
    <ClassAttendanceMatrix
      learners={learners}
      meetings={[{ id: "meeting", label: "December 4" }]}
      records={records}
      options={[
        { id: "present", label: "Present" },
        { id: "absent", label: "Absent" },
        { id: "excused", label: "Excused", disabled: true },
      ]}
      onChange={(learner, meeting, value) =>
        setRecords((previous) => ({
          ...previous,
          [learner]: { ...previous[learner], [meeting]: { ...previous[learner]![meeting]!, value } },
        }))
      }
    />
  );
}
export const AttendancePermissions: Story = {
  render: () => <Attendance />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: "Alex Morgan — December 4" });
    const present = within(group).getByRole("radio", { name: "Present" });
    await userEvent.click(present);
    await expect(present).toBeChecked();
    await userEvent.click(within(group).getByRole("radio", { name: "Absent" }));
    await expect(present).not.toBeChecked();
    await expect(within(group).getByRole("radio", { name: "Absent" })).toBeChecked();
    await expect(within(group).getByRole("radio", { name: "Excused" })).toBeDisabled();
    await expect(canvas.queryByRole("group", { name: "Jordan Lee — December 4" })).not.toBeInTheDocument();
    await expect(canvas.getByText("legacy-code")).toBeVisible();
  },
};
function Assessment() {
  const [choice, setChoice] = useState<QuestionResponseValue>([]),
    [text, setText] = useState<QuestionResponseValue>("");
  return (
    <Stack>
      <QuestionResponseField
        question={{
          id: "1",
          title: "Choose relevant sources",
          response: {
            kind: "multiple-choice",
            options: [
              { id: "a", label: "Primary source" },
              { id: "b", label: "Independent evidence" },
              { id: "c", label: "Unavailable source", disabled: true },
            ],
          },
        }}
        value={choice}
        onValueChange={setChoice}
      />
      <QuestionResponseField
        question={{ id: "2", title: "Explain your reasoning", response: { kind: "long-text" } }}
        value={text}
        onValueChange={setText}
      />
    </Stack>
  );
}
export const AssessmentDraft: Story = {
  render: () => <Assessment />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Primary source" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Independent evidence" }));
    await expect(canvas.getByRole("checkbox", { name: "Primary source" })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Independent evidence" })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Unavailable source" })).toBeDisabled();
    await userEvent.type(canvas.getByRole("textbox", { name: "Explain your reasoning" }), "Compare evidence.");
    await expect(canvas.getByRole("textbox", { name: "Explain your reasoning" })).toHaveValue("Compare evidence.");
  },
};
function Learning() {
  const [selected, setSelected] = useState("1");
  return (
    <Stack>
      <LearningActivityList
        items={[
          { id: "1", title: "Introduction", state: "complete", openAllowed: true },
          { id: "2", title: "Practice", state: "available", openAllowed: true },
          { id: "3", title: "Final activity", state: "locked", openAllowed: false },
        ]}
        selectedId={selected}
        onOpen={setSelected}
      />
      <LearningCredentialCard
        credential={{
          title: "Digital skills certificate",
          recipient: "Alex Morgan",
          issuer: "Example learning center",
          state: "pending",
          detail: "Completion review is outstanding.",
        }}
      />
    </Stack>
  );
}
export const IssuedDigitalBadge: Story = {
  render: () => (
    <LearningCredentialCard
      credential={{
        title: "Digital confidence",
        recipient: "Alex Morgan",
        issuer: "Example learning center",
        kind: "digital_badge",
        motif: "technology",
        state: "issued",
        issuedLabel: "December 2026",
      }}
    />
  ),
};

export const LearningAndCredential: Story = {
  render: () => <Learning />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open Practice" }));
    await expect(canvas.getByRole("button", { name: "Open Practice" })).toHaveAttribute("aria-current", "step");
    await expect(canvas.queryByRole("button", { name: "Open Final activity" })).not.toBeInTheDocument();
    await expect(canvas.getByText("Pending", { exact: true })).toBeVisible();
  },
};

function SurveyScales() {
  const [answer, setAnswer] = useState<QuestionResponseValue>("");
  return (
    <Stack>
      <QuestionResponseField
        question={{
          id: "recommend",
          title: "Recommendation score",
          response: {
            kind: "rating",
            scale: { min: 0, max: 10, labels: { 0: "Not at all likely", 10: "Extremely likely" } },
          },
        }}
        value={answer}
        onValueChange={setAnswer}
      />
      <p>Response: {typeof answer === "string" && answer !== "" ? answer : "Missing"}</p>
      <QuestionResponseField
        question={{ id: "bad", title: "Invalid scale", response: { kind: "rating", scale: { min: 1, max: 100 } } }}
        value=""
        onValueChange={() => {}}
      />
      <QuestionResponseField
        question={{
          id: "likert",
          title: "Agreement",
          readOnly: true,
          response: {
            kind: "likert",
            scale: { min: 1, max: 5, labels: { 1: "Disagree", 5: "Agree" } },
          },
        }}
        value="5"
        onValueChange={() => {}}
      />
    </Stack>
  );
}
export const SurveyScaleResponses: Story = {
  render: () => <SurveyScales />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const input = c.getByRole("combobox", { name: "Recommendation score" });
    await expect(c.getByText("Response: Missing")).toBeVisible();
    await userEvent.selectOptions(input, "0");
    await expect(c.getByText("Response: 0")).toBeVisible();
    await userEvent.selectOptions(input, "");
    await expect(c.getByText("Response: Missing")).toBeVisible();
    await expect(c.getByText("Rating scale unavailable.")).toBeVisible();
    await expect(c.getByRole("combobox", { name: "Agreement" })).toBeDisabled();
  },
};
function KeyboardMatrix() {
  const [records, setRecords] = useState<Record<string, Record<string, ScoreRecord>>>({
    a: { x: { value: "1", state: "draft", editable: true }, y: { value: "2", state: "released" } },
    b: { x: { value: "3", state: "draft", editable: true }, y: { value: "4", state: "draft", editable: true } },
  });
  return (
    <ClassScoreMatrix
      keyboardNavigation
      learners={learners}
      activities={[
        { id: "x", label: "Activity X", max: 10 },
        { id: "y", label: "Activity Y", max: 10 },
      ]}
      records={records}
      onChange={(learner, activity, value) =>
        setRecords((old) => ({
          ...old,
          [learner]: { ...old[learner], [activity]: { ...old[learner]![activity]!, value } },
        }))
      }
    />
  );
}
export const MatrixKeyboardNavigation: Story = {
  render: () => <KeyboardMatrix />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement),
      first = c.getByRole("spinbutton", { name: "Alex Morgan — Activity X" }),
      second = c.getByRole("spinbutton", { name: "Jordan Lee — Activity X" }),
      third = c.getByRole("spinbutton", { name: "Jordan Lee — Activity Y" });
    first.focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect(second).toHaveFocus();
    const forward = getComputedStyle(second).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    await userEvent.keyboard(`{Alt>}{${forward}}{/Alt}`);
    await expect(third).toHaveFocus();
    await expect(first).toHaveValue(1);
    await expect(second).toHaveValue(3);
    await expect(third).toHaveValue(4);
  },
};
