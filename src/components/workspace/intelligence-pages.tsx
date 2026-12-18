import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Link } from "../ui/link";
import { Field } from "../ui/field";
import { Grid, Inline, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { Typography } from "../ui/typography";
import { DashboardPanel } from "./dashboard-layout";
import { DirectoryTable } from "./directory-table";
import { Drawer } from "./drawer";
import { EmptyState } from "./empty-state";
import { CommandFieldForm, type CommandFormState } from "./command-field-form";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions, type PageFrameWidthOptions } from "./page-frame";
import { RecordFacts } from "./record-layout";
import { FilterBar } from "./filter-bar";
import { IntelligenceReportCards, type IntelligenceReportLink } from "./intelligence-report-cards";
import { ReportChart, type ReportChartInteraction } from "./report-chart";
import type { ReportChartSpec } from "./report-chart-data";
import type { ReportMeasureContext } from "./report-measure-context";
import { formatReportValue } from "./report-value-format";
import { MetricCard, type MetricCardProps } from "./stat-card";
import { Panel, StatusBadge } from "./workspace-panel";

export type { IntelligenceReportLink } from "./intelligence-report-cards";

/** A reporting destination. `current` marks the destination the page shows. */
export type IntelligenceNavigationLink = { id: string; label: string; href: string; current?: boolean };

/** A report section the dashboard can switch to, by link or by caller-owned navigation. */
export type IntelligenceSection = { id: string; label: string; href: string };

/** The intelligence dashboard. The default presentation. */
export type IntelligenceDashboardPageProps = {
  presentation?: "dashboard";
  title: string;
  subtitle: string;
  period: string;
  periods: readonly { id: string; label: string }[];
  onPeriodChange: (id: string) => void;
  metrics: readonly MetricCardProps[];
  trend: ReportChartSpec;
  completionTrend: ReportChartSpec;
  regions: ReportChartSpec;
  outcomes: ReportChartSpec;
  measureContext: ReportMeasureContext;
  notice?: string;
  onDismissNotice?: () => void;
  boundary: string;
  /** Page frame width; the reference application uses the dashboard frame for analytical pages. */
  width?: "wide" | "dashboard";
  /** Optional frame id, like other workspace pages. */
  frameId?: string;
  /** Sibling intelligence reports, shown as section navigation below the header. */
  sections?: readonly IntelligenceSection[];
  /** The section this page shows. */
  activeSection?: string;
  /** Caller-owned filter fields beyond the reporting period, such as a program. */
  filters?: ReactNode;
  /** The active focus or filter, announced when it changes. */
  filterSummary?: string;
  /** Returns every filter and focus to its default. */
  onResetFilters?: () => void;
  /** Chart selection for drill-down. The caller owns the selected point. */
  interactions?: {
    trend?: ReportChartInteraction;
    completionTrend?: ReportChartInteraction;
    regions?: ReportChartInteraction;
    outcomes?: ReportChartInteraction;
  };
  /** The selected point or record, explained by the caller. Cleared with `onClear`. */
  detail?: { title: string; content: ReactNode; onClear: () => void };
  /** Short caller-written observations about the selected period. */
  highlights?: readonly { id: string; label: string; detail: string }[];
  /** A caller-built breakdown, such as a `ReportMatrix`, below the charts. */
  matrix?: ReactNode;
  /** Related measures and links after the report, such as a separate current snapshot. */
  footer?: ReactNode;
};

/**
 * A reporting home: what the viewer can report on in the current context, its domains and its report
 * catalog. Live report sections the caller reads are passed through `featured`.
 */
export type IntelligenceHubPageProps = PageFrameOptions & {
  presentation: "hub";
  title: string;
  subtitle: string;
  /** Destinations between reporting pages, such as My intelligence and My reports. */
  navigation?: readonly IntelligenceNavigationLink[];
  /** Who and what the reports cover. Each line is one sentence. */
  context?: { title: string; description?: string; lines: readonly string[] };
  /** The overview and each reporting domain relevant to the viewer. */
  sections?: readonly IntelligenceNavigationLink[];
  /** The requested domain is not relevant to the viewer. Replaces everything after the section navigation. */
  sectionUnavailable?: boolean;
  /** Search and availability filters over the report catalog. */
  catalogFilter?: {
    query: string;
    onQueryChange: (query: string) => void;
    availability: string;
    options: readonly { id: string; label: string }[];
    onAvailabilityChange: (id: string) => void;
  };
  /** Caller-owned live report sections, shown before the report groups. */
  featured?: ReactNode;
  /** Report groups, such as priority insights and ready-to-use reports. */
  groups?: readonly {
    id: string;
    title: string;
    description?: string;
    reports: readonly IntelligenceReportLink[];
    /** Shown when the group has no reports. */
    empty?: string;
  }[];
  /** Links to each reporting domain. */
  domainLinks?: { title: string; description?: string; links: readonly IntelligenceNavigationLink[] };
  /** The matching reports of a domain or catalog view, shown without a group. */
  reports?: readonly IntelligenceReportLink[];
  /** Shown when `reports` is empty. */
  emptyReports?: string;
};

export type IntelligencePageProps = IntelligenceDashboardPageProps | IntelligenceHubPageProps;

function NavigationLinks({ label, links }: { label: string; links: readonly IntelligenceNavigationLink[] }) {
  return (
    <nav aria-label={label}>
      <Inline>
        {links.map((link) => (
          <Link key={link.id} href={link.href} aria-current={link.current ? "page" : undefined}>
            {link.label}
          </Link>
        ))}
      </Inline>
    </nav>
  );
}

function IntelligenceHub({
  title,
  subtitle,
  navigation,
  context,
  sections,
  sectionUnavailable,
  catalogFilter,
  featured,
  groups,
  domainLinks,
  reports,
  emptyReports = "No matching reports",
  frameId,
}: IntelligenceHubPageProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width="dashboard" aria-labelledby={titleId}>
      <PageHeader titleId={titleId} title={title} subtitle={subtitle} />
      <Stack gap="relaxed">
        {navigation?.length ? <NavigationLinks label="Reporting navigation" links={navigation} /> : null}
        {context && (
          <Panel title={context.title} description={context.description}>
            <Stack gap="compact">
              {context.lines.map((line) => (
                <Typography key={line} as="p" variant="body">
                  {line}
                </Typography>
              ))}
            </Stack>
          </Panel>
        )}
        {sections?.length ? <NavigationLinks label="Intelligence domains" links={sections} /> : null}
        {sectionUnavailable ? (
          <EmptyState
            title="Domain unavailable"
            description="This domain is not relevant to the active reporting context."
          />
        ) : (
          <>
            {catalogFilter && (
              <FilterBar
                label="Report catalog"
                query={catalogFilter.query}
                onQueryChange={catalogFilter.onQueryChange}
                searchLabel="Find a report"
                searchPlaceholder="Search report titles and descriptions"
                filters={
                  <div role="group" aria-label="Report availability">
                    <Inline>
                      {catalogFilter.options.map((option) => (
                        <Button
                          key={option.id}
                          type="button"
                          variant={catalogFilter.availability === option.id ? "secondary" : "outline"}
                          aria-pressed={catalogFilter.availability === option.id}
                          onClick={() => catalogFilter.onAvailabilityChange(option.id)}
                        >
                          {option.label}
                        </Button>
                      ))}
                    </Inline>
                  </div>
                }
              />
            )}
            {featured}
            {groups?.map((group) => (
              <Panel key={group.id} title={group.title} description={group.description}>
                {group.reports.length ? (
                  <IntelligenceReportCards reports={group.reports} />
                ) : (
                  <EmptyState title={group.empty} />
                )}
              </Panel>
            ))}
            {domainLinks && (
              <Panel title={domainLinks.title} description={domainLinks.description}>
                <Inline>
                  {domainLinks.links.map((link) => (
                    <Button key={link.id} asChild variant="outline">
                      <a href={link.href}>{link.label}</a>
                    </Button>
                  ))}
                </Inline>
              </Panel>
            )}
            {reports &&
              (reports.length ? <IntelligenceReportCards reports={reports} /> : <EmptyState title={emptyReports} />)}
          </>
        )}
      </Stack>
    </PageFrame>
  );
}

/**
 * Intelligence: the analytical dashboard by default, or a reporting home with `presentation="hub"`.
 */
export function IntelligencePage(props: IntelligencePageProps) {
  if (props.presentation === "hub") return <IntelligenceHub {...props} />;
  return <IntelligenceDashboard {...props} />;
}

function IntelligenceDashboard({
  title,
  subtitle,
  period,
  periods,
  onPeriodChange,
  metrics,
  trend,
  completionTrend,
  regions,
  outcomes,
  measureContext,
  notice,
  onDismissNotice,
  boundary,
  width = "wide",
  frameId,
  sections,
  activeSection,
  filters,
  filterSummary,
  onResetFilters,
  interactions,
  detail,
  highlights,
  matrix,
  footer,
}: IntelligenceDashboardPageProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width={width} aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title={title}
        subtitle={subtitle}
        actions={
          <Field label="Reporting period">
            <Select value={period} onChange={(e) => onPeriodChange(e.target.value)}>
              {periods.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </Select>
          </Field>
        }
      />
      <Stack gap="relaxed">
        {sections?.length ? (
          <nav aria-label="Intelligence reports">
            <Inline>
              {sections.map((section) => {
                const current = section.id === activeSection ? "page" : undefined;
                return (
                  <Link key={section.id} href={section.href} aria-current={current}>
                    {section.label}
                  </Link>
                );
              })}
            </Inline>
          </nav>
        ) : null}
        {filters || onResetFilters || filterSummary ? (
          <div className="print:hidden">
            <Stack gap="compact">
              <Inline align="end">
                {filters}
                {onResetFilters && (
                  <Button type="button" variant="ghost" size="sm" onClick={onResetFilters}>
                    Reset filters
                  </Button>
                )}
              </Inline>
              <Typography as="p" variant="caption" tone="muted" role="status">
                {filterSummary ?? ""}
              </Typography>
            </Stack>
          </div>
        ) : null}
        {notice && <Notice onDismiss={onDismissNotice}>{notice}</Notice>}

        <Grid columns={3} gap="standard">
          {metrics.map((metric, i) => (
            <MetricCard key={i} {...metric} />
          ))}
        </Grid>
        {detail && (
          <DashboardPanel title={detail.title} headingLevel="h2">
            <Stack gap="compact">
              {detail.content}
              <Inline>
                <Button type="button" variant="outline" size="sm" onClick={detail.onClear}>
                  Clear selection
                </Button>
              </Inline>
            </Stack>
          </DashboardPanel>
        )}
        {highlights?.length ? (
          <DashboardPanel title="Key observations" headingLevel="h2">
            <Grid columns={3} gap="standard">
              {highlights.map((item) => (
                <div key={item.id} className="min-w-0">
                  <Typography as="p" variant="body" weight="strong">
                    {item.label}
                  </Typography>
                  <Typography as="p" variant="caption" tone="muted">
                    {item.detail}
                  </Typography>
                </div>
              ))}
            </Grid>
          </DashboardPanel>
        ) : null}
        <ReportChart
          spec={trend}
          headingLevel="h2"
          exactValues="disclosure"
          measureContext={measureContext}
          interaction={interactions?.trend}
        />
        <ReportChart
          spec={completionTrend}
          headingLevel="h2"
          exactValues="disclosure"
          interaction={interactions?.completionTrend}
        />
        <Grid columns={2} gap="relaxed">
          <ReportChart spec={regions} headingLevel="h2" exactValues="disclosure" interaction={interactions?.regions} />
          <ReportChart
            spec={outcomes}
            headingLevel="h2"
            exactValues="disclosure"
            interaction={interactions?.outcomes}
          />
        </Grid>
        {matrix}
        <DashboardPanel title="About this report">
          <p className="text-sm text-muted-foreground">{boundary}</p>
        </DashboardPanel>
        {footer}
      </Stack>
    </PageFrame>
  );
}

export type InstitutionalEvidenceRow = {
  id: string;
  name: string;
  region: string;
  value: number;
  source: string;
  status: string;
};
/** `width` defaults to "wide"; analytical hosts may choose the dashboard frame. */
export type FundingEvidencePageProps = PageFrameWidthOptions & {
  /** The funding evidence report. The default presentation. */
  presentation?: "evidence";
  title: string;
  funding: boolean;
  document: boolean;
  period: string;
  scope: string;
  periodOptions: readonly { id: string; label: string }[];
  scopeOptions: readonly { id: string; label: string }[];
  rows: readonly InstitutionalEvidenceRow[];
  total: number;
  context: ReportMeasureContext;
  breakdown: ReportChartSpec;
  selected: InstitutionalEvidenceRow | null;
  onPeriodChange: (period: string) => void;
  onScopeChange: (scope: string) => void;
  onSelect: (row: InstitutionalEvidenceRow | null) => void;
  partnerContent?: ReactNode;
  additionalContent?: ReactNode;
  boundary: string;
};

/** Publish a funding opportunity. Amounts stay as typed; the caller validates them. */
export type FundingOpportunityDraft = {
  reference: string;
  title: string;
  amount: string;
  currency: string;
  confirmed: boolean;
};
/** Apply to a funding opportunity on the organization's behalf. */
export type FundingApplicationDraft = { opportunityId: string; amount: string; currency: string; confirmed: boolean };
/** Approve an application and allocate funding to a deployment and beneficiary. */
export type FundingAwardDraft = {
  applicationId: string;
  deploymentId: string;
  learnerId: string;
  amount: string;
  quantity: string;
  unit: string;
  confirmed: boolean;
};
/** Claim against an allocation. */
export type FundingClaimDraft = { allocationId: string; amount: string; confirmed: boolean };
/** Record an independently verified receipt against a claim. */
export type FundingDisbursementDraft = { claimId: string; amount: string; reference: string; confirmed: boolean };

/**
 * The funding ledger commands: opportunities, applications, awards, claims and disbursement receipts.
 * Each command is caller-owned; a command the viewer may not use is omitted. Nothing here sends money.
 */
export type FundingLedgerPageProps = PageFrameOptions &
  (
    | {
        presentation: "ledger";
        /** The viewer cannot use this organization's funding workspace. */
        unavailable: true;
      }
    | {
        presentation: "ledger";
        unavailable?: false;
        overviewHref: string;
        /** Sponsor finance authority only. */
        opportunity?: CommandFormState<FundingOpportunityDraft>;
        application: CommandFormState<FundingApplicationDraft>;
        /** Sponsor finance authority only. */
        award?: CommandFormState<FundingAwardDraft>;
        /** Sponsor finance authority only. */
        claim?: CommandFormState<FundingClaimDraft>;
        /** Sponsor finance authority only. */
        disbursement?: CommandFormState<FundingDisbursementDraft>;
      }
  );

export type FundingWorkspacePageProps = FundingEvidencePageProps | FundingLedgerPageProps;

const amountField = { key: "amount", label: "Amount", required: true } as const;
const currencyField = { key: "currency", label: "Currency code", required: true } as const;
const termsField = { key: "confirmed", label: "Confirm authority and agreed terms", kind: "checkbox" } as const;

function FundingLedger(props: FundingLedgerPageProps) {
  if (props.unavailable) {
    return (
      <PageFrame id={props.frameId}>
        <EmptyState title="Funding workspace unavailable" kind="records" />
      </PageFrame>
    );
  }
  const { frameId, overviewHref, opportunity, application, award, claim, disbursement } = props;
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Funding and sponsorship"
        subtitle="Publish opportunities, submit applications and record authorized funding decisions."
      />
      <Stack gap="relaxed">
        <Link href={overviewHref}>Organization overview</Link>
        <Notice tone="attention">
          These are canonical funding ledger commands. They do not send money. Existing opportunities, applications and
          awards require known record references because the API has no funding directories.
        </Notice>
        {opportunity && (
          <Panel title="Publish funding opportunity">
            <CommandFieldForm
              label="Publish funding opportunity"
              state={opportunity}
              submitLabel="Publish opportunity"
              fields={[
                { key: "reference", label: "Opportunity reference", required: true },
                { key: "title", label: "Opportunity title", required: true },
                amountField,
                currencyField,
                termsField,
              ]}
            />
          </Panel>
        )}
        <Panel title="Submit funding application">
          <CommandFieldForm
            label="Submit funding application"
            state={application}
            submitLabel="Submit application"
            fields={[
              { key: "opportunityId", label: "Funding opportunity reference", required: true },
              amountField,
              currencyField,
              termsField,
            ]}
          />
        </Panel>
        {award && (
          <Panel
            title="Award funding"
            description="Only the authorized sponsor can approve an application and allocate funding to an eligible deployment and beneficiary."
          >
            <CommandFieldForm
              label="Award funding"
              state={award}
              submitLabel="Approve award"
              fields={[
                { key: "applicationId", label: "Application reference", required: true },
                { key: "deploymentId", label: "Deployment reference", required: true },
                { key: "learnerId", label: "Beneficiary reference", required: true },
                amountField,
                { key: "quantity", label: "Authorized benefit quantity", required: true },
                { key: "unit", label: "Benefit unit", required: true },
                termsField,
              ]}
            />
          </Panel>
        )}
        {claim && (
          <Panel title="Submit funding claim">
            <CommandFieldForm
              label="Submit funding claim"
              state={claim}
              submitLabel="Submit claim"
              fields={[{ key: "allocationId", label: "Allocation reference", required: true }, amountField, termsField]}
            />
          </Panel>
        )}
        {disbursement && (
          <Panel
            title="Reconcile received disbursement"
            description="Record an independently verified receipt. This does not initiate a bank transfer."
          >
            <CommandFieldForm
              label="Reconcile received disbursement"
              state={disbursement}
              submitLabel="Record disbursement"
              fields={[
                { key: "claimId", label: "Claim reference", required: true },
                amountField,
                { key: "reference", label: "Verified receipt reference", required: true },
                { key: "confirmed", label: "Confirm funds were actually received", kind: "checkbox" },
              ]}
            />
          </Panel>
        )}
      </Stack>
    </PageFrame>
  );
}

/**
 * Funding: the evidence report by default, or the funding ledger commands with `presentation="ledger"`.
 */
export function FundingWorkspacePage(props: FundingWorkspacePageProps) {
  if (props.presentation === "ledger") return <FundingLedger {...props} />;
  return <FundingEvidence {...props} />;
}

function FundingEvidence({
  title,
  funding,
  document,
  period,
  scope,
  periodOptions,
  scopeOptions,
  rows,
  total,
  context,
  breakdown,
  selected,
  onPeriodChange,
  onScopeChange,
  onSelect,
  partnerContent,
  additionalContent,
  boundary,
  frameId,
  width = "wide",
}: FundingEvidencePageProps) {
  return (
    <PageFrame
      id={frameId}
      width={width}
      aria-labelledby="institutional-title"
      className={document ? "v7-report-document" : undefined}
    >
      <PageHeader titleId="institutional-title" title={title} subtitle={context.definition} />
      <Stack gap="relaxed">
        <div className="print:hidden">
          <Inline align="end">
            <Field label="Reporting period">
              <Select
                value={period}
                onChange={(e) => {
                  onPeriodChange(e.target.value);
                  onSelect(null);
                }}
              >
                {periodOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Reporting scope">
              <Select
                value={scope}
                onChange={(e) => {
                  onScopeChange(e.target.value);
                  onSelect(null);
                }}
              >
                {scopeOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </Field>
          </Inline>
        </div>
        {scope === "unavailable" ? (
          <DashboardPanel title="Reporting scope unavailable">
            <Typography as="p" variant="body">
              The selected scope cannot be verified. No report results are shown. Select another scope or explicitly
              return to all authorized example regions.
            </Typography>
            <Inline>
              <Button variant="outline" onClick={() => onScopeChange("all")}>
                Clear reporting scope
              </Button>
            </Inline>
          </DashboardPanel>
        ) : (
          <>
            <div className="v7-report-metadata">
              <RecordFacts
                items={[
                  { label: "Scope", value: context.scope },
                  { label: "Reporting period", value: context.period },
                  { label: "Evidence as of", value: context.asOf },
                  { label: "Verification", value: context.verification },
                ]}
              />
            </div>
            <Grid columns={3}>
              <MetricCard
                label={funding ? "Committed funding" : "Completed engagements"}
                value={formatReportValue(total, context.unit)}
                measureContext={context}
                surface="plain"
                emphasis="hero"
              />
              <MetricCard
                label={funding ? "Commitment records" : "Reporting sites"}
                value={rows.length}
                surface="plain"
              />
              <MetricCard label="Regions represented" value={new Set(rows.map((r) => r.region)).size} surface="plain" />
            </Grid>
            <ReportChart
              spec={breakdown}
              headingLevel="h2"
              measureContext={context}
              presentation={document ? "print" : "interactive"}
            />
            {funding && (
              <ReportChart
                headingLevel="h2"
                spec={{
                  kind: "comparison",
                  title: "Partner commitments",
                  description: "Signed commitments by partner record; not a measure of partner effectiveness",
                  valueLabel: "Committed USD",
                  format: "usd",
                  points: rows.map((r) => ({ id: r.id, label: r.name, value: r.value })),
                }}
                measureContext={context}
                presentation={document ? "print" : "interactive"}
              />
            )}
            {partnerContent}
            {additionalContent}
            <section aria-labelledby="evidence-title" id="institutional-evidence">
              <Stack>
                <Typography as="h2" id="evidence-title" variant="section">
                  Underlying evidence records
                </Typography>
                <Typography as="p" variant="body" tone="muted">
                  Each included row contributes to the selected headline measure and regional breakdown.
                </Typography>
                <DirectoryTable
                  density="compact"
                  label="Evidence records"
                  caption={rows.length + " source records"}
                  rows={rows}
                  rowKey={(r) => r.id}
                  columns={[
                    {
                      id: "record",
                      title: "Record",
                      render: (r) => (
                        <Stack gap="none">
                          <span className="font-semibold">{r.name}</span>
                          <Typography variant="caption" tone="muted">
                            {r.id}
                          </Typography>
                        </Stack>
                      ),
                    },
                    { id: "region", title: "Region", render: (r) => r.region },
                    {
                      id: "value",
                      title: breakdown.valueLabel,
                      render: (r) => <span className="tabular-nums">{formatReportValue(r.value, context.unit)}</span>,
                    },
                    { id: "source", title: "Source reference", render: (r) => r.source },
                    {
                      id: "status",
                      title: "State",
                      render: (r) => <StatusBadge tone="neutral">{r.status}</StatusBadge>,
                    },
                  ]}
                  rowActions={
                    document
                      ? undefined
                      : [
                          {
                            id: "source",
                            label: (r) => "Inspect " + r.id,
                            allowed: () => true,
                            onClick: (r) => onSelect(r),
                          },
                        ]
                  }
                />
              </Stack>
            </section>
            <DashboardPanel title="Interpretation and limits">
              <Typography as="p" variant="body">
                {funding
                  ? "Signed commitments are not disbursements or recognized revenue. No pipeline estimates are included."
                  : "Completed engagements are not unique people or proof of mastery. No causal or financial impact is inferred."}
              </Typography>
            </DashboardPanel>
            {!document && (
              <Drawer title="Source record" open={!!selected} onClose={() => onSelect(null)}>
                {selected && (
                  <Stack>
                    <Typography as="h3" variant="subheading">
                      {selected.name}
                    </Typography>
                    <RecordFacts
                      columns={1}
                      items={[
                        { label: "Record ID", value: selected.id },
                        { label: "Region", value: selected.region },
                        { label: "Measure", value: context.id },
                        { label: "Value", value: formatReportValue(selected.value, context.unit) },
                        { label: "Source", value: selected.source },
                        { label: "Period", value: context.period },
                        { label: "Verification", value: context.verification },
                      ]}
                    />
                    <Inline>
                      <Button variant="outline" onClick={() => onSelect(null)}>
                        Return to report
                      </Button>
                    </Inline>
                  </Stack>
                )}
              </Drawer>
            )}
          </>
        )}
        <Typography as="p" variant="caption" tone="muted">
          {boundary}
        </Typography>
      </Stack>
    </PageFrame>
  );
}
