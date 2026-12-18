import { Link } from "../ui/link";
import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { ProductIcon, type ProductIconName } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { DirectoryTable, type DirectoryColumn } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { CardCollection, RecordAttribution, RecordHeader, type RecordFact } from "./record-layout";
import { OperationalMetricCard } from "./metric-card-layout";
import { QueryState } from "./query-state";
import { EntityIdentity } from "./record-list";
import { CredentialCollection, type AchievementKind, type AchievementMotif } from "./credential-card";
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";
import { queryProps, type WindowState } from "./window-state";
import { recordTarget } from "./record-command";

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
type CommonProps = PageFrameOptions & {
  summary?: readonly SummaryItem[];
  navigation?: ReactNode;
  filters?: ReactNode;
  pagination?: ReactNode;
  actions?: ReactNode;
  onRetry?: () => void;
  onOpen?: (id: string) => void;
};

/** One Class's work, read by a caller-owned component with its own queries, such as a Class's assignments. */
export type LearnerWorkClassSection = {
  id: string;
  title: string;
  /** Class state or term, already formatted. */
  detail?: string;
  content: ReactNode;
};

export type LearnerWorkPageProps = CommonProps & {
  view: WorkView;
  /** Page title in place of the view's own ("Assignments" or "Released grades"), such as "Released learning results". */
  title?: string;
  /** Collection header subtitle; defaults to `context`, then the view's description. */
  subtitle?: string;
  state: WindowState<WorkRow>;
  /** Search is offered with the cross-Class table; per-Class `sections` need neither. */
  query?: string;
  onQueryChange?: (query: string) => void;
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
  /**
   * Per-Class sections in place of the cross-Class table, for work each Class reads separately. `state` then
   * describes the Class list read; `onShowMore` reveals further Classes already returned.
   */
  sections?: readonly LearnerWorkClassSection[];
  onShowMore?: () => void;
};

/** One course line in an issued transcript snapshot, already formatted; missing provenance reads "Not recorded". */
export type LearnerTranscriptCourse = {
  id: string;
  className: string;
  term: string;
  checkpoint: string;
  grade: string;
  credits: string;
  /** Credit awards behind the recorded units, such as "Mathematics: 1". */
  creditEvidence: readonly string[];
};

/** One immutable transcript issuance. A correction is a new issuance that supersedes the earlier one. */
export type LearnerTranscriptIssuance = {
  id: string;
  /** Issue date, already formatted; omitted for a record with no issuance date, which is not a transcript. */
  issued?: string;
  student?: string;
  issuer?: string;
  studentNumber: string;
  /** Such as "Initial issuance", "Corrected issuance" or "Superseded in returned history". */
  status: string;
  /** Issuance reference; with `supersedes`, the reference of the issuance it corrects. */
  reference: string;
  supersedes?: string;
  coursework: readonly LearnerTranscriptCourse[];
};

export type LearnerRecordsPageProps = CommonProps & {
  view: RecordView;
  state: WindowState<RecordRow>;
  recordHref?: (id: string) => string | undefined;
  person?: { name: string; photoSrc?: string; subtitle?: string; metadata?: readonly RecordFact[] };
  family?: boolean;
  /** The represented learner or context, shown under the title when no `person` header is used. */
  subtitle?: ReactNode;
  /**
   * Caller-owned record content, such as an attendance reader with its own queries and excuse commands. It replaces
   * the record table and its states; `state` then describes only the page-level read.
   */
  records?: ReactNode;
  /** Issued transcript snapshots, newest first, shown in place of the record table on the transcripts view. */
  transcripts?: readonly LearnerTranscriptIssuance[];
};

const courseworkColumns: DirectoryColumn<LearnerTranscriptCourse>[] = [
  { id: "class", title: "Class", render: (row) => row.className },
  { id: "term", title: "Academic term", render: (row) => row.term },
  { id: "checkpoint", title: "Grade checkpoint", render: (row) => row.checkpoint },
  { id: "grade", title: "Recorded grade", render: (row) => row.grade },
  { id: "credits", title: "Recorded credit units", render: (row) => row.credits },
  {
    id: "credit-source",
    title: "Credit evidence",
    render: (row) =>
      row.creditEvidence.length ? (
        <ul>
          {row.creditEvidence.map((award) => (
            <li key={award}>{award}</li>
          ))}
        </ul>
      ) : (
        "Not recorded"
      ),
  },
];

function TranscriptIssuance({ transcript }: { transcript: LearnerTranscriptIssuance }) {
  return (
    <Panel
      title={
        transcript.issued ? "Official transcript · " + transcript.issued : "Unissued record · " + transcript.reference
      }
    >
      {transcript.issued ? (
        <Stack>
          {transcript.student && (
            <Typography as="p">
              Student: <strong>{transcript.student}</strong>
            </Typography>
          )}
          {transcript.issuer && <Typography as="p">Issuing institution: {transcript.issuer}</Typography>}
          <Typography as="p">
            Student number: <strong>{transcript.studentNumber}</strong>
          </Typography>
          <Typography as="p">Issued {transcript.issued}</Typography>
          <div>
            <StatusBadge>{transcript.status}</StatusBadge>
          </div>
          <Typography as="p">Issuance reference: {transcript.reference}</Typography>
          {transcript.supersedes && <Typography as="p">Supersedes issuance: {transcript.supersedes}</Typography>}
          <DirectoryTable
            label="Transcript coursework"
            caption="Grades and credit units recorded in this immutable issuance."
            rows={transcript.coursework}
            columns={courseworkColumns}
            rowKey={(row) => row.id}
            empty={<EmptyState title="No coursework recorded in this issuance" />}
          />
          <Notice tone="info">
            This is a view of the issued snapshot, not a certified document or graduation decision. Coursework credits
            exclude recognition-only awards. Historical snapshots may lack course, term, institution or credit
            provenance; missing historical information is not inferred.
          </Notice>
        </Stack>
      ) : (
        <Notice tone="attention">This record has no issuance date and is not an issued transcript.</Notice>
      )}
    </Panel>
  );
}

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
  count,
  children,
}: {
  state: WindowState<T>;
  emptyTitle: string;
  onRetry?: () => void;
  /** Number of records shown, when they are not the window's rows. */
  count?: number;
  children: ReactNode;
}) {
  return (
    <QueryState
      {...queryProps(
        state,
        "Loading records…",
        state.kind === "ready" && !(count ?? state.rows.length) && !state.partial,
        onRetry,
      )}
      empty={<EmptyState title={emptyTitle} />}
    >
      {state.kind === "ready" && children}
    </QueryState>
  );
}

/** Controlled cross-Class work index. The application supplies filtered rows and released-only results. */
export function LearnerWorkPage({
  view,
  title: titleOverride,
  subtitle,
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
  sections,
  onShowMore,
  frameId = "main-content",
}: LearnerWorkPageProps) {
  const titleId = useId();
  const title = titleOverride ?? (view === "assignments" ? "Assignments" : "Released grades");
  const rows = state.kind === "ready" ? state.rows : [];
  if (state.kind === "ready" && detailTitle && detail) {
    return (
      <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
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
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        presentation="collection"
        title={title}
        titleId={titleId}
        subtitle={subtitle ?? context ?? "Review your work and released learning results across Classes."}
        actions={state.kind === "ready" ? actions : undefined}
      />
      <Stack gap="relaxed" className="mt-6">
        {navigation}
        {state.kind === "ready" && detail}
        {state.kind === "ready" && !sections && (
          <>
            <Summary items={summary} />
            <Inline align="end">
              <Field label="Search work">
                <Input value={query ?? ""} onChange={(event) => onQueryChange?.(event.target.value)} />
              </Field>
              {filters}
            </Inline>
          </>
        )}
        {sections ? (
          <RecordWindow state={state} emptyTitle="No authorized Classes" onRetry={onRetry} count={sections.length}>
            <Stack gap="relaxed">
              {sections.map((section) => (
                <Panel key={section.id} title={section.title} description={section.detail}>
                  {section.content}
                </Panel>
              ))}
              {onShowMore && (
                <div>
                  <Button variant="secondary" onClick={onShowMore}>
                    Show more Classes
                  </Button>
                </div>
              )}
              {pagination}
            </Stack>
          </RecordWindow>
        ) : (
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
                  render: (row) => {
                    const href = row.openAllowed ? assignmentHref?.(row.id) : undefined;
                    return (
                      <EntityIdentity
                        name={row.title}
                        detail={row.detail}
                        {...recordTarget(href, row.openAllowed && onOpen ? () => onOpen(row.id) : undefined)}
                      />
                    );
                  },
                },
                {
                  id: "class",
                  title: "Class",
                  render: (row) => <RecordAttribution name={row.className} href={classHref?.(row.id)} />,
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
        )}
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
  subtitle,
  records,
  transcripts,
  frameId = "main-content",
}: LearnerRecordsPageProps) {
  const titleId = useId();
  const title = recordTitles[view];
  const ready = state.kind === "ready";
  const rows = ready ? state.rows : [];
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      {ready && person ? (
        <RecordHeader
          presentation="profile"
          title={person.name}
          titleId={titleId}
          subtitle={person.subtitle}
          identity={{ kind: "person", imageSrc: person.photoSrc }}
          metadata={person.metadata}
          summary={summary}
          actions={actions}
        />
      ) : (
        <PageHeader
          title={title}
          titleId={titleId}
          subtitle={subtitle}
          presentation="collection"
          actions={ready ? actions : undefined}
        />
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
        {records ? (
          ready && records
        ) : (
          <RecordWindow
            state={state}
            emptyTitle={
              view === "credentials" ? "No credentials earned yet" : "No " + title.toLowerCase() + " available"
            }
            onRetry={onRetry}
            count={view === "transcripts" ? transcripts?.length : undefined}
          >
            <Typography as="h2" variant="subheading">
              {title}
            </Typography>
            {view === "transcripts" && transcripts ? (
              <Stack>
                {transcripts.map((transcript) => (
                  <TranscriptIssuance key={transcript.id} transcript={transcript} />
                ))}
                {pagination}
              </Stack>
            ) : view === "credentials" ? (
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
                rowLabel={(row) => row.title}
              />
            )}
          </RecordWindow>
        )}
      </Stack>
    </PageFrame>
  );
}
