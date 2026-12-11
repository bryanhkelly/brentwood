import { Link } from "../ui/link";
import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { ProductIcon, type ProductIconName } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { DirectoryTable } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { CardCollection, RecordAttribution, RecordHeader, type RecordFact } from "./record-layout";
import { OperationalMetricCard } from "./metric-card-layout";
import { QueryState } from "./query-state";
import { CredentialCollection, type AchievementKind, type AchievementMotif } from "./credential-card";
import { StatusBadge, type StatusTone } from "./workspace-panel";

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
  kind?: AchievementKind;
  motif?: AchievementMotif;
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
  /** The authorized record title selects a focused detail, rather than repeating the collection below it. */
  detailTitle?: string;
  /** Caller-projected record context; no lifecycle or permissions inferred from presentation. */
  detailStatus?: Status;
  detailClassHref?: string;
  detailMeta?: string;
  /** Facts needed before starting, such as the due date, points and response type. */
  detailFacts?: readonly { id: string; icon: ProductIconName; value: ReactNode }[];
  /** Page commands that stay beside the return navigation, such as help. */
  detailActions?: ReactNode;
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
    <CardCollection arrangement="fill" size="sm" label="Record summary">
      {items.map((item) => (
        <OperationalMetricCard key={item.id} label={item.label} value={item.value} hint={item.detail} />
      ))}
    </CardCollection>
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
  detailTitle,
  detailStatus,
  detailClassHref,
  detailMeta,
  detailFacts,
  detailActions,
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
  if (state.kind === "ready" && detailTitle && detail) {
    return (
      <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
        <Stack>
          {detailActions ? (
            <Inline justify="between">
              {navigation}
              <Inline gap="compact">{detailActions}</Inline>
            </Inline>
          ) : (
            navigation
          )}
          <RecordHeader
            title={detailTitle}
            titleId={titleId}
            subtitle={
              <Inline>
                {context && (detailClassHref ? <Link href={detailClassHref}>{context}</Link> : context)}
                {detailMeta && <Typography tone="muted">{detailMeta}</Typography>}
              </Inline>
            }
            status={
              (detailStatus || !!detailFacts?.length) && (
                <Inline gap="standard">
                  {detailStatus && <StatusBadge tone={detailStatus.tone}>{detailStatus.label}</StatusBadge>}
                  {detailFacts?.map((fact) => (
                    <Inline key={fact.id} gap="compact">
                      <ProductIcon name={fact.icon} />
                      <Typography>{fact.value}</Typography>
                    </Inline>
                  ))}
                </Inline>
              )
            }
          />
          {detail}
        </Stack>
      </PageFrame>
    );
  }
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
      <PageHeader
        presentation="collection"
        title={title}
        titleId={titleId}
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
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
      {ready && person ? (
        <RecordHeader
          title={person.name}
          titleId={titleId}
          subtitle={person.subtitle}
          identity={{ kind: "person", imageSrc: person.photoSrc }}
          metadata={person.metadata}
          summary={summary}
          actions={actions}
        />
      ) : (
        <PageHeader title={title} titleId={titleId} presentation="collection" actions={ready ? actions : undefined} />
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
              <CredentialCollection records={rows} recordHref={recordHref} onOpen={onOpen} />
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
                {
                  id: "period",
                  title: view === "attendance" ? "Date" : "Period / issued",
                  render: (row) => row.period,
                },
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
