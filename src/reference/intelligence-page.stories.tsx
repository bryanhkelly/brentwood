import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Field,
  IntelligencePage,
  Link,
  ReportMatrix,
  Select,
  Typography,
  type IntelligenceReportLink,
  type ReportChartSpec,
  type ReportMeasureContext,
} from "../index";

const meta = {
  title: "07 Product pages/Intelligence/Intelligence",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const months = [
  { id: "2026-09", label: "Sep", registrations: 120, reviewed: 70 },
  { id: "2026-10", label: "Oct", registrations: 140, reviewed: 84 },
  { id: "2026-11", label: "Nov", registrations: 150, reviewed: 96 },
];
const programs = [
  { id: "digital", label: "Digital skills", registrations: 260, reviewed: 160 },
  { id: "leadership", label: "Leadership", registrations: 150, reviewed: 90 },
];
const context: ReportMeasureContext = {
  id: "archive.registrations",
  definitionVersion: "story-v1",
  definition: "Registration records in the selected closed cohorts.",
  unit: "count",
  population: "Closed cohort registrations",
  aggregation: "Count",
  scope: "National initiative cohorts",
  period: "2026-09 to 2026-11",
  timeBasis: "Registration cohort month",
  asOf: "2026-11-30",
  source: "Fictional archive",
  verification: "Archived records",
  missingValues: "Withheld or unavailable is not zero",
};

function Overview() {
  const [program, setProgram] = useState("");
  const [month, setMonth] = useState<string | null>(null);
  const focused = months.find((row) => row.id === month);
  const total = months.reduce((sum, row) => sum + row.registrations, 0);
  const trend: ReportChartSpec = {
    kind: "trend",
    title: "Participation and reviewed outcomes",
    description: "Monthly registrations in the selected closed cohorts.",
    valueLabel: "Registrations",
    points: months.map((row) => ({ id: row.id, label: row.label, value: row.registrations })),
  };
  return (
    <IntelligencePage
      width="dashboard"
      title="National executive overview"
      subtitle="National initiative cohorts · 2026-09 to 2026-11"
      period="3"
      periods={[{ id: "3", label: "Last 3 closed months" }]}
      onPeriodChange={() => {}}
      sections={[
        { id: "overview", label: "Overview", href: "#overview" },
        { id: "outcomes", label: "Outcomes", href: "#outcomes" },
      ]}
      activeSection="overview"
      filters={
        <Field label="Program">
          <Select value={program} onChange={(event) => setProgram(event.target.value)}>
            <option value="">All archived programs</option>
            {programs.map((row) => (
              <option key={row.id} value={row.id}>
                {row.label}
              </option>
            ))}
          </Select>
        </Field>
      }
      filterSummary={focused ? "Focused month: " + focused.label + " · period totals unchanged" : undefined}
      onResetFilters={() => {
        setProgram("");
        setMonth(null);
      }}
      interactions={{ trend: { selectedId: month, onSelectionChange: setMonth, onInvestigate: setMonth } }}
      detail={
        focused
          ? {
              title: focused.label,
              content: <Typography as="p">Registrations: {focused.registrations}</Typography>,
              onClear: () => setMonth(null),
            }
          : undefined
      }
      highlights={[{ id: "reach", label: "Participation", detail: "30 more registrations than the preceding period." }]}
      metrics={[{ surface: "plain", emphasis: "hero", label: "Registrations", value: total, measureContext: context }]}
      trend={trend}
      completionTrend={{
        kind: "trend",
        title: "Completion rate over time",
        description: "Reviewed completions divided by registrations.",
        valueLabel: "Completion rate",
        format: "percent",
        axisDomain: [0, 100],
        points: months.map((row) => ({
          id: row.id,
          label: row.label,
          value: (100 * row.reviewed) / row.registrations,
        })),
      }}
      regions={{
        kind: "comparison",
        title: "Registrations by program",
        description: "Registration records within the selected period.",
        valueLabel: "Registrations",
        points: programs.map((row) => ({ id: row.id, label: row.label, value: row.registrations })),
      }}
      outcomes={{
        kind: "distribution",
        title: "Registration outcomes",
        description: "Every registration by its furthest recorded stage.",
        valueLabel: "Registrations",
        population: "Closed cohort registrations",
        total,
        points: [
          { id: "reviewed", label: "Reviewed completion", value: 250 },
          { id: "other", label: "Not reviewed", value: total - 250 },
        ],
      }}
      measureContext={context}
      matrix={
        <ReportMatrix
          title="Program outcomes"
          columns={[{ id: "registrations", label: "Registrations", format: "count" }]}
          rows={programs.map((row) => ({ id: row.id, label: row.label, values: { registrations: row.registrations } }))}
        />
      }
      boundary="Fictional closed-cohort archive."
      footer={<Link href="#reports">Report center</Link>}
    />
  );
}

/** Section navigation, a program filter, month drill-down from the trend, a breakdown and footer links. */
export const DrillDown: Story = {
  render: () => <Overview />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = within(canvas.getByRole("navigation", { name: "Intelligence reports" }));
    await expect(nav.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    await expect(nav.getByRole("link", { name: "Outcomes" })).toHaveAttribute("href", "#outcomes");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Program" }), "digital");
    await userEvent.click(canvas.getByRole("button", { name: "Reset filters" }));
    await expect(canvas.getByRole("combobox", { name: "Program" })).toHaveValue("");
    await expect(canvas.getByRole("heading", { name: "Key observations" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Report center" })).toBeVisible();
  },
};

const report = (id: string, title: string, connected: boolean): IntelligenceReportLink => ({
  id,
  title,
  description: title + " for the current reporting context.",
  availability: connected ? "Connected source" : "Governed service pending",
  href: "#reports/" + id,
  actionLabel: connected ? "Open report" : "View report definition",
});
const catalog = [
  report("learning-progress", "Learning progress", true),
  report("teaching", "Teaching classes", true),
  report("funding", "Funding outcomes", false),
];
const navigation = (current: "intelligence" | "reports") => [
  { id: "intelligence", label: "My intelligence", href: "#intelligence", current: current === "intelligence" },
  { id: "reports", label: "My reports", href: "#reports", current: current === "reports" },
];
const sections = [
  { id: "overview", label: "Overview", href: "#intelligence", current: true },
  { id: "learning", label: "Learning", href: "#intelligence/learning" },
  { id: "instruction", label: "Instruction", href: "#intelligence/instruction" },
];
const reportingContext = {
  title: "Reporting context",
  description: "Your available reporting experiences follow the current account and workspace.",
  lines: [
    "Represented person: Alex Morgan",
    "Roles: Teacher",
    "Change your account or workspace using the existing context switcher. Reporting access is always rechecked by the source API.",
  ],
};

/** The reporting home: context, domains, priority and connected reports, and domain links. */
export const ReportingHome: Story = {
  render: () => (
    <IntelligencePage
      presentation="hub"
      title="My intelligence"
      subtitle="Community Learning Network / Center site"
      navigation={navigation("intelligence")}
      context={reportingContext}
      sections={sections}
      groups={[
        {
          id: "priority",
          title: "Priority insights",
          description: "Relevant to your current responsibilities; availability is shown on each report.",
          reports: catalog.slice(1, 2),
        },
        {
          id: "ready",
          title: "Ready to use",
          description: "Reports connected to canonical source reads.",
          reports: catalog.slice(0, 1),
          empty: "No connected reports for this context yet",
        },
      ]}
      domainLinks={{
        title: "Intelligence domains",
        description: "Governed analytics will appear here as the reporting service is released.",
        links: sections.slice(1),
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const reporting = within(canvas.getByRole("navigation", { name: "Reporting navigation" }));
    await expect(reporting.getByRole("link", { name: "My intelligence" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("navigation", { name: "Intelligence domains" })).toBeVisible();
    await expect(canvas.getAllByRole("link", { name: "Open report" })[0]).toHaveAttribute("href", "#reports/teaching");
  },
};

function Catalog() {
  const [query, setQuery] = useState("");
  const [availability, setAvailability] = useState("all");
  const reports = catalog.filter(
    (item) =>
      (availability === "all" || item.availability === "Connected source") &&
      item.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <IntelligencePage
      presentation="hub"
      title="My reports"
      subtitle="Community Learning Network / Center site"
      navigation={navigation("reports")}
      context={reportingContext}
      sections={sections}
      catalogFilter={{
        query,
        onQueryChange: setQuery,
        availability,
        options: [
          { id: "all", label: "All definitions" },
          { id: "connected", label: "Connected reports" },
        ],
        onAvailabilityChange: setAvailability,
      }}
      reports={reports}
    />
  );
}

/** The report catalog: search titles and descriptions, and narrow to connected reports. */
export const ReportCatalog: Story = {
  render: () => <Catalog />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Connected reports" }));
    await expect(canvas.getByRole("button", { name: "Connected reports" })).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.queryByRole("heading", { name: "Funding outcomes" })).not.toBeInTheDocument();
    await userEvent.type(canvas.getByRole("searchbox", { name: "Find a report" }), "zzz");
    await expect(canvas.getByText("No matching reports")).toBeVisible();
  },
};

export const DomainUnavailable: Story = {
  render: () => (
    <IntelligencePage
      presentation="hub"
      title="My intelligence"
      subtitle="Current account context"
      navigation={navigation("intelligence")}
      sections={sections}
      sectionUnavailable
    />
  ),
};
