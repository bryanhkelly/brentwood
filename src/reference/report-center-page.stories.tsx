import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ContextualReportPage, Notice, Panel, ReportCenterPage, Typography } from "../index";

const meta = {
  title: "07 Product pages/Intelligence/Report center and report",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const rows = [
  { id: "digital", label: "Digital skills", participation: 42, completion: 61, attendance: 78 },
  { id: "leadership", label: "Leadership", participation: 18, completion: 55, attendance: 71 },
];

function Center() {
  const [scope, setScope] = useState("Program");
  const [start, setStart] = useState("2026-09-01");
  const [end, setEnd] = useState("2026-11-30");
  return (
    <ReportCenterPage
      title="Report center"
      subtitle="Reports you can open, and operational reporting for the selected evidence window."
      parent={{ label: "Workspace home", href: "#/home" }}
      catalog={{
        title: "Reports",
        description: "Each report opens with its own definition and evidence.",
        reports: [
          {
            id: "instructor-review",
            title: "Instructor review",
            description: "Submission evaluation evidence for an assigned teaching Class.",
            availability: "Connected source",
            href: "#/reports/instructor-review",
            actionLabel: "Open report",
          },
          {
            id: "executive-scorecard",
            title: "Executive scorecard",
            description: "Closed-month measures with governance state.",
            availability: "Governed scorecard",
            href: "#/reports/executive-scorecard",
            actionLabel: "Open report",
          },
        ],
      }}
      scope={scope}
      scopes={["Program", "Month"]}
      start={start}
      end={end}
      presets={[{ id: "quarter", label: "Sep–Nov 2026", start: "2026-09-01", end: "2026-11-30" }]}
      projection={{
        participation: 60,
        completion: 59,
        attendance: 76,
        definition: "Distinct learners and reviewed completions as a share of registrations.",
        population: "Closed cohort registrations",
        source: "Fictional archive",
        evidence: "84 registration records",
        rows,
      }}
      spec={{
        kind: "comparison",
        title: "Participation by program",
        description: "Distinct learners in the selected evidence window.",
        valueLabel: "Distinct learners",
        points: rows.map((row) => ({ id: row.id, label: row.label, value: row.participation })),
      }}
      verification="Archived records"
      emptyMessage="No records fall in this evidence window."
      onScopeChange={setScope}
      onStartChange={setStart}
      onEndChange={setEnd}
    />
  );
}

/** A titled report center with its own breadcrumb and report catalog above the operational report. */
export const CatalogAndOperations: Story = {
  render: () => <Center />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Report center", level: 1 })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Workspace home" })).toHaveAttribute("href", "#/home");
    await expect(canvas.getByRole("heading", { name: "Instructor review" })).toBeVisible();
    await expect(canvas.getAllByRole("link", { name: "Open report" })[0]).toHaveAttribute(
      "href",
      "#/reports/instructor-review",
    );
  },
};

/** A contextual report host whose breadcrumb names the reporting destination it belongs to. */
export const ContextualReport: Story = {
  render: () => (
    <ContextualReportPage
      title="Learning progress"
      description="Current Class enrollment progress."
      parent={{ label: "My reports", href: "#/reports" }}
    >
      <Panel title="Report definition">
        <Typography as="p">Definition version: 3</Typography>
      </Panel>
      <Notice tone="info">
        Governed reporting execution is not yet available. No substitute population count, estimate or zero is
        displayed.
      </Notice>
    </ContextualReportPage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Learning progress", level: 1 })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "My reports" })).toHaveAttribute("href", "#/reports");
  },
};
