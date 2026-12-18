import { useId, type ReactElement, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack, Surface } from "../ui/layout";
import { Link } from "../ui/link";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import {
  AdministrationCommandForm,
  type AdministrationFormField,
  type AdministrationFormState,
} from "./administration-command-form";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice } from "./page-command";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { PageSection } from "./page-section";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordList, RecordRow } from "./record-list";
import { RecordFacts } from "./record-layout";
import { Panel, StatusBadge } from "./workspace-panel";

function CareFrame({
  title,
  width,
  children,
  notice,
  frameId,
}: PageFrameOptions & {
  title: string;
  /** A learner's own request is a form; staff queues are collections. */
  width: "standard" | "wide";
  children: ReactNode;
  notice?: ReactNode;
}) {
  return (
    <PageFrame id={frameId} width={width}>
      <PageHeader title={title} />
      <Stack gap="relaxed">
        {notice}
        <Surface tone="panel" padding="standard">
          <Stack>{children}</Stack>
        </Surface>
      </Stack>
    </PageFrame>
  );
}

/** Standing guidance on every support and safety page: the application is never the emergency route. */
function SafetyGuidance() {
  return (
    <Notice tone="attention">
      If someone is in immediate danger or needs urgent medical assistance, seek real-world emergency help now. Follow
      the institution&apos;s approved safeguarding and reporting procedures. Do not wait for this application, a
      supervisor, or a case acknowledgment. An internal record is not an external report or a determination of
      wrongdoing.
    </Notice>
  );
}

/** One authorized support, health or safeguarding record. Labels are caller-formatted. */
export type StudentCareRecord = {
  id: string;
  /** Record kind, such as "Intervention / support plan". */
  typeLabel: string;
  stateLabel: string;
  /** The restricted case workspace, for staff who may open it. */
  caseHref?: string;
  /** Restricted details for staff. Omit for learner and family views. */
  details?: readonly { label: string; value: string }[];
};

/** The records the caller's authorization returned for one subject. */
export type StudentCareRecords = {
  state: QueryViewState;
  items: readonly StudentCareRecord[];
  onRetry?: () => void;
};

function CareRecordsPanel({ records, staff }: { records: StudentCareRecords; staff: boolean }) {
  return (
    <Panel title="Authorized support and care records">
      <Stack>
        {!staff && (
          <Typography as="p">
            Only authorized support and health record status is shown. Contact the designated staff member for
            information appropriate to share.
          </Typography>
        )}
        <QueryState
          state={records.state}
          onRetry={records.onRetry}
          empty={<EmptyState title="No visible records returned" />}
        >
          <RecordList label="Authorized records" presentation="plain">
            {records.items.map((record) => (
              <RecordRow
                key={record.id}
                title={record.typeLabel}
                status={<StatusBadge>{record.stateLabel}</StatusBadge>}
                actions={
                  record.caseHref ? (
                    <Link href={record.caseHref}>
                      Open restricted case<span className="sr-only">: {record.typeLabel}</span>
                    </Link>
                  ) : undefined
                }
              >
                {staff && record.details && (
                  <details className="min-w-0 text-sm">
                    <summary className="min-h-11 cursor-pointer py-3 text-muted-foreground">Restricted details</summary>
                    <RecordFacts items={record.details.map((item) => ({ label: item.label, value: item.value }))} />
                  </details>
                )}
              </RecordRow>
            ))}
          </RecordList>
        </QueryState>
      </Stack>
    </Panel>
  );
}

/** A command form whose fields the page declares. Values are strings the caller validates. */
type CareFieldSpec<D> = {
  key: keyof D & string;
  label: string;
  kind: "text" | "textarea" | "datetime" | "select" | "student";
  required?: boolean;
  description?: string;
  placeholder?: string;
  options?: readonly { value: string; label: string }[];
  /** Placeholder option for a select. */
  choose?: string;
};

/** The host's person picker control. It must use the `id` it is given, which the field label targets. */
export type StudentPickerElement = ReactElement<{ id?: string; required?: boolean }>;

/** Props a host person picker receives in place of the default person ID text field. */
export type StudentPickerControl = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  required: boolean;
};

function CareCommandForm<D extends Record<string, string>>({
  label,
  state,
  fields,
  submitLabel,
  destructive,
  result,
  renderStudentPicker,
}: {
  label: string;
  state: AdministrationFormState<D>;
  fields: readonly CareFieldSpec<D>[];
  submitLabel: string;
  destructive?: boolean;
  result?: ReactNode;
  renderStudentPicker?: (control: StudentPickerControl) => StudentPickerElement;
}) {
  const formId = useId();
  const pending = state.command.kind === "pending";
  const { draft, onDraftChange } = state;
  const ids: AdministrationFormField[] = fields.map((field) => ({
    key: field.key,
    label: field.label,
    id: formId + field.key,
  }));
  const set = (key: keyof D & string, value: string) => onDraftChange({ ...draft, [key]: value });
  return (
    <AdministrationCommandForm
      label={label}
      state={state}
      fields={ids}
      submitLabel={submitLabel}
      destructive={destructive}
      result={result}
    >
      {(error) =>
        fields.map((field) => {
          const id = formId + field.key;
          const value = draft[field.key] ?? "";
          if (field.kind === "student" && renderStudentPicker)
            return (
              <Field key={field.key} label={field.label} required={field.required} error={error(field.key)}>
                {renderStudentPicker({
                  id,
                  label: field.label,
                  value,
                  onChange: (next) => set(field.key, next),
                  disabled: pending,
                  required: !!field.required,
                })}
              </Field>
            );
          return (
            <Field
              key={field.key}
              label={field.label}
              required={field.required}
              description={field.description}
              error={error(field.key)}
            >
              {field.kind === "textarea" ? (
                <Textarea
                  id={id}
                  required={field.required}
                  disabled={pending}
                  placeholder={field.placeholder}
                  value={value}
                  onChange={(event) => set(field.key, event.target.value)}
                />
              ) : field.kind === "select" ? (
                <Select
                  id={id}
                  required={field.required}
                  disabled={pending}
                  value={value}
                  onChange={(event) => set(field.key, event.target.value)}
                >
                  <option value="">{field.choose ?? "Select"}</option>
                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              ) : (
                <Input
                  id={id}
                  type={field.kind === "datetime" ? "datetime-local" : "text"}
                  required={field.required}
                  disabled={pending}
                  value={value}
                  onChange={(event) => set(field.key, event.target.value)}
                />
              )}
            </Field>
          );
        })
      }
    </AdministrationCommandForm>
  );
}

export type PersonalStudentCarePageProps = PageFrameOptions & {
  /** The learning support request. The request panel shows when `status` and `onRequest` are supplied. */
  status?: "none" | "requested" | "reviewed";
  onRequest?: () => void;
  notice?: ReactNode;
  /**
   * Shows the support and wellbeing page for the learner themself or for a family member's dependent:
   * safety guidance, how to get help, safety reporting and authorized record status.
   */
  audience?: "learner" | "family";
  /** Return to My Learning or Family. */
  backHref?: string;
  /** Host safety-concern reporting, which owns its own submission and receipt. */
  safetyReport?: ReactNode;
  /** Record status for the selected learner. Omit when no authorized context and operation are selected. */
  records?: StudentCareRecords;
};

export function PersonalStudentCarePage({
  status,
  onRequest,
  notice,
  audience,
  backHref,
  safetyReport,
  records,
  frameId,
}: PersonalStudentCarePageProps) {
  const request = status && onRequest && (
    <>
      <RecordFacts
        label="Learning support"
        items={[
          {
            label: "Request status",
            value:
              status === "none" ? "Not requested" : status === "requested" ? "Awaiting review" : "Reviewed by staff",
          },
        ]}
      />
      <Button disabled={status !== "none"} onClick={onRequest}>
        Request learning support
      </Button>
    </>
  );
  if (!audience) {
    return (
      <CareFrame title="Student care" width="standard" notice={notice} frameId={frameId}>
        {request}
      </CareFrame>
    );
  }
  const family = audience === "family";
  return (
    <PageFrame id={frameId} width="standard">
      <PageHeader title="Support and wellbeing" />
      <Stack gap="relaxed">
        {backHref && (
          <Typography as="p">
            <Link href={backHref}>Back to {family ? "Family" : "My Learning"}</Link>
          </Typography>
        )}
        {notice}
        <SafetyGuidance />
        <Panel title="Get help">
          <Typography as="p">
            For bullying, harassment, a medical concern or learning difficulties, contact a trusted adult or the
            designated institutional support or safeguarding team. Digital submission below records a concern only when
            the server confirms receipt; it does not dispatch emergency assistance.
          </Typography>
        </Panel>
        {request && (
          <Surface tone="panel" padding="standard">
            <Stack>{request}</Stack>
          </Surface>
        )}
        {safetyReport}
        {records ? (
          <CareRecordsPanel records={records} staff={false} />
        ) : (
          <Notice tone="info">
            Select your authorized {family ? "dependent" : "personal"} context and operation to view available record
            status.
          </Notice>
        )}
      </Stack>
    </PageFrame>
  );
}

export type StudentSupportPlanDraft = { focus: string; goal: string; strategy: string; review: string };
export type StudentHealthEventDraft = { occurredAt: string; category: string; observation: string; action: string };
export type StudentConcernCaseDraft = {
  occurredAt: string;
  category: string;
  source: string;
  observation: string;
  action: string;
};

/** Staff record commands for one participant. Each shows only when the caller grants it. */
export type StudentCareCommands = {
  supportPlan?: AdministrationFormState<StudentSupportPlanDraft>;
  healthEvent?: AdministrationFormState<StudentHealthEventDraft>;
  safeguardingCase?: AdministrationFormState<StudentConcernCaseDraft>;
};

const observationField = {
  key: "observation",
  label: "Factual observations",
  kind: "textarea",
  required: true,
  description: "Distinguish direct observations, disclosures and reports from findings.",
} as const;

const supportPlanFields: readonly CareFieldSpec<StudentSupportPlanDraft>[] = [
  {
    key: "focus",
    label: "Intervention area",
    kind: "select",
    required: true,
    options: [
      { value: "academic", label: "Academic progress" },
      { value: "attendance", label: "Attendance / engagement" },
      { value: "wellbeing", label: "Wellbeing / general support" },
      { value: "accessibility", label: "Learning accessibility" },
      { value: "other", label: "Other" },
    ],
  },
  { key: "goal", label: "Support goal", kind: "textarea", required: true },
  { key: "strategy", label: "Planned intervention", kind: "textarea", required: true },
  { key: "review", label: "Proposed review date and time", kind: "datetime", required: true },
];

const healthEventFields: readonly CareFieldSpec<StudentHealthEventDraft>[] = [
  { key: "occurredAt", label: "Event date and time", kind: "datetime", required: true },
  {
    key: "category",
    label: "Medical event type",
    kind: "select",
    required: true,
    options: [
      { value: "illness", label: "Illness / symptoms" },
      { value: "injury", label: "Injury" },
      { value: "allergy", label: "Allergy concern" },
      { value: "other", label: "Other medical concern" },
    ],
  },
  observationField,
  { key: "action", label: "Action already taken", kind: "textarea", required: true },
];

const concernCaseFields: readonly CareFieldSpec<StudentConcernCaseDraft>[] = [
  { key: "occurredAt", label: "Observed or reported date and time", kind: "datetime", required: true },
  {
    key: "category",
    label: "Reported concern (not a finding)",
    kind: "select",
    required: true,
    options: [
      { value: "bullying", label: "Bullying / peer harm" },
      { value: "harassment", label: "Harassment / discrimination" },
      { value: "violence", label: "Threat / violence" },
      { value: "abuse_neglect", label: "Suspected abuse / neglect" },
      { value: "welfare", label: "Welfare / self-harm concern" },
      { value: "other", label: "Other / unsure" },
    ],
  },
  {
    key: "source",
    label: "Source of concern",
    kind: "select",
    required: true,
    options: [
      { value: "observed", label: "Direct observation" },
      { value: "disclosed", label: "Disclosure" },
      { value: "reported", label: "Third-party report" },
      { value: "unknown", label: "Other / unsure" },
    ],
  },
  observationField,
  { key: "action", label: "Immediate safety steps already taken", kind: "textarea", required: true },
];

const routineCareDescription =
  "Record only necessary facts. Do not include safeguarding allegations in routine support plans.";

/** One staff record command. Once accepted it shows its confirmation in place of the form. */
function CareCommandPanel<D extends Record<string, string>>({
  title,
  description,
  state,
  fields,
  submitLabel,
}: {
  title: string;
  description: string;
  state: AdministrationFormState<D>;
  fields: readonly CareFieldSpec<D>[];
  submitLabel: string;
}) {
  return (
    <Panel title={title} description={description}>
      {state.command.kind === "accepted" ? (
        <PageCommandNotice state={state.command} />
      ) : (
        <CareCommandForm label={title} state={state} fields={fields} submitLabel={submitLabel} />
      )}
    </Panel>
  );
}

export type StaffStudentCarePageProps = PageFrameOptions & {
  /** Return to the class roster or session the participant was opened from. */
  backHref: string;
  /**
   * Verifies the participant against the authorized roster. A ready state without `name` means the
   * person was not returned, which shows "Participant unavailable".
   */
  participant: { state: QueryViewState; name?: string; onRetry?: () => void };
  /** No operation is selected: commands and records cannot be scoped. */
  operationRequired?: boolean;
  /**
   * `report` shows `safetyReport`; `session-only` explains that a site-scoped concern is reported from
   * the session participant's workspace.
   */
  reporting?: "report" | "session-only";
  /** Host safety-concern reporting, which owns its own submission and receipt. */
  safetyReport?: ReactNode;
  commands?: StudentCareCommands;
  /** Records the caller may read. Omit when no record kind is readable. */
  records?: StudentCareRecords;
  notice?: ReactNode;
};

/** A staff member's support and safety workspace for one class or session participant. */
export function StaffStudentCarePage({
  backHref,
  participant,
  operationRequired = false,
  reporting = "report",
  safetyReport,
  commands = {},
  records,
  notice,
  frameId,
}: StaffStudentCarePageProps) {
  const anyCommand = !!(commands.supportPlan || commands.healthEvent || commands.safeguardingCase);
  const readyState: QueryViewState =
    participant.state.kind === "ready" && !participant.name ? { kind: "ready", isEmpty: true } : participant.state;
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Student support and safety" />
      <Stack gap="relaxed">
        <Typography as="p">
          <Link href={backHref}>Back to roster</Link>
        </Typography>
        {notice}
        <SafetyGuidance />
        <QueryState
          state={readyState}
          onRetry={participant.onRetry}
          empty={
            <EmptyState
              title="Participant unavailable"
              description="The selected person was not returned by the authorized roster."
            />
          }
        >
          {operationRequired ? (
            <Notice tone="info">Select an authorized operation first.</Notice>
          ) : (
            <PageSection title={participant.name ?? ""} gap="relaxed">
              {reporting === "session-only" ? (
                <Notice tone="info">
                  For a site-scoped concern, open the session participant&apos;s support and safety workspace.
                  Class-wide reporting requires an operation scope.
                </Notice>
              ) : (
                safetyReport
              )}
              {!anyCommand && (
                <Notice tone="info">
                  Observation submission does not confer medical, intervention or safeguarding case-management
                  authority.
                </Notice>
              )}
              {commands.supportPlan && (
                <CareCommandPanel
                  title="Intervention / support plan"
                  description={routineCareDescription}
                  state={commands.supportPlan}
                  fields={supportPlanFields}
                  submitLabel="Create support plan"
                />
              )}
              {commands.healthEvent && (
                <CareCommandPanel
                  title="Medical event / health visit"
                  description={routineCareDescription}
                  state={commands.healthEvent}
                  fields={healthEventFields}
                  submitLabel="Record medical event"
                />
              )}
              {commands.safeguardingCase && (
                <CareCommandPanel
                  title="Restricted safeguarding case"
                  description="Only designated case owners may open a case. This does not dispatch or confirm an outside report."
                  state={commands.safeguardingCase}
                  fields={concernCaseFields}
                  submitLabel="Open restricted case"
                />
              )}
              {records && <CareRecordsPanel records={records} staff />}
            </PageSection>
          )}
        </QueryState>
      </Stack>
    </PageFrame>
  );
}

/** The records one restricted lookup returned. Labels are caller-formatted. */
export type RestrictedRecordLookup = {
  /** The subject, as shown in the count line. */
  subjectLabel: string;
  records: readonly {
    id: string;
    typeLabel: string;
    stateLabel: string;
    caseHref?: string;
    details: readonly { label: string; value: string }[];
  }[];
};

/** Restricted student-service commands. Each shows only when the caller grants it. */
export type StudentServicesCommands = {
  /** Read restricted records for one subject. */
  recordLookup?: AdministrationFormState<{ personId: string }> & { result?: RestrictedRecordLookup };
  supportPlan?: AdministrationFormState<{ personId: string; goals: string }> & { receipt?: ReactNode };
  healthVisit?: AdministrationFormState<{ personId: string; occurredAt: string; details: string }> & {
    receipt?: ReactNode;
  };
  custodyHold?: AdministrationFormState<{ personId: string; reason: string; validFrom: string; validTo: string }> & {
    receipt?: ReactNode;
  };
  safeguardingCase?: AdministrationFormState<{ personId: string; details: string }> & { receipt?: ReactNode };
  pickupDecision?: AdministrationFormState<{ presenceId: string; collectorId: string }> & { receipt?: ReactNode };
};

export type StudentServicesPageProps = PageFrameOptions & {
  /** The practice support queue. It shows when `learner`, `status` and `onReview` are supplied. */
  learner?: string;
  status?: PersonalStudentCarePageProps["status"];
  onReview?: () => void;
  notice?: ReactNode;
  /**
   * `unavailable`: the selected workspace has no student-service authority. `operational`: the
   * restricted record commands in `commands`.
   */
  access?: "operational" | "unavailable";
  /** The safeguarding intake queue, for case owners. */
  safeguardingHref?: string;
  commands?: StudentServicesCommands;
  /** Host person search for the Student fields. Without it they are person ID text fields. */
  renderStudentPicker?: (control: StudentPickerControl) => StudentPickerElement;
};

function RecordLookupResult({ result }: { result: RestrictedRecordLookup }) {
  if (result.records.length === 0)
    return <Typography as="p">No restricted records were authorized for this subject.</Typography>;
  return (
    <Stack>
      <Typography as="p">
        <strong>{result.records.length}</strong> authorized record{result.records.length === 1 ? "" : "s"} for{" "}
        {result.subjectLabel}.
      </Typography>
      <RecordList label="Authorized restricted records" presentation="plain">
        {result.records.map((record) => (
          <RecordRow
            key={record.id}
            title={record.stateLabel}
            detail={<code>{record.id}</code>}
            status={<StatusBadge>{record.typeLabel}</StatusBadge>}
            actions={
              record.caseHref ? (
                <Link href={record.caseHref}>
                  Open restricted case<span className="sr-only">: {record.id}</span>
                </Link>
              ) : undefined
            }
          >
            <details className="min-w-0 text-sm">
              <summary className="min-h-11 cursor-pointer py-3 text-muted-foreground">Authorized details</summary>
              <RecordFacts items={record.details.map((item) => ({ label: item.label, value: item.value }))} />
            </details>
          </RecordRow>
        ))}
      </RecordList>
    </Stack>
  );
}

const student = { key: "personId", label: "Student", kind: "student", required: true } as const;

export function StudentServicesPage({
  learner,
  status,
  onReview,
  notice,
  access,
  safeguardingHref,
  commands = {},
  renderStudentPicker,
  frameId,
}: StudentServicesPageProps) {
  const queue = learner !== undefined && status && onReview && (
    <>
      <RecordFacts
        label="Support queue"
        items={[
          { label: "Learner", value: learner },
          { label: "Open requests", value: status === "requested" ? "1" : "0" },
          { label: "Reviewed requests", value: status === "reviewed" ? "1" : "0" },
        ]}
      />
      <Button disabled={status !== "requested"} onClick={onReview}>
        Mark support request reviewed
      </Button>
    </>
  );
  if (!access) {
    return (
      <CareFrame title="Student services" width="wide" notice={notice} frameId={frameId}>
        {queue}
      </CareFrame>
    );
  }
  if (access === "unavailable") {
    return (
      <PageFrame id={frameId} width="wide">
        <PageHeader title="Restricted student services" />
        <Notice tone="info">Select an operation with explicit student-service authority.</Notice>
      </PageFrame>
    );
  }
  const picker = renderStudentPicker;
  const { recordLookup, supportPlan, healthVisit, custodyHold, safeguardingCase, pickupDecision } = commands;
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Support and safety records"
        subtitle="Purpose-specific, subject-scoped commands and reads for the selected operation."
      />
      <Stack gap="relaxed">
        {safeguardingHref && (
          <Inline>
            <Link href={safeguardingHref}>Safeguarding intake queue</Link>
          </Inline>
        )}
        {notice}
        <Notice tone="attention">
          This page never performs an emergency clearance, legal determination, medical assessment, or automatic pickup
          authorization. If required safety evidence is unavailable or denied, the workflow remains blocked and the
          institution&apos;s approved non-app emergency process applies.
        </Notice>
        <Notice tone="info">
          Health visits, custody holds, pickup decisions, safeguarding cases, and support plans are distinct records. A
          teacher, registrar, guardian relationship, or notification does not imply access to any of them.
        </Notice>
        {queue && (
          <Surface tone="panel" padding="standard">
            <Stack>{queue}</Stack>
          </Surface>
        )}
        {recordLookup && (
          <Panel
            title="Read restricted records for one subject"
            description="The API returns only fields authorized for the exact actor, represented subject, operation, and purpose."
          >
            <CareCommandForm
              label="Read restricted records"
              state={recordLookup}
              fields={[student]}
              submitLabel="Read authorized records"
              renderStudentPicker={picker}
              result={recordLookup.result && <RecordLookupResult result={recordLookup.result} />}
            />
          </Panel>
        )}
        {supportPlan && (
          <Panel title="Create student support plan">
            <CareCommandForm
              label="Create student support plan"
              state={supportPlan}
              fields={[student, { key: "goals", label: "Goals (JSON object)", kind: "textarea", required: true }]}
              submitLabel="Create support plan"
              renderStudentPicker={picker}
              result={supportPlan.receipt}
            />
          </Panel>
        )}
        {healthVisit && (
          <Panel title="Record health visit">
            <CareCommandForm
              label="Record health visit"
              state={healthVisit}
              fields={[
                student,
                { key: "occurredAt", label: "Occurred at (ISO time)", kind: "text", required: true },
                { key: "details", label: "Health visit details (JSON object)", kind: "textarea", required: true },
              ]}
              submitLabel="Record health visit"
              renderStudentPicker={picker}
              result={healthVisit.receipt}
            />
          </Panel>
        )}
        {custodyHold && (
          <Panel title="Record custody hold">
            <CareCommandForm
              label="Record custody hold"
              state={custodyHold}
              fields={[
                student,
                { key: "reason", label: "Restricted reason", kind: "textarea", required: true },
                { key: "validFrom", label: "Valid from (ISO time)", kind: "text", required: true },
                { key: "validTo", label: "Valid to (ISO time)", kind: "text" },
              ]}
              submitLabel="Record custody hold"
              destructive
              renderStudentPicker={picker}
              result={custodyHold.receipt}
            />
          </Panel>
        )}
        {safeguardingCase && (
          <Panel title="Open safeguarding case">
            <CareCommandForm
              label="Open safeguarding case"
              state={safeguardingCase}
              fields={[
                student,
                { key: "details", label: "Restricted case details (JSON object)", kind: "textarea", required: true },
              ]}
              submitLabel="Open safeguarding case"
              destructive
              renderStudentPicker={picker}
              result={safeguardingCase.receipt}
            />
          </Panel>
        )}
        {pickupDecision && (
          <Panel
            title="Record pickup decision"
            description="The server rechecks current authority. This action is not an automated custody or identity clearance."
          >
            <CareCommandForm
              label="Record pickup decision"
              state={pickupDecision}
              fields={[
                { key: "presenceId", label: "Presence ID", kind: "text", required: true },
                { key: "collectorId", label: "Collector person ID", kind: "text", required: true },
              ]}
              submitLabel="Evaluate pickup"
              destructive
              result={pickupDecision.receipt}
            />
          </Panel>
        )}
      </Stack>
    </PageFrame>
  );
}

/** A received safety concern, as formatted by the caller. Missing values read "Not supplied". */
export type SafeguardingObservation = {
  received: string;
  category: string;
  source: string;
  observedAt: string;
  observation: string;
  actionTaken: string;
};

function ObservationFacts({ observation }: { observation: SafeguardingObservation }) {
  return (
    <RecordFacts
      columns={1}
      items={[
        { label: "Received", value: observation.received },
        { label: "Reported category", value: observation.category },
        { label: "Source", value: observation.source },
        { label: "Observed or reported time", value: observation.observedAt },
        { label: "Factual account", value: observation.observation },
        { label: "Safety steps already taken", value: observation.actionTaken },
      ]}
    />
  );
}

/** Untriaged safety concerns for the operation. */
export type SafeguardingIntakeQueue = {
  state: QueryViewState;
  items: readonly {
    id: string;
    observation: SafeguardingObservation;
    /** Accepting the concern opens a case. Omit when the report has no verified subject. */
    triage?: AdministrationFormState<{ reason: string }>;
  }[];
  onRetry?: () => void;
  paging?: { hasPrevious: boolean; hasNext: boolean; onPrevious: () => void; onNext: () => void; busy?: boolean };
};

/** One restricted safeguarding case. */
export type SafeguardingCaseView = {
  /** Verifies the current case grant. A ready, empty state shows "Case unavailable". */
  state: QueryViewState;
  onRetry?: () => void;
  stateLabel?: string;
  /** The next case state the owner may record, such as "triaged". */
  transition?: { nextStateLabel: string; form: AdministrationFormState<{ reason: string }> };
  observations?: {
    state: QueryViewState;
    items: readonly (SafeguardingObservation & { id: string })[];
    onRetry?: () => void;
    /** More linked intake exists than is shown. */
    bounded?: boolean;
  };
};

export type SafeguardingWorkspacePageProps = PageFrameOptions & {
  /** The practice checklist review. It shows when `checklist` and `onReview` are supplied. */
  checklist?: string;
  reviewed?: boolean;
  canReview?: boolean;
  onReview?: () => void;
  notice?: ReactNode;
  /**
   * `restricted`: the person has no operation-level safeguarding workspace in their own context.
   * `authorized`: show `caseRecord` when supplied, otherwise `intake`.
   */
  access?: "authorized" | "restricted";
  studentServicesHref?: string;
  /** Shown beside the student services link while a case is open. */
  intakeHref?: string;
  intake?: SafeguardingIntakeQueue;
  caseRecord?: SafeguardingCaseView;
};

function IntakeQueue({ intake }: { intake: SafeguardingIntakeQueue }) {
  return (
    <Stack>
      <QueryState
        state={intake.state}
        onRetry={intake.onRetry}
        empty={<EmptyState title="No untriaged reports on this page" />}
      >
        <Stack>
          {intake.items.map((item, index) => (
            // Numbered so each concern is a distinct named region.
            <Panel key={item.id} title={"Received concern " + (index + 1)}>
              <Stack>
                <ObservationFacts observation={item.observation} />
                {item.triage ? (
                  <CareCommandForm
                    label="Triage received concern"
                    state={item.triage}
                    fields={[{ key: "reason", label: "Triage rationale", kind: "textarea", required: true }]}
                    submitLabel="Accept case for review"
                  />
                ) : (
                  <Notice tone="attention">
                    This report has no verified subject reference. Use the designated restricted review procedure.
                  </Notice>
                )}
              </Stack>
            </Panel>
          ))}
        </Stack>
      </QueryState>
      {intake.paging && (
        <Inline>
          <Button
            type="button"
            variant="outline"
            disabled={intake.paging.busy || !intake.paging.hasPrevious}
            onClick={intake.paging.onPrevious}
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={intake.paging.busy || !intake.paging.hasNext}
            onClick={intake.paging.onNext}
          >
            Next
          </Button>
        </Inline>
      )}
    </Stack>
  );
}

function CaseWorkspace({ view }: { view: SafeguardingCaseView }) {
  const observations = view.observations;
  return (
    <QueryState state={view.state} onRetry={view.onRetry} empty={<EmptyState title="Case unavailable" />}>
      <Stack gap="relaxed">
        <Panel title="Case state">
          <Stack>
            <Typography as="p">{view.stateLabel}</Typography>
            {view.transition && (
              <CareCommandForm
                label="Record case decision"
                state={view.transition.form}
                fields={[
                  { key: "reason", label: "Document the decision and follow-up", kind: "textarea", required: true },
                ]}
                submitLabel={"Advance to " + view.transition.nextStateLabel}
              />
            )}
            <Typography as="p">
              A state change records the case owner&apos;s decision. It is not confirmation of a finding or an outside
              report.
            </Typography>
          </Stack>
        </Panel>
        {observations && (
          <Panel title="Restricted original observations">
            <QueryState
              state={observations.state}
              onRetry={observations.onRetry}
              empty={<EmptyState title="No linked intake returned" />}
            >
              <Stack>
                {observations.items.map((item) => (
                  <ObservationFacts key={item.id} observation={item} />
                ))}
                {observations.bounded && (
                  <Notice tone="attention">More linked intake exists. This is a bounded view.</Notice>
                )}
              </Stack>
            </QueryState>
          </Panel>
        )}
      </Stack>
    </QueryState>
  );
}

export function SafeguardingWorkspacePage({
  checklist,
  reviewed = false,
  canReview = false,
  onReview,
  notice,
  access,
  studentServicesHref,
  intakeHref,
  intake,
  caseRecord,
  frameId,
}: SafeguardingWorkspacePageProps) {
  const checklistReview =
    checklist !== undefined &&
    onReview &&
    (!canReview ? (
      <Notice>Restricted staff review is unavailable.</Notice>
    ) : (
      <>
        <RecordFacts
          label="Restricted staff review"
          items={[
            { label: "Checklist", value: checklist },
            { label: "Review status", value: reviewed ? "Reviewed" : "Pending" },
          ]}
        />
        <Button disabled={reviewed} onClick={onReview}>
          Record checklist review
        </Button>
      </>
    ));
  if (!access) {
    return (
      <CareFrame title="Safeguarding" width="wide" notice={notice} frameId={frameId}>
        {checklistReview}
      </CareFrame>
    );
  }
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Safeguarding" />
      <Stack gap="relaxed">
        {(studentServicesHref || (caseRecord && intakeHref)) && (
          <Inline>
            {studentServicesHref && <Link href={studentServicesHref}>Student services</Link>}
            {caseRecord && intakeHref && <Link href={intakeHref}>Intake queue</Link>}
          </Inline>
        )}
        {notice}
        <Notice tone="attention">
          Do not delay emergency help or required reporting while using this application. Keep confidential information
          within the authorized safeguarding process.
        </Notice>
        {checklistReview && (
          <Surface tone="panel" padding="standard">
            <Stack>{checklistReview}</Stack>
          </Surface>
        )}
        {access === "restricted" ? (
          <Notice tone="info">
            An authorized operation-level safeguarding workspace in your own account context is required.
          </Notice>
        ) : caseRecord ? (
          <CaseWorkspace view={caseRecord} />
        ) : (
          intake && <IntakeQueue intake={intake} />
        )}
      </Stack>
    </PageFrame>
  );
}
