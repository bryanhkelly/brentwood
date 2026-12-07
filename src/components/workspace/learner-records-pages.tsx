import { Link } from "../ui/link";
import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { DirectoryTable } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { EntityCard, RecordAttribution, RecordHeader, type RecordFact } from "./record-layout";
import { QueryState } from "./query-state";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";

type SummaryItem = { id: string; label: string; value: string; detail?: string };
type Status = { label: string; tone: StatusTone };
type WorkRow = {
  id: string;
  title: string;
  className: string;
  detail?: string;
  due?: string;
  status?: Status;
  releasedResult?: string;
  feedback?: string;
  openAllowed?: boolean;
};
type WindowState<T> =
  | { kind: "loading" }
  | { kind: "error" | "restricted"; message: string }
  | { kind: "ready"; rows: readonly T[]; partial?: string };
type WorkView = "assignments" | "grades";
type RecordView = "attendance" | "transcripts" | "report-cards" | "credentials";
type RecordRow = {
  id: string;
  title: string;
  period: string;
  detail?: string;
  issuer?: string;
  issuerHref?: string;
  issuerImageSrc?: string;
  status?: Status;
  result?: string;
  openAllowed?: boolean;
};
type CommonProps = {
  summary?: readonly SummaryItem[];
  navigation?: ReactNode;
  filters?: ReactNode;
  pagination?: ReactNode;
  actions?: ReactNode;
  onRetry?: () => void;
  onOpen?: (id: string) => void;
};

export type LearnerWorkPageProps = CommonProps & {
  view: WorkView;
  state: WindowState<WorkRow>;
  query: string;
  onQueryChange: (query: string) => void;
  assignmentHref?: (id: string) => string | undefined;
  classHref?: (id: string) => string | undefined;
  context?: string;
  detail?: ReactNode;
};

export type LearnerRecordsPageProps = CommonProps & {
  view: RecordView;
  state: WindowState<RecordRow>;
  recordHref?: (id: string) => string | undefined;
  person?: { name: string; photoSrc?: string; subtitle?: string; metadata?: readonly RecordFact[] };
  family?: boolean;
};

function Summary({ items }: { items?: readonly SummaryItem[] }) {
  if (!items?.length) return null;
  return (
    <Grid columns={4} aria-label="Record summary">
      {items.map((item) => (
        <Surface key={item.id} tone="panel" padding="standard">
          <Stack gap="compact">
            <Typography as="p" variant="caption" tone="muted">
              {item.label}
            </Typography>
            <Typography as="p" variant="metric">
              {item.value}
            </Typography>
            {item.detail && (
              <Typography as="p" variant="caption" tone="muted">
                {item.detail}
              </Typography>
            )}
          </Stack>
        </Surface>
      ))}
    </Grid>
  );
}

function RecordWindow<T>({
  state,
  emptyTitle,
  onRetry,
  children,
}: {
  state: WindowState<T>;
  emptyTitle: string;
  onRetry?: () => void;
  children: ReactNode;
}) {
  return (
    <QueryState
      restricted={state.kind === "restricted" ? state.message : undefined}
      loading={state.kind === "loading" && "Loading records…"}
      error={state.kind === "error" ? state.message : undefined}
      onRetry={onRetry}
      isEmpty={state.kind === "ready" && !state.rows.length && !state.partial}
      empty={<EmptyState title={emptyTitle} />}
    >
      {state.kind === "ready" && state.partial && <Notice tone="attention">{state.partial}</Notice>}
      {state.kind === "ready" && children}
    </QueryState>
  );
}

/** Controlled cross-Class work index. The application supplies filtered rows and released-only results. */
export function LearnerWorkPage({
  view,
  state,
  query,
  onQueryChange,
  assignmentHref,
  classHref,
  context,
  detail,
  summary,
  navigation,
  filters,
  pagination,
  actions,
  onRetry,
  onOpen,
}: LearnerWorkPageProps) {
  const titleId = useId();
  const title = view === "assignments" ? "Assignments" : "Released grades";
  const rows = state.kind === "ready" ? state.rows : [];
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
      <PageHeader
        title={title}
        titleId={titleId}
        eyebrow="My learning"
        subtitle={context ?? "Review your work and released learning results across Classes."}
        actions={state.kind === "ready" ? actions : undefined}
      />
      <Stack gap="relaxed" className="mt-6">
        {navigation}
        {state.kind === "ready" && detail}
        {state.kind === "ready" && (
          <>
            <Summary items={summary} />
            <Inline align="end">
              <Field label="Search work">
                <Input value={query} onChange={(event) => onQueryChange(event.target.value)} />
              </Field>
              {filters}
            </Inline>
          </>
        )}
        <RecordWindow state={state} emptyTitle="No matching work" onRetry={onRetry}>
          <DirectoryTable
            label={title}
            caption={view === "assignments" ? "Published assignments in the current view" : "Released results only"}
            rows={rows}
            rowKey={(row) => row.id}
            pagination={pagination}
            columns={[
              {
                id: "work",
                title: "Activity",
                render: (row) => (
                  <Stack gap="none">
                    {row.openAllowed && assignmentHref?.(row.id) ? (
                      <Link variant="entity" href={assignmentHref(row.id)}>
                        {row.title}
                      </Link>
                    ) : row.openAllowed && onOpen ? (
                      <Button variant="ghost" size="sm" onClick={() => onOpen(row.id)}>
                        {row.title}
                      </Button>
                    ) : (
                      <Typography>{row.title}</Typography>
                    )}
                    {row.detail && (
                      <Typography variant="caption" tone="muted">
                        {row.detail}
                      </Typography>
                    )}
                  </Stack>
                ),
              },
              {
                id: "class",
                title: "Class",
                render: (row) =>
                  classHref?.(row.id) ? (
                    <Link variant="entity" href={classHref(row.id)}>
                      {row.className}
                    </Link>
                  ) : (
                    row.className
                  ),
              },
              ...(view === "assignments"
                ? [{ id: "due", title: "Due", render: (row: WorkRow) => row.due ?? "—" }]
                : [{ id: "result", title: "Released result", render: (row: WorkRow) => row.releasedResult ?? "—" }]),
              {
                id: "status",
                title: "Status",
                render: (row) => row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
              },
              { id: "feedback", title: "Feedback", render: (row) => row.feedback ?? "—" },
            ]}
          />
        </RecordWindow>
      </Stack>
    </PageFrame>
  );
}

const recordTitles: Record<RecordView, string> = {
  attendance: "Attendance",
  transcripts: "Issued academic records",
  "report-cards": "Report cards",
  credentials: "Credentials",
};

/** The selected route and authorized dependent are supplied by the application.
 * Attendance, released report cards, issued transcripts and credentials are independent records. */
export function LearnerRecordsPage({
  view,
  state,
  recordHref,
  person,
  family,
  summary,
  navigation,
  filters,
  pagination,
  actions,
  onRetry,
  onOpen,
}: LearnerRecordsPageProps) {
  const titleId = useId();
  const title = recordTitles[view];
  const ready = state.kind === "ready";
  const rows = ready ? state.rows : [];
  const context = family ? "Family" : "My learning";
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
      {ready && person ? (
        <RecordHeader
          title={person.name}
          titleId={titleId}
          eyebrow={context + " / " + title}
          subtitle={person.subtitle}
          identity={{ kind: "person", imageSrc: person.photoSrc }}
          metadata={person.metadata}
          summary={summary}
          actions={actions}
        />
      ) : (
        <PageHeader title={title} titleId={titleId} eyebrow={context} actions={ready ? actions : undefined} />
      )}
      <Stack gap="relaxed" className="mt-6">
        {navigation}
        {ready && !person && <Summary items={summary} />}
        {ready && filters}
        {ready && view === "attendance" && (
          <Notice tone="info">Official daily attendance is distinct from session participation.</Notice>
        )}
        {ready && view === "transcripts" && (
          <Notice tone="info">
            Issued transcripts are distinct from report cards and noncredit completion records.
          </Notice>
        )}
        <RecordWindow
          state={state}
          emptyTitle={view === "credentials" ? "No credentials earned yet" : "No " + title.toLowerCase() + " available"}
          onRetry={onRetry}
        >
          <Typography as="h2" variant="subheading">
            {title}
          </Typography>
          {view === "credentials" ? (
            <Stack>
              <Grid columns={3} aria-label="Credential collection">
                {rows.map((row) => (
                  <EntityCard
                    key={row.id}
                    presentation="rich"
                    headingLevel="h3"
                    eyebrow="Credential"
                    title={row.title}
                    href={row.openAllowed ? recordHref?.(row.id) : undefined}
                    leading={<Avatar name={row.title} shape="square" fallbackIcon="evidence" />}
                    subtitle={row.issuer && <RecordAttribution name={row.issuer} href={row.issuerHref} imageSrc={row.issuerImageSrc} />}
                    status={row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>}
                    facts={[{ label: "Period / issued", value: row.period }, ...(row.result ? [{ label: "Achievement", value: row.result }] : [])]}
                    actions={row.openAllowed && onOpen && !recordHref?.(row.id) ? <Button variant="outline" size="sm" onClick={() => onOpen(row.id)}>View credential</Button> : undefined}
                  >
                    {row.detail}
                  </EntityCard>
                ))}
              </Grid>
              {pagination}
            </Stack>
          ) : (
          <DirectoryTable
            label={title}
            caption="Authorized records in the current view"
            rows={rows}
            rowKey={(row) => row.id}
            pagination={pagination}
            columns={[
              {
                id: "record",
                title: "Record",
                render: (row) => (
                  <Stack gap="none">
                    {recordHref?.(row.id) ? (
                      <Link variant="entity" href={recordHref(row.id)}>
                        {row.title}
                      </Link>
                    ) : (
                      <Typography>{row.title}</Typography>
                    )}
                    {row.detail && (
                      <Typography variant="caption" tone="muted">
                        {row.detail}
                      </Typography>
                    )}
                    {row.issuer && (
                      <Typography variant="caption" tone="muted">
                        Issued by{" "}
                        <RecordAttribution name={row.issuer} href={row.issuerHref} imageSrc={row.issuerImageSrc} />
                      </Typography>
                    )}
                  </Stack>
                ),
              },
              { id: "period", title: view === "attendance" ? "Date" : "Period / issued", render: (row) => row.period },
              { id: "result", title: "Result / detail", render: (row) => row.result ?? "—" },
              {
                id: "status",
                title: "Status",
                render: (row) => row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
              },
            ]}
            rowActions={
              onOpen
                ? [
                    {
                      id: "open",
                      label: "View record",
                      allowed: (row) => !!row.openAllowed,
                      onClick: (row) => onOpen(row.id),
                    },
                  ]
                : undefined
            }
            rowActionsPresentation="menu"
            rowActionLabel={(row) => "Actions for " + row.title}
          />
          )}
        </RecordWindow>
      </Stack>
    </PageFrame>
  );
}
