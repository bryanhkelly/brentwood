import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Stack } from "../ui/layout";
import { DirectoryTable } from "./directory-table";
import { EmptyState } from "./empty-state";
import { EvidencePeriodControls } from "./evidence-period-controls";
import { Notice } from "./notice";
import { QueryState, type QueryViewState } from "./query-state";
import type { ReportMeasureContext } from "./report-measure-context";
import { MetricCard } from "./stat-card";
import { Panel } from "./workspace-panel";

export type ExecutiveScorecardMeasure = {
  /** Stable metric code. */
  id: string;
  label: string;
  /** Approved value already formatted with its currency, or "Unavailable". */
  value: ReactNode;
  population: string;
  /** Readable governance state, such as "approved internal only". */
  governance: string;
  /** Capture time already formatted, or "Not captured". */
  captured: string;
  measure: ReportMeasureContext;
};

export type ExecutiveScorecardPageProps = {
  /** Selected UTC month, such as "2026-11". */
  periodLabel: string;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  /** The latest closed month is selected. */
  nextDisabled?: boolean;
  currencies: readonly string[];
  currency: string;
  onCurrencyChange: (currency: string) => void;
  scorecard: QueryViewState;
  /** Rereads the scorecard; used by retry and Refresh. */
  onRefresh: () => void;
  measures: readonly ExecutiveScorecardMeasure[];
};

/** Approved own-organization observations for one UTC calendar month.
 * A report section rendered inside the owning report page. */
export function ExecutiveScorecardPage({
  periodLabel,
  onPreviousMonth,
  onNextMonth,
  nextDisabled,
  currencies,
  currency,
  onCurrencyChange,
  scorecard,
  onRefresh,
  measures,
}: ExecutiveScorecardPageProps) {
  return (
    <Panel
      title="Executive scorecard"
      description="Approved organizational observations for the selected UTC calendar month."
    >
      <Stack>
        <EvidencePeriodControls
          label="Scorecard period"
          periodLabel={periodLabel}
          onPrevious={onPreviousMonth}
          onNext={onNextMonth}
          nextDisabled={nextDisabled}
          onRefresh={onRefresh}
        >
          {currencies.map((code) => (
            <Button
              key={code}
              type="button"
              variant={currency === code ? "secondary" : "outline"}
              aria-pressed={currency === code}
              onClick={() => onCurrencyChange(code)}
            >
              {code}
            </Button>
          ))}
        </EvidencePeriodControls>
        <Notice tone="info">
          Own-organization results only. Missing or unapproved observations are unavailable, not zero. Funding uses the
          selected currency without conversion.
        </Notice>
        <QueryState
          state={scorecard.kind === "ready" ? { ...scorecard, isEmpty: measures.length === 0 } : scorecard}
          onRetry={onRefresh}
          empty={<EmptyState title="No scorecard measures returned" />}
        >
          <Grid columns={3}>
            {measures.map((row) => (
              <MetricCard
                key={row.id}
                label={row.label}
                value={row.value}
                hint={row.governance}
                measureContext={row.measure}
              />
            ))}
          </Grid>
          <DirectoryTable
            label="Scorecard evidence"
            caption="Persisted metric observations and governance states."
            rows={measures}
            rowKey={(row) => row.id}
            columns={[
              { id: "metric", title: "Measure", render: (row) => row.label },
              { id: "population", title: "Population", render: (row) => row.population },
              { id: "state", title: "Governance", render: (row) => row.governance },
              { id: "capture", title: "Captured", render: (row) => row.captured },
            ]}
          />
        </QueryState>
      </Stack>
    </Panel>
  );
}
