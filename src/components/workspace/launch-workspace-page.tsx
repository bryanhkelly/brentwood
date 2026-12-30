import { statusText } from "../../lib/status-vocabulary";
import type { WithRecordChoices } from "./record-choice";
import { useId, useState, type ReactNode } from "react";
import { SelectionCard } from "./selection-card";
import { PageSection } from "./page-section";
import { ContentTabs } from "./content-tabs";
import { Textarea } from "../ui/textarea";
import { Select } from "../ui/select";
import { ActionDialog } from "./action-dialog";
import { DeferredContent } from "./deferred-feature-boundary";
import { SaveStatus, AsyncOperationStatus, type OperationState } from "./action-state";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Grid, Inline, Stack } from "../ui/layout";
import { Input } from "../ui/input";
import { Link } from "../ui/link";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { OperationFormPanel, type OperationFormState } from "./operation-command-form";
import { QueryState, type QueryViewState } from "./query-state";
import { Notice } from "./notice";
import { EmptyState } from "./empty-state";
import { RecordList, RecordRow } from "./record-list";
import { CardCollection, EntityCard, RecordFacts } from "./record-layout";
import { StatusBadge, Panel } from "./workspace-panel";
import { Typography } from "../ui/typography";

// Keep shared controls in the initial consumer graph; deferred chunks contain only feature composition.
const planningControls = {
  Button,
  Field,
  Grid,
  Stack,
  Input,
  Select,
  Textarea,
  SelectionCard,
  Panel,
  StatusBadge,
};

const loadEstablishment = () =>
  import("./launch-planning-content").then((module) => ({ default: module.Establishment }));
const loadFacilities = () =>
  import("./launch-planning-content").then((module) => ({ default: module.FacilityPlanning }));

const stages = ["Overview", "Establish", "Introduce", "Prepare", "Open"] as const;
export type LaunchStage = (typeof stages)[number];

export type LaunchSiteInformation = {
  siteType: string;
  faithOrientation: string;
  faithTradition: string;
  host: string;
  delivery: string;
  affiliation: string;
  purpose: string;
  contentReuseConsent?: boolean;
};

export type LaunchProgramIntent = {
  interests: readonly string[];
  audiences: string;
  timing: readonly string[];
  experiences: string;
};

export type LaunchPlanning = {
  site: LaunchSiteInformation;
  program: LaunchProgramIntent;
};

type PlanningOption = { id: string; label: string };

type EstablishmentProps = {
  draft: LaunchPlanning;
  onSiteChange: (site: LaunchSiteInformation) => void;
  onProgramChange: (program: LaunchProgramIntent) => void;
  siteTypes: readonly PlanningOption[];
  faithTraditions: readonly PlanningOption[];
  interests: readonly PlanningOption[];
  timing: readonly PlanningOption[];
  canSaveSite: boolean;
  canSaveProgram: boolean;
  siteSaved: boolean;
  programSaved: boolean;
  onSaveSite: () => void;
  onSaveProgram: () => void;
};

type FacilityPlanningValues = {
  room: string;
  occupancy: string;
  internet: string;
  wifi: string;
  downloadMbps: string;
  devices: string;
  stepFree: string;
  accessibleRestroom: string;
  equipment: string;
  notes: string;
  connectivityNotes?: string;
  accessibilityNotes?: string;
  deviceCategories?: { category: string; quantity: string }[];
};

type FacilityPlanningProps = {
  roomSelection?: ReactNode;
  draft: FacilityPlanningValues;
  onChange: (draft: FacilityPlanningValues) => void;
  onSave: () => void;
  saved: boolean;
  canSave: boolean;
};

export type LaunchReadinessItem = {
  id: string;
  title: string;
  evidence: string;
  status: "pending" | "reviewed" | "blocked";
  href?: string;
  onReview?: () => void;
};

function LaunchReadiness({ items, opening }: { items: readonly LaunchReadinessItem[]; opening: boolean }) {
  const reviewed = items.filter((item) => item.status === "reviewed").length;
  return (
    <Panel
      title={opening ? "Opening checklist" : "Operational preparation"}
      description={
        reviewed + " of " + items.length + " checks reviewed. These are planning checks, not legal approval."
      }
    >
      <Stack gap="relaxed">
        {items.map((item) => (
          <PageSection
            title={item.title}
            key={item.id}
            gap="compact"
            headingLevel="h3"
            actions={
              <StatusBadge tone={item.status === "reviewed" ? "success" : "attention"}>
                {item.status === "reviewed" ? "Reviewed" : item.status === "blocked" ? "Blocked" : "Review required"}
              </StatusBadge>
            }
          >
            <Typography as="p" tone="muted">
              {item.evidence}
            </Typography>
            <Inline>
              {item.href && <Link href={item.href}>Open {item.title}</Link>}
              {!opening && item.onReview && (
                <Button variant="outline" size="sm" disabled={item.status !== "pending"} onClick={item.onReview}>
                  Review {item.title}
                </Button>
              )}
            </Inline>
          </PageSection>
        ))}
      </Stack>
    </Panel>
  );
}

type LaunchStudioProps = PageFrameOptions & {
  stage: LaunchStage;
  onStageChange: (stage: LaunchStage) => void;
  name: string;
  onNameChange: (value: string) => void;
  savedName: string;
  outreach: boolean;
  review: boolean;
  enrollment: boolean;
  published: boolean;
  generation: OperationState;
  prepared: boolean;
  canPublish: boolean;
  canEnroll: boolean;
  canSaveProfile: boolean;
  canRecordOutreach: boolean;
  canRequestGeneration: boolean;
  canRecordReview: boolean;
  onSaveProfile: () => void;
  onRecordOutreach: () => void;
  onRequestGeneration: () => void;
  onObserveProcessing: () => void;
  onObserveResult: () => void;
  onRefreshGeneration: () => void;
  onRecordReview: () => void;
  onPublish: () => void;
  onEnroll: () => void;
  onPauseEnrollment?: () => void;
  onOpenWebsite?: () => void;
  establishment?: EstablishmentProps;
  facilities?: FacilityPlanningProps;
  readiness?: readonly LaunchReadinessItem[];
  stageContent?: Partial<Record<LaunchStage, ReactNode>>;
  footnote?: string;
};

/** Keys of the other presentations, absent from this one. */
type Absent<T> = { [K in keyof T]?: never };

/** A site before its launch is opened: the site read and the application's create and open forms. */
export type LaunchEntry = {
  siteSettingsHref: string;
  site: QueryViewState;
  onRetrySite?: () => void;
  /** The loaded site, every value already formatted. */
  details?: { name: string; timezone: string; status: string };
  /** Establishes a launch for this site; it has no fields. */
  createForm?: OperationFormState<Record<string, never>>;
  /** Opens an existing launch. */
  openForm?: WithRecordChoices<OperationFormState<{ launchId: string }>, "launchId">;
};

/** The persisted launch lifecycle stages, as the launch overview read returns them. */
export type LaunchStageSummary = {
  overview: { state: string };
  establish: { ready: boolean; qualified: boolean };
  introduce: { ready: boolean; published: boolean };
  prepare: { ready: boolean };
  open: { ready: boolean; enrollmentAvailable: boolean };
};

export type LaunchTaskRow = { id: string; title: string; state: string; completed: boolean };
export type LaunchTaskHistoryRow = { id: string; action: string; occurred: string; task: string; person: string };

/** One page of a cursor-paged list. A missing callback disables its button. */
export type LaunchListPaging = { onFirstPage?: () => void; onNextPage?: () => void };

/** One persisted launch: its stages, readiness, tasks, task history and the application's task forms. */
export type LaunchOverview = {
  /** Related launch destinations, in navigation order. */
  links: { siteLaunchHref: string; websiteHref: string; templatesHref: string; catalogHref: string };
  overview: QueryViewState;
  onRetryOverview?: () => void;
  stages?: LaunchStageSummary;
  blockers?: readonly string[];
  /** The application's Launch Studio workstreams, shown once the overview has loaded. */
  studio?: ReactNode;
  readiness: QueryViewState;
  onRetryReadiness?: () => void;
  readinessSummary?: { completed: number; total: number; blocked: number };
  tasks: QueryViewState;
  taskItems: readonly LaunchTaskRow[];
  onRetryTasks?: () => void;
  taskPaging: LaunchListPaging;
  /** Called after the person confirms completing a task. */
  onCompleteTask: (id: string) => void;
  /** The last task completion; `completingTaskId` is the task it applies to. */
  completion: PageCommandState;
  completingTaskId?: string;
  /** Adds a prerequisite to a task. Both are chosen from `taskItems` unless `choices` lists more. */
  dependencyForm?: OperationFormState<{ taskId: string; prerequisiteId: string }>;
  history: QueryViewState;
  historyItems: readonly LaunchTaskHistoryRow[];
  onRetryHistory?: () => void;
  historyPaging: LaunchListPaging;
  /** Creates a launch task. */
  taskForm?: OperationFormState<{ title: string }>;
};

type LaunchVariant =
  | (LaunchStudioProps & { entry?: never; overview?: never })
  | (Absent<Omit<LaunchStudioProps, keyof PageFrameOptions>> & { entry: LaunchEntry; overview?: never })
  | (Absent<Omit<LaunchStudioProps, keyof PageFrameOptions>> & { entry?: never; overview: LaunchOverview });

export type LaunchWorkspacePageProps = PageFrameOptions & LaunchVariant;

const yesNo = (value: boolean) => (value ? "Yes" : "No");

function LaunchEntryPage({ entry, frameId }: PageFrameOptions & { entry: LaunchEntry }) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Site launch" subtitle={entry.details?.name ?? "Site launch settings"} />
      <Link href={entry.siteSettingsHref}>Site settings</Link>
      <QueryState state={entry.site} onRetry={entry.onRetrySite}>
        {entry.details ? (
          <Stack>
            <Notice tone="info">
              {entry.details.name} · {entry.details.timezone} · {entry.details.status}
            </Notice>
            <OperationFormPanel
              title="Start a launch"
              state={entry.createForm}
              fields={[]}
              submitLabel="Create launch"
            />
            <OperationFormPanel
              title="Open an existing launch"
              state={entry.openForm}
              fields={[{ key: "launchId", label: "Launch", kind: "record", required: true }]}
              submitLabel="Open launch"
            />
          </Stack>
        ) : null}
      </QueryState>
    </PageFrame>
  );
}

function LaunchListPager({ paging, loading }: { paging: LaunchListPaging; loading: boolean }) {
  return (
    <Inline>
      <Button type="button" variant="outline" disabled={!paging.onFirstPage || loading} onClick={paging.onFirstPage}>
        First page
      </Button>
      <Button type="button" variant="outline" disabled={!paging.onNextPage || loading} onClick={paging.onNextPage}>
        Next page
      </Button>
    </Inline>
  );
}

function LaunchOverviewPage({ overview, frameId }: PageFrameOptions & { overview: LaunchOverview }) {
  const [confirmTask, setConfirmTask] = useState<string>();
  const { completion } = overview;
  const completing = completion.kind === "pending";
  const [settled, setSettled] = useState(completion);
  // An accepted completion closes the confirmation, as the task list refreshes behind it.
  if (settled !== completion) {
    setSettled(completion);
    if (completion.kind === "accepted") setConfirmTask(undefined);
  }
  const taskChoices = overview.taskItems.map((task) => ({ value: task.id, label: task.title }));
  const tasksLoading = overview.tasks.kind === "loading";
  const historyLoading = overview.history.kind === "loading";
  const { stages, links } = overview;
  const loaded = overview.overview.kind === "ready";
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Launch overview" subtitle="See what is ready and what is left to do." />
      <nav aria-label="Launch navigation">
        <Inline>
          <Link href={links.siteLaunchHref}>Site launch</Link>
          <Link href={links.websiteHref}>Website &amp; Brand</Link>
          <Link href={links.templatesHref}>Website templates</Link>
          <Link href={links.catalogHref}>Program catalog</Link>
        </Inline>
      </nav>
      <Stack gap="relaxed" className="mt-[var(--space-section)]">
        <QueryState state={overview.overview} onRetry={overview.onRetryOverview}>
          {stages ? (
            <Grid columns={3}>
              <Panel title="Overview">
                <Typography>Status: {statusText(stages.overview.state)}</Typography>
              </Panel>
              <Panel title="Establish">
                <Typography>Ready: {yesNo(stages.establish.ready)}</Typography>
                <Typography>Qualified: {yesNo(stages.establish.qualified)}</Typography>
              </Panel>
              <Panel title="Introduce">
                <Typography>Ready: {yesNo(stages.introduce.ready)}</Typography>
                <Typography>Published: {yesNo(stages.introduce.published)}</Typography>
              </Panel>
              <Panel title="Prepare">
                <Typography>Ready: {yesNo(stages.prepare.ready)}</Typography>
              </Panel>
              <Panel title="Open">
                <Typography>Ready: {yesNo(stages.open.ready)}</Typography>
                <Typography>Enrollment available: {yesNo(stages.open.enrollmentAvailable)}</Typography>
              </Panel>
              <Panel title="Blockers">
                {overview.blockers?.length ? (
                  <RecordList label="Blockers" presentation="plain">
                    {overview.blockers.map((blocker, index) => (
                      <RecordRow key={index + ":" + blocker} title={blocker} />
                    ))}
                  </RecordList>
                ) : (
                  <Typography>Nothing is blocking this launch.</Typography>
                )}
              </Panel>
            </Grid>
          ) : null}
        </QueryState>
        {loaded && stages ? (
          <>
            {overview.studio}
            <Panel title="Readiness">
              <QueryState state={overview.readiness} onRetry={overview.onRetryReadiness}>
                {overview.readinessSummary ? (
                  <Typography>
                    {overview.readinessSummary.completed} of {overview.readinessSummary.total} tasks complete;{" "}
                    {overview.readinessSummary.blocked} blocked.
                  </Typography>
                ) : null}
              </QueryState>
            </Panel>
            <Panel title="Launch tasks">
              <PageCommandNotice state={completion} />
              <QueryState
                state={overview.tasks}
                onRetry={overview.onRetryTasks}
                empty={<EmptyState title="No launch tasks" kind="records" />}
              >
                <Stack>
                  <RecordList label="Launch tasks">
                    {overview.taskItems.map((task) => (
                      <RecordRow
                        key={task.id}
                        title={task.title}
                        status={<StatusBadge>{task.state}</StatusBadge>}
                        actions={
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={completing || tasksLoading || task.completed}
                            loading={completing && overview.completingTaskId === task.id}
                            onClick={() => setConfirmTask(task.id)}
                          >
                            Mark complete
                          </Button>
                        }
                      />
                    ))}
                  </RecordList>
                  <LaunchListPager paging={overview.taskPaging} loading={tasksLoading} />
                </Stack>
              </QueryState>
            </Panel>
            <OperationFormPanel
              title="Task dependencies"
              state={
                overview.dependencyForm && {
                  ...overview.dependencyForm,
                  choices: overview.dependencyForm.choices ?? { taskId: taskChoices, prerequisiteId: taskChoices },
                }
              }
              fields={[
                { key: "taskId", label: "Task", kind: "record", required: true },
                { key: "prerequisiteId", label: "Must be finished first", kind: "record", required: true },
              ]}
              submitLabel="Add prerequisite"
            />
            <Panel title="Task history">
              <QueryState
                state={overview.history}
                onRetry={overview.onRetryHistory}
                empty={<EmptyState title="No task history" kind="records" />}
              >
                <Stack>
                  <RecordList label="Task history">
                    {overview.historyItems.map((event) => (
                      <RecordRow
                        key={event.id}
                        title={event.action}
                        context={event.occurred}
                        detail={event.task + " · " + event.person}
                      />
                    ))}
                  </RecordList>
                  <LaunchListPager paging={overview.historyPaging} loading={historyLoading} />
                </Stack>
              </QueryState>
            </Panel>
            <OperationFormPanel
              title="Create launch task"
              state={overview.taskForm}
              fields={[{ key: "title", label: "Task title", required: true }]}
              submitLabel="Create task"
            />
          </>
        ) : null}
      </Stack>
      <ActionDialog
        open={Boolean(confirmTask)}
        title="Mark launch task complete?"
        description="Confirm completion of the selected launch task."
        confirmLabel="Mark complete"
        pending={completing}
        onConfirm={() => {
          if (confirmTask) overview.onCompleteTask(confirmTask);
        }}
        onClose={() => setConfirmTask(undefined)}
      >
        {completion.kind === "failed" ? <PageCommandNotice state={completion} /> : null}
      </ActionDialog>
    </PageFrame>
  );
}

/**
 * Launch Studio. With `entry`, a site's launch entry; with `overview`, one persisted launch's stages,
 * tasks and history; otherwise the staged launch studio. Readiness, persistence and permission
 * decisions belong to the caller.
 */
export function LaunchWorkspacePage(props: LaunchWorkspacePageProps) {
  if (props.entry) return <LaunchEntryPage entry={props.entry} frameId={props.frameId} />;
  if (props.overview) return <LaunchOverviewPage overview={props.overview} frameId={props.frameId} />;
  return <LaunchStudio {...props} />;
}

/** Controlled launch presentation. Readiness, persistence and permission decisions belong to the caller. */
function LaunchStudio({
  stage,
  onStageChange,
  name,
  onNameChange,
  savedName,
  outreach,
  review,
  enrollment,
  published,
  generation,
  prepared,
  canPublish,
  canEnroll,
  canSaveProfile,
  canRecordOutreach,
  canRequestGeneration,
  canRecordReview,
  onSaveProfile,
  onRecordOutreach,
  onRequestGeneration,
  onObserveProcessing,
  onObserveResult,
  onRefreshGeneration,
  onRecordReview,
  onPublish,
  onEnroll,
  onPauseEnrollment,
  onOpenWebsite,
  establishment,
  facilities,
  readiness,
  stageContent,
  footnote,
  frameId,
}: LaunchStudioProps) {
  const titleId = useId();
  const [confirm, setConfirm] = useState<"publish" | "enroll" | "pause" | null>(null);
  const stageState = [
    {
      label: "Establish",
      detail: "Site profile and program intent",
      done: !!savedName && (!establishment || (establishment.siteSaved && establishment.programSaved)),
    },
    { label: "Introduce", detail: "Outreach preparation", done: outreach },
    { label: "Prepare", detail: "Readiness and generated content", done: prepared },
    { label: "Open", detail: "Publication and enrollment", done: published && enrollment },
  ];
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Launch Studio"
        subtitle="Establish your site, introduce your programs, prepare to deliver and open enrollment."
        actions={
          <StatusBadge tone={enrollment ? "success" : "neutral"}>
            {enrollment ? "Enrollment open" : published ? "Website published" : "Preparing"}
          </StatusBadge>
        }
      />
      <Stack gap="relaxed" className="mt-[var(--space-section)]">
        <ContentTabs
          label="Launch stages"
          selected={stage}
          onChange={(id) => {
            const next = stages.find((item) => item === id);
            if (next) onStageChange(next);
          }}
          tabs={stages.map((item) => ({
            id: item,
            label: item,
            // Only the selected stage renders, so deferred stage content still loads on demand.
            content:
              item === stage ? (
                <Stack gap="relaxed">
                  {stage === "Overview" && (
                    <Stack gap="relaxed">
                      <Panel
                        title="Your path to launch"
                        description="Saved milestones do not constitute operational approval."
                      >
                        <CardCollection arrangement="fill" size="lg" label="Launch milestones">
                          {stageState.map((item) => (
                            <EntityCard
                              key={item.label}
                              title={item.label}
                              subtitle={item.detail}
                              status={
                                <StatusBadge tone={item.done ? "success" : "neutral"}>
                                  {item.done ? "Recorded complete" : "Not complete"}
                                </StatusBadge>
                              }
                              actions={
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => onStageChange(item.label as LaunchStage)}
                                >
                                  Review {item.label}
                                </Button>
                              }
                            />
                          ))}
                        </CardCollection>
                      </Panel>
                      <Panel title="Current site status">
                        <RecordFacts
                          items={[
                            { label: "Site", value: savedName || "Draft site" },
                            { label: "Website", value: published ? "Published" : "Not published" },
                            { label: "Enrollment", value: enrollment ? "Enabled" : "Not enabled" },
                          ]}
                        />
                      </Panel>
                    </Stack>
                  )}
                  {stage === "Establish" && (
                    <Panel title="Site profile" description="Record the example site identity before outreach.">
                      <Stack>
                        <Field label="Site name" required>
                          <Input value={name} onChange={(e) => onNameChange(e.target.value)} />
                        </Field>
                        <SaveStatus
                          state={
                            !name.trim()
                              ? { kind: "blocked", detail: "Enter a site name." }
                              : name.trim() === savedName
                                ? { kind: "saved" }
                                : { kind: "ready" }
                          }
                        />
                        <Button className="self-start" disabled={!canSaveProfile} onClick={onSaveProfile}>
                          Save site profile
                        </Button>
                      </Stack>
                    </Panel>
                  )}
                  {stage === "Introduce" && (
                    <Panel
                      title="Outreach preparation"
                      description="Prepare an example program introduction and interest materials."
                    >
                      <Stack>
                        <Typography as="p" variant="body">
                          You can prepare outreach before the website is live.
                        </Typography>
                        <Button className="self-start" disabled={!canRecordOutreach} onClick={onRecordOutreach}>
                          Record outreach preparation
                        </Button>
                        <StatusBadge tone={outreach ? "success" : "neutral"}>
                          {outreach ? "Outreach prepared" : "Not prepared"}
                        </StatusBadge>
                      </Stack>
                    </Panel>
                  )}
                  {stage === "Prepare" && (
                    <Stack gap="relaxed">
                      <Panel title="Content preparation" description="Example only. Refresh to see the latest status.">
                        <Stack>
                          <AsyncOperationStatus
                            title="Content preparation"
                            state={generation}
                            recovery={
                              generation.kind === "partial" ? (
                                <Button variant="outline" onClick={onRefreshGeneration}>
                                  Refresh status
                                </Button>
                              ) : undefined
                            }
                          />
                          {generation.kind === "idle" && (
                            <Button
                              className="self-start"
                              disabled={!canRequestGeneration}
                              onClick={onRequestGeneration}
                            >
                              Request content preparation
                            </Button>
                          )}
                          {generation.kind === "queued" && (
                            <Button className="self-start" variant="outline" onClick={onObserveProcessing}>
                              Observe example processing
                            </Button>
                          )}
                          {generation.kind === "running" && (
                            <Button className="self-start" variant="outline" onClick={onObserveResult}>
                              Observe example result
                            </Button>
                          )}
                        </Stack>
                      </Panel>
                      <Panel
                        title="Readiness review"
                        description="The owning feature supplies recorded readiness results."
                      >
                        <Stack>
                          <StatusBadge tone={review ? "success" : "attention"}>
                            {review ? "Example review recorded" : "Review required"}
                          </StatusBadge>
                          <Button className="self-start" disabled={!canRecordReview} onClick={onRecordReview}>
                            Record example review
                          </Button>
                        </Stack>
                      </Panel>
                    </Stack>
                  )}
                  {stage === "Open" && (
                    <Stack gap="relaxed">
                      <Panel title="Website publication" description="Registration opens separately.">
                        <Stack>
                          <StatusBadge tone={published ? "success" : "neutral"}>
                            {published ? "Published" : "Not published"}
                          </StatusBadge>
                          {!canPublish && (
                            <Typography as="p" variant="body" tone="muted">
                              Recorded profile, outreach and readiness are required in this example.
                            </Typography>
                          )}
                          {onOpenWebsite ? (
                            <Button className="self-start" disabled={!canPublish} onClick={onOpenWebsite}>
                              Open Website & Brand
                            </Button>
                          ) : (
                            <Button
                              className="self-start"
                              disabled={!canPublish || published}
                              onClick={() => setConfirm("publish")}
                            >
                              Publish site
                            </Button>
                          )}
                        </Stack>
                      </Panel>
                      <Panel title="Enrollment activation" description="Open registration once the class is confirmed.">
                        <Stack>
                          <StatusBadge tone={enrollment ? "success" : "neutral"}>
                            {enrollment ? "Enrollment enabled" : "Enrollment not enabled"}
                          </StatusBadge>
                          <Button className="self-start" disabled={!canEnroll} onClick={() => setConfirm("enroll")}>
                            Enable enrollment
                          </Button>
                          {enrollment && onPauseEnrollment && (
                            <Button className="self-start" variant="outline" onClick={() => setConfirm("pause")}>
                              Pause enrollment
                            </Button>
                          )}
                        </Stack>
                      </Panel>
                    </Stack>
                  )}
                  {stage === "Establish" && establishment && (
                    <DeferredContent
                      load={loadEstablishment}
                      props={{ ...establishment, controls: planningControls }}
                    />
                  )}
                  {facilities && stage === "Prepare" && (
                    <DeferredContent load={loadFacilities} props={{ ...facilities, controls: planningControls }} />
                  )}
                  {stage === "Prepare" && stageContent?.Prepare}
                  {readiness && stage === "Prepare" && <LaunchReadiness items={readiness} opening={false} />}
                  {readiness && stage === "Open" && <LaunchReadiness items={readiness} opening />}
                  {stage !== "Prepare" && stageContent?.[stage]}
                </Stack>
              ) : null,
          }))}
        />
        {footnote && (
          <Typography as="p" variant="caption" tone="muted">
            {footnote}
          </Typography>
        )}
      </Stack>
      <ActionDialog
        open={confirm !== null}
        title={confirm === "pause" ? "Pause enrollment" : confirm === "enroll" ? "Enable enrollment" : "Publish site"}
        description={
          confirm === "pause"
            ? "Stop accepting new registrations. Existing learner records and website publication remain unchanged."
            : confirm === "enroll"
              ? "Confirm that you want to open registration (example)."
              : "Confirm website publication. Enrollment remains unchanged."
        }
        confirmLabel={
          confirm === "pause"
            ? "Confirm enrollment pause"
            : confirm === "enroll"
              ? "Confirm enrollment activation"
              : "Confirm publication"
        }
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm === "publish" && canPublish) onPublish();
          if (confirm === "enroll" && canEnroll) onEnroll();
          if (confirm === "pause" && enrollment) onPauseEnrollment?.();
          setConfirm(null);
        }}
      />
    </PageFrame>
  );
}
