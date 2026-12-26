import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { DirectoryTable, type DirectoryColumn, type DirectorySort } from "./directory-table";
import { Notice } from "./notice";
import { OperationFormPanel, type OperationFormState } from "./operation-command-form";
import { PageSection } from "./page-section";
import { FilterBar } from "./filter-bar";
import { EmptyState } from "./empty-state";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { EntityIdentity } from "./record-list";
import { DashboardLayout, DashboardPanel } from "./dashboard-layout";
import { OperationalMetricCard } from "./metric-card-layout";
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";

export type RegistrarApplication = {
  id: string;
  name: string;
  photoSrc?: string;
  program: string;
  received: string;
  status: string;
  tone: StatusTone;
  openAllowed: boolean;
};

type RegistrarCommandCenterProps = PageFrameOptions & {
  metrics: readonly { label: string; value: number | string }[];
  metricsAction?: ReactNode;
  rows: readonly RegistrarApplication[];
  query: string;
  onQueryChange: (query: string) => void;
  filters?: ReactNode;
  sort?: DirectorySort;
  onSort?: (sort: DirectorySort) => void;
  onOpen?: (id: string) => void;
  onClear?: () => void;
  queueActions?: ReactNode;
  related?: ReactNode;
  overlays?: ReactNode;
  notice?: ReactNode;
  pagination?: ReactNode;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
};

/** Keys of the other presentation, absent from this one. */
type Absent<T> = { [K in keyof T]?: never };

/** One enrollment placement, with every reference and link already formatted by the caller. */
export type RegistrarPlacementRow = {
  id: string;
  classPlacement: { label: string; href: string };
  deployment: { label: string; href: string };
  enrollment: string;
  state: string;
  mode: string;
};

/** One academic student record. `records` is the application's links to the person's records. */
export type RegistrarStudentRow = {
  id: string;
  studentNumber: string;
  person: string;
  records?: ReactNode;
  status: string;
};

/** One issued transcript. `snapshot` is the application's rendering of the server-issued snapshot. */
export type RegistrarTranscriptRow = {
  id: string;
  issued: string;
  student: string;
  supersedes: string;
  snapshot?: ReactNode;
};

/** Whether a transcript can be issued from the loaded academic records. */
export type RegistrarIssuanceAvailability = "ready" | "incomplete" | "loading" | "error" | "unavailable";

/** The draft of each registrar command. Dates and times stay strings as typed. */
export type RegistrarCommandDrafts = {
  createYear: { name: string; startsOn: string; endsOn: string };
  createTerm: { academicYearId: string; name: string; startsOn: string; endsOn: string };
  createStudent: { personId: string; studentNumber: string };
  placeStudent: {
    studentRecordId: string;
    enrollmentId: string;
    academicYearId: string;
    gradeLevel: string;
    validFrom: string;
    validTo: string;
  };
  adoptGrade: { studentRecordId: string; outcomeId: string; termId: string; priorGradeId: string };
  awardCredit: { officialGradeId: string; credits: string; subject: string };
  checkEligibility: { studentRecordId: string; requirementId: string };
  /** `decision` is `approved`, `denied` or `deferred`. */
  recordGraduation: { studentRecordId: string; requirementId: string; decision: string; priorDecisionId: string };
};

/** The registrar commands the caller offers. The person choice is usually the application's search control. */
export type RegistrarCommandForms = {
  [K in Exclude<keyof RegistrarCommandDrafts, "checkEligibility">]?: OperationFormState<RegistrarCommandDrafts[K]>;
} & {
  /** `decision` is the server's answer to the last accepted check. */
  checkEligibility?: OperationFormState<RegistrarCommandDrafts["checkEligibility"]> & {
    decision?: { eligible: boolean; fulfilled: number; required: number };
  };
};

/** The student information system: placements, academic students, transcripts and registrar commands. */
export type RegistrarRecords = {
  links: { attendanceHref: string; servicesHref: string };
  /** No operation workspace is selected, so records and commands are unavailable. */
  operationMissing?: boolean;
  /** The records are narrowed to one learner; `clearHref` shows every loaded record. */
  learnerFilter?: { clearHref: string };
  placements: QueryViewState;
  placementItems: readonly RegistrarPlacementRow[];
  /** More placements exist beyond the bounded collection. */
  placementsIncomplete?: boolean;
  onRetryPlacements?: () => void;
  students: QueryViewState;
  studentItems: readonly RegistrarStudentRow[];
  onRetryStudents?: () => void;
  /** The application's admission review queue. */
  admissions?: ReactNode;
  /** The application's report card administration. */
  reportCards?: ReactNode;
  /** School operations supplied by the caller, shown after report cards and before transcripts. */
  schoolOperations?: ReactNode;
  fieldTripsHref?: string;
  enrichmentHref?: string;
  schoolYearHref?: string;
  courseChangesHref?: string;
  recordsTransferHref?: string;
  credentialDeliveryHref?: string;
  healthReviewHref?: string;
  diplomaHref?: string;
  transcripts: QueryViewState;
  transcriptItems: readonly RegistrarTranscriptRow[];
  onRetryTranscripts?: () => void;
  /** `form` is the application's transcript issuance, shown when availability is `ready`. */
  issuance: { availability: RegistrarIssuanceAvailability; form?: ReactNode };
  forms?: RegistrarCommandForms;
};

export type RegistrarDashboardPageProps =
  | (RegistrarCommandCenterProps & { records?: never })
  | (PageFrameOptions & Absent<Omit<RegistrarCommandCenterProps, "frameId">> & { records: RegistrarRecords });

const placementColumns: DirectoryColumn<RegistrarPlacementRow>[] = [
  {
    id: "class",
    title: "Class placement",
    render: (item) => <Link href={item.classPlacement.href}>{item.classPlacement.label}</Link>,
  },
  {
    id: "deployment",
    title: "Deployment",
    render: (item) => <Link href={item.deployment.href}>{item.deployment.label}</Link>,
  },
  { id: "enrollment", title: "Enrollment", render: (item) => item.enrollment },
  { id: "state", title: "State", render: (item) => item.state },
  { id: "mode", title: "Mode", render: (item) => item.mode },
];

const studentColumns: DirectoryColumn<RegistrarStudentRow>[] = [
  { id: "student-number", title: "Student number", render: (item) => item.studentNumber },
  {
    id: "person",
    title: "Person",
    render: (item) => (
      <Stack gap="compact">
        <Typography>{item.person}</Typography>
        {item.records}
      </Stack>
    ),
  },
  { id: "status", title: "Status", render: (item) => item.status },
];

const transcriptColumns: DirectoryColumn<RegistrarTranscriptRow>[] = [
  { id: "issued", title: "Issued", render: (item) => item.issued },
  { id: "student", title: "Academic student", render: (item) => item.student },
  { id: "revision", title: "Supersedes", render: (item) => item.supersedes },
  {
    id: "snapshot",
    title: "Snapshot",
    render: (item) =>
      item.snapshot ? (
        <details className="min-w-0">
          <summary className="min-h-11 cursor-pointer py-3">View server-issued snapshot</summary>
          {item.snapshot}
        </details>
      ) : null,
  },
];

const academicStudentField = { key: "studentRecordId", label: "Academic student ID", required: true } as const;
const requirementField = { key: "requirementId", label: "Requirement ID", required: true } as const;

function RegistrarForms({ forms }: { forms: RegistrarCommandForms }) {
  const decision = forms.checkEligibility?.command.kind === "accepted" ? forms.checkEligibility.decision : undefined;
  return (
    <Grid columns={2}>
      <OperationFormPanel
        title="Create academic year"
        state={forms.createYear}
        fields={[
          { key: "name", label: "Year name", required: true },
          { key: "startsOn", label: "Starts on (YYYY-MM-DD)", required: true },
          { key: "endsOn", label: "Ends on (YYYY-MM-DD)", required: true },
        ]}
        submitLabel="Create year"
      />
      <OperationFormPanel
        title="Create academic term"
        state={forms.createTerm}
        fields={[
          { key: "academicYearId", label: "Academic year ID", required: true },
          { key: "name", label: "Term name", required: true },
          { key: "startsOn", label: "Starts on (YYYY-MM-DD)", required: true },
          { key: "endsOn", label: "Ends on (YYYY-MM-DD)", required: true },
        ]}
        submitLabel="Create term"
      />
      <OperationFormPanel
        title="Create academic student"
        state={forms.createStudent}
        fields={[
          { key: "personId", label: "Person", required: true },
          { key: "studentNumber", label: "Student number", required: true },
        ]}
        submitLabel="Create record"
      />
      <OperationFormPanel
        title="Place academic student"
        state={forms.placeStudent}
        fields={[
          academicStudentField,
          { key: "enrollmentId", label: "Enrollment ID", required: true },
          { key: "academicYearId", label: "Academic year ID", required: true },
          { key: "gradeLevel", label: "Grade level", required: true },
          { key: "validFrom", label: "Valid from (ISO time)", required: true },
          { key: "validTo", label: "Valid to (ISO time)" },
        ]}
        submitLabel="Record placement"
      />
      <OperationFormPanel
        title="Adopt official grade"
        description="Uses a released outcome; it does not average assignments or promote a draft grade."
        state={forms.adoptGrade}
        fields={[
          academicStudentField,
          { key: "outcomeId", label: "Released outcome ID", required: true },
          { key: "termId", label: "Academic term ID" },
          { key: "priorGradeId", label: "Prior official grade ID" },
        ]}
        submitLabel="Adopt grade"
      />
      <OperationFormPanel
        title="Award academic credit"
        state={forms.awardCredit}
        fields={[
          { key: "officialGradeId", label: "Official grade ID", required: true },
          { key: "credits", label: "Credits", required: true },
          { key: "subject", label: "Subject", required: true },
        ]}
        submitLabel="Award credit"
      />
      <OperationFormPanel
        title="Check graduation eligibility"
        state={forms.checkEligibility}
        fields={[academicStudentField, requirementField]}
        submitLabel="Check server eligibility"
      >
        {decision ? (
          <Typography>
            Server decision: <strong>{decision.eligible ? "Eligible" : "Not eligible"}</strong>. {decision.fulfilled} of{" "}
            {decision.required} requirements fulfilled.
          </Typography>
        ) : null}
      </OperationFormPanel>
      <OperationFormPanel
        title="Record graduation decision"
        state={forms.recordGraduation}
        fields={[
          academicStudentField,
          requirementField,
          {
            key: "decision",
            label: "Decision",
            required: true,
            kind: "select",
            options: [
              { value: "approved", label: "Approved" },
              { value: "denied", label: "Denied" },
              { value: "deferred", label: "Deferred" },
            ],
          },
          { key: "priorDecisionId", label: "Prior decision ID" },
        ]}
        submitLabel="Record decision"
      />
    </Grid>
  );
}

function RegistrarIssuance({ issuance }: { issuance: RegistrarRecords["issuance"] }) {
  switch (issuance.availability) {
    case "incomplete":
      return (
        <Notice tone="attention">
          The returned academic records exceed the current search bound. Issuance selection is unavailable until a
          complete scoped search is supported.
        </Notice>
      );
    case "loading":
      return <Notice tone="info">Loading authorized academic records.</Notice>;
    case "error":
      return (
        <Notice tone="danger">
          Academic records could not be loaded. Retry the tables above before issuing a transcript.
        </Notice>
      );
    case "ready":
      return <>{issuance.form}</>;
    default:
      return null;
  }
}

function StudentInformationSystem({ records, frameId }: PageFrameOptions & { records: RegistrarRecords }) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Student information system"
        subtitle="Academic records, class participation, attendance and transcripts."
        actions={
          <Inline>
            <Button asChild variant="secondary">
              <a href={records.links.attendanceHref}>Attendance</a>
            </Button>
            <Button asChild variant="secondary">
              <a href={records.links.servicesHref}>Restricted services</a>
            </Button>
          </Inline>
        }
      />
      <Stack gap="relaxed">
        {records.operationMissing ? (
          <Notice tone="attention">Select an operation workspace before using registrar records or commands.</Notice>
        ) : null}
        <Notice tone="info">
          Credit and noncredit participation share the same class lifecycle. An academic student record and placement
          are not substitutes for program enrollment, and the browser never calculates official credit or graduation
          eligibility.
        </Notice>
        {records.learnerFilter ? (
          <Notice tone="info">
            Showing loaded academic students and issued transcripts for this learner.{" "}
            <Link href={records.learnerFilter.clearHref}>Show every loaded record</Link>
          </Notice>
        ) : null}
        <Grid columns={2}>
          <Panel
            title="Enrollment placements"
            description="Personal and guardian-authorized placements. This is not an operation-wide registrar roster."
          >
            <Stack>
              <DirectoryTable
                label="Enrollment placements"
                caption="Self and guardian placement history returned by the canonical enrollment API."
                rows={records.placementItems}
                columns={placementColumns}
                rowKey={(item) => item.id}
                state={records.placements}
                onRetry={records.onRetryPlacements}
                empty={
                  <EmptyState
                    title="No placement records"
                    description="Interest, applications, offers, and reservations are not enrollment placements."
                  />
                }
              />
              {records.placementsIncomplete ? (
                <Notice tone="attention">
                  More placements exist beyond the bounded collection. The displayed records are not the entire history.
                </Notice>
              ) : null}
            </Stack>
          </Panel>
          <Panel title="Academic students" description="Formal school records scoped to the selected operation.">
            <DirectoryTable
              label="Academic students"
              caption="Authorized academic student records; credit status is established elsewhere."
              rows={records.studentItems}
              columns={studentColumns}
              rowKey={(item) => item.id}
              state={records.students}
              onRetry={records.onRetryStudents}
              empty={<EmptyState title="No academic students" kind="records" />}
            />
          </Panel>
        </Grid>
        {records.admissions}
        {records.reportCards}
        {records.schoolOperations}
        {records.fieldTripsHref ||
        records.enrichmentHref ||
        records.schoolYearHref ||
        records.courseChangesHref ||
        records.recordsTransferHref ||
        records.credentialDeliveryHref ||
        records.healthReviewHref ||
        records.diplomaHref ? (
          <Inline>
            {records.fieldTripsHref ? <Link href={records.fieldTripsHref}>Field trips</Link> : null}
            {records.enrichmentHref ? <Link href={records.enrichmentHref}>Enrichment programs</Link> : null}
            {records.schoolYearHref ? <Link href={records.schoolYearHref}>School years</Link> : null}
            {records.courseChangesHref ? <Link href={records.courseChangesHref}>Course changes</Link> : null}
            {records.recordsTransferHref ? <Link href={records.recordsTransferHref}>Records transfer</Link> : null}
            {records.credentialDeliveryHref ? (
              <Link href={records.credentialDeliveryHref}>Credential delivery</Link>
            ) : null}
            {records.healthReviewHref ? <Link href={records.healthReviewHref}>Health review</Link> : null}
            {records.diplomaHref ? <Link href={records.diplomaHref}>Diplomas</Link> : null}
          </Inline>
        ) : null}
        <Panel
          title="Issued transcripts"
          description="Read-only snapshots returned by the API. Locally rendered content is not an issued credential or downloadable legal record."
        >
          <DirectoryTable
            label="Academic transcripts"
            caption="Immutable server-issued transcript snapshots and revision lineage."
            rows={records.transcriptItems}
            columns={transcriptColumns}
            rowKey={(item) => item.id}
            state={records.transcripts}
            onRetry={records.onRetryTranscripts}
            empty={<EmptyState title="No issued transcripts" kind="records" />}
          />
        </Panel>
        <Panel
          title="Issue academic transcript"
          description="Choose an authorized academic student and, for a correction, an existing issuance. The server determines whether coursework and issuer authority permit issuance."
        >
          <RegistrarIssuance issuance={records.issuance} />
        </Panel>
        {records.forms ? <RegistrarForms forms={records.forms} /> : null}
      </Stack>
    </PageFrame>
  );
}

/**
 * The registrar's home. With `records`, the student information system over placements, academic students,
 * transcripts and registrar commands; otherwise the enrollment command center.
 */
export function RegistrarDashboardPage(props: RegistrarDashboardPageProps) {
  if (props.records) return <StudentInformationSystem records={props.records} frameId={props.frameId} />;
  return <RegistrarCommandCenter {...props} />;
}

/** Application review, enrollment, academic placement and issuance are distinct owner facts. */
function RegistrarCommandCenter({
  metrics,
  metricsAction,
  rows,
  query,
  onQueryChange,
  filters,
  sort,
  onSort,
  onOpen,
  onClear,
  queueActions,
  related,
  overlays,
  notice,
  pagination,
  loading,
  error,
  onRetry,
  frameId = "registrar-overview",
}: RegistrarCommandCenterProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width="dashboard" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Registrar command center"
        subtitle="Enrollment records, document review and operational exceptions."
      />
      <QueryState {...pageQueryProps(loading, error, "Loading registrar workspace…", "record", onRetry)}>
        <DashboardLayout
          tasks={
            queueActions && (
              <DashboardPanel title="Enrollment tasks">
                <Stack gap="standard">{queueActions}</Stack>
              </DashboardPanel>
            )
          }
          primary={
            <Stack gap="relaxed">
              {notice}
              {!!metrics.length && (
                <DashboardPanel title="Enrollment intelligence" action={metricsAction}>
                  <Grid columns={4}>
                    {metrics.map((metric) => (
                      <OperationalMetricCard key={metric.label} surface="plain" {...metric} />
                    ))}
                  </Grid>
                </DashboardPanel>
              )}
              <PageSection title="Enrollment work queue" id="application-queue">
                <FilterBar
                  label="Applications"
                  searchLabel="Search applications"
                  query={query}
                  onQueryChange={onQueryChange}
                  filters={filters}
                />
                <DirectoryTable
                  density="compact"
                  label="Enrollment applications"
                  caption={rows.length + " matching applications"}
                  rows={rows}
                  rowKey={(row) => row.id}
                  rowLabel={(row) => row.name}
                  sort={sort}
                  onSort={onSort}
                  columns={[
                    {
                      id: "name",
                      title: "Applicant",
                      sortable: true,
                      render: (row) => (
                        <EntityIdentity name={row.name} kind="person" imageSrc={row.photoSrc} detail={row.id} />
                      ),
                    },
                    { id: "program", title: "Program", sortable: true, render: (row) => row.program },
                    { id: "received", title: "Received", render: (row) => row.received },
                    {
                      id: "status",
                      title: "Review status",
                      render: (row) => <StatusBadge tone={row.tone}>{row.status}</StatusBadge>,
                    },
                  ]}
                  rowActions={
                    onOpen
                      ? [
                          {
                            id: "open",
                            label: "Open",
                            allowed: (row) => row.openAllowed,
                            onClick: (row) => onOpen(row.id),
                          },
                        ]
                      : undefined
                  }
                  empty={
                    <EmptyState
                      kind="matches"
                      title="No matching applications"
                      actions={
                        onClear && (
                          <Button variant="outline" onClick={onClear}>
                            Clear filters
                          </Button>
                        )
                      }
                    />
                  }
                />
                {pagination}
              </PageSection>
              {related}
            </Stack>
          }
        />
        {overlays}
      </QueryState>
    </PageFrame>
  );
}
