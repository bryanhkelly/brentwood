import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { ActionFooter } from "./action-footer";
import { ClassAdministrationPage, type ClassAdministrationPageProps } from "./administrative-record-pages";
import { type ContentTab } from "./content-tabs";
import { DirectoryTable } from "./directory-table";
import { MasterDetailListItem, MasterDetailWorkspace } from "./master-detail-workspace";
import { ClassAttendanceMatrix, ClassScoreMatrix } from "./education-records";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { RecordFacts, type RecordFact } from "./record-layout";
import { Avatar, Panel, StatusBadge, type StatusTone } from "./workspace-panel";

type WindowState<T> =
  | { kind: "ready"; rows: readonly T[]; partial?: string }
  | { kind: "loading" }
  | { kind: "error" | "restricted"; message: string };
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

export type StaffClassWorkspacePageProps = ClassAdministrationPageProps & {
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
  additionalTabs = [],
  ...record
}: StaffClassWorkspacePageProps) {
  const tabs: ContentTab[] = [];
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
          {state.kind === "restricted" ? (
            <Notice tone="attention">{state.message}</Notice>
          ) : (
            <Stack>
              {state.kind === "ready" && state.partial && <Notice tone="attention">{state.partial}</Notice>}
              <DirectoryTable
                label="Submissions"
                caption="Authorized submission revisions"
                rows={state.kind === "ready" ? state.rows : []}
                rowKey={(row) => row.id}
                loading={state.kind === "loading" && "Loading submissions…"}
                error={state.kind === "error" ? state.message : undefined}
                onRetry={onRetry}
                columns={[
                  {
                    id: "learner",
                    title: "Learner",
                    render: (row) => (
                      <Inline wrap={false}>
                        <Avatar name={row.learner} photoSrc={row.photoSrc} />
                        {row.learner}
                      </Inline>
                    ),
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
                rowActionLabel={(row) => "Actions for " + row.learner + ": " + row.activity}
              />
            </Stack>
          )}
        </Panel>
      ),
    });
  }
  if (resources) tabs.push({ id: "resources", label: "Resources", content: resources });
  if (discussions) tabs.push({ id: "discussions", label: "Discussions", content: discussions });
  return <ClassAdministrationPage {...record} additionalTabs={[...tabs, ...additionalTabs]} />;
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
};

export type AttendancePageProps = {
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
}: AttendancePageProps) {
  const titleId = useId();
  const ready = state.kind === "ready";
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
      <PageHeader
        title="Official daily attendance"
        titleId={titleId}
        eyebrow="Student records"
        subtitle={context}
        actions={ready ? actions : undefined}
      />
      <Stack gap="relaxed" className="mt-6">
        {state.kind === "restricted" ? (
          <Notice tone="attention">{state.message}</Notice>
        ) : (
          <>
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
                {filters}
                {state.partial && <Notice tone="attention">{state.partial}</Notice>}
              </>
            )}
            <DirectoryTable
              label="Official daily attendance"
              caption="Day-level records and correction lineage"
              rows={ready ? state.rows : []}
              rowKey={(row) => row.id}
              loading={state.kind === "loading" && "Loading daily attendance…"}
              error={state.kind === "error" ? state.message : undefined}
              onRetry={onRetry}
              pagination={ready ? pagination : undefined}
              empty={
                <EmptyState title="No matching attendance records" description="An unrecorded day is not an absence." />
              }
              columns={[
                {
                  id: "learner",
                  title: "Learner",
                  render: (row) => (
                    <Inline wrap={false}>
                      <Avatar name={row.learner} photoSrc={row.photoSrc} />
                      <Stack gap="none">
                        <Typography>{row.learner}</Typography>
                        {row.context && (
                          <Typography variant="caption" tone="muted">
                            {row.context}
                          </Typography>
                        )}
                      </Stack>
                    </Inline>
                  ),
                },
                { id: "date", title: "Date", render: (row) => row.date },
                {
                  id: "state",
                  title: "Attendance",
                  render: (row) => <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
                },
                { id: "revision", title: "Record revision", render: (row) => row.revision },
                { id: "evidence", title: "Evidence", render: (row) => row.evidence ?? "—" },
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
              rowActionLabel={(row) => "Actions for " + row.learner + " on " + row.date}
            />
            {ready && editor}
          </>
        )}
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
type AttemptRow = { id: string; label: string; status: Status; finalizeAllowed: boolean; pending?: boolean };

export type AssessmentScoringPageProps = {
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
}: AssessmentScoringPageProps) {
  const titleId = useId();
  const rows = state.kind === "ready" ? state.rows : [];
  const item = rows.find((row) => row.id === selected);
  const [mobileMode, setMobileMode] = useState<"list" | "detail">("detail");
  const [queueSize, setQueueSize] = useState<"compact" | "standard" | "wide">("standard");
  const queueRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
      <PageHeader title="Assessment scoring" titleId={titleId} eyebrow="Instruction" subtitle={context} />
      <Stack gap="relaxed" className="mt-6">
        {state.kind === "restricted" ? (
          <Notice tone="attention">{state.message}</Notice>
        ) : (
          <QueryState
            loading={state.kind === "loading" && "Loading authorized responses…"}
            error={state.kind === "error" ? state.message : undefined}
            onRetry={onRetry}
            isEmpty={state.kind === "ready" && !rows.length && !state.partial}
            empty={<EmptyState title="No responses in this scoring assignment" />}
          >
            {state.kind === "ready" && (
              <>
                {state.partial && <Notice tone="attention">{state.partial}</Notice>}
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
                          className="mb-3 md:hidden"
                          onClick={() => {
                            setMobileMode("list");
                            requestAnimationFrame(() =>
                              queueRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus(),
                            );
                          }}
                        >
                          Back to responses
                        </Button>
                        <div
                          ref={detailRef}
                          tabIndex={-1}
                          role="group"
                          aria-label={"Selected response: " + item.label}
                        />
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
                      <EmptyState title="Select a response" />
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
                            <StatusBadge tone={attempt.status.tone}>{attempt.status.label}</StatusBadge>
                          </Stack>
                          {attempt.finalizeAllowed && onFinalize && (
                            <Button variant="outline" loading={attempt.pending} onClick={() => onFinalize(attempt.id)}>
                              Finalize attempt<span className="sr-only"> {attempt.label}</span>
                            </Button>
                          )}
                        </Inline>
                      ))}
                    </Stack>
                  </Panel>
                )}
                {confirmation}
              </>
            )}
          </QueryState>
        )}
      </Stack>
    </PageFrame>
  );
}
