import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { ActionFooter } from "./action-footer";
import { ClassAdministrationPage, type ClassAdministrationPageProps } from "./administrative-record-pages";
import { type ContentTab } from "./content-tabs";
import { DirectoryTable } from "./directory-table";
import { MasterDetailListItem, MasterDetailWorkspace } from "./master-detail-workspace";
import { ClassAttendanceMatrix, ClassScoreMatrix } from "./education-records";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState } from "./query-state";
import { EntityIdentity } from "./record-list";
import { RecordFacts, type RecordFact } from "./record-layout";
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";
import { queryProps, type WindowState } from "./window-state";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { RelatedNavigation } from "./workspace-link-navigation";
import { Link } from "../ui/link";

type Status = { label: string; tone: StatusTone };
type MatrixSection<T> = {
  matrix: T;
  actions?: ReactNode;
  notice?: ReactNode;
};
type SubmissionRow = {
  id: string;
  learner: string;
  photoSrc?: string;
  activity: string;
  submitted: string;
  status: Status;
  reviewAllowed?: boolean;
};

type CurriculumActivityRow = { id: string; kind: string; title: string; location: string };
type GradeRevisionRow = { id: string; title: string; learner: string; points: string; detail: string };

export type StaffClassWorkspacePageProps = ClassAdministrationPageProps & {
  /** Activities of the pinned curriculum in source order. Replaces the record's curriculum collection tab. */
  curriculumActivities?: { state: WindowState<CurriculumActivityRow>; onRetry?: () => void };
  /** Caller-owned class conversation, mounted by the caller only while its tab is selected. */
  messages?: ReactNode;
  /** Caller-owned grading-period grades. */
  periodGrades?: ReactNode;
  /** Caller-owned study groups; `partial` reports a bounded roster read. */
  studyGroups?: { panel: ReactNode; partial?: string };
  /** Authorized gradebook revisions with caller-applied search and release filters. */
  gradeRevisions?: {
    state: WindowState<GradeRevisionRow>;
    query: string;
    onQueryChange: (query: string) => void;
    release: "all" | "released" | "unreleased";
    onReleaseChange: (release: "all" | "released" | "unreleased") => void;
    /** Caller-owned outstanding work summary shown above the gradebook. */
    outstanding?: ReactNode;
    onRetry?: () => void;
  };
  assignments?: ReactNode;
  attendance?: MatrixSection<ComponentProps<typeof ClassAttendanceMatrix>>;
  gradebook?: MatrixSection<ComponentProps<typeof ClassScoreMatrix>>;
  submissions?: {
    state: WindowState<SubmissionRow>;
    onReview?: (id: string) => void;
    onRetry?: () => void;
  };
  resources?: ReactNode;
  discussions?: ReactNode;
};

/** Uses the same native Class record header and roster as administration.
 * Sections appear only when the owning route supplies the authorized projection. */
export function StaffClassWorkspacePage({
  attendance,
  gradebook,
  submissions,
  assignments,
  resources,
  discussions,
  curriculumActivities,
  messages,
  periodGrades,
  studyGroups,
  gradeRevisions,
  additionalTabs = [],
  ...record
}: StaffClassWorkspacePageProps) {
  const tabs: ContentTab[] = [];
  if (messages) tabs.push({ id: "messages", label: "Messages", content: messages });
  if (periodGrades) tabs.push({ id: "period-grades", label: "Period grades", content: periodGrades });
  if (studyGroups) {
    tabs.push({
      id: "study-groups",
      label: "Study groups",
      content: (
        <Stack>
          {studyGroups.partial && <Notice tone="attention">{studyGroups.partial}</Notice>}
          {studyGroups.panel}
        </Stack>
      ),
    });
  }
  if (curriculumActivities) {
    const { state, onRetry } = curriculumActivities;
    const rows = state.kind === "ready" ? state.rows : [];
    tabs.push({
      id: "curriculum",
      label: "Curriculum",
      content: (
        <Panel
          title="Pinned curriculum"
          description="Source order and curriculum context are returned by the authorized Class projection."
        >
          <QueryState
            {...queryProps(state, "Loading curriculum activities…", state.kind === "ready" && !rows.length, onRetry)}
            empty={<EmptyState title="No curriculum activities" />}
          >
            <ol className="space-y-[var(--space-standard)]">
              {rows.map((row) => (
                <li key={row.id}>
                  <Stack gap="compact">
                    <StatusBadge tone="neutral">{row.kind}</StatusBadge>
                    <Typography as="h3" variant="subheading">
                      {row.title}
                    </Typography>
                    <Typography as="p" tone="muted">
                      {row.location}
                    </Typography>
                  </Stack>
                </li>
              ))}
            </ol>
          </QueryState>
        </Panel>
      ),
    });
  }
  if (attendance) {
    tabs.push({
      id: "attendance",
      label: "Attendance",
      content: (
        <Panel title="Session attendance" description="Session presence is distinct from official daily attendance.">
          <Stack>
            {attendance.notice}
            <ClassAttendanceMatrix {...attendance.matrix} />
            {attendance.actions && <ActionFooter layout="inline">{attendance.actions}</ActionFooter>}
          </Stack>
        </Panel>
      ),
    });
  }
  if (assignments) tabs.push({ id: "assignments", label: "Assignments", content: assignments });
  if (gradebook) {
    tabs.push({
      id: "gradebook",
      label: "Gradebook",
      content: (
        <Panel title="Class gradebook" description="Scores, release state and completion are independent records.">
          <Stack>
            {gradebook.notice}
            <ClassScoreMatrix {...gradebook.matrix} />
            {gradebook.actions && <ActionFooter layout="inline">{gradebook.actions}</ActionFooter>}
          </Stack>
        </Panel>
      ),
    });
  }
  if (submissions) {
    const { state, onReview, onRetry } = submissions;
    tabs.push({
      id: "submissions",
      label: "Submission review",
      content: (
        <Panel title="Submission review" description="Open the exact authorized submission to review or score it.">
          <Stack>
            <DirectoryTable
              label="Submissions"
              caption="Authorized submission revisions"
              rows={state.kind === "ready" ? state.rows : []}
              rowKey={(row) => row.id}
              {...queryProps(state, "Loading submissions…", false, onRetry)}
              columns={[
                {
                  id: "learner",
                  title: "Learner",
                  render: (row) => <EntityIdentity name={row.learner} kind="person" imageSrc={row.photoSrc} />,
                },
                { id: "activity", title: "Assignment", render: (row) => row.activity },
                { id: "submitted", title: "Submitted", render: (row) => row.submitted },
                {
                  id: "status",
                  title: "Review status",
                  render: (row) => <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
                },
              ]}
              rowActions={
                onReview
                  ? [
                      {
                        id: "review",
                        label: "Review submission",
                        allowed: (row) => !!row.reviewAllowed,
                        onClick: (row) => onReview(row.id),
                      },
                    ]
                  : undefined
              }
              rowActionsPresentation="menu"
              rowLabel={(row) => row.learner + ": " + row.activity}
            />
          </Stack>
        </Panel>
      ),
    });
  }
  if (gradeRevisions) {
    const { state, query, onQueryChange, release, onReleaseChange, outstanding, onRetry } = gradeRevisions;
    const rows = state.kind === "ready" ? state.rows : [];
    const filtered = !!query.trim() || release !== "all";
    tabs.push({
      id: "grades",
      label: "Gradebook",
      content: (
        <Stack gap="relaxed">
          {outstanding}
          <Panel
            title="Authorized gradebook"
            description="Draft, released, corrected, zero and missing outcomes remain distinct. This view does not grant scoring authority."
          >
            <Stack>
              <Inline align="end">
                <Field label="Search learner or assignment">
                  <Input value={query} onChange={(event) => onQueryChange(event.target.value)} />
                </Field>
                <Field label="Release status">
                  <Select
                    value={release}
                    onChange={(event) =>
                      onReleaseChange(
                        event.target.value === "released"
                          ? "released"
                          : event.target.value === "unreleased"
                            ? "unreleased"
                            : "all",
                      )
                    }
                  >
                    <option value="all">All statuses</option>
                    <option value="released">Released</option>
                    <option value="unreleased">Not released</option>
                  </Select>
                </Field>
              </Inline>
              <DirectoryTable
                label="Gradebook revisions"
                caption="Authorized gradebook revisions"
                rows={rows}
                rowKey={(row) => row.id}
                {...queryProps(state, "Loading Class gradebook…", false, onRetry)}
                empty={
                  <EmptyState
                    kind={filtered ? "matches" : undefined}
                    title={filtered ? "No matching gradebook revisions" : "No gradebook revisions"}
                  />
                }
                columns={[
                  { id: "title", title: "Assignment", render: (row) => row.title },
                  {
                    id: "learner",
                    title: "Learner",
                    render: (row) => <EntityIdentity name={row.learner} kind="person" />,
                  },
                  { id: "points", title: "Points", align: "end", render: (row) => row.points },
                  { id: "detail", title: "Revision", render: (row) => row.detail },
                ]}
                rowLabel={(row) => row.learner + ": " + row.title}
              />
            </Stack>
          </Panel>
        </Stack>
      ),
    });
  }
  if (resources) tabs.push({ id: "resources", label: "Resources", content: resources });
  if (discussions) tabs.push({ id: "discussions", label: "Discussions", content: discussions });
  const state =
    curriculumActivities && record.state.kind === "ready"
      ? { ...record.state, record: { ...record.state.record, curriculum: undefined } }
      : record.state;
  return <ClassAdministrationPage {...record} state={state} additionalTabs={[...tabs, ...additionalTabs]} />;
}

type DailyRow = {
  id: string;
  learner: string;
  photoSrc?: string;
  context?: string;
  date: string;
  status: Status;
  revision: string;
  evidence?: string;
  correctionAllowed?: boolean;
  detailAllowed?: boolean;
  /** Enrollment the day record belongs to; adds an Enrollment column when any row supplies it. */
  enrollment?: string;
  /** Revision currency, such as "Current" or "Superseded"; adds a Currency column when any row supplies it. */
  currency?: string;
  /** Caller-authorized record destinations for the learner. */
  recordLinks?: readonly { label: string; href: string }[];
};

/** Recording or correcting one day record. The caller owns the form, evidence validation and supersession. */
type AttendanceRecording = {
  mode: "record" | "correct";
  /** The selected current revision being corrected, already formatted. */
  correction?: string;
  /** The selected revision is no longer current; the form is withheld until the history is refreshed. */
  stale?: boolean;
  onCancelCorrection?: () => void;
  /** The caller-owned record or correction form. */
  form?: ReactNode;
  /** Accepted or failed record and correction feedback. */
  command?: PageCommandState;
};

export type AttendancePageProps = PageFrameOptions & {
  state: WindowState<DailyRow>;
  context: string;
  filters?: ReactNode;
  summary?: readonly RecordFact[];
  actions?: ReactNode;
  pagination?: ReactNode;
  editor?: ReactNode;
  onRetry?: () => void;
  onCorrect?: (id: string) => void;
  onOpen?: (id: string) => void;
  /** Notices shown in every state, such as a known service limitation. */
  notices?: ReactNode;
  /** Caller-owned attendance operations shown above the records, such as bulk recording. */
  operations?: ReactNode;
  /** The records are narrowed to one subject; the action returns to every loaded record. */
  scope?: { message: string; action?: { label: string; href: string } };
  /** Count of the loaded matching records, already formatted. */
  resultSummary?: string;
  recording?: AttendanceRecording;
};

/** Official day-level attendance. The caller supplies evidence, scope and correction eligibility. */
export function AttendancePage({
  state,
  context,
  filters,
  summary,
  actions,
  pagination,
  editor,
  onRetry,
  onCorrect,
  onOpen,
  notices,
  operations,
  scope,
  resultSummary,
  recording,
  frameId = "main-content",
}: AttendancePageProps) {
  const titleId = useId();
  const ready = state.kind === "ready";
  const rows = ready ? state.rows : [];
  const showEnrollment = rows.some((row) => row.enrollment !== undefined);
  const showCurrency = rows.some((row) => row.currency !== undefined);
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        title="Official daily attendance"
        titleId={titleId}
        subtitle={context}
        actions={ready ? actions : undefined}
      />
      <Stack gap="relaxed" className="mt-[var(--space-section)]">
        <>
          {notices}
          {ready && (
            <>
              {summary && (
                <Panel title="Attendance summary">
                  <RecordFacts items={summary} />
                </Panel>
              )}
              <Notice tone="info">
                Daily attendance, session presence and activity participation are separate facts.
              </Notice>
              {operations}
              {filters}
              {scope && (
                <Notice tone="info">
                  {scope.message}
                  {scope.action && (
                    <>
                      {" "}
                      <Link variant="inline" href={scope.action.href}>
                        {scope.action.label}
                      </Link>
                    </>
                  )}
                </Notice>
              )}
              {resultSummary && <Typography as="p">{resultSummary}</Typography>}
            </>
          )}
          <DirectoryTable
            label="Official daily attendance"
            caption="Day-level records and correction lineage"
            rows={rows}
            rowKey={(row) => row.id}
            {...queryProps(state, "Loading daily attendance…", false, onRetry)}
            pagination={ready ? pagination : undefined}
            empty={
              <EmptyState
                kind="matches"
                title="No matching attendance records"
                description="An unrecorded day is not an absence."
              />
            }
            columns={[
              {
                id: "learner",
                title: "Learner",
                render: (row) => (
                  <Stack gap="compact">
                    <EntityIdentity name={row.learner} kind="person" imageSrc={row.photoSrc} detail={row.context} />
                    {!!row.recordLinks?.length && (
                      <RelatedNavigation surface="plain" label={"Records for " + row.learner}>
                        {row.recordLinks.map((link) => (
                          <Link key={link.href} variant="standalone" href={link.href}>
                            {link.label}
                          </Link>
                        ))}
                      </RelatedNavigation>
                    )}
                  </Stack>
                ),
              },
              { id: "date", title: "Date", render: (row) => row.date },
              ...(showEnrollment
                ? [{ id: "enrollment", title: "Enrollment", render: (row: DailyRow) => row.enrollment ?? "—" }]
                : []),
              {
                id: "state",
                title: "Attendance",
                render: (row) => <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
              },
              { id: "revision", title: "Record revision", render: (row) => row.revision },
              { id: "evidence", title: "Evidence", render: (row) => row.evidence ?? "—" },
              ...(showCurrency
                ? [{ id: "currency", title: "Currency", render: (row: DailyRow) => row.currency ?? "—" }]
                : []),
            ]}
            rowActions={[
              ...(onOpen
                ? [
                    {
                      id: "open",
                      label: "View record",
                      allowed: (row: DailyRow) => !!row.detailAllowed,
                      onClick: (row: DailyRow) => onOpen(row.id),
                    },
                  ]
                : []),
              ...(onCorrect
                ? [
                    {
                      id: "correct",
                      label: "Correct attendance",
                      allowed: (row: DailyRow) => !!row.correctionAllowed,
                      onClick: (row: DailyRow) => onCorrect(row.id),
                    },
                  ]
                : []),
            ]}
            rowActionsPresentation="menu"
            rowLabel={(row) => row.learner + " on " + row.date}
          />
          {ready && editor}
          {ready && recording && (
            <Panel
              title={recording.mode === "correct" ? "Correct daily attendance" : "Record daily attendance"}
              description="Select a current record above to correct it. The server validates evidence and supersession."
            >
              <Stack>
                {recording.mode === "correct" && recording.onCancelCorrection && (
                  <Button variant="outline" className="self-start" onClick={recording.onCancelCorrection}>
                    Cancel correction
                  </Button>
                )}
                {recording.mode === "correct" && recording.stale ? (
                  <Notice tone="attention">
                    The selected revision is no longer available as a current record. Refresh the history and select the
                    current revision.
                  </Notice>
                ) : (
                  <>
                    {recording.correction && <Typography as="p">{recording.correction}</Typography>}
                    {recording.form}
                  </>
                )}
                {recording.command && <PageCommandNotice state={recording.command} />}
              </Stack>
            </Panel>
          )}
        </>
      </Stack>
    </PageFrame>
  );
}

type ResponseRow = {
  id: string;
  label: string;
  revision: string;
  learner: string;
  prompt: ReactNode;
  response: ReactNode;
  scoringKey?: ReactNode;
  status: Status;
  maxPoints: number;
  points: string;
  error?: string;
  scoreAllowed?: boolean;
  pending?: boolean;
  receipt?: string;
};
type AttemptRow = { id: string; label: string; status?: Status; finalizeAllowed: boolean; pending?: boolean };

export type AssessmentScoringPageProps = PageFrameOptions & {
  state: WindowState<ResponseRow>;
  context: string;
  selected: string;
  onSelect: (id: string) => void;
  onPointsChange?: (id: string, value: string) => void;
  onRecordScore?: (id: string) => void;
  attempts?: readonly AttemptRow[];
  onFinalize?: (id: string) => void;
  onRetry?: () => void;
  notice?: ReactNode;
  confirmation?: ReactNode;
  /** Page title; defaults to "Assessment scoring". */
  title?: string;
  /** Header actions, such as a return link. */
  actions?: ReactNode;
  /** Notices shown in every state, such as how scoring assignments are reached. */
  notices?: ReactNode;
  /** Ask before finalizing an attempt; `onFinalize` runs only after confirmation. */
  confirmFinalize?: boolean;
  /** Accepted or failed finalization feedback. */
  finalizeCommand?: PageCommandState;
};

/** Caller-supplied exact response revisions and independent score/finalize commands.
 * A scoring key is absent unless the scorer is explicitly authorized to read it. */
export function AssessmentScoringPage({
  state,
  context,
  selected,
  onSelect,
  onPointsChange,
  onRecordScore,
  attempts,
  onFinalize,
  onRetry,
  notice,
  confirmation,
  title = "Assessment scoring",
  actions,
  notices,
  confirmFinalize = false,
  finalizeCommand,
  frameId = "main-content",
}: AssessmentScoringPageProps) {
  const titleId = useId();
  const [finalizing, setFinalizing] = useState<AttemptRow>();
  const rows = state.kind === "ready" ? state.rows : [];
  const item = rows.find((row) => row.id === selected);
  const [mobileMode, setMobileMode] = useState<"list" | "detail">("detail");
  const [queueSize, setQueueSize] = useState<"compact" | "standard" | "wide">("standard");
  const queueRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader title={title} titleId={titleId} subtitle={context} actions={actions} />
      <Stack gap="relaxed" className="mt-[var(--space-section)]">
        {notices}
        <QueryState
          {...queryProps(
            state,
            "Loading authorized responses…",
            state.kind === "ready" && !rows.length && !state.partial,
            onRetry,
          )}
          empty={<EmptyState title="No responses in this scoring assignment" />}
        >
          {state.kind === "ready" && (
            <>
              {notice}
              <MasterDetailWorkspace
                title="Response queue"
                description="Select the exact response revision to score."
                mobileMode={item ? mobileMode : "list"}
                queueSize={queueSize}
                onQueueSizeChange={setQueueSize}
                list={
                  <div ref={queueRef}>
                    {rows.map((row) => (
                      <MasterDetailListItem
                        key={row.id}
                        title={row.label}
                        description={row.learner + " · " + row.revision}
                        status={<StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>}
                        selected={selected === row.id}
                        onSelect={() => {
                          onSelect(row.id);
                          setMobileMode("detail");
                          requestAnimationFrame(() => detailRef.current?.focus());
                        }}
                      />
                    ))}
                  </div>
                }
                detail={
                  item ? (
                    <Panel title={item.label} description={item.learner + " · " + item.revision}>
                      <Button
                        variant="ghost"
                        className="mb-[var(--space-standard)] md:hidden"
                        onClick={() => {
                          setMobileMode("list");
                          requestAnimationFrame(() =>
                            queueRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus(),
                          );
                        }}
                      >
                        Back to responses
                      </Button>
                      <div ref={detailRef} tabIndex={-1} role="group" aria-label={"Selected response: " + item.label} />
                      <Stack gap="relaxed">
                        <div>
                          <Typography as="h3" variant="subheading">
                            Prompt
                          </Typography>
                          {item.prompt}
                        </div>
                        <div>
                          <Typography as="h3" variant="subheading">
                            Learner response
                          </Typography>
                          {item.response}
                        </div>
                        {item.scoringKey !== undefined && (
                          <Panel title="Authorized scoring key">{item.scoringKey}</Panel>
                        )}
                        <Field label={"Awarded points (maximum " + item.maxPoints + ")"} error={item.error}>
                          <Input
                            type="number"
                            min={0}
                            max={item.maxPoints}
                            step="any"
                            value={item.points}
                            readOnly={!item.scoreAllowed || !onPointsChange}
                            disabled={item.pending}
                            onChange={(event) => onPointsChange?.(item.id, event.target.value)}
                          />
                        </Field>
                        {item.scoreAllowed && onRecordScore && (
                          <Button
                            loading={item.pending}
                            disabled={!item.points.trim() || !!item.error}
                            onClick={() => onRecordScore(item.id)}
                          >
                            Record score
                          </Button>
                        )}
                        {item.receipt && <Notice tone="success">{item.receipt}</Notice>}
                      </Stack>
                    </Panel>
                  ) : (
                    <QueryState state={{ kind: "not-loaded", message: "Select a response" }} />
                  )
                }
              />
              {attempts && (
                <Panel
                  title="Attempt results"
                  description="Finalization does not independently review or release a gradebook result."
                >
                  <Stack>
                    {attempts.map((attempt) => (
                      <Inline key={attempt.id} justify="between">
                        <Stack gap="compact">
                          <Typography>{attempt.label}</Typography>
                          {attempt.status && (
                            <StatusBadge tone={attempt.status.tone}>{attempt.status.label}</StatusBadge>
                          )}
                        </Stack>
                        {attempt.finalizeAllowed && onFinalize && (
                          <Button
                            variant="outline"
                            loading={attempt.pending}
                            onClick={() => (confirmFinalize ? setFinalizing(attempt) : onFinalize(attempt.id))}
                          >
                            Finalize attempt<span className="sr-only"> {attempt.label}</span>
                          </Button>
                        )}
                      </Inline>
                    ))}
                  </Stack>
                </Panel>
              )}
              {finalizeCommand && <PageCommandNotice state={finalizeCommand} />}
              {confirmation}
            </>
          )}
        </QueryState>
      </Stack>
      <ActionDialog
        open={!!finalizing}
        title="Finalize this exact assessment attempt result?"
        description={
          finalizing
            ? finalizing.label + ". Finalization does not independently review or release a gradebook result."
            : undefined
        }
        confirmLabel="Finalize attempt"
        onClose={() => setFinalizing(undefined)}
        onConfirm={() => {
          if (finalizing) onFinalize?.(finalizing.id);
          setFinalizing(undefined);
        }}
      />
    </PageFrame>
  );
}
