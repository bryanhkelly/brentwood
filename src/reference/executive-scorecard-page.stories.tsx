import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ExecutiveScorecardPage,
  PageFrame,
  PageHeader,
  type ExecutiveScorecardMeasure,
  type ReportMeasureContext,
} from "../index";

const meta = {
  title: "07 Product pages/Intelligence/Executive scorecard",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const months = ["2026-09", "2026-10", "2026-11"];
const currencies = ["USD", "CAD", "GBP", "EUR"];

const context = (
  id: string,
  population: string,
  unit: ReportMeasureContext["unit"],
  period: string,
  state: string,
  asOf: string,
): ReportMeasureContext => ({
  id,
  definition: population,
  population,
  unit,
  aggregation: "Canonical persisted metric observation",
  scope: "Riverside Learning Collaborative",
  period,
  timeBasis: "UTC calendar month; metric-specific business date",
  asOf,
  source: "Executive scorecard API",
  verification: state,
  missingValues: "Unavailable is not zero.",
});

function measuresFor(month: string, currency: string): ExecutiveScorecardMeasure[] {
  const period = month + "-01 to next month (exclusive)";
  const captured = "Dec 2, 2026, 4:00 AM";
  return [
    {
      id: "unique_enrolled_learners",
      label: "Unique enrolled learners",
      value: 1284,
      population: "Learners with an active enrollment during the month",
      governance: "approved internal only",
      captured,
      measure: context(
        "mv-learners-3",
        "Learners with an active enrollment during the month",
        "count",
        period,
        "approved_internal_only",
        captured,
      ),
    },
    {
      id: "verified_minutes",
      label: "Verified learning minutes",
      value: 48210,
      population: "Minutes from verified session attendance",
      governance: "approved internal only",
      captured,
      measure: context(
        "mv-minutes-2",
        "Minutes from verified session attendance",
        "minutes",
        period,
        "approved_internal_only",
        captured,
      ),
    },
    {
      id: "funding_reconciled_receipts",
      label: "Reconciled funding receipts",
      value: currency === "USD" ? "USD 182400.00" : "Unavailable",
      population: "Funding receipts reconciled to an award",
      governance: currency === "USD" ? "approved internal only" : "not captured",
      captured: currency === "USD" ? captured : "Not captured",
      measure: context(
        "mv-funding-1",
        "Funding receipts reconciled to an award",
        "decimal",
        period,
        currency === "USD" ? "approved_internal_only" : "not_captured",
        currency === "USD" ? captured : "Unavailable",
      ),
    },
    {
      id: "sites_created_still_active",
      label: "New sites still active",
      value: "Unavailable",
      population: "Sites created in the month that remain active",
      governance: "pending review",
      captured: "Not captured",
      measure: context(
        "mv-sites-1",
        "Sites created in the month that remain active",
        "count",
        period,
        "pending_review",
        "Unavailable",
      ),
    },
  ];
}

function Example() {
  const [index, setIndex] = useState(months.length - 1);
  const [currency, setCurrency] = useState("USD");
  const month = months[index]!;
  return (
    <PageFrame width="dashboard">
      <PageHeader title="Executive scorecard" />
      <ExecutiveScorecardPage
        periodLabel={month}
        onPreviousMonth={() => setIndex(Math.max(0, index - 1))}
        onNextMonth={() => setIndex(Math.min(months.length - 1, index + 1))}
        nextDisabled={index >= months.length - 1}
        currencies={currencies}
        currency={currency}
        onCurrencyChange={setCurrency}
        scorecard={{ kind: "ready" }}
        onRefresh={() => {}}
        measures={measuresFor(month, currency)}
      />
    </PageFrame>
  );
}

export const Scorecard: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Next month" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Previous month" }));
    await expect(canvas.getByText("2026-10")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Next month" })).toBeEnabled();
    const cad = canvas.getByRole("button", { name: "CAD" });
    await userEvent.click(cad);
    await expect(cad).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getAllByText("not captured")[0]).toBeVisible();
  },
};

export const Loading: Story = {
  render: () => (
    <PageFrame width="dashboard">
      <PageHeader title="Executive scorecard" />
      <ExecutiveScorecardPage
        periodLabel="2026-11"
        onPreviousMonth={() => {}}
        onNextMonth={() => {}}
        nextDisabled
        currencies={currencies}
        currency="USD"
        onCurrencyChange={() => {}}
        scorecard={{ kind: "loading", message: "Loading executive scorecard." }}
        onRefresh={() => {}}
        measures={[]}
      />
    </PageFrame>
  ),
};

export const NoOrganization: Story = {
  render: () => (
    <PageFrame width="dashboard">
      <PageHeader title="Executive scorecard" />
      <ExecutiveScorecardPage
        periodLabel="2026-11"
        onPreviousMonth={() => {}}
        onNextMonth={() => {}}
        nextDisabled
        currencies={currencies}
        currency="USD"
        onCurrencyChange={() => {}}
        scorecard={{ kind: "error", message: "Select an organization workspace." }}
        onRefresh={() => {}}
        measures={[]}
      />
    </PageFrame>
  ),
};
