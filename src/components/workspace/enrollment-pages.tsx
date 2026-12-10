import { useId, type ComponentProps, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { ContentTabs } from "./content-tabs";
import { DirectoryTable, type DirectoryRowAction } from "./directory-table";
import { Drawer } from "./context-tray";
import { EmptyState } from "./empty-state";
import { FilterBar } from "./filter-bar";
import { OperationalMetricCard } from "./metric-card-layout";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { RecordFacts, RecordHeader, type RecordFact } from "./record-layout";
import { Avatar, Panel, StatusBadge, type StatusTone } from "./workspace-panel";
import { RailLayout } from "./rail-layout";

type Status = { label: string; tone: StatusTone };
type View = "applications" | "placements" | "waitlist" | "capacity" | "history";
type Projection<T> =
  | { kind: "ready"; data: T; partial?: string }
  | { kind: "loading" }
  | { kind: "restricted" | "error"; message: string };
export type EnrollmentQueueRow = {
  id: string;
  name: string;
  photoSrc?: string;
  reference?: string;
  program: string;
  className?: string;
  participation?: string;
  status: Status;
  nextStep?: string;
  updated: string;
  reviewAllowed?: boolean;
  availability?: string;
  occupied?: string;
  held?: string;
  waiting?: string;
};
export type EnrollmentQueueView = {
  id: View;
  label: string;
  state: Projection<readonly EnrollmentQueueRow[]>;
  query: string;
  onQueryChange: (query: string) => void;
  filters?: ReactNode;
  pagination?: ReactNode;
  onRetry?: () => void;
  actions?: ReactNode;
  rowActions?: readonly DirectoryRowAction<EnrollmentQueueRow>[];
  onReview?: (id: string) => void;
  table?: Pick<
    ComponentProps<typeof DirectoryTable<EnrollmentQueueRow>>,
    "sortOrder" | "onSortOrderChange" | "pinnedColumn"
  >;
};
export type EnrollmentOperationsPageProps = {
  context: string;
  state: Projection<{
    metrics: readonly { label: string; value: string | number; hint?: string }[];
    views: readonly EnrollmentQueueView[];
  }>;
  selectedView: View;
  onViewChange: (id: View) => void;
  actions?: ReactNode;
  onRetry?: () => void;
  review?: {
    title: string;
    photoSrc?: string;
    subtitle?: string;
    status?: Status;
    facts: readonly RecordFact[];
    content?: ReactNode;
    actions?: ReactNode;
    onClose: () => void;
  };
};
function Queue({ view }: { view: EnrollmentQueueView }) {
  if (view.state.kind === "restricted") return <Notice tone="attention">{view.state.message}</Notice>;
  if (view.state.kind !== "ready")
    return (
      <QueryState
        loading={view.state.kind === "loading" && "Loading enrollment records…"}
        error={view.state.kind === "error" ? view.state.message : undefined}
        onRetry={view.onRetry}
      />
    );
  const capacity = view.id === "capacity";
  const rows = view.state.data;
  return (
    <Stack>
      {view.state.partial && <Notice tone="attention">{view.state.partial}</Notice>}
      <Inline justify="between" align="end">
        <FilterBar
          label={view.label}
          searchLabel={"Search " + view.label.toLowerCase()}
          query={view.query}
          onQueryChange={view.onQueryChange}
          filters={view.filters}
        />
        {view.actions}
      </Inline>
      <DirectoryTable<EnrollmentQueueRow>
        {...view.table}
        label={view.label}
        caption={rows.length + " authorized records shown"}
        rows={rows}
        rowKey={(row) => row.id}
        columns={[
          {
            id: "identity",
            title: capacity ? "Class" : "Learner",
            sortable: true,
            render: (row) => (
              <Inline wrap={false}>
                <Avatar name={row.name} photoSrc={row.photoSrc} shape={capacity ? "square" : "circle"} />
                <Stack gap="none">
                  {row.reviewAllowed && view.onReview ? (
                    <Button
                      variant="ghost"
                      className="justify-start px-0 text-primary"
                      onClick={() => view.onReview?.(row.id)}
                    >
                      {row.name}
                    </Button>
                  ) : (
                    <Typography weight="strong">{row.name}</Typography>
                  )}
                  {row.reference && (
                    <Typography variant="caption" tone="muted">
                      {row.reference}
                    </Typography>
                  )}
                </Stack>
              </Inline>
            ),
          },
          {
            id: "program",
            title: "Program",
            sortable: true,
            render: (row) => (
              <Stack gap="none">
                <Typography>{row.program}</Typography>
                {!capacity && row.className && (
                  <Typography variant="caption" tone="muted">
                    {row.className}
                  </Typography>
                )}
              </Stack>
            ),
          },
          ...(capacity
            ? [
                {
                  id: "occupied",
                  title: "Occupied",
                  sortable: true,
                  render: (row: EnrollmentQueueRow) => row.occupied ?? "—",
                },
                { id: "held", title: "Held", sortable: true, render: (row: EnrollmentQueueRow) => row.held ?? "—" },
                {
                  id: "available",
                  title: "Available",
                  sortable: true,
                  render: (row: EnrollmentQueueRow) => row.availability ?? "—",
                },
                {
                  id: "waiting",
                  title: "Waitlisted",
                  sortable: true,
                  render: (row: EnrollmentQueueRow) => row.waiting ?? "—",
                },
              ]
            : [
                {
                  id: "participation",
                  title: "Participation",
                  sortable: true,
                  render: (row: EnrollmentQueueRow) => row.participation ?? "—",
                },
              ]),
          {
            id: "status",
            title: "Status",
            sortable: true,
            render: (row) => <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
          },
          {
            id: "next",
            title: capacity ? "Updated" : "Next step",
            sortable: true,
            render: (row) =>
              capacity ? (
                row.updated
              ) : (
                <Stack gap="none">
                  <Typography>{row.nextStep ?? "—"}</Typography>
                  <Typography variant="caption" tone="muted">
                    {row.updated}
                  </Typography>
                </Stack>
              ),
          },
        ]}
        rowActions={view.rowActions}
        rowActionsPresentation="menu"
        rowActionLabel={(row) => "Actions for " + row.name}
        pagination={view.pagination}
        empty={<EmptyState title={"No matching " + view.label.toLowerCase()} />}
      />
    </Stack>
  );
}
/** One cross-Class enrollment workspace. Application, consent, reservation,
 * placement and participation are separate caller-projected lifecycle facts. */
export function EnrollmentOperationsPage(props: EnrollmentOperationsPageProps) {
  const id = useId();
  const state = props.state;
  return (
    <PageFrame id="main-content" width="wide" aria-labelledby={id}>
      <PageHeader
        titleId={id}
        eyebrow="Enrollment operations"
        title="Admissions and enrollment"
        subtitle={props.context}
        actions={state.kind === "ready" ? props.actions : undefined}
      />
      {state.kind === "restricted" ? (
        <Notice tone="attention">{state.message}</Notice>
      ) : (
        <QueryState
          loading={state.kind === "loading" && "Loading enrollment workspace…"}
          error={state.kind === "error" ? state.message : undefined}
          onRetry={props.onRetry}
        >
          {state.kind === "ready" && (
            <Stack gap="relaxed" className="mt-6">
              {state.partial && <Notice tone="attention">{state.partial}</Notice>}
              {!!state.data.metrics.length && (
                <Grid columns={4}>
                  {state.data.metrics.map((metric) => (
                    <OperationalMetricCard key={metric.label} surface="plain" {...metric} />
                  ))}
                </Grid>
              )}
              <ContentTabs
                label="Enrollment operations"
                selected={props.selectedView}
                onChange={(id) => {
                  const view = state.data.views.find((item) => item.id === id);
                  if (view) props.onViewChange(view.id);
                }}
                tabs={state.data.views.map((view) => ({
                  id: view.id,
                  label: view.label,
                  content: <Queue view={view} />,
                }))}
              />
            </Stack>
          )}
        </QueryState>
      )}
      {state.kind === "ready" && props.review && (
        <Drawer open title={props.review.title} onClose={props.review.onClose}>
          <Stack gap="relaxed">
            <Inline wrap={false}>
              <Avatar name={props.review.title} photoSrc={props.review.photoSrc} size="profile" />
              <Stack gap="compact">
                <Typography variant="section">{props.review.title}</Typography>
                {props.review.subtitle && <Typography tone="muted">{props.review.subtitle}</Typography>}
                {props.review.status && (
                  <StatusBadge tone={props.review.status.tone}>{props.review.status.label}</StatusBadge>
                )}
              </Stack>
            </Inline>
            <RecordFacts items={props.review.facts} />
            {props.review.content}
            {props.review.actions}
          </Stack>
        </Drawer>
      )}
    </PageFrame>
  );
}

export type ClassRegistrationPageProps = {
  state: Projection<{
    title: string;
    imageSrc?: string;
    subtitle: string;
    metadata?: readonly RecordFact[];
    availability: readonly RecordFact[];
    status: Status;
    participant: ReactNode;
    entitlement?: ReactNode;
    consent?: ReactNode;
    registrationStatus: ReactNode;
    participation?: ReactNode;
    /** Describe the current task, including pending or completed registration. */
    participationTitle?: string;
    commands?: ReactNode;
    help?: ReactNode;
  }>;
  onRetry?: () => void;
  actions?: ReactNode;
  notice?: ReactNode;
};
/** Complete registration task. No seat, consent, entitlement or enrollment
 * success is inferred from a click. The route owns authority and readback. */
export function ClassRegistrationPage(props: ClassRegistrationPageProps) {
  const id = useId();
  const state = props.state;
  return (
    <PageFrame id="main-content" width="wide" aria-labelledby={id}>
      {state.kind === "ready" ? (
        <RecordHeader
          titleId={id}
          eyebrow="Class registration"
          title={state.data.title}
          subtitle={state.data.subtitle}
          identity={{ kind: "class", imageSrc: state.data.imageSrc }}
          metadata={state.data.metadata}
          status={<StatusBadge tone={state.data.status.tone}>{state.data.status.label}</StatusBadge>}
          actions={props.actions}
        />
      ) : (
        <PageHeader titleId={id} title="Class registration" />
      )}
      {state.kind === "restricted" ? (
        <Notice tone="attention">{state.message}</Notice>
      ) : (
        <QueryState
          loading={state.kind === "loading" && "Loading registration…"}
          error={state.kind === "error" ? state.message : undefined}
          onRetry={props.onRetry}
        >
          {state.kind === "ready" && (
            <Stack gap="relaxed" className="mt-6">
              {state.partial && <Notice tone="attention">{state.partial}</Notice>}
              {props.notice}
              <RailLayout
                gap="relaxed"
                railLabel="Availability and help"
                rail={
                  <Stack gap="relaxed">
                    <Panel title="Current availability">
                      <RecordFacts columns={1} items={state.data.availability} />
                    </Panel>
                    {state.data.help}
                  </Stack>
                }
              >
                <Stack gap="relaxed">
                  <Panel title="Who is attending?">{state.data.participant}</Panel>
                  {state.data.entitlement}
                  {state.data.consent && <Panel title="Registration consent">{state.data.consent}</Panel>}
                  <Panel title="Registration status">{state.data.registrationStatus}</Panel>
                  {state.data.participation && (
                    <Panel title={state.data.participationTitle ?? "Register for this Class"}>
                      <Stack>
                        {state.data.participation}
                        {state.data.commands}
                      </Stack>
                    </Panel>
                  )}
                </Stack>
              </RailLayout>
            </Stack>
          )}
        </QueryState>
      )}
    </PageFrame>
  );
}
