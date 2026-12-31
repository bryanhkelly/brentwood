import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { FacilitatorSessionExample } from "./fixtures/facilitated-learning-example";
import { useState } from "react";
import { Button, FacilitatorSessionPage, Notice, type ClassroomPromptDraft } from "../index";
import { deferredContentLoaded } from "../testing/deferred-content";

const meta = {
  title: "07 Product pages/Instruction/Facilitator session",
  component: FacilitatorSessionPage,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof FacilitatorSessionPage>;
export default meta;
type Story = StoryObj;

export const VisualReview: Story = { render: () => <FacilitatorSessionExample /> };
export const Interaction: Story = {
  render: () => <FacilitatorSessionExample />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await userEvent.type(c.getByRole("textbox", { name: "Facilitator pairing code" }), "DEMO-ABCDE");
    await userEvent.click(c.getByRole("button", { name: "Pair device" }));
    await userEvent.click(c.getByRole("button", { name: "Recheck connection" }));
    await expect(c.getByText("Connected", { exact: true })).toBeVisible();
    await userEvent.type(c.getByRole("textbox", { name: "Activity title" }), "Check for understanding");
    await userEvent.type(c.getByRole("textbox", { name: "Question" }), "Is the instruction clear?");
    await userEvent.click(c.getByRole("button", { name: "Release question" }));
    await expect(c.getByText("Prompt release accepted.")).toBeVisible();
  },
};

function ConsoleExample() {
  const [running, setRunning] = useState(false);
  const [attendance, setAttendance] = useState("");
  const [reason, setReason] = useState("");
  const [recorded, setRecorded] = useState(false);
  const [closed, setClosed] = useState(false);
  const [draft, setDraft] = useState<ClassroomPromptDraft>({ title: "", prompt: "", kind: "text", choices: "" });
  return (
    <FacilitatorSessionPage
      title="Working with AI"
      subtitle="Open and finish a run, release explicit activities, and record distinct participation and attendance evidence."
      actions={<Button variant="outline">Back to sessions and room duties</Button>}
      state={{ kind: "ready" }}
      facts={[
        { label: "State", value: running ? "In progress" : "Scheduled" },
        { label: "Starts", value: "Dec 7 · 10:00 AM" },
        { label: "Run", value: running ? "Open" : "Not open" },
      ]}
      meeting={<Notice tone="info">Meeting launch is supplied by the application.</Notice>}
      run={{
        hasRun: running,
        running,
        onOpen: () => setRunning(true),
        onFinish: () => setRunning(false),
      }}
      confirmRun
      prompt={{
        value: draft,
        onChange: setDraft,
        command: { kind: "idle" },
        onRelease: () => undefined,
        canRelease: running,
        valid: true,
      }}
      liveClassroom={
        running
          ? {
              kind: "ready",
              openConnections: "2",
              recentContacts: "1",
              canClose: true,
              onClose: () => setClosed(true),
              activities: [
                {
                  id: "a1",
                  title: "Browser check-in",
                  summary: closed ? "3 learners responded · Closed" : "3 learners responded · Open",
                  open: !closed,
                },
              ],
            }
          : { kind: "idle" }
      }
      verification={[{ label: "Verification window", value: "Open" }]}
      attendanceReceipts={[
        {
          id: "r1",
          name: "Alex Morgan",
          state: "present",
          revision: "Revision 2",
          observed: "Dec 7 · 10:05 AM",
          current: true,
        },
      ]}
      attendanceCommand={
        recorded ? { kind: "accepted", detail: "Attendance revision 3 recorded as present." } : undefined
      }
      participants={{
        state: {
          kind: "ready",
          rows: [
            {
              id: "p1",
              name: "Alex Morgan",
              reference: "Participant p1",
              contact: running ? "Recent device contact" : undefined,
              connections: running ? [{ id: "c1", label: "laptop device" }] : [],
              supportHref: "#sessions/s1/support/alex",
              attendanceStatus: "present",
              attendance,
              explanation: reason,
              canRecordAttendance: !!attendance && (!["absent", "excused"].includes(attendance) || !!reason.trim()),
              canRecordParticipation: running,
              canDisconnect: running,
            },
          ],
        },
        attendanceOptions: [
          { value: "present", label: "Present" },
          { value: "late", label: "Late" },
          { value: "absent", label: "Absent" },
          { value: "excused", label: "Excused" },
        ],
        verification: { open: true },
        onAttendanceChange: (_id, value) => setAttendance(value),
        onExplanationChange: (_id, value) => setReason(value),
        onRecordAttendance: () => setRecorded(true),
        onRecordParticipation: () => undefined,
        onDisconnect: () => undefined,
      }}
      pairing={{ offer: { kind: "unavailable", detail: "Open the run to generate a pairing code." } }}
      share={{ onCopyLink: () => undefined }}
      display={{
        title: "Working with AI",
        state: running
          ? { kind: "ready" }
          : { kind: "waiting", detail: "The session is not currently verified as running." },
        content: <p>Ready for the next activity.</p>,
        onFullscreen: () => undefined,
        fullscreenDisabled: !running,
      }}
    />
  );
}

/** The operational console: run control with confirmation, live classroom, roster attendance and the display. */
export const Console: Story = {
  render: () => <ConsoleExample />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const body = within(document.body);
    await expect(c.getByText("Open the instructional run to monitor classroom activity.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Open run" }));
    await userEvent.click(within(await body.findByRole("dialog")).getByRole("button", { name: "Open run" }));
    await expect(c.getByText("Recorded open connections")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Close activity Browser check-in" }));
    await expect(c.getByText("3 learners responded · Closed")).toBeVisible();
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Attendance for Alex Morgan" }), "present");
    await userEvent.click(c.getByRole("button", { name: "Record attendance" }));
    await expect(c.getByText("Attendance revision 3 recorded as present.")).toBeVisible();
    await expect(c.getByRole("button", { name: "Disconnect laptop device" })).toBeEnabled();
    await expect(c.getByRole("heading", { name: "Share Classroom Connect" })).toBeVisible();
  },
};

/** Only a learner marked absent or excused needs a reason. */
export const AbsenceReason: Story = {
  render: () => <ConsoleExample />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const choice = c.getByRole("combobox", { name: "Attendance for Alex Morgan" });
    const reason = () => c.queryByRole("textbox", { name: "Why Alex Morgan was away" });
    await expect(reason()).not.toBeInTheDocument();
    for (const there of ["present", "late"]) {
      await userEvent.selectOptions(choice, there);
      await expect(reason()).not.toBeInTheDocument();
      await expect(c.getByRole("button", { name: "Record attendance" })).toBeEnabled();
    }
    for (const away of ["excused", "absent"]) {
      await userEvent.selectOptions(choice, away);
      await expect(reason()).toBeVisible();
      await expect(c.getByRole("button", { name: "Record attendance" })).toBeDisabled();
    }
    await userEvent.type(reason()!, "Family appointment");
    await expect(c.getByRole("button", { name: "Record attendance" })).toBeEnabled();
  },
};

/** The console waits for the authorized session read. */
export const SessionUnavailable: Story = {
  render: () => <FacilitatorSessionPage subtitle="Facilitator console" state={{ kind: "ready", isEmpty: true }} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Session not available")).toBeVisible();
  },
};
