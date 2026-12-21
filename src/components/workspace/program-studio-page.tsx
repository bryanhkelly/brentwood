import { useId, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { SegmentedControl } from "../ui/segmented-control";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { GuidedSetupProgress } from "../workflow/guided-setup-shell";
import { AdministrationCommandForm, type AdministrationFormState } from "./administration-command-form";
import { CheckboxField } from "./checkbox-field";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { PageSection } from "./page-section";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordFacts } from "./record-layout";
import { SelectionCard } from "./selection-card";

/** One Program Studio step. The host decides which steps exist and what counts as complete. */
export type ProgramStudioStep = {
  id: string;
  title: string;
  status: "complete" | "current" | "upcoming";
  description?: string;
};

/**
 * How a blueprint shapes one answer. defaulted: the blueprint suggests it and the person may change it.
 * locked: the blueprint's owner fixed it; it can't be changed here. Fields without a rule are open.
 */
export type ProgramStudioFieldRule = { kind: "defaulted" | "locked"; source: string };

/** A starting point the person may build from. */
export type ProgramStudioBlueprint = {
  id: string;
  title: string;
  summary: string;
  /** Whose blueprint it is, such as "Becomuna" or the organization's name. */
  owner?: string;
};

/** The first step: what the program starts from, its name and description. */
export type ProgramStartDraft = {
  /** null starts from a blank program. */
  blueprintId: string | null;
  title: string;
  description: string;
};

export type ProgramAudience = "minors" | "adults" | "both";
export type ProgramMinorBasis = "grade" | "age";
export type ProgramAgeMeasuredOn = "program_start" | "cutoff_date" | "enrollment_date";
export type ProgramFamilyParticipation = "none" | "guardian_may_attend" | "guardian_must_attend";

/** Who the program is for. Ages are the typed text; the host validates and stores them. */
export type ProgramAudienceDraft = {
  audience: ProgramAudience;
  minorBasis: ProgramMinorBasis;
  minorBands: readonly string[];
  adultBands: readonly string[];
  /** An optional range admitted in addition to the chosen bands. */
  customMinAge: string;
  customMaxAge: string;
  ageMeasuredOn: ProgramAgeMeasuredOn;
  /** A date in YYYY-MM-DD form, used when age is measured on a cutoff date. */
  ageCutoffDate: string;
  familyParticipation: ProgramFamilyParticipation;
  ageExceptionsAllowed: boolean;
};

/** One audience band the host offers, such as Grades 6–8 or Ages 25–54. */
export type ProgramAudienceBand = {
  key: string;
  audience: "minors" | "adults";
  /** Minor bands are by grade or by age; adult bands have no basis. */
  basis: ProgramMinorBasis | null;
  label: string;
  minAge: number;
  maxAge: number | null;
};

/** One credential the program awards. Every value is the typed text. */
export type ProgramCredentialDraft = {
  type: string;
  /** An issuing organization chosen from the step's `issuers`; empty or absent when the issuer is named in words. */
  issuerOrganizationId?: string;
  issuerName: string;
  unitType: string;
  unitAmount: string;
  contactHours: string;
  certifyingBody: string;
  examName: string;
  completionRule: string;
};

/** What learners earn. null answers are not decided yet. */
export type ProgramOutcomesDraft = {
  isCredit: boolean | null;
  isCertificate: boolean | null;
  credentials: readonly ProgramCredentialDraft[];
};

/** A credential type the host offers, with the details it needs. */
export type ProgramCredentialTypeOption = {
  key: string;
  outcome: "credit" | "certificate";
  label: string;
  requiresIssuer: boolean;
  requiresUnits: boolean;
  requiresContactHours: boolean;
  requiresCertifyingBody: boolean;
  requiresExamName: boolean;
  requiresCompletionRule: boolean;
  /** Offered only when the program awards credit. */
  requiresCredit: boolean;
};

type CredentialField = Exclude<keyof ProgramCredentialDraft, "type">;

export type ProgramStudioStartStep = {
  kind: "start";
  /** Absent once the program exists; its starting point then shows as chosen. */
  form?: AdministrationFormState<ProgramStartDraft>;
  blueprints: readonly ProgramStudioBlueprint[];
  /** The starting point of an existing program; null when it started blank. */
  chosen?: ProgramStudioBlueprint | null;
};

export type ProgramStudioAudienceStep = {
  kind: "audience";
  form?: AdministrationFormState<ProgramAudienceDraft>;
  bands: readonly ProgramAudienceBand[];
  rules?: Partial<Record<keyof ProgramAudienceDraft, ProgramStudioFieldRule>>;
  /** Why the answers can't be changed, such as a published version. Shown instead of the form. */
  locked?: string;
  /**
   * Present when a blueprint answered the whole step: it opens as a summary of the answers, naming this
   * source, until the person chooses to change them.
   */
  answeredBy?: string;
};

export type ProgramStudioOutcomesStep = {
  kind: "outcomes";
  form?: AdministrationFormState<ProgramOutcomesDraft>;
  credentialTypes: readonly ProgramCredentialTypeOption[];
  unitTypes: readonly { value: string; label: string }[];
  /**
   * Organizations that may issue the program's credentials. When given, "Who awards it" is chosen from them,
   * or named in words for an issuer outside the list.
   */
  issuers?: readonly { value: string; label: string }[];
  /**
   * Messages for one credential's details, keyed by credential type then field. Shown with the form's
   * `credentials` message after a submission attempt, or with a failed command.
   */
  credentialErrors?: Partial<Record<string, Partial<Record<CredentialField, string>>>>;
  rules?: Partial<Record<"isCredit" | "isCertificate" | "credentialTypes", ProgramStudioFieldRule>>;
  locked?: string;
};

export type ProgramAttendanceStyle = "per_session" | "daily_sign_in_out";

/** One further condition for enrolling, such as living in the district or finishing a prerequisite. */
export type ProgramEligibilityRuleDraft = {
  /** A host-provided option value; empty while unchosen. */
  kind: string;
  /** The typed text. */
  description: string;
  /** A host-provided option value; empty while unchosen. */
  verification: string;
};

/** The program's attendance, completion, eligibility and staffing answers. Numbers are the typed text. */
export type ProgramRulesDraft = {
  /** "" until chosen. Required. */
  attendanceStyle: ProgramAttendanceStyle | "";
  /** Optional, a whole number from 1 to 100. */
  minimumAttendancePercent: string;
  /** Optional, in hours. */
  minimumSeatHours: string;
  assessmentRequired: boolean;
  /** At most 10. */
  eligibility: readonly ProgramEligibilityRuleDraft[];
  /** Optional, a whole number. */
  learnersPerAdult: string;
  curriculumApprovalRequired: boolean;
};

type EligibilityField = keyof ProgramEligibilityRuleDraft;

export type ProgramStudioRulesStep = {
  kind: "rules";
  form?: AdministrationFormState<ProgramRulesDraft>;
  eligibilityKinds: readonly { value: string; label: string }[];
  verifications: readonly { value: string; label: string }[];
  /**
   * Messages for one eligibility rule, keyed by its index then field. Shown with the form's `eligibility`
   * message after a submission attempt, or with a failed command.
   */
  eligibilityErrors?: Partial<Record<number, Partial<Record<EligibilityField, string>>>>;
  rules?: Partial<
    Record<
      | "attendanceStyle"
      | "minimumAttendancePercent"
      | "minimumSeatHours"
      | "assessmentRequired"
      | "eligibility"
      | "learnersPerAdult"
      | "curriculumApprovalRequired",
      ProgramStudioFieldRule
    >
  >;
  locked?: string;
};

export type ProgramStudioCurrentStep =
  ProgramStudioStartStep | ProgramStudioAudienceStep | ProgramStudioOutcomesStep | ProgramStudioRulesStep;

export type ProgramStudioPageProps = PageFrameOptions & {
  title?: string;
  /** The program's name; absent while it is being created. */
  programName?: string | undefined;
  steps: readonly ProgramStudioStep[];
  onStepChange: (id: string) => void;
  /** Loading the program or the choices; the step renders only when ready. */
  state?: QueryViewState;
  onRetry?: () => void;
  step: ProgramStudioCurrentStep;
  /** Where the person returns to, such as the programs list. */
  back?: { label: string; href: string };
};

const audienceOptions = [
  { value: "minors", label: "Children and teens" },
  { value: "adults", label: "Adults" },
  { value: "both", label: "Both" },
] as const;
const basisOptions = [
  { value: "grade", label: "By grade" },
  { value: "age", label: "By age" },
] as const;
const measuredOptions: readonly { value: ProgramAgeMeasuredOn; label: string }[] = [
  { value: "program_start", label: "When the program starts" },
  { value: "cutoff_date", label: "On a cutoff date" },
  { value: "enrollment_date", label: "When the learner enrolls" },
];
const familyOptions: readonly { value: ProgramFamilyParticipation; label: string }[] = [
  { value: "none", label: "Learners attend on their own" },
  { value: "guardian_may_attend", label: "A parent or guardian may attend" },
  { value: "guardian_must_attend", label: "A parent or guardian must attend" },
];
const answerOptions = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
] as const;

const attendanceOptions: readonly { value: ProgramAttendanceStyle; label: string }[] = [
  { value: "per_session", label: "Each session" },
  { value: "daily_sign_in_out", label: "Daily sign-in and sign-out" },
];
const maxEligibilityRules = 10;

const credentialFieldLabels: Record<CredentialField, string> = {
  issuerOrganizationId: "Who awards it",
  issuerName: "Who awards it",
  unitType: "Unit",
  unitAmount: "Units",
  contactHours: "Contact hours",
  certifyingBody: "Certifying body",
  examName: "Exam",
  completionRule: "What learners must complete",
};

const emptyCredential = (type: string): ProgramCredentialDraft => ({
  type,
  issuerName: "",
  unitType: "",
  unitAmount: "",
  contactHours: "",
  certifyingBody: "",
  examName: "",
  completionRule: "",
});

function ageRange(band: Pick<ProgramAudienceBand, "minAge" | "maxAge">) {
  return band.maxAge === null ? `Ages ${band.minAge} and up` : `Ages ${band.minAge}–${band.maxAge}`;
}

/** The note under an answer a blueprint shapes. */
function RuleNote({ rule }: { rule: ProgramStudioFieldRule | undefined }) {
  if (!rule) return null;
  return (
    <Typography as="p" variant="caption" tone="muted">
      {rule.kind === "locked" ? `Set by ${rule.source}; it can't be changed here.` : `Suggested by ${rule.source}.`}
    </Typography>
  );
}

/** A group of checkboxes with a visible legend. */
function ChoiceGroup({
  legend,
  description,
  error,
  children,
}: {
  legend: string;
  description?: ReactNode;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    <fieldset className="min-w-0 sm:col-span-2">
      <legend data-type="subheading" className="v7-type">
        {legend}
      </legend>
      <div className="pt-[var(--space-compact)]">
        <Stack gap="compact">
          {description}
          {error ? <Notice tone="danger">{error}</Notice> : null}
          {children}
        </Stack>
      </div>
    </fieldset>
  );
}

/**
 * Program Studio: a program's guided setup, one step at a time. The first steps choose a starting point,
 * say who the program is for, what learners earn and the program's rules; later steps are listed as upcoming. A blueprint can
 * suggest answers, which the person may change, or fix them, which the page explains. The host owns the
 * program, its blueprints, validation, persistence and what counts as complete.
 */
export function ProgramStudioPage({
  frameId,
  title = "Program Studio",
  programName,
  steps,
  onStepChange,
  state = { kind: "ready" },
  onRetry,
  step,
  back,
}: ProgramStudioPageProps) {
  const id = useId();
  return (
    <PageFrame id={frameId} width="standard" aria-labelledby={id + "-title"}>
      <PageHeader
        titleId={id + "-title"}
        title={title}
        subtitle={programName ?? "New program"}
        actions={
          back && (
            <Link variant="standalone" href={back.href}>
              {back.label}
            </Link>
          )
        }
      />
      <Stack gap="relaxed">
        <GuidedSetupProgress label="Program setup steps" steps={steps} onStepChange={onStepChange} />
        <QueryState state={state} onRetry={onRetry}>
          {step.kind === "start" ? (
            <StartStep step={step} />
          ) : step.kind === "audience" ? (
            <AudienceStep step={step} />
          ) : step.kind === "outcomes" ? (
            <OutcomesStep step={step} />
          ) : (
            <RulesStep step={step} />
          )}
        </QueryState>
      </Stack>
    </PageFrame>
  );
}

function StartStep({ step }: { step: ProgramStudioStartStep }) {
  const id = useId();
  const { form, blueprints, chosen } = step;
  if (!form) {
    return (
      <PageSection title="Start from" description="The starting point this program was built from.">
        <RecordFacts
          columns={1}
          items={[
            {
              label: "Starting point",
              value: chosen ? (
                <Stack gap="compact">
                  <Typography as="span">{chosen.title}</Typography>
                  <Typography as="span" tone="muted">
                    {chosen.summary}
                  </Typography>
                </Stack>
              ) : (
                "A blank program"
              ),
            },
          ]}
        />
      </PageSection>
    );
  }
  const { draft, onDraftChange } = form;
  const pending = form.command.kind === "pending";
  const set = <K extends keyof ProgramStartDraft>(key: K, value: ProgramStartDraft[K]) =>
    onDraftChange({ ...draft, [key]: value });
  return (
    <PageSection
      title="Start from"
      description="Pick a blueprint to fill in common answers, or start blank. You can change suggested answers later."
    >
      <AdministrationCommandForm
        label="Start a program"
        state={form}
        submitLabel="Continue"
        fields={[
          { key: "title", label: "Program name", id: id + "title" },
          { key: "description", label: "Description", id: id + "description" },
        ]}
      >
        {(error) => (
          <>
            <ChoiceGroup legend="Starting point">
              <div className="grid gap-[var(--space-compact)] sm:grid-cols-2">
                <SelectionCard
                  kind="radio"
                  name={id + "blueprint"}
                  value=""
                  title="Blank program"
                  detail="Answer every question yourself."
                  checked={draft.blueprintId === null}
                  disabled={pending}
                  onChange={(checked) => checked && set("blueprintId", null)}
                />
                {blueprints.map((blueprint) => (
                  <SelectionCard
                    key={blueprint.id}
                    kind="radio"
                    name={id + "blueprint"}
                    value={blueprint.id}
                    title={blueprint.title}
                    detail={blueprint.owner ? `${blueprint.summary} From ${blueprint.owner}.` : blueprint.summary}
                    checked={draft.blueprintId === blueprint.id}
                    disabled={pending}
                    onChange={(checked) => checked && set("blueprintId", blueprint.id)}
                  />
                ))}
              </div>
            </ChoiceGroup>
            <Field label="Program name" error={error("title")} required>
              <Input
                id={id + "title"}
                maxLength={120}
                disabled={pending}
                value={draft.title}
                onChange={(event) => set("title", event.target.value)}
              />
            </Field>
            <Field
              label="Description"
              description="A sentence or two about the program."
              error={error("description")}
              required
            >
              <Textarea
                id={id + "description"}
                rows={3}
                maxLength={2000}
                disabled={pending}
                value={draft.description}
                onChange={(event) => set("description", event.target.value)}
              />
            </Field>
          </>
        )}
      </AdministrationCommandForm>
    </PageSection>
  );
}

function audienceSummary(draft: ProgramAudienceDraft, bands: readonly ProgramAudienceBand[]) {
  const label = (key: string) => bands.find((band) => band.key === key)?.label ?? key;
  const chosen = [
    ...(draft.audience === "adults" ? [] : draft.minorBands),
    ...(draft.audience === "minors" ? [] : draft.adultBands),
  ];
  const custom = draft.customMinAge
    ? draft.customMaxAge
      ? `Ages ${draft.customMinAge}–${draft.customMaxAge}`
      : `Ages ${draft.customMinAge} and up`
    : null;
  return [
    { label: "Who it's for", value: audienceOptions.find((option) => option.value === draft.audience)?.label ?? "" },
    { label: "Bands", value: [...chosen.map(label), ...(custom ? [custom] : [])].join(", ") || "None chosen" },
    {
      label: "Age is measured",
      value: measuredOptions.find((option) => option.value === draft.ageMeasuredOn)?.label ?? "",
    },
    {
      label: "Families",
      value: familyOptions.find((option) => option.value === draft.familyParticipation)?.label ?? "",
    },
  ];
}

function AudienceStep({ step }: { step: ProgramStudioAudienceStep }) {
  const id = useId();
  const { form, bands, rules = {}, locked, answeredBy } = step;
  const [reviewing, setReviewing] = useState(Boolean(answeredBy) && !form?.dirty);
  const section = (children: ReactNode) => (
    <PageSection title="Who it's for" description="Who may enroll, and how their age is checked.">
      {children}
    </PageSection>
  );
  if (!form) return section(<Notice tone="info">{locked ?? "These answers can't be changed right now."}</Notice>);
  const { draft, onDraftChange } = form;
  const pending = form.command.kind === "pending";
  const set = <K extends keyof ProgramAudienceDraft>(key: K, value: ProgramAudienceDraft[K]) =>
    onDraftChange({ ...draft, [key]: value });
  const isLocked = (key: keyof ProgramAudienceDraft) => pending || rules[key]?.kind === "locked";
  if (reviewing && answeredBy) {
    return section(
      <Stack gap="standard">
        <Notice tone="info">
          {`${answeredBy} answered this step. Keep these answers, or change the ones you may.`}
        </Notice>
        <RecordFacts columns={2} items={audienceSummary(draft, bands)} />
        <Inline>
          <Button variant="secondary" onClick={() => setReviewing(false)}>
            Change answers
          </Button>
          <Button onClick={form.onSubmit} loading={pending}>
            Keep these answers
          </Button>
        </Inline>
      </Stack>,
    );
  }
  const minors = draft.audience !== "adults";
  const adults = draft.audience !== "minors";
  const minorBands = bands.filter((band) => band.audience === "minors" && band.basis === draft.minorBasis);
  const adultBands = bands.filter((band) => band.audience === "adults");
  const toggle = (key: "minorBands" | "adultBands", band: string, checked: boolean) =>
    set(key, checked ? [...draft[key], band] : draft[key].filter((value) => value !== band));
  return section(
    <AdministrationCommandForm
      label="Who it's for"
      state={form}
      submitLabel="Save who it's for"
      fields={[
        { key: "audience", label: "Who it's for", id: id + "audience" },
        { key: "minorBands", label: "Grades or ages", id: id + "minor" },
        { key: "adultBands", label: "Adult ages", id: id + "adult" },
        { key: "customMinAge", label: "From age", id: id + "custom-min" },
        { key: "customMaxAge", label: "To age", id: id + "custom-max" },
        { key: "ageMeasuredOn", label: "Age is measured", id: id + "measured" },
        { key: "ageCutoffDate", label: "Cutoff date", id: id + "cutoff" },
        { key: "familyParticipation", label: "Families", id: id + "family" },
      ]}
    >
      {(error) => (
        <>
          <div className="sm:col-span-2">
            <Stack gap="compact">
              <SegmentedControl
                label="Who it's for"
                name={id + "audience"}
                options={audienceOptions}
                value={draft.audience}
                disabled={isLocked("audience")}
                onValueChange={(value) =>
                  onDraftChange({
                    ...draft,
                    audience: value === "adults" ? "adults" : value === "both" ? "both" : "minors",
                  })
                }
              />
              <RuleNote rule={rules.audience} />
            </Stack>
          </div>
          {minors ? (
            <ChoiceGroup
              legend="Children and teens"
              error={error("minorBands")}
              description={
                <Stack gap="compact">
                  <SegmentedControl
                    label="Choose bands"
                    name={id + "basis"}
                    size="compact"
                    options={basisOptions}
                    value={draft.minorBasis}
                    disabled={isLocked("minorBasis")}
                    onValueChange={(value) =>
                      onDraftChange({ ...draft, minorBasis: value === "age" ? "age" : "grade", minorBands: [] })
                    }
                  />
                  <RuleNote rule={rules.minorBasis ?? rules.minorBands} />
                </Stack>
              }
            >
              <div id={id + "minor"} className="grid gap-[var(--space-compact)] sm:grid-cols-2">
                {minorBands.map((band) => (
                  <CheckboxField
                    key={band.key}
                    label={band.label}
                    description={ageRange(band)}
                    checked={draft.minorBands.includes(band.key)}
                    disabled={isLocked("minorBands")}
                    onChange={(event) => toggle("minorBands", band.key, event.target.checked)}
                  />
                ))}
              </div>
            </ChoiceGroup>
          ) : null}
          {adults ? (
            <ChoiceGroup legend="Adults" error={error("adultBands")} description={<RuleNote rule={rules.adultBands} />}>
              <div id={id + "adult"} className="grid gap-[var(--space-compact)] sm:grid-cols-2">
                {adultBands.map((band) => (
                  <CheckboxField
                    key={band.key}
                    label={band.label}
                    description={ageRange(band)}
                    checked={draft.adultBands.includes(band.key)}
                    disabled={isLocked("adultBands")}
                    onChange={(event) => toggle("adultBands", band.key, event.target.checked)}
                  />
                ))}
              </div>
            </ChoiceGroup>
          ) : null}
          <Field
            label="From age"
            description="Optional: admit a range of ages in addition to the bands."
            error={error("customMinAge")}
          >
            <Input
              id={id + "custom-min"}
              inputMode="numeric"
              maxLength={3}
              disabled={isLocked("customMinAge")}
              value={draft.customMinAge}
              onChange={(event) => set("customMinAge", event.target.value)}
            />
          </Field>
          <Field label="To age" description="Leave empty for no upper age." error={error("customMaxAge")}>
            <Input
              id={id + "custom-max"}
              inputMode="numeric"
              maxLength={3}
              disabled={isLocked("customMaxAge")}
              value={draft.customMaxAge}
              onChange={(event) => set("customMaxAge", event.target.value)}
            />
          </Field>
          <Field
            label="Age is measured"
            error={error("ageMeasuredOn")}
            description={<RuleNote rule={rules.ageMeasuredOn} />}
          >
            <Select
              id={id + "measured"}
              disabled={isLocked("ageMeasuredOn")}
              value={draft.ageMeasuredOn}
              onChange={(event) =>
                onDraftChange({
                  ...draft,
                  ageMeasuredOn:
                    measuredOptions.find((option) => option.value === event.target.value)?.value ?? "program_start",
                  ageCutoffDate: event.target.value === "cutoff_date" ? draft.ageCutoffDate : "",
                })
              }
            >
              {measuredOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          {draft.ageMeasuredOn === "cutoff_date" ? (
            <Field label="Cutoff date" error={error("ageCutoffDate")} required>
              <Input
                id={id + "cutoff"}
                type="date"
                disabled={isLocked("ageCutoffDate")}
                value={draft.ageCutoffDate}
                onChange={(event) => set("ageCutoffDate", event.target.value)}
              />
            </Field>
          ) : null}
          <Field
            label="Families"
            error={error("familyParticipation")}
            description={<RuleNote rule={rules.familyParticipation} />}
          >
            <Select
              id={id + "family"}
              disabled={isLocked("familyParticipation")}
              value={draft.familyParticipation}
              onChange={(event) =>
                set(
                  "familyParticipation",
                  familyOptions.find((option) => option.value === event.target.value)?.value ?? "none",
                )
              }
            >
              {familyOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <div className="sm:col-span-2">
            <CheckboxField
              label="Allow age exceptions"
              description="A site administrator may approve a learner outside these ages."
              checked={draft.ageExceptionsAllowed}
              disabled={isLocked("ageExceptionsAllowed")}
              onChange={(event) => set("ageExceptionsAllowed", event.target.checked)}
            />
          </div>
        </>
      )}
    </AdministrationCommandForm>,
  );
}

function OutcomesStep({ step }: { step: ProgramStudioOutcomesStep }) {
  const id = useId();
  const { form, credentialTypes, unitTypes, issuers, credentialErrors = {}, rules = {}, locked } = step;
  const section = (children: ReactNode) => (
    <PageSection
      title="What learners earn"
      description="Whether the program awards credit or a certificate, and which."
    >
      {children}
    </PageSection>
  );
  if (!form) return section(<Notice tone="info">{locked ?? "These answers can't be changed right now."}</Notice>);
  const { draft, onDraftChange } = form;
  const pending = form.command.kind === "pending";
  const typesLocked = pending || rules.credentialTypes?.kind === "locked";
  const has = (type: string) => draft.credentials.some((credential) => credential.type === type);
  const setAnswer = (outcome: "credit" | "certificate", value: boolean) => {
    const key = outcome === "credit" ? "isCredit" : "isCertificate";
    const kept = draft.credentials.filter((credential) => {
      const option = credentialTypes.find((item) => item.key === credential.type);
      if (!option) return true;
      if (!value && option.outcome === outcome) return false;
      // Without credit, credentials that need credit go too.
      if (!value && outcome === "credit" && option.requiresCredit) return false;
      return true;
    });
    onDraftChange({ ...draft, [key]: value, credentials: kept });
  };
  const toggle = (type: string, checked: boolean) =>
    onDraftChange({
      ...draft,
      credentials: checked
        ? [...draft.credentials, emptyCredential(type)]
        : draft.credentials.filter((credential) => credential.type !== type),
    });
  const update = (type: string, field: CredentialField, value: string) =>
    onDraftChange({
      ...draft,
      credentials: draft.credentials.map((credential) =>
        credential.type === type ? { ...credential, [field]: value } : credential,
      ),
    });
  const group = (outcome: "credit" | "certificate") => {
    const answer = outcome === "credit" ? draft.isCredit : draft.isCertificate;
    const key = outcome === "credit" ? "isCredit" : "isCertificate";
    const rule = rules[key];
    const options = credentialTypes.filter(
      (option) => option.outcome === outcome && (!option.requiresCredit || draft.isCredit === true),
    );
    return { answer, key, rule, options } as const;
  };
  return section(
    <AdministrationCommandForm
      label="What learners earn"
      state={form}
      submitLabel="Save what learners earn"
      fields={[
        { key: "isCredit", label: "Does it award credit?", id: id + "credit" },
        { key: "isCertificate", label: "Does it award a certificate?", id: id + "certificate" },
        { key: "credentials", label: "Credentials", id: id + "credentials" },
      ]}
    >
      {(error) => (
        <>
          {(["credit", "certificate"] as const).map((outcome) => {
            const { answer, key, rule, options } = group(outcome);
            return (
              <ChoiceGroup
                key={outcome}
                legend={outcome === "credit" ? "Credit" : "Certificates"}
                error={error(key)}
                description={
                  <Stack gap="compact">
                    <SegmentedControl
                      label={outcome === "credit" ? "Does it award credit?" : "Does it award a certificate?"}
                      name={id + outcome}
                      size="compact"
                      options={answerOptions}
                      value={answer === null ? "" : answer ? "yes" : "no"}
                      disabled={pending || rule?.kind === "locked"}
                      onValueChange={(value) => setAnswer(outcome, value === "yes")}
                    />
                    <RuleNote rule={rule} />
                  </Stack>
                }
              >
                {answer ? (
                  <Stack gap="standard" id={outcome === "credit" ? id + "credentials" : undefined}>
                    {options.map((option) => {
                      const credential = draft.credentials.find((item) => item.type === option.key);
                      return (
                        <Stack key={option.key} gap="compact">
                          <CheckboxField
                            label={option.label}
                            checked={has(option.key)}
                            disabled={typesLocked}
                            onChange={(event) => toggle(option.key, event.target.checked)}
                          />
                          {credential ? (
                            <CredentialDetails
                              idPrefix={id + option.key}
                              option={option}
                              credential={credential}
                              unitTypes={unitTypes}
                              {...(issuers ? { issuers } : {})}
                              errors={
                                error("credentials") || form.command.kind === "failed"
                                  ? (credentialErrors[option.key] ?? {})
                                  : {}
                              }
                              disabled={pending}
                              onChange={(field, value) => update(option.key, field, value)}
                            />
                          ) : null}
                        </Stack>
                      );
                    })}
                    <RuleNote rule={rules.credentialTypes} />
                  </Stack>
                ) : null}
              </ChoiceGroup>
            );
          })}
          {error("credentials") ? (
            <div className="sm:col-span-2">
              <Notice tone="danger">{error("credentials")}</Notice>
            </div>
          ) : null}
          <div className="sm:col-span-2">
            <Typography as="p" variant="caption" tone="muted">
              Credit and certificates are stated on the program's public page and on learner records.
            </Typography>
          </div>
        </>
      )}
    </AdministrationCommandForm>,
  );
}

function RulesStep({ step }: { step: ProgramStudioRulesStep }) {
  const id = useId();
  const { form, eligibilityKinds, verifications, eligibilityErrors = {}, rules = {}, locked } = step;
  const section = (children: ReactNode) => (
    <PageSection
      title="Rules"
      description="How attendance is taken, what learners must do to finish, and who else may enroll."
    >
      {children}
    </PageSection>
  );
  if (!form) return section(<Notice tone="info">{locked ?? "These answers can't be changed right now."}</Notice>);
  const { draft, onDraftChange } = form;
  const pending = form.command.kind === "pending";
  const set = <K extends keyof ProgramRulesDraft>(key: K, value: ProgramRulesDraft[K]) =>
    onDraftChange({ ...draft, [key]: value });
  const isLocked = (key: keyof ProgramRulesDraft) => pending || rules[key]?.kind === "locked";
  const eligibilityLocked = isLocked("eligibility");
  const updateRule = (index: number, field: EligibilityField, value: string) =>
    set(
      "eligibility",
      draft.eligibility.map((rule, position) => (position === index ? { ...rule, [field]: value } : rule)),
    );
  return section(
    <AdministrationCommandForm
      label="Rules"
      state={form}
      submitLabel="Save rules"
      fields={[
        { key: "attendanceStyle", label: "How is attendance taken?", id: id + "attendance" },
        { key: "minimumAttendancePercent", label: "Minimum attendance", id: id + "attendance-percent" },
        { key: "minimumSeatHours", label: "Minimum hours", id: id + "seat-hours" },
        { key: "eligibility", label: "Who else may enroll", id: id + "eligibility" },
        { key: "learnersPerAdult", label: "Learners per adult", id: id + "ratio" },
      ]}
    >
      {(error) => {
        const rowErrors = (index: number) =>
          error("eligibility") || form.command.kind === "failed" ? (eligibilityErrors[index] ?? {}) : {};
        return (
          <>
            <ChoiceGroup legend="Attendance" error={error("attendanceStyle")}>
              <SegmentedControl
                label="How is attendance taken?"
                name={id + "attendance"}
                options={attendanceOptions}
                value={draft.attendanceStyle}
                disabled={isLocked("attendanceStyle")}
                onValueChange={(value) =>
                  set("attendanceStyle", attendanceOptions.find((option) => option.value === value)?.value ?? "")
                }
              />
              <RuleNote rule={rules.attendanceStyle} />
            </ChoiceGroup>
            <ChoiceGroup legend="Finishing the program">
              <div className="grid gap-[var(--space-standard)] sm:grid-cols-2">
                <Field
                  label="Minimum attendance"
                  description={
                    <Stack gap="compact">
                      <span>Optional. The share of sessions a learner must attend.</span>
                      <RuleNote rule={rules.minimumAttendancePercent} />
                    </Stack>
                  }
                  error={error("minimumAttendancePercent")}
                >
                  <Input
                    id={id + "attendance-percent"}
                    inputMode="numeric"
                    maxLength={3}
                    disabled={isLocked("minimumAttendancePercent")}
                    value={draft.minimumAttendancePercent}
                    onChange={(event) => set("minimumAttendancePercent", event.target.value)}
                  />
                </Field>
                <Field
                  label="Minimum hours"
                  description={
                    <Stack gap="compact">
                      <span>Optional. The hours a learner must attend.</span>
                      <RuleNote rule={rules.minimumSeatHours} />
                    </Stack>
                  }
                  error={error("minimumSeatHours")}
                >
                  <Input
                    id={id + "seat-hours"}
                    inputMode="decimal"
                    maxLength={8}
                    disabled={isLocked("minimumSeatHours")}
                    value={draft.minimumSeatHours}
                    onChange={(event) => set("minimumSeatHours", event.target.value)}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Stack gap="compact">
                    <CheckboxField
                      label="An assessment is required to finish"
                      checked={draft.assessmentRequired}
                      disabled={isLocked("assessmentRequired")}
                      onChange={(event) => set("assessmentRequired", event.target.checked)}
                    />
                    <RuleNote rule={rules.assessmentRequired} />
                  </Stack>
                </div>
              </div>
            </ChoiceGroup>
            <ChoiceGroup
              legend="Who else may enroll"
              error={error("eligibility")}
              description={
                <Stack gap="compact">
                  <Typography as="p" tone="muted">
                    Age is set in Who it&apos;s for. Add any other conditions, such as living in the district or
                    finishing a prerequisite.
                  </Typography>
                  <RuleNote rule={rules.eligibility} />
                </Stack>
              }
            >
              <Stack gap="standard" id={id + "eligibility"}>
                {draft.eligibility.map((rule, index) => {
                  const errors = rowErrors(index);
                  const prefix = id + "eligibility-" + index + "-";
                  const position = index + 1;
                  return (
                    <div
                      key={index}
                      role="group"
                      aria-label={`Condition ${position}`}
                      className="grid gap-[var(--space-standard)] border-l border-border pl-[var(--space-standard)] sm:grid-cols-2"
                    >
                      <Field label="Kind" error={errors.kind} required>
                        <Select
                          id={prefix + "kind"}
                          disabled={eligibilityLocked}
                          value={rule.kind}
                          onChange={(event) => updateRule(index, "kind", event.target.value)}
                        >
                          <option value="">Choose a kind</option>
                          {eligibilityKinds.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </Select>
                      </Field>
                      <Field label="How it's checked" error={errors.verification} required>
                        <Select
                          id={prefix + "verification"}
                          disabled={eligibilityLocked}
                          value={rule.verification}
                          onChange={(event) => updateRule(index, "verification", event.target.value)}
                        >
                          <option value="">Choose how it&apos;s checked</option>
                          {verifications.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </Select>
                      </Field>
                      <div className="sm:col-span-2">
                        <Field label="Condition" error={errors.description} required>
                          <Textarea
                            id={prefix + "description"}
                            rows={2}
                            maxLength={500}
                            disabled={eligibilityLocked}
                            value={rule.description}
                            onChange={(event) => updateRule(index, "description", event.target.value)}
                          />
                        </Field>
                      </div>
                      <div className="sm:col-span-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`Remove condition ${position}`}
                          disabled={eligibilityLocked}
                          onClick={() =>
                            set(
                              "eligibility",
                              draft.eligibility.filter((_, item) => item !== index),
                            )
                          }
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  );
                })}
                <Inline>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={eligibilityLocked || draft.eligibility.length >= maxEligibilityRules}
                    onClick={() =>
                      set("eligibility", [...draft.eligibility, { kind: "", description: "", verification: "" }])
                    }
                  >
                    Add a condition
                  </Button>
                </Inline>
              </Stack>
            </ChoiceGroup>
            <ChoiceGroup legend="Staffing and curriculum">
              <div className="grid gap-[var(--space-standard)] sm:grid-cols-2">
                <Field
                  label="Learners per adult"
                  description={
                    <Stack gap="compact">
                      <span>Leave empty if there is no set ratio.</span>
                      <RuleNote rule={rules.learnersPerAdult} />
                    </Stack>
                  }
                  error={error("learnersPerAdult")}
                >
                  <Input
                    id={id + "ratio"}
                    inputMode="numeric"
                    maxLength={3}
                    disabled={isLocked("learnersPerAdult")}
                    value={draft.learnersPerAdult}
                    onChange={(event) => set("learnersPerAdult", event.target.value)}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Stack gap="compact">
                    <CheckboxField
                      label="Curriculum must be approved before classes start"
                      checked={draft.curriculumApprovalRequired}
                      disabled={isLocked("curriculumApprovalRequired")}
                      onChange={(event) => set("curriculumApprovalRequired", event.target.checked)}
                    />
                    <RuleNote rule={rules.curriculumApprovalRequired} />
                  </Stack>
                </div>
              </div>
            </ChoiceGroup>
            <div className="sm:col-span-2">
              <Typography as="p" variant="caption" tone="muted">
                Requirements that follow from your answers, such as staff screening for programs with minors, are listed
                at Review.
              </Typography>
            </div>
          </>
        );
      }}
    </AdministrationCommandForm>,
  );
}

function CredentialDetails({
  idPrefix,
  option,
  credential,
  unitTypes,
  issuers,
  errors,
  disabled,
  onChange,
}: {
  idPrefix: string;
  option: ProgramCredentialTypeOption;
  credential: ProgramCredentialDraft;
  unitTypes: readonly { value: string; label: string }[];
  issuers?: readonly { value: string; label: string }[];
  errors: Partial<Record<CredentialField, string>>;
  disabled: boolean;
  onChange: (field: CredentialField, value: string) => void;
}) {
  const text = (field: CredentialField, required: boolean, description?: string) => (
    <Field label={credentialFieldLabels[field]} description={description} error={errors[field]} required={required}>
      <Input
        id={idPrefix + field}
        maxLength={200}
        disabled={disabled}
        value={credential[field] ?? ""}
        onChange={(event) => onChange(field, event.target.value)}
      />
    </Field>
  );
  const needsDetails =
    option.requiresIssuer ||
    option.requiresUnits ||
    option.requiresContactHours ||
    option.requiresCertifyingBody ||
    option.requiresExamName ||
    option.requiresCompletionRule;
  if (!needsDetails) return null;
  return (
    <div className="grid gap-[var(--space-standard)] border-l border-border pl-[var(--space-standard)] sm:grid-cols-2">
      {option.requiresIssuer && issuers?.length ? (
        <Field label={credentialFieldLabels.issuerOrganizationId} error={errors.issuerOrganizationId} required>
          <Select
            id={idPrefix + "issuerOrganizationId"}
            disabled={disabled}
            value={credential.issuerOrganizationId ?? ""}
            onChange={(event) => onChange("issuerOrganizationId", event.target.value)}
          >
            {issuers.map((issuer) => (
              <option key={issuer.value} value={issuer.value}>
                {issuer.label}
              </option>
            ))}
            <option value="">Someone else, named below</option>
          </Select>
        </Field>
      ) : null}
      {option.requiresIssuer && !credential.issuerOrganizationId
        ? text(
            "issuerName",
            true,
            issuers?.length
              ? "The school, college or body that grants it, when it is not listed."
              : "The school, college or body that grants it.",
          )
        : null}
      {option.requiresUnits ? (
        <>
          <Field label={credentialFieldLabels.unitType} error={errors.unitType} required>
            <Select
              id={idPrefix + "unitType"}
              disabled={disabled}
              value={credential.unitType}
              onChange={(event) => onChange("unitType", event.target.value)}
            >
              <option value="">Choose a unit</option>
              {unitTypes.map((unit) => (
                <option key={unit.value} value={unit.value}>
                  {unit.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={credentialFieldLabels.unitAmount} error={errors.unitAmount} required>
            <Input
              id={idPrefix + "unitAmount"}
              inputMode="decimal"
              maxLength={12}
              disabled={disabled}
              value={credential.unitAmount}
              onChange={(event) => onChange("unitAmount", event.target.value)}
            />
          </Field>
        </>
      ) : null}
      {option.requiresContactHours ? (
        <Field
          label={credentialFieldLabels.contactHours}
          description={option.key === "ceu" ? "Ten contact hours make one CEU." : undefined}
          error={errors.contactHours}
          required
        >
          <Input
            id={idPrefix + "contactHours"}
            inputMode="decimal"
            maxLength={12}
            disabled={disabled}
            value={credential.contactHours}
            onChange={(event) => onChange("contactHours", event.target.value)}
          />
        </Field>
      ) : null}
      {option.requiresCertifyingBody ? text("certifyingBody", true) : null}
      {option.requiresExamName ? text("examName", true) : null}
      {option.requiresCompletionRule ? (
        <div className="sm:col-span-2">
          <Field label={credentialFieldLabels.completionRule} error={errors.completionRule} required>
            <Textarea
              id={idPrefix + "completionRule"}
              rows={2}
              maxLength={500}
              disabled={disabled}
              value={credential.completionRule}
              onChange={(event) => onChange("completionRule", event.target.value)}
            />
          </Field>
        </div>
      ) : null}
    </div>
  );
}
