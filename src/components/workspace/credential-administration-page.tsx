import { useId, type ReactNode } from "react";
import { Field, FieldError } from "../ui/field";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { AdministrationCommandForm, type AdministrationFormState } from "./administration-command-form";
import { CheckboxField } from "./checkbox-field";
import { DirectoryTable, type DirectoryColumn } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { Panel, StatusBadge } from "./workspace-panel";

export type { AdministrationFormState } from "./administration-command-form";

/** What the person is doing on the page. Each mode shows its own commands. */
export type CredentialResponsibilityMode = "author" | "approve" | "issue" | "revoke";

export type CredentialOption = { value: string; label: string };

/** One credential definition version, already formatted by the caller. */
export type CredentialDefinitionRow = {
  id: string;
  title: string;
  /** "Badge" or "Certificate". */
  type: string;
  /** For example "3 completed Classes", "120 verified minutes" or "Class completion". */
  evidence: string;
  revision: string;
  state: string;
  /** What the version states, for the approver to read: skills, signatory and when it ends. */
  statement?: string;
};

/** One learner award, already formatted by the caller. */
export type CredentialIssuanceRow = {
  id: string;
  learner: string;
  title: string;
  /** Issue date, or "Not recorded". */
  issued: string;
  /** "Issued", "Replaced" or "Revoked". */
  history: string;
};

export type CredentialDefinitionKind = "completion_certificate" | "digital_badge";
export type CredentialEvidenceSource = "program_completion" | "verified_activity_time";

/**
 * A new definition draft. `requiredClassIds`, `source` and `minutes` apply to program deployments only.
 * Numbers are the typed text; the caller parses and validates them.
 */
export type CredentialDefinitionDraft = {
  definitionId: string;
  title: string;
  kind: CredentialDefinitionKind | "";
  revision: string;
  requiredClassIds: readonly string[];
  source: CredentialEvidenceSource | "";
  minutes: string;
  /** What the learner did or can do. Anyone who checks the credential reads it. */
  summary: string;
  /** How it is earned. */
  criteria: string;
  /** Skills separated by commas. */
  skills: string;
  /** When each award ends: never, some months after it is issued, or on one date. */
  ends: "" | "months" | "date";
  validMonths: string;
  expiresOn: string;
  signatoryName: string;
  signatoryTitle: string;
};

export type CredentialVersionChoiceDraft = { versionId: string };
export type CredentialIssueDraft = { versionId: string; eligibleId: string; priorIssuanceId: string };
export type CredentialRevocationDraft = { issuanceId: string; reason: string };

export type CredentialAdministrationPageProps = {
  frameId?: string;
  /** A class's credentials or a program deployment's credentials. */
  kind: "class" | "deployment";
  backHref: string;
  /**
   * False when there is no authorized organization or operation workspace with credential
   * responsibility for this record. The page then explains that instead of showing commands.
   */
  authorized: boolean;
  responsibilities: readonly { value: CredentialResponsibilityMode; label: string }[];
  responsibility?: CredentialResponsibilityMode;
  onResponsibilityChange: (responsibility: CredentialResponsibilityMode) => void;
  definitions: QueryViewState;
  definitionItems: readonly CredentialDefinitionRow[];
  /** More versions may exist than were loaded. */
  definitionsIncomplete?: boolean;
  onRetryDefinitions?: () => void;
  /** Authoring. Deployments also pass the classes a program credential can require. */
  draftForm?: AdministrationFormState<CredentialDefinitionDraft> & {
    /** The latest revision of each existing definition, to draft its next revision. */
    existingDefinitions: readonly CredentialOption[];
    classes?: {
      state: QueryViewState;
      options: readonly CredentialOption[];
      incomplete?: boolean;
      onRetry?: () => void;
    };
  };
  /** Approval: drafts by other authors. */
  publishForm?: AdministrationFormState<CredentialVersionChoiceDraft> & { options: readonly CredentialOption[] };
  /** Approval: published versions by other authors. */
  retireForm?: AdministrationFormState<CredentialVersionChoiceDraft> & { options: readonly CredentialOption[] };
  /** Issuance history, for issuing and revoking. */
  issuances?: {
    state: QueryViewState;
    items: readonly CredentialIssuanceRow[];
    incomplete?: boolean;
    onRetry?: () => void;
  };
  /** Deployments choose the published award before eligibility is checked. */
  awardChoice?: {
    options: readonly CredentialOption[];
    selected: string;
    onChange: (versionId: string) => void;
  };
  /** Issuing. Present for classes, and for deployments once an award is chosen. */
  issueForm?: AdministrationFormState<CredentialIssueDraft> & {
    /** Published versions to choose from; omitted when `awardChoice` already chose one. */
    versionOptions?: readonly CredentialOption[];
    eligibility: QueryViewState;
    eligibleOptions: readonly CredentialOption[];
    eligibilityIncomplete?: boolean;
    onRetryEligibility?: () => void;
    /** Current awards that the new award may replace. */
    priorOptions: readonly CredentialOption[];
  };
  /** Revoking. */
  revokeForm?: AdministrationFormState<CredentialRevocationDraft> & { options: readonly CredentialOption[] };
};

const definitionColumns: DirectoryColumn<CredentialDefinitionRow>[] = [
  {
    id: "title",
    title: "Credential",
    render: (row) =>
      row.statement ? (
        <Stack gap="compact">
          <Typography as="span">{row.title}</Typography>
          <Typography as="span" variant="caption" tone="muted">
            {row.statement}
          </Typography>
        </Stack>
      ) : (
        row.title
      ),
  },
  { id: "kind", title: "Type", render: (row) => row.type },
  { id: "evidence", title: "Required evidence", render: (row) => row.evidence },
  { id: "revision", title: "Revision", render: (row) => row.revision },
  { id: "state", title: "State", render: (row) => <StatusBadge>{row.state}</StatusBadge> },
];

const issuanceColumns: DirectoryColumn<CredentialIssuanceRow>[] = [
  { id: "learner", title: "Learner", render: (row) => row.learner },
  { id: "title", title: "Credential", render: (row) => row.title },
  { id: "issued", title: "Issued", render: (row) => row.issued },
  { id: "state", title: "Issuance history", render: (row) => <StatusBadge>{row.history}</StatusBadge> },
];

const ready = (state: QueryViewState, isEmpty: boolean): QueryViewState =>
  state.kind === "ready" ? { ...state, isEmpty } : state;

/** Credential definitions and awards for a class or a program deployment, by responsibility. */
export function CredentialAdministrationPage({
  frameId,
  kind,
  backHref,
  authorized,
  responsibilities,
  responsibility,
  onResponsibilityChange,
  definitions,
  definitionItems,
  definitionsIncomplete,
  onRetryDefinitions,
  draftForm,
  publishForm,
  retireForm,
  issuances,
  awardChoice,
  issueForm,
  revokeForm,
}: CredentialAdministrationPageProps) {
  const isClass = kind === "class";
  const issuing = responsibility === "issue" || responsibility === "revoke";
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title={isClass ? "Credential administration" : "Program credentials"}
        subtitle={
          isClass
            ? "Configure and issue evidence-backed certificates and badges."
            : "Configure completion certificates and verified activity awards."
        }
        breadcrumbs={<Link href={backHref}>{isClass ? "Back to Class" : "Back to deployment"}</Link>}
      />
      {!authorized || !responsibility ? (
        <Notice tone="info">
          Select an authorized organization or operation workspace with credential administration permission.
        </Notice>
      ) : (
        <Stack>
          <Field label="Credential responsibility">
            <Select
              value={responsibility}
              onChange={(event) => onResponsibilityChange(event.target.value as CredentialResponsibilityMode)}
            >
              {responsibilities.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          </Field>
          <Panel title={isClass ? "Credential definitions" : "Program credential definitions"}>
            <Stack>
              <QueryState
                state={ready(definitions, !definitionsIncomplete && definitionItems.length === 0)}
                empty={<EmptyState title="No credential definitions" />}
                onRetry={onRetryDefinitions}
              >
                <DirectoryTable
                  label="Credential definitions"
                  caption={isClass ? "Class credential versions" : "Versioned program and activity requirements"}
                  rows={definitionItems}
                  columns={definitionColumns}
                  rowKey={(row) => row.id}
                />
              </QueryState>
              {definitionsIncomplete ? (
                <Notice tone="attention">
                  Additional versions may exist. The server validates the required next revision.
                </Notice>
              ) : null}
              {responsibility === "author" && draftForm ? (
                draftForm.classes ? (
                  <QueryState state={draftForm.classes.state} onRetry={draftForm.classes.onRetry}>
                    <Stack>
                      <Notice tone="info">
                        Program completion requires every selected Class. Activity awards count only independently
                        verified time from the selected Classes, not estimated study time or attendance alone.
                      </Notice>
                      {draftForm.classes.incomplete ? (
                        <Notice tone="attention">Additional authorized Classes may exist.</Notice>
                      ) : null}
                      <DefinitionDraftForm state={draftForm} classes={draftForm.classes.options} />
                    </Stack>
                  </QueryState>
                ) : (
                  <DefinitionDraftForm state={draftForm} />
                )
              ) : null}
              {responsibility === "approve" ? (
                <>
                  {publishForm ? (
                    <VersionChoiceForm
                      state={publishForm}
                      label="Draft to publish"
                      submitLabel="Approve and publish"
                      result="Credential version published."
                    />
                  ) : null}
                  {retireForm ? (
                    <VersionChoiceForm
                      state={retireForm}
                      label="Published version to retire"
                      submitLabel="Retire version"
                      destructive
                      result="Credential version retired. Issued awards retain their history."
                    />
                  ) : null}
                </>
              ) : null}
            </Stack>
          </Panel>
          {issuing && issuances ? (
            <Panel title="Issued credentials" description="Anyone with an award's link can check its current status.">
              <Stack>
                <QueryState
                  state={ready(issuances.state, !issuances.incomplete && issuances.items.length === 0)}
                  empty={<EmptyState title="No issued credentials" />}
                  onRetry={issuances.onRetry}
                >
                  <DirectoryTable
                    label="Issued credentials"
                    caption="Authorized learner awards"
                    columns={issuanceColumns}
                    rows={issuances.items}
                    rowKey={(row) => row.id}
                  />
                </QueryState>
                {issuances.incomplete ? (
                  <Notice tone="attention">Additional authorized issuance history may exist.</Notice>
                ) : null}
                {responsibility === "issue" ? (
                  <>
                    {awardChoice ? (
                      <Field label="Published award definition">
                        <Select
                          value={awardChoice.selected}
                          onChange={(event) => awardChoice.onChange(event.target.value)}
                        >
                          <option value="">Choose an award</option>
                          {awardChoice.options.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </Select>
                      </Field>
                    ) : null}
                    {issueForm ? <IssueForm kind={kind} state={issueForm} /> : null}
                  </>
                ) : revokeForm ? (
                  <RevokeForm state={revokeForm} />
                ) : null}
              </Stack>
            </Panel>
          ) : null}
        </Stack>
      )}
    </PageFrame>
  );
}

function Options({ options }: { options: readonly CredentialOption[] }) {
  return (
    <>
      <option value="">Select an option</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </>
  );
}

function ResultText({ children }: { children: ReactNode }) {
  return <Typography as="p">{children}</Typography>;
}

function DefinitionDraftForm({
  state,
  classes,
}: {
  state: AdministrationFormState<CredentialDefinitionDraft> & { existingDefinitions: readonly CredentialOption[] };
  classes?: readonly CredentialOption[];
}) {
  const id = useId();
  const pending = state.command.kind === "pending";
  const { draft, onDraftChange } = state;
  const change = (next: Partial<CredentialDefinitionDraft>) => onDraftChange({ ...draft, ...next });
  const program = Boolean(classes);
  return (
    <AdministrationCommandForm
      label="Create credential draft"
      state={state}
      submitLabel="Create draft"
      result={
        <ResultText>
          {program
            ? "Draft created for independent approval."
            : "Draft created. An independent approver must publish it."}
        </ResultText>
      }
      fields={[
        ...(program ? [{ key: "requiredClassIds", label: "Required classes", id: id + "classes" }] : []),
        { key: "definitionId", label: "Existing definition (optional)", id: id + "definition" },
        { key: "title", label: "Credential title", id: id + "title" },
        { key: "kind", label: "Credential type", id: id + "kind" },
        { key: "revision", label: "Revision", id: id + "revision" },
        ...(program
          ? [
              { key: "source", label: "Evidence requirement", id: id + "source" },
              { key: "minutes", label: "Minimum verified minutes (activity only)", id: id + "minutes" },
            ]
          : []),
        { key: "summary", label: "What it shows (optional)", id: id + "summary" },
        { key: "criteria", label: "How it is earned (optional)", id: id + "criteria" },
        { key: "skills", label: "Skills, separated by commas (optional)", id: id + "skills" },
        { key: "validMonths", label: "Months it lasts", id: id + "months" },
        { key: "expiresOn", label: "Last valid day", id: id + "expires" },
        { key: "signatoryName", label: "Signed by (optional)", id: id + "signatory" },
        { key: "signatoryTitle", label: "Signatory's title (optional)", id: id + "signatory-title" },
      ]}
    >
      {(error) => (
        <>
          {classes ? (
            <fieldset disabled={pending} className="min-w-0 space-y-[var(--space-compact)]">
              <legend data-type="label" className="v7-type">
                Required classes
              </legend>
              {classes.map((option, index) => (
                <CheckboxField
                  key={option.value}
                  id={index === 0 ? id + "classes" : undefined}
                  label={option.label}
                  checked={draft.requiredClassIds.includes(option.value)}
                  onChange={(event) =>
                    change({
                      requiredClassIds: event.target.checked
                        ? [...draft.requiredClassIds, option.value]
                        : draft.requiredClassIds.filter((item) => item !== option.value),
                    })
                  }
                />
              ))}
              <FieldError>{error("requiredClassIds")}</FieldError>
            </fieldset>
          ) : null}
          <Field label="Existing definition (optional)" error={error("definitionId")}>
            <Select
              id={id + "definition"}
              disabled={pending}
              value={draft.definitionId}
              onChange={(event) => change({ definitionId: event.target.value })}
            >
              <Options options={state.existingDefinitions} />
            </Select>
          </Field>
          <Field label="Credential title" required error={error("title")}>
            <Input
              id={id + "title"}
              required
              disabled={pending}
              value={draft.title}
              onChange={(event) => change({ title: event.target.value })}
            />
          </Field>
          <Field label="Credential type" required error={error("kind")}>
            <Select
              id={id + "kind"}
              required
              disabled={pending}
              value={draft.kind}
              onChange={(event) => change({ kind: event.target.value as CredentialDefinitionDraft["kind"] })}
            >
              <Options
                options={[
                  { value: "completion_certificate", label: "Certificate of completion" },
                  { value: "digital_badge", label: "Digital badge" },
                ]}
              />
            </Select>
          </Field>
          <Field label="Revision" required error={error("revision")}>
            <Input
              id={id + "revision"}
              type="number"
              required
              disabled={pending}
              value={draft.revision}
              onChange={(event) => change({ revision: event.target.value })}
            />
          </Field>
          {program ? (
            <>
              <Field label="Evidence requirement" required error={error("source")}>
                <Select
                  id={id + "source"}
                  required
                  disabled={pending}
                  value={draft.source}
                  onChange={(event) => change({ source: event.target.value as CredentialDefinitionDraft["source"] })}
                >
                  <Options
                    options={[
                      { value: "program_completion", label: "All selected Class completions" },
                      { value: "verified_activity_time", label: "Verified activity time" },
                    ]}
                  />
                </Select>
              </Field>
              <Field label="Minimum verified minutes (activity only)" error={error("minutes")}>
                <Input
                  id={id + "minutes"}
                  type="number"
                  disabled={pending}
                  value={draft.minutes}
                  onChange={(event) => change({ minutes: event.target.value })}
                />
              </Field>
            </>
          ) : null}
          <Field label="What it shows (optional)" error={error("summary")}>
            <Textarea
              id={id + "summary"}
              maxLength={600}
              disabled={pending}
              value={draft.summary}
              onChange={(event) => change({ summary: event.target.value })}
            />
          </Field>
          <Field label="How it is earned (optional)" error={error("criteria")}>
            <Textarea
              id={id + "criteria"}
              maxLength={1000}
              disabled={pending}
              value={draft.criteria}
              onChange={(event) => change({ criteria: event.target.value })}
            />
          </Field>
          <Field label="Skills, separated by commas (optional)" error={error("skills")}>
            <Input
              id={id + "skills"}
              disabled={pending}
              value={draft.skills}
              onChange={(event) => change({ skills: event.target.value })}
            />
          </Field>
          <Field label="When awards end">
            <Select
              disabled={pending}
              value={draft.ends}
              onChange={(event) => change({ ends: event.target.value as CredentialDefinitionDraft["ends"] })}
            >
              <option value="">Never</option>
              <option value="months">Some months after issue</option>
              <option value="date">On one date for everyone</option>
            </Select>
          </Field>
          {draft.ends === "months" ? (
            <Field label="Months it lasts" required error={error("validMonths")}>
              <Input
                id={id + "months"}
                type="number"
                min={1}
                max={120}
                required
                disabled={pending}
                value={draft.validMonths}
                onChange={(event) => change({ validMonths: event.target.value })}
              />
            </Field>
          ) : null}
          {draft.ends === "date" ? (
            <Field label="Last valid day" required error={error("expiresOn")}>
              <Input
                id={id + "expires"}
                type="date"
                required
                disabled={pending}
                value={draft.expiresOn}
                onChange={(event) => change({ expiresOn: event.target.value })}
              />
            </Field>
          ) : null}
          <Field label="Signed by (optional)" error={error("signatoryName")}>
            <Input
              id={id + "signatory"}
              maxLength={120}
              disabled={pending}
              value={draft.signatoryName}
              onChange={(event) => change({ signatoryName: event.target.value })}
            />
          </Field>
          <Field label="Signatory's title (optional)" error={error("signatoryTitle")}>
            <Input
              id={id + "signatory-title"}
              maxLength={120}
              disabled={pending}
              value={draft.signatoryTitle}
              onChange={(event) => change({ signatoryTitle: event.target.value })}
            />
          </Field>
        </>
      )}
    </AdministrationCommandForm>
  );
}

function VersionChoiceForm({
  state,
  label,
  submitLabel,
  destructive,
  result,
}: {
  state: AdministrationFormState<CredentialVersionChoiceDraft> & { options: readonly CredentialOption[] };
  label: string;
  submitLabel: string;
  destructive?: boolean;
  result: string;
}) {
  const id = useId() + "version";
  return (
    <AdministrationCommandForm
      label={label}
      state={state}
      submitLabel={submitLabel}
      destructive={destructive}
      result={<ResultText>{result}</ResultText>}
      fields={[{ key: "versionId", label, id }]}
    >
      {(error) => (
        <Field label={label} required error={error("versionId")}>
          <Select
            id={id}
            required
            disabled={state.command.kind === "pending"}
            value={state.draft.versionId}
            onChange={(event) => state.onDraftChange({ versionId: event.target.value })}
          >
            <Options options={state.options} />
          </Select>
        </Field>
      )}
    </AdministrationCommandForm>
  );
}

function IssueForm({
  kind,
  state,
}: {
  kind: "class" | "deployment";
  state: NonNullable<CredentialAdministrationPageProps["issueForm"]>;
}) {
  const id = useId();
  const pending = state.command.kind === "pending";
  const { draft, onDraftChange } = state;
  const eligibleLabel = kind === "class" ? "Verified learner completion" : "Eligible program enrollment";
  const canIssue = (!state.versionOptions || state.versionOptions.length > 0) && state.eligibleOptions.length > 0;
  return (
    <QueryState
      state={ready(state.eligibility, !state.eligibilityIncomplete && state.eligibleOptions.length === 0)}
      empty={<EmptyState title="No authorized eligible learners" />}
      onRetry={state.onRetryEligibility}
    >
      <Stack>
        {state.eligibilityIncomplete ? <Notice tone="attention">Additional eligible learners may exist.</Notice> : null}
        {canIssue ? (
          <AdministrationCommandForm
            label="Issue credential"
            state={state}
            submitLabel="Issue credential"
            result={<ResultText>The award issuance has been recorded.</ResultText>}
            fields={[
              ...(state.versionOptions
                ? [{ key: "versionId", label: "Published credential", id: id + "version" }]
                : []),
              { key: "eligibleId", label: eligibleLabel, id: id + "eligible" },
              { key: "priorIssuanceId", label: "Replace prior award (optional)", id: id + "prior" },
            ]}
          >
            {(error) => (
              <>
                {state.versionOptions ? (
                  <Field label="Published credential" required error={error("versionId")}>
                    <Select
                      id={id + "version"}
                      required
                      disabled={pending}
                      value={draft.versionId}
                      onChange={(event) => onDraftChange({ ...draft, versionId: event.target.value })}
                    >
                      <Options options={state.versionOptions} />
                    </Select>
                  </Field>
                ) : null}
                <Field label={eligibleLabel} required error={error("eligibleId")}>
                  <Select
                    id={id + "eligible"}
                    required
                    disabled={pending}
                    value={draft.eligibleId}
                    onChange={(event) => onDraftChange({ ...draft, eligibleId: event.target.value })}
                  >
                    <Options options={state.eligibleOptions} />
                  </Select>
                </Field>
                <Field label="Replace prior award (optional)" error={error("priorIssuanceId")}>
                  <Select
                    id={id + "prior"}
                    disabled={pending}
                    value={draft.priorIssuanceId}
                    onChange={(event) => onDraftChange({ ...draft, priorIssuanceId: event.target.value })}
                  >
                    <Options options={state.priorOptions} />
                  </Select>
                </Field>
              </>
            )}
          </AdministrationCommandForm>
        ) : (
          <Notice tone="info">A published definition and eligible completion are required.</Notice>
        )}
      </Stack>
    </QueryState>
  );
}

function RevokeForm({
  state,
}: {
  state: AdministrationFormState<CredentialRevocationDraft> & { options: readonly CredentialOption[] };
}) {
  const id = useId();
  const pending = state.command.kind === "pending";
  const { draft, onDraftChange } = state;
  return (
    <AdministrationCommandForm
      label="Revoke award"
      state={state}
      submitLabel="Revoke award"
      destructive
      result={<ResultText>The issuer withdrawal has been recorded.</ResultText>}
      fields={[
        { key: "issuanceId", label: "Award to revoke", id: id + "issuance" },
        { key: "reason", label: "Revocation reason", id: id + "reason" },
      ]}
    >
      {(error) => (
        <>
          <Field label="Award to revoke" required error={error("issuanceId")}>
            <Select
              id={id + "issuance"}
              required
              disabled={pending}
              value={draft.issuanceId}
              onChange={(event) => onDraftChange({ ...draft, issuanceId: event.target.value })}
            >
              <Options options={state.options} />
            </Select>
          </Field>
          <Field label="Revocation reason" required error={error("reason")}>
            <Textarea
              id={id + "reason"}
              required
              disabled={pending}
              value={draft.reason}
              onChange={(event) => onDraftChange({ ...draft, reason: event.target.value })}
            />
          </Field>
        </>
      )}
    </AdministrationCommandForm>
  );
}
