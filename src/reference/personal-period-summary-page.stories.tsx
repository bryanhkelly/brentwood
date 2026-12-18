import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  PageFrame,
  PageHeader,
  PersonalPeriodSummaryPage,
  type PersonalPeriodCounts,
  type PersonalPeriodEntry,
  type ReportMeasureContext,
} from "../index";

const meta = {
  title: "07 Product pages/Intelligence/Personal period summary",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const months = ["October 2026", "November 2026", "December 2026"];
const counts: Record<string, PersonalPeriodCounts | null> = {
  "October 2026": { total: 6, learning: 4, events: 2, personal: 0 },
  "November 2026": { total: 9, learning: 7, events: 2, personal: 1 },
  "December 2026": null,
};
const entries: PersonalPeriodEntry[] = [
  {
    id: "e1",
    title: "Algebra Foundations",
    organization: "Riverside Learning Collaborative",
    organizationHref: "#org-riverside",
    type: "Class session",
    state: "scheduled",
    starts: "Nov 3, 2026, 9:00 AM",
  },
  {
    id: "e2",
    title: "Family science night",
    organization: "Lakeview Community Center",
    organizationHref: "#org-lakeview",
    type: "Community event",
    state: "scheduled",
    starts: "Nov 14, 2026, 6:00 PM",
  },
  {
    id: "e3",
    title: "Advisor check-in",
    organization: "Riverside Learning Collaborative",
    organizationHref: "#org-riverside",
    type: "Personal appointment",
    state: "confirmed",
    starts: "Nov 20, 2026, 2:00 PM",
  },
];
const measure = (period: string, compare: boolean): ReportMeasureContext => ({
  id: "personal-calendar.occurrences",
  definition:
    "Distinct Class sessions and community events overlapping the selected month. Personal appointments are omitted from this count.",
  unit: "count",
  population: "Calendar events authorized for the actor in self context",
  aggregation: "Count of distinct canonical event IDs in a complete read",
  scope: "Own account across institutions",
  period,
  timeBasis: "Local calendar month in America/Chicago; end exclusive",
  asOf: "Dec 18, 2026, 9:00 AM",
  source: "My calendar",
  verification: "Current authorized schedule projection, not attendance evidence",
  missingValues: "Incomplete or duplicate reads cannot supply a count.",
  ...(compare
    ? { comparison: "Previous calendar month; independent current projection, not historical snapshot" }
    : {}),
});

function Example() {
  const [index, setIndex] = useState(1);
  const [compare, setCompare] = useState(false);
  const period = months[index]!;
  const previous = index > 0 ? months[index - 1]! : "September 2026";
  return (
    <PageFrame width="dashboard">
      <PageHeader title="Personal calendar period" />
      <PersonalPeriodSummaryPage
        periodLabel={period}
        previousPeriodLabel={previous}
        timezone="America/Chicago"
        onPreviousMonth={() => setIndex(Math.max(0, index - 1))}
        onNextMonth={() => setIndex(Math.min(months.length - 1, index + 1))}
        compare={compare}
        onCompareChange={setCompare}
        calendar={{ kind: "ready" }}
        onRefresh={() => {}}
        summary={{
          counts: counts[period] ?? null,
          ...(compare ? { prior: counts[previous] ?? null } : {}),
          measure: measure(period, compare),
        }}
        entries={period === "November 2026" ? entries : []}
        calendarHref="#calendar"
      />
    </PageFrame>
  );
}

export const Month: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Personal appointments are listed in the evidence table/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Compare previous month" }));
    await expect(canvas.getByText("Calendar occurrences by month")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await expect(canvas.getByText(/Period counts are unavailable/)).toBeVisible();
    await expect(canvas.queryByText(/Prior-month comparison is unavailable/)).not.toBeInTheDocument();
  },
};

export const Loading: Story = {
  render: () => (
    <PageFrame width="dashboard">
      <PageHeader title="Personal calendar period" />
      <PersonalPeriodSummaryPage
        periodLabel="November 2026"
        previousPeriodLabel="October 2026"
        timezone="America/Chicago"
        onPreviousMonth={() => {}}
        onNextMonth={() => {}}
        compare={false}
        onCompareChange={() => {}}
        calendar={{ kind: "loading", message: "Loading calendar report." }}
        onRefresh={() => {}}
        entries={[]}
        calendarHref="#calendar"
      />
    </PageFrame>
  ),
};

export const LoadError: Story = {
  render: () => (
    <PageFrame width="dashboard">
      <PageHeader title="Personal calendar period" />
      <PersonalPeriodSummaryPage
        periodLabel="November 2026"
        previousPeriodLabel="October 2026"
        timezone="America/Chicago"
        onPreviousMonth={() => {}}
        onNextMonth={() => {}}
        compare={false}
        onCompareChange={() => {}}
        calendar={{ kind: "error", message: "Select your own account context." }}
        onRefresh={() => {}}
        entries={[]}
        calendarHref="#calendar"
      />
    </PageFrame>
  ),
};
