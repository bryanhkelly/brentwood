import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { useState } from "react";
import { AttendancePage, Button, Notice } from "../index";
import { AttendanceExample } from "./fixtures/attendance-example";

const meta = {
  title: "07 Product pages/Instruction/Attendance",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const VisualReview: Story = { render: () => <AttendanceExample /> };
export const Interactive: Story = {
  render: () => <AttendanceExample />,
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

function RecordingExample() {
  const [mode, setMode] = useState<"record" | "correct">("correct");
  const [accepted, setAccepted] = useState(false);
  return (
    <AttendancePage
      context="Valor Academy · December 4, 2026 · Pacific time"
      notices={<Notice tone="attention">Registrar correction retrieval is temporarily unavailable.</Notice>}
      operations={<Notice tone="info">Bulk recording for this operation is supplied by the application.</Notice>}
      scope={{
        message: "Showing loaded official attendance for this learner.",
        action: { label: "Show every loaded record", href: "#attendance" },
      }}
      resultSummary="2 matching loaded records. This is not an expected-attendance count or rate."
      state={{
        kind: "ready",
        partial: "This is a partial attendance history. Additional authorized records may exist.",
        rows: [
          {
            id: "r1",
            learner: "Alex Morgan",
            date: "Dec 4, 2026",
            enrollment: "Biology 10 · Fall",
            status: { label: "Present", tone: "success" },
            revision: "Supersedes an earlier record",
            currency: "Current",
            recordLinks: [
              { label: "Person record", href: "#people/alex" },
              { label: "Enrollment", href: "#enrollments/alex" },
            ],
            correctionAllowed: true,
          },
          {
            id: "r0",
            learner: "Alex Morgan",
            date: "Dec 4, 2026",
            enrollment: "Biology 10 · Fall",
            status: { label: "Absent", tone: "attention" },
            revision: "Initial record",
            currency: "Superseded",
          },
        ],
      }}
      onCorrect={() => setMode("correct")}
      recording={{
        mode,
        correction: "Correcting Dec 4, 2026 for Alex Morgan. Current state: present.",
        onCancelCorrection: () => setMode("record"),
        form: (
          <Button onClick={() => setAccepted(true)}>
            {mode === "correct" ? "Save correction" : "Record attendance"}
          </Button>
        ),
        command: accepted
          ? {
              kind: "accepted",
              detail: mode === "correct" ? "Correction accepted by the server." : "Attendance accepted by the server.",
            }
          : { kind: "idle" },
      }}
    />
  );
}

/** Notices, operations, a learner scope, record links, revision currency and the record or correct panel. */
export const RecordingAndCorrection: Story = {
  render: () => <RecordingExample />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Registrar correction retrieval is temporarily unavailable.")).toBeVisible();
    await expect(c.getByRole("link", { name: "Show every loaded record" })).toBeVisible();
    await expect(c.getByRole("columnheader", { name: "Enrollment" })).toBeVisible();
    await expect(c.getByRole("columnheader", { name: "Currency" })).toBeVisible();
    await expect(c.getAllByRole("navigation", { name: "Records for Alex Morgan" })[0]).toBeVisible();
    await expect(c.getByRole("heading", { name: "Correct daily attendance" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Save correction" }));
    await expect(c.getByText("Correction accepted by the server.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Cancel correction" }));
    await expect(c.getByRole("heading", { name: "Record daily attendance" })).toBeVisible();
    await expect(c.queryByRole("button", { name: "Cancel correction" })).not.toBeInTheDocument();
  },
};

/** A correction whose selected revision is no longer current withholds the form. */
export const StaleCorrection: Story = {
  render: () => (
    <AttendancePage
      context="Valor Academy"
      state={{ kind: "ready", rows: [] }}
      recording={{
        mode: "correct",
        stale: true,
        onCancelCorrection: () => undefined,
        form: <Button>Save correction</Button>,
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText(/no longer available as a current record/)).toBeVisible();
    await expect(c.queryByRole("button", { name: "Save correction" })).not.toBeInTheDocument();
  },
};
