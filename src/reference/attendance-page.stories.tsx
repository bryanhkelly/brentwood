import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { AttendancePage, Button, Drawer, Field, Notice, Select, Stack } from "../index";
import { examplePortrait } from "./fixtures/example-record-images";

const meta = {
  title: "07 Product pages/Instruction/Attendance",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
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
function Example() {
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
export const VisualReview: Story = { render: () => <Example /> };
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Attendance state" }), "Late");
    await expect(c.queryByText("Alex Morgan")).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Actions for Jordan Lee on Dec 4, 2026" }));
    await userEvent.click(c.getByRole("menuitem", { name: "Correct attendance" }));
    await expect(c.getByRole("dialog", { name: "Correct daily attendance" })).toBeVisible();
  },
};
export const Restricted: Story = {
  render: () => (
    <AttendancePage
      context="Select a workspace"
      state={{ kind: "restricted", message: "Daily records are not available." }}
    />
  ),
};
