import { useId, useState, type ComponentProps, type ReactNode } from "react";
import type { WithRecordChoices } from "./record-choice";
import { Button } from "../ui/button";
import { ActionDialog } from "./action-dialog";
import { OwnContextPanel, type OwnContextRequirement } from "./own-context-panel";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { Grid, Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { ContentTabs } from "./content-tabs";
import { Link } from "../ui/link";
import { DirectoryTable, type DirectoryColumn, type DirectoryRowAction } from "./directory-table";
import { Notice } from "./notice";
import { OperationFormPanel, type OperationFormState } from "./operation-command-form";
import { Drawer } from "./drawer";
import { EmptyState } from "./empty-state";
import { FilterBar } from "./filter-bar";
import { OperationalMetricCard } from "./metric-card-layout";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { EntityIdentity } from "./record-list";
import { RecordFacts, RecordHeader, type RecordFact } from "./record-layout";
import { Avatar, Panel, StatusBadge, type StatusTone } from "./workspace-panel";
import { RailLayout } from "./rail-layout";
import { queryProps } from "./window-state";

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
/** One class enrollment, with every name, status and link already formatted by the caller. Never pass a record id. */
export type EnrollmentPlacementRow = {
  id: string;
  /** The learner's name. */
  learner: string;
  /** The class by name, and where it opens. */
  classPlacement: { label: string; href: string };
  /** The status in words, such as "Active". */
  state: string;
  /** The credit type in words, such as "Not for credit". */
  mode: string;
  /** The program by name, and where it opens. */
  deployment: { label: string; href: string };
};

/** The class enrollments the caller may list, one cursor page at a time. */
export type EnrollmentPlacements = {
  /** Whose enrollments these are, in plain words. */
  description?: string;
  state: QueryViewState;
  items: readonly EnrollmentPlacementRow[];
  onRetry?: () => void;
  /** The one-based page shown. */
  page: number;
  /** Absent on the first page or while loading. */
  onPreviousPage?: () => void;
  /** Absent on the last page or while loading. */
  onNextPage?: () => void;
};

type Participation = { personId: string; classId: string; creditMode: string };
type OfferReferences = { admissionOfferId: string; repeatAuthorizationId: string };

/**
 * The draft of each enrollment command. Ids stay strings as chosen or typed; `creditMode` is
 * `noncredit`, `credit` or `audit`.
 */
export type EnrollmentCommandDrafts = {
  apply: { deploymentId: string; personId: string };
  enroll: Participation & OfferReferences;
  holdSeat: Participation & OfferReferences;
  joinWaitlist: Participation;
  /** `personId` comes from the held seat the caller lists, so the form does not ask for it. */
  claimSeat: { reservationId: string; personId: string; creditMode: string } & OfferReferences;
  releaseSeat: { reservationId: string };
  withdraw: { classEnrollmentId: string };
  transfer: { classEnrollmentId: string; targetClassId: string };
  authorizeRepeat: { priorClassEnrollmentId: string };
  openCohort: { deploymentId: string; code: string; title: string; capacity: string };
  joinCohort: { cohortId: string; enrollmentId: string };
  associateCohortClass: { cohortId: string; classId: string };
};

/**
 * The enrollment commands the caller offers. The page places each in its own titled panel. Learner,
 * class and offering choices are usually the application's search controls, passed in `controls`.
 */
export type EnrollmentCommandForms = {
  [K in keyof EnrollmentCommandDrafts]?: K extends keyof EnrollmentRecordFields
    ? WithRecordChoices<OperationFormState<EnrollmentCommandDrafts[K]>, EnrollmentRecordFields[K]>
    : OperationFormState<EnrollmentCommandDrafts[K]>;
};

/** Fields whose records the caller must supply, as `choices` or as its own `controls`. */
type EnrollmentRecordFields = {
  claimSeat: "reservationId";
  releaseSeat: "reservationId";
  withdraw: "classEnrollmentId";
  transfer: "classEnrollmentId";
  authorizeRepeat: "priorClassEnrollmentId";
  joinCohort: "cohortId" | "enrollmentId";
  associateCohortClass: "cohortId";
};

const creditModes = [
  { value: "noncredit", label: "Not for credit" },
  { value: "credit", label: "For credit" },
  { value: "audit", label: "Audit" },
];
const learnerField = { key: "personId", label: "Learner", kind: "record", required: true } as const;
const classField = { key: "classId", label: "Class", kind: "record", required: true } as const;
const offeringField = { key: "deploymentId", label: "Site program", kind: "record", required: true } as const;
const modeField = {
  key: "creditMode",
  label: "Credit type",
  required: true,
  kind: "select",
  options: creditModes,
} as const;
const offerFields = [
  {
    key: "admissionOfferId",
    label: "Admission offer",
    kind: "record",
    description: "Only if this learner accepted an admission offer.",
  },
  {
    key: "repeatAuthorizationId",
    label: "Approval to repeat",
    kind: "record",
    description: "Only if this learner is repeating the class.",
  },
] as const;

function EnrollmentForms({ forms }: { forms: EnrollmentCommandForms }) {
  return (
    <Grid columns={2}>
      <OperationFormPanel
        title="Submit application"
        state={forms.apply}
        fields={[offeringField, learnerField]}
        submitLabel="Submit application"
      />
      <OperationFormPanel
        title="Enroll in a class"
        description="Enroll a learner, for credit or not."
        state={forms.enroll}
        fields={[learnerField, classField, modeField, ...offerFields]}
        submitLabel="Enroll"
      />
      <OperationFormPanel
        title="Hold a seat"
        description="Holds a seat for a limited time."
        state={forms.holdSeat}
        fields={[learnerField, classField, modeField, ...offerFields]}
        submitLabel="Hold seat"
      />
      <OperationFormPanel
        title="Join waitlist"
        state={forms.joinWaitlist}
        fields={[learnerField, classField, modeField]}
        submitLabel="Join waitlist"
      />
      <OperationFormPanel
        title="Enroll from a held seat"
        description="Turns a held seat into an enrollment for the learner it is held for."
        state={forms.claimSeat}
        fields={[
          { key: "reservationId", label: "Held seat", kind: "record", required: true },
          modeField,
          ...offerFields,
        ]}
        submitLabel="Enroll"
      />
      <OperationFormPanel
        title="Release a held seat"
        description="The seat may go to the next person on the waitlist."
        state={forms.releaseSeat}
        fields={[{ key: "reservationId", label: "Held seat", kind: "record", required: true }]}
        submitLabel="Release seat"
      />
      <OperationFormPanel
        title="Withdraw from a class"
        state={forms.withdraw}
        fields={[{ key: "classEnrollmentId", label: "Class enrollment", kind: "record", required: true }]}
        submitLabel="Withdraw"
        destructive
      />
      <OperationFormPanel
        title="Move to another class"
        description="Moves a learner to another class with an open seat. Their history is kept."
        state={forms.transfer}
        fields={[
          { key: "classEnrollmentId", label: "Current class enrollment", kind: "record", required: true },
          { key: "targetClassId", label: "Move to class", kind: "record", required: true },
        ]}
        submitLabel="Move learner"
      />
      <OperationFormPanel
        title="Allow a repeat"
        description="Lets a learner take a class again."
        state={forms.authorizeRepeat}
        fields={[{ key: "priorClassEnrollmentId", label: "Earlier enrollment", kind: "record", required: true }]}
        submitLabel="Allow repeat"
      />
      <OperationFormPanel
        title="Open cohort"
        state={forms.openCohort}
        fields={[
          offeringField,
          { key: "code", label: "Cohort code", required: true },
          { key: "title", label: "Cohort title", required: true },
          { key: "capacity", label: "Capacity", kind: "number" },
        ]}
        submitLabel="Open cohort"
      />
      <OperationFormPanel
        title="Add a learner to a cohort"
        description="Adds an enrolled learner to a cohort. Enroll them in classes separately."
        state={forms.joinCohort}
        fields={[
          { key: "cohortId", label: "Cohort", kind: "record", required: true },
          { key: "enrollmentId", label: "Learner", kind: "record", required: true },
        ]}
        submitLabel="Add learner"
      />
      <OperationFormPanel
        title="Add a class to a cohort"
        state={forms.associateCohortClass}
        fields={[{ key: "cohortId", label: "Cohort", kind: "record", required: true }, classField]}
        submitLabel="Add class"
      />
    </Grid>
  );
}

const placementColumns: DirectoryColumn<EnrollmentPlacementRow>[] = [
  { id: "learner", title: "Learner", render: (row) => row.learner },
  {
    id: "class",
    title: "Class",
    render: (row) => <Link href={row.classPlacement.href}>{row.classPlacement.label}</Link>,
  },
  {
    id: "deployment",
    title: "Site program",
    render: (row) => <Link href={row.deployment.href}>{row.deployment.label}</Link>,
  },
  { id: "state", title: "Status", render: (row) => <StatusBadge>{row.state}</StatusBadge> },
  { id: "mode", title: "Credit type", render: (row) => row.mode },
];

export type EnrollmentOperationsPageProps = PageFrameOptions & {
  /** Defaults to "Admissions and enrollment". */
  title?: string;
  context: string;
  /** The queue workspace: metrics and one tab per queue. */
  state?: Projection<{
    metrics: readonly { label: string; value: string | number; hint?: string }[];
    views: readonly EnrollmentQueueView[];
  }>;
  selectedView?: View;
  onViewChange?: (id: View) => void;
  actions?: ReactNode;
  onRetry?: () => void;
  /** False when no authorized session is connected: the page explains that instead of showing the workspace. */
  connected?: boolean;
  /** Class enrollments. With it, the page shows them, the consent notice, `admissions` and `forms`. */
  placements?: EnrollmentPlacements;
  /** The application's admission review queue. */
  admissions?: ReactNode;
  forms?: EnrollmentCommandForms;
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

function EnrollmentPlacementWorkspace({
  placements,
  admissions,
  forms = {},
}: {
  placements: EnrollmentPlacements;
  admissions?: ReactNode;
  forms?: EnrollmentCommandForms;
}) {
  return (
    <QueryState state={placements.state} onRetry={placements.onRetry}>
      <Stack gap="relaxed">
        <Panel title="Class enrollments" description={placements.description}>
          <Stack>
            <DirectoryTable
              label="Class enrollments"
              caption="Each learner's classes, program and status."
              rows={placements.items}
              rowKey={(row) => row.id}
              columns={placementColumns}
              empty={
                <EmptyState
                  title="No class enrollments"
                  description="Admission decisions, held seats and waitlist places are not enrollments."
                />
              }
            />
            <Inline>
              <Button
                type="button"
                variant="secondary"
                disabled={!placements.onPreviousPage}
                onClick={placements.onPreviousPage}
              >
                Previous page
              </Button>
              <Typography>Page {placements.page}</Typography>
              <Button
                type="button"
                variant="secondary"
                disabled={!placements.onNextPage}
                onClick={placements.onNextPage}
              >
                Next page
              </Button>
            </Inline>
          </Stack>
        </Panel>
        <Notice tone="info">
          Only the learner or their guardian can give or withdraw consent. Staff cannot do it for them.
        </Notice>
        {admissions}
        <EnrollmentForms forms={forms} />
      </Stack>
    </QueryState>
  );
}

function Queue({ view }: { view: EnrollmentQueueView }) {
  if (view.state.kind !== "ready")
    return <QueryState {...queryProps(view.state, "Loading enrollment records…", false, view.onRetry)} />;
  const capacity = view.id === "capacity";
  const rows = view.state.data;
  return (
    <Stack>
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
        stickyHeader
        {...view.table}
        label={view.label}
        caption={rows.length + " records shown"}
        rows={rows}
        rowKey={(row) => row.id}
        columns={[
          {
            id: "identity",
            title: capacity ? "Class" : "Learner",
            sortable: true,
            render: (row) => (
              <EntityIdentity
                name={row.name}
                kind={capacity ? "class" : "person"}
                imageSrc={row.photoSrc}
                detail={row.reference}
                onOpen={row.reviewAllowed && view.onReview ? () => view.onReview?.(row.id) : undefined}
              />
            ),
          },
          {
            id: "program",
            title: "Site program",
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
                  align: "end" as const,
                  title: "Occupied",
                  sortable: true,
                  render: (row: EnrollmentQueueRow) => row.occupied ?? "—",
                },
                {
                  id: "held",
                  align: "end" as const,
                  title: "Held",
                  sortable: true,
                  render: (row: EnrollmentQueueRow) => row.held ?? "—",
                },
                {
                  id: "available",
                  align: "end" as const,
                  title: "Available",
                  sortable: true,
                  render: (row: EnrollmentQueueRow) => row.availability ?? "—",
                },
                {
                  id: "waiting",
                  align: "end" as const,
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
        rowLabel={(row) => row.name}
        pagination={view.pagination}
        empty={<EmptyState kind="matches" title={"No matching " + view.label.toLowerCase()} />}
      />
    </Stack>
  );
}
/** One cross-Class enrollment workspace. Application, consent, reservation,
 * placement and participation are separate caller-projected lifecycle facts. */
export function EnrollmentOperationsPage(props: EnrollmentOperationsPageProps) {
  const id = useId();
  const state = props.state;
  const connected = props.connected !== false;
  return (
    <PageFrame id={props.frameId ?? "main-content"} width="wide" aria-labelledby={id}>
      <PageHeader
        titleId={id}
        title={props.title ?? "Admissions and enrollment"}
        subtitle={props.context}
        actions={!state || state.kind === "ready" ? props.actions : undefined}
      />
      {!connected ? (
        <EmptyState title="Sign in to continue" description="Sign in with an account that can manage enrollment." />
      ) : (
        <>
          {state && (
            <QueryState {...queryProps(state, "Loading enrollment workspace…", false, props.onRetry)}>
              {state.kind === "ready" && (
                <Stack gap="relaxed" className="mt-[var(--space-section)]">
                  {!!state.data.metrics.length && (
                    <Grid columns={4}>
                      {state.data.metrics.map((metric) => (
                        <OperationalMetricCard key={metric.label} surface="plain" {...metric} />
                      ))}
                    </Grid>
                  )}
                  <ContentTabs
                    label="Enrollment operations"
                    selected={props.selectedView ?? state.data.views[0]?.id ?? "applications"}
                    onChange={(id) => {
                      const view = state.data.views.find((item) => item.id === id);
                      if (view) props.onViewChange?.(view.id);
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
          {props.placements && (
            <EnrollmentPlacementWorkspace
              placements={props.placements}
              admissions={props.admissions}
              forms={props.forms}
            />
          )}
        </>
      )}
      {state?.kind === "ready" && props.review && (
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

export type ClassRegistrationPageProps = PageFrameOptions & {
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
  /** Registration is attributed to the signed-in person: while another context is selected the page offers only the switch. */
  contextRequired?: OwnContextRequirement;
  /** The latest registration command (consent, enrollment, seat hold, waitlist, claim or release) as observed by the caller. */
  command?: PageCommandState;
  /** Offered when current consent is recorded; the page confirms before calling `onRevoke`. */
  consentRevocation?: { allowed: boolean; pending?: boolean; onRevoke: () => void };
};
/** Complete registration task. No seat, consent, entitlement or enrollment
 * success is inferred from a click. The route owns authority and readback. */
export function ClassRegistrationPage(props: ClassRegistrationPageProps) {
  const id = useId();
  const state = props.state;
  const [confirmingRevocation, setConfirmingRevocation] = useState(false);
  const revocation = props.consentRevocation;
  if (props.contextRequired)
    return (
      <PageFrame id={props.frameId ?? "main-content"} width="reading" aria-labelledby={id}>
        <PageHeader titleId={id} title="Switch to your own account" />
        <Stack gap="relaxed" className="mt-[var(--space-section)]">
          <OwnContextPanel requirement={props.contextRequired} />
        </Stack>
      </PageFrame>
    );
  return (
    <PageFrame id={props.frameId ?? "main-content"} width="wide" aria-labelledby={id}>
      {state.kind === "ready" ? (
        <RecordHeader
          presentation="profile"
          titleId={id}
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
      <QueryState {...queryProps(state, "Loading registration…", false, props.onRetry)}>
        {state.kind === "ready" && (
          <Stack gap="relaxed" className="mt-[var(--space-section)]">
            {props.notice}
            {props.command && <PageCommandNotice state={props.command} />}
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
                {state.data.consent && (
                  <Panel title="Registration consent">
                    <Stack>
                      {state.data.consent}
                      {revocation && (
                        <div>
                          <Button
                            type="button"
                            variant="secondary"
                            disabled={!revocation.allowed || revocation.pending}
                            loading={revocation.pending}
                            onClick={() => setConfirmingRevocation(true)}
                          >
                            Revoke consent
                          </Button>
                        </div>
                      )}
                    </Stack>
                  </Panel>
                )}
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
      {revocation && (
        <ActionDialog
          open={confirmingRevocation}
          title="Revoke this enrollment consent?"
          description="Your consent will be withdrawn. The original record is kept."
          confirmLabel="Revoke consent"
          destructive
          pending={revocation.pending}
          pendingLabel="Revoking"
          onConfirm={() => {
            setConfirmingRevocation(false);
            revocation.onRevoke();
          }}
          onClose={() => setConfirmingRevocation(false)}
        />
      )}
    </PageFrame>
  );
}
