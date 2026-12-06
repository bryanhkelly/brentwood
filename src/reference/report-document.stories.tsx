import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ReportDocumentViewer, type ReportDocument, type ReportMeasureContext } from "../index";

const meta = {
  title: "07 Product pages/Intelligence/Versioned report document",
  id: "07-reference-experiences-versioned-report-document",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const context: ReportMeasureContext = {
  id: "example.reach",
  definitionVersion: "example-v1",
  definition: "Distinct participating learners",
  unit: "count",
  population: "Fictional participating learners",
  aggregation: "Distinct count",
  scope: "Example region",
  period: "Sep–Nov 2026",
  timeBasis: "Reporting window",
  asOf: "November 30, 2026",
  source: "Fictional participation snapshot",
  verification: "Illustrative only",
  missingValues: "Unavailable is not zero",
  target: "Approved illustrative target",
};
const report: ReportDocument = {
  version: 1,
  id: "example-report",
  revision: "example-r1",
  title: "Institutional evidence snapshot",
  scope: context.scope,
  period: context.period,
  asOf: context.asOf,
  blocks: [
    {
      id: "reach",
      kind: "metric",
      metric: { label: "Learner reach", value: "120", target: { current: 120, value: 100 } },
      context,
    },
    {
      id: "comparison",
      kind: "chart",
      spec: {
        kind: "comparison",
        title: "Learner reach by site",
        description: "Disjoint example populations",
        valueLabel: "Learners",
        format: "count",
        points: [
          { id: "a", label: "Example site A", value: 75 },
          { id: "b", label: "Example site B", value: 45 },
        ],
      },
      context,
    },
    { id: "note", kind: "note", text: "Fictional evidence; not an issued institutional report." },
  ],
};
export const Interactive: Story = {
  render: () => <ReportDocumentViewer report={report} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("region", { name: report.title })).toBeVisible();
    await expect(canvas.getByText("120% of target")).toBeVisible();
    await expect(canvas.getAllByText("example-v1")[0]!).toBeVisible();
  },
};
export const Print: Story = {
  render: () => <ReportDocumentViewer report={report} presentation="print" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("table", { name: "Learner reach by site exact values" })).toBeVisible();
    await expect(canvasElement.querySelector("[data-report-chart-plot]")).toBeNull();
  },
};
export const DuplicateBlocks: Story = {
  render: () => <ReportDocumentViewer report={{ ...report, blocks: [...report.blocks, report.blocks[0]!] }} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toHaveTextContent("Unsupported or invalid report definition.");
    await expect(canvas.queryByText("120", { exact: true })).not.toBeInTheDocument();
  },
};
export const MismatchedScope: Story = {
  render: () => <ReportDocumentViewer report={{ ...report, scope: "Different region" }} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toBeVisible();
    await expect(canvas.queryByRole("region", { name: report.title })).not.toBeInTheDocument();
  },
};
export const MissingDefinitionVersion: Story = {
  render: () => (
    <ReportDocumentViewer
      report={{
        ...report,
        blocks: [
          {
            id: "unversioned",
            kind: "metric",
            metric: { label: "Reach", value: 120 },
            context: { ...context, definitionVersion: undefined },
          },
        ],
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("alert")).toBeVisible();
  },
};
