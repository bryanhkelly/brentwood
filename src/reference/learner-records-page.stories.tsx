import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Drawer, LearnerRecordsPage, type LearnerRecordsPageProps } from "../index";
import { examplePortrait } from "./fixtures/example-record-images";

const meta = {
  title: "07 Product pages/Learner/Learning records",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const attendance = [
  {
    id: "1",
    title: "Daily attendance",
    period: "Dec 4, 2026",
    result: "Present",
    status: { label: "Recorded", tone: "success" },
  },
  {
    id: "2",
    title: "Daily attendance",
    period: "Dec 3, 2026",
    result: "Present",
    status: { label: "Recorded", tone: "success" },
  },
  {
    id: "3",
    title: "Daily attendance",
    period: "Dec 2, 2026",
    result: "Tardy",
    status: { label: "Corrected", tone: "info" },
    detail: "Current record",
  },
  {
    id: "4",
    title: "Daily attendance",
    period: "Dec 1, 2026",
    result: "Absent",
    status: { label: "Recorded", tone: "attention" },
  },
] as const;
const transcripts = [
  {
    id: "t1",
    title: "Official transcript",
    period: "Nov 30, 2026",
    detail: "Corrected issuance",
    status: { label: "Issued", tone: "success" },
    openAllowed: true,
  },
  {
    id: "t2",
    title: "Official transcript",
    period: "Jun 12, 2026",
    detail: "Initial issuance",
    status: { label: "Issued", tone: "success" },
    openAllowed: true,
  },
] as const;
const reportCards = [
  {
    id: "r1",
    title: "Fall progress report",
    period: "Fall 2026",
    result: "Released results",
    status: { label: "Released", tone: "success" },
    openAllowed: true,
  },
] as const;
const credentials = [
  {
    id: "c1",
    title: "Digital skills certificate",
    period: "Nov 20, 2026",
    result: "Noncredit completion",
    status: { label: "Issued", tone: "success" },
    openAllowed: true,
  },
] as const;
function Example({
  view = "attendance",
  family = false,
}: {
  view?: LearnerRecordsPageProps["view"];
  family?: boolean;
}) {
  const [open, setOpen] = useState<string>();
  const rows =
    view === "attendance"
      ? attendance
      : view === "transcripts"
        ? transcripts
        : view === "report-cards"
          ? reportCards
          : credentials;
  const selected = rows.find((row) => row.id === open);
  return (
    <>
      <LearnerRecordsPage
        view={view}
        family={family}
        person={{
          name: "Alex Morgan",
          photoSrc: examplePortrait,
          subtitle: "Valor Academy · Grade 10",
          metadata: [{ label: "Period", value: "Fall 2026" }],
        }}
        state={{ kind: "ready", rows }}
        summary={
          view === "attendance"
            ? [
                { id: "days", label: "Recorded days", value: "4", detail: "Dec 1–4" },
                { id: "present", label: "Present", value: "2" },
                { id: "tardy", label: "Tardy", value: "1" },
                { id: "absent", label: "Absent", value: "1" },
              ]
            : undefined
        }
        onOpen={setOpen}
      />
      <Drawer open={!!selected} title={selected?.title ?? "Record"} onClose={() => setOpen(undefined)}>
        {selected && <p>{selected.period}</p>}
      </Drawer>
    </>
  );
}
export const AttendanceVisualReview: Story = { render: () => <Example /> };
export const TranscriptVisualReview: Story = { render: () => <Example view="transcripts" /> };
export const ReportCardVisualReview: Story = { render: () => <Example view="report-cards" family /> };
export const CredentialVisualReview: Story = {
  render: () => <Example view="credentials" />,
  play: async ({ canvas }) => {
    const card = canvas.getByRole("article");
    await expect(within(card).getByRole("heading", { name: "Digital skills certificate" })).toBeVisible();
    await expect(within(card).queryByText("Issued", { exact: true })).not.toBeInTheDocument();
    await userEvent.click(within(card).getByRole("button", { name: "View credential" }));
    await expect(canvas.getByRole("dialog", { name: "Digital skills certificate" })).toBeVisible();
  },
};
export const Interactive: Story = {
  render: () => <Example view="transcripts" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getAllByRole("button", { name: "Actions for Official transcript" })[0]!);
    await userEvent.click(canvas.getByRole("menuitem", { name: "View record" }));
    await expect(canvas.getByRole("dialog", { name: "Official transcript" })).toBeVisible();
  },
};
export const Restricted: Story = {
  render: () => (
    <LearnerRecordsPage
      view="attendance"
      family
      state={{ kind: "restricted", message: "Select an authorized dependent." }}
    />
  ),
};

export const IssuedTranscripts: Story = {
  render: () => (
    <LearnerRecordsPage
      view="transcripts"
      subtitle="Maya Ortiz"
      state={{ kind: "ready", rows: [] }}
      navigation={<a href="#learning">Back to My Learning</a>}
      transcripts={[
        {
          id: "tr-2",
          issued: "Dec 4, 2026, 10:00 AM",
          student: "Maya Ortiz",
          issuer: "Riverside Community School",
          studentNumber: "S-10442",
          status: "Corrected issuance",
          reference: "tr-2",
          supersedes: "tr-1",
          coursework: [
            {
              id: "g1",
              className: "Algebra I",
              term: "2026-2027 / Fall",
              checkpoint: "Semester grade",
              grade: "A-",
              credits: "1",
              creditEvidence: ["Mathematics: 1"],
            },
          ],
        },
        {
          id: "tr-1",
          issued: "Nov 20, 2026, 9:00 AM",
          studentNumber: "S-10442",
          status: "Superseded in returned history",
          reference: "tr-1",
          coursework: [],
        },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText("Maya Ortiz")[0]).toBeVisible();
    await expect(canvas.getAllByRole("heading", { name: /^Official transcript · / })).toHaveLength(2);
    await expect(canvas.getByText("Supersedes issuance: tr-1")).toBeVisible();
    await expect(canvas.getByText("No coursework recorded in this issuance")).toBeVisible();
  },
};

export const CallerOwnedAttendance: Story = {
  render: () => (
    <LearnerRecordsPage
      view="attendance"
      family
      subtitle="Leo Ortiz"
      state={{ kind: "ready", rows: [] }}
      records={<p>Attendance and excuse requests from the application's reader.</p>}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Attendance and excuse requests from the application's reader.")).toBeVisible();
    await expect(canvas.queryByRole("table")).not.toBeInTheDocument();
  },
};
