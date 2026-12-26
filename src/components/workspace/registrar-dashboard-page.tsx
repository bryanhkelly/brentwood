import { statusText } from "../../lib/status-vocabulary";
import type { WithRecordChoices } from "./record-choice";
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

/** The draft of each registrar command. Dates are `YYYY-MM-DD`; `validFrom` and `validTo` are local `datetime-local` values. */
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
  [K in Exclude<keyof RegistrarCommandDrafts, "checkEligibility">]?: K extends keyof RegistrarRecordFields
    ? WithRecordChoices<OperationFormState<RegistrarCommandDrafts[K]>, RegistrarRecordFields[K]>
    : OperationFormState<RegistrarCommandDrafts[K]>;
} & {
  /** `decision` is the server's answer to the last accepted check. */
  checkEligibility?: WithRecordChoices<
    OperationFormState<RegistrarCommandDrafts["checkEligibility"]>,
    "studentRecordId" | "requirementId"
  > & {
    decision?: { eligible: boolean; fulfilled: number; required: number };
  };
};

/** Fields whose records the caller must list. Other record fields are left out when there is nothing to choose. */
type RegistrarRecordFields = {
  createTerm: "academicYearId";
  placeStudent: "studentRecordId" | "enrollmentId" | "academicYearId";
  adoptGrade: "studentRecordId" | "outcomeId";
  awardCredit: "officialGradeId";
  recordGraduation: "studentRecordId" | "requirementId";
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
    title: "Site program",
    render: (item) => <Link href={item.deployment.href}>{item.deployment.label}</Link>,
  },
  { id: "enrollment", title: "Enrollment", render: (item) => item.enrollment },
  { id: "state", title: "Status", render: (item) => <StatusBadge>{item.state}</StatusBadge> },
  { id: "mode", title: "Credit type", render: (item) => statusText(item.mode) },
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
  { id: "status", title: "Status", render: (item) => <StatusBadge>{item.status}</StatusBadge> },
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
          <summary className="min-h-11 cursor-pointer py-3">View transcript</summary>
          {item.snapshot}
        </details>
      ) : null,
  },
];

const academicStudentField = { key: "studentRecordId", label: "Student", kind: "record", required: true } as const;
const requirementField = {
  key: "requirementId",
  label: "Graduation requirement",
  kind: "record",
  required: true,
} as const;

function RegistrarForms({ forms }: { forms: RegistrarCommandForms }) {
  const decision = forms.checkEligibility?.command.kind === "accepted" ? forms.checkEligibility.decision : undefined;
  return (
    <Grid columns={2}>
      <OperationFormPanel
        title="Add a school year"
        state={forms.createYear}
        fields={[
          { key: "name", label: "Year name", required: true },
          { key: "startsOn", label: "Starts on", kind: "date", required: true },
          { key: "endsOn", label: "Ends on", kind: "date", required: true },
        ]}
        submitLabel="Add year"
      />
      <OperationFormPanel
        title="Add a term"
        state={forms.createTerm}
        fields={[
          { key: "academicYearId", label: "School year", kind: "record", required: true },
          { key: "name", label: "Term name", required: true },
          { key: "startsOn", label: "Starts on", kind: "date", required: true },
          { key: "endsOn", label: "Ends on", kind: "date", required: true },
        ]}
        submitLabel="Add term"
      />
      <OperationFormPanel
        title="Add a student record"
        state={forms.createStudent}
        fields={[
          { key: "personId", label: "Person", kind: "record", required: true },
          { key: "studentNumber", label: "Student number", required: true },
        ]}
        submitLabel="Add record"
      />
      <OperationFormPanel
        title="Place a student in a grade"
        state={forms.placeStudent}
        fields={[
          academicStudentField,
          { key: "enrollmentId", label: "Enrollment", kind: "record", required: true },
          { key: "academicYearId", label: "School year", kind: "record", required: true },
          { key: "gradeLevel", label: "Grade level", required: true },
          { key: "validFrom", label: "Starts", kind: "datetime-local", required: true },
          { key: "validTo", label: "Ends", kind: "datetime-local" },
        ]}
        submitLabel="Record placement"
      />
      <OperationFormPanel
        title="Make a grade official"
        description="Make a released grade official."
        state={forms.adoptGrade}
        fields={[
          academicStudentField,
          { key: "outcomeId", label: "Released grade", kind: "record", required: true },
          { key: "termId", label: "Term", kind: "record" },
          { key: "priorGradeId", label: "Official grade it replaces", kind: "record" },
        ]}
        submitLabel="Make official"
      />
      <OperationFormPanel
        title="Award academic credit"
        state={forms.awardCredit}
        fields={[
          { key: "officialGradeId", label: "Official grade", kind: "record", required: true },
          { key: "credits", label: "Credits", required: true },
          { key: "subject", label: "Subject", required: true },
        ]}
        submitLabel="Award credit"
      />
      <OperationFormPanel
        title="Check if a student can graduate"
        state={forms.checkEligibility}
        fields={[academicStudentField, requirementField]}
        submitLabel="Check eligibility"
      >
        {decision ? (
          <Typography>
            Result: <strong>{decision.eligible ? "Eligible" : "Not eligible"}</strong>. {decision.fulfilled} of{" "}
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
          { key: "priorDecisionId", label: "Earlier decision it replaces", kind: "record" },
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
          There are too many student records to list here, so transcripts cannot be issued from this page yet.
        </Notice>
      );
    case "loading":
      return <Notice tone="info">Loading student records.</Notice>;
    case "error":
      return (
        <Notice tone="danger">
          Student records could not be loaded. Try again above before you issue a transcript.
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
        {records.operationMissing ? <Notice tone="attention">Choose a workspace to see student records.</Notice> : null}
        <Notice tone="info">A student record does not enroll someone in a program. Enroll them separately.</Notice>
        {records.learnerFilter ? (
          <Notice tone="info">
            Showing loaded academic students and issued transcripts for this learner.{" "}
            <Link href={records.learnerFilter.clearHref}>Show every loaded record</Link>
          </Notice>
        ) : null}
        <Grid columns={2}>
          <Panel
            title="Enrollment placements"
            description="Your classes and your children's classes. This is not the full school roster."
          >
            <Stack>
              <DirectoryTable
                label="Enrollment placements"
                caption="Classes for you and your children."
                rows={records.placementItems}
                columns={placementColumns}
                rowKey={(item) => item.id}
                state={records.placements}
                onRetry={records.onRetryPlacements}
                empty={
                  <EmptyState
                    title="No placement records"
                    description="Applications, offers and held seats are not listed here."
                  />
                }
              />
              {records.placementsIncomplete ? (
                <Notice tone="attention">There are more classes than are shown here.</Notice>
              ) : null}
            </Stack>
          </Panel>
          <Panel title="Academic students" description="Student records for this workspace.">
            <DirectoryTable
              label="Academic students"
              caption="Student records you can see."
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
        <Panel title="Issued transcripts" description="Issued transcripts. This page is not a certified copy.">
          <DirectoryTable
            label="Academic transcripts"
            caption="Issued transcripts and corrections."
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
          description="Choose a student. To correct a transcript, also choose the one it replaces."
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
        title="Registrar home"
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
                <DashboardPanel title="Enrollment progress" action={metricsAction}>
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
