import { useId, useState, type ComponentProps, type ReactNode } from "react";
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
/** One enrollment placement, with every reference and link already formatted by the caller. */
export type EnrollmentPlacementRow = {
  id: string;
  enrollment: string;
  /** The class placement reference and the class it opens. */
  classPlacement: { label: string; href: string };
  state: string;
  mode: string;
  deployment: { label: string; href: string };
};

/** Placement readback for the current actor scope, one cursor page at a time. */
export type EnrollmentPlacements = {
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
  [K in keyof EnrollmentCommandDrafts]?: OperationFormState<EnrollmentCommandDrafts[K]>;
};

const creditModes = [
  { value: "noncredit", label: "Noncredit" },
  { value: "credit", label: "Credit" },
  { value: "audit", label: "Audit" },
];
const learnerField = { key: "personId", label: "Learner", required: true } as const;
const classField = { key: "classId", label: "Class", required: true } as const;
const offeringField = { key: "deploymentId", label: "Program offering", required: true } as const;
const modeField = {
  key: "creditMode",
  label: "Participation mode",
  required: true,
  kind: "select",
  options: creditModes,
} as const;
const offerFields = [
  {
    key: "admissionOfferId",
    label: "Admission offer reference",
    description: "Only when enrolling from an accepted offer.",
  },
  {
    key: "repeatAuthorizationId",
    label: "Repeat authorization reference",
    description: "Only when the learner is repeating this class.",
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
        title="Enroll in Class"
        description="Uses the common credit/noncredit participation lifecycle."
        state={forms.enroll}
        fields={[learnerField, classField, modeField, ...offerFields]}
        submitLabel="Enroll"
      />
      <OperationFormPanel
        title="Hold a seat"
        description="The returned reservation is authoritative. No client timer is inferred."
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
        title="Claim held seat"
        description="Rechecks current consent, authority, replay state, and reservation state server-side."
        state={forms.claimSeat}
        fields={[
          { key: "reservationId", label: "Reservation ID", required: true },
          learnerField,
          modeField,
          ...offerFields,
        ]}
        submitLabel="Claim seat"
      />
      <OperationFormPanel
        title="Release held seat"
        description="Promotion, if any, comes only from the authoritative response."
        state={forms.releaseSeat}
        fields={[{ key: "reservationId", label: "Reservation ID", required: true }]}
        submitLabel="Release seat"
      />
      <OperationFormPanel
        title="Withdraw Class enrollment"
        state={forms.withdraw}
        fields={[{ key: "classEnrollmentId", label: "Class enrollment ID", required: true }]}
        submitLabel="Withdraw"
        destructive
      />
      <OperationFormPanel
        title="Transfer enrollment"
        description="Preserves source and destination lineage; the target must independently permit placement."
        state={forms.transfer}
        fields={[
          { key: "classEnrollmentId", label: "Source enrollment ID", required: true },
          { key: "targetClassId", label: "Move to class", required: true },
        ]}
        submitLabel="Transfer"
      />
      <OperationFormPanel
        title="Authorize repeat"
        description="Creates a distinct permitted attempt without duplicating the learner."
        state={forms.authorizeRepeat}
        fields={[{ key: "priorClassEnrollmentId", label: "Prior Class enrollment ID", required: true }]}
        submitLabel="Authorize repeat"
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
        title="Join cohort"
        description="Membership does not grant Class access or create participation unless the API does so."
        state={forms.joinCohort}
        fields={[
          { key: "cohortId", label: "Cohort ID", required: true },
          { key: "enrollmentId", label: "Enrollment ID", required: true },
        ]}
        submitLabel="Join cohort"
      />
      <OperationFormPanel
        title="Associate cohort Class"
        state={forms.associateCohortClass}
        fields={[{ key: "cohortId", label: "Cohort ID", required: true }, classField]}
        submitLabel="Associate Class"
      />
    </Grid>
  );
}

const placementColumns: DirectoryColumn<EnrollmentPlacementRow>[] = [
  { id: "enrollment", title: "Enrollment", render: (row) => <code>{row.enrollment}</code> },
  {
    id: "class",
    title: "Class placement",
    render: (row) => (
      <Link href={row.classPlacement.href}>
        <code>{row.classPlacement.label}</code>
      </Link>
    ),
  },
  { id: "state", title: "State", render: (row) => <StatusBadge>{row.state}</StatusBadge> },
  { id: "mode", title: "Mode", render: (row) => row.mode },
  {
    id: "deployment",
    title: "Deployment",
    render: (row) => (
      <Link href={row.deployment.href}>
        <code>{row.deployment.label}</code>
      </Link>
    ),
  },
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
  /** Placement readback. With it, the page shows placements, the consent notice, `admissions` and `forms`. */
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
        <Panel
          title="Enrollment placements"
          description="History and class placement readback for the current actor scope."
        >
          <Stack>
            <DirectoryTable
              label="Enrollment placements"
              caption="Enrollments and class placements."
              rows={placements.items}
              rowKey={(row) => row.id}
              columns={placementColumns}
              empty={
                <EmptyState
                  title="No enrollment placements"
                  description="A decision, seat hold, or waitlist entry is not an enrollment."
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
          Consent acceptance and revocation belong to the represented learner or their representative. Staff cannot give
          consent on their behalf.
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
        caption={rows.length + " authorized records shown"}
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
        <EmptyState
          title="Connect an authorized session"
          description="Enrollment projections and commands require a verified actor and scoped operation."
        />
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
        <PageHeader titleId={id} title="Choose your own context" />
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
          description="The revocation is persisted by the consent command. The original consent record remains in history."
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
