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
import { useBrentwood } from "../ui/full-context";
import { ArtifactPreview } from "./artifact-preview";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { PageSection } from "./page-section";
import { QueryState, type QueryViewState } from "./query-state";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { RailLayout } from "./rail-layout";
import { ReadinessRequirements, type ReadinessRequirement } from "./operational-records";
import { RecordCommand } from "./record-command";
import { RecordFacts } from "./record-layout";
import { RecordList, RecordRow } from "./record-list";
import { SelectionCard } from "./selection-card";
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";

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

/** One choice the host offers in a list. */
export type ProgramStudioOption = { value: string; label: string };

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

export type ProgramCalendarDateDraft = {
  /** A host-provided option value: a term, a closure kind or a key date kind; empty while unchosen. */
  kind: string;
  name: string;
  /** yyyy-mm-dd */
  startsOn: string;
  /** yyyy-mm-dd; empty for a single day. */
  endsOn: string;
};

export type ProgramCalendarDraft = {
  /** yyyy-mm-dd, required. */
  startsOn: string;
  /** yyyy-mm-dd; required unless ongoing. */
  endsOn: string;
  ongoing: boolean;
  /** yyyy-mm-dd; required when ongoing. */
  reviewOn: string;
  /** "own" or "academic_year". */
  calendarSource: "own" | "academic_year";
  /** An academic year id when following one; empty otherwise. */
  academicYearId: string;
  /** Terms, closures and key dates the program adds. At most 60. */
  dates: readonly ProgramCalendarDateDraft[];
  /** "weekly" | "daily" | "intensive" | "one_time" | "self_paced"; empty until chosen. */
  pattern: string;
  /** Lowercase weekday keys, "monday" … "sunday"; used by weekly. */
  daysOfWeek: readonly string[];
  /** HH:MM, 24-hour; empty for self-paced. */
  startTime: string;
  endTime: string;
  /** An IANA time zone such as America/Chicago. */
  timezone: string;
  /** "onsite" | "online_live" | "self_paced" | "blended" | "facilitated"; empty until chosen. */
  deliveryMode: string;
  /** Blended only, 1-7, typed text. */
  onsiteDaysPerWeek: string;
  onsiteSupervised: boolean;
  /** A site id; empty until chosen. */
  siteId: string;
};

export type ProgramStudioCalendarStep = {
  kind: "calendar";
  form?: AdministrationFormState<ProgramCalendarDraft>;
  /** The organization's academic years to follow, labelled with their dates. */
  academicYears: readonly ProgramStudioOption[];
  /** Terms and closures that come from the chosen academic year, shown read-only. */
  adoptedDates?: readonly { name: string; kind: string; startsOn: string; endsOn: string }[];
  dateKinds: readonly ProgramStudioOption[];
  patterns: readonly ProgramStudioOption[];
  weekdays: readonly ProgramStudioOption[];
  deliveryModes: readonly ProgramStudioOption[];
  sites: readonly ProgramStudioOption[];
  timezones: readonly ProgramStudioOption[];
  /** Messages for one date row, keyed by its index then field. */
  dateErrors?: Partial<Record<number, Partial<Record<keyof ProgramCalendarDateDraft, string>>>>;
  rules?: Partial<
    Record<
      | "startsOn"
      | "endsOn"
      | "ongoing"
      | "reviewOn"
      | "calendarSource"
      | "academicYearId"
      | "dates"
      | "pattern"
      | "daysOfWeek"
      | "startTime"
      | "endTime"
      | "timezone"
      | "deliveryMode"
      | "onsiteDaysPerWeek"
      | "onsiteSupervised"
      | "siteId",
      ProgramStudioFieldRule
    >
  >;
  locked?: string;
};

export type ProgramRegistrationWindowDraft = {
  label: string;
  /** yyyy-mm-dd */
  opensOn: string;
  closesOn: string;
  /** yyyy-mm-dd; empty when there is no late registration. */
  lateUntil: string;
};

export type ProgramAdmissionDraft = {
  /** "direct" | "application" | "invitation" | "sponsored_cohort"; empty until chosen. */
  admission: string;
  /** "full_program" | "drop_in"; empty until chosen. */
  commitment: string;
  /** Typed text, optional, whole number 1-10000. */
  capacity: string;
  waitlist: boolean;
  /** A family may enroll several learners together. */
  familyEnrollment: boolean;
  /** At most 10. */
  registrationWindows: readonly ProgramRegistrationWindowDraft[];
};

export type ProgramStudioAdmissionStep = {
  kind: "admission";
  form?: AdministrationFormState<ProgramAdmissionDraft>;
  admissions: readonly (ProgramStudioOption & { description: string })[];
  commitments: readonly ProgramStudioOption[];
  windowErrors?: Partial<Record<number, Partial<Record<keyof ProgramRegistrationWindowDraft, string>>>>;
  rules?: Partial<Record<keyof ProgramAdmissionDraft, ProgramStudioFieldRule>>;
  locked?: string;
};

export type ProgramPricingDraft = {
  /** "free" | "tuition" | "per_session" | "subscription" | "sponsored"; empty until chosen. */
  priceModel: string;
  /** Typed decimal text; required for tuition, per_session and subscription. */
  amount: string;
  /** ISO 4217, such as USD. */
  currency: string;
  /** Subscription only: "month" | "year"; empty otherwise. */
  billingInterval: string;
  /** "none" | "full_before_start" | "prorated" | "custom"; empty until chosen (not needed when free). */
  refundPolicy: string;
  /** Required when custom; optional otherwise. At most 1000 characters. */
  refundTerms: string;
  /** Host-provided funding source keys. */
  fundingSources: readonly string[];
};

export type ProgramStudioPricingStep = {
  kind: "pricing";
  form?: AdministrationFormState<ProgramPricingDraft>;
  priceModels: readonly (ProgramStudioOption & { description: string })[];
  currencies: readonly ProgramStudioOption[];
  billingIntervals: readonly ProgramStudioOption[];
  refundPolicies: readonly ProgramStudioOption[];
  fundingSources: readonly (ProgramStudioOption & { description: string })[];
  rules?: Partial<Record<keyof ProgramPricingDraft, ProgramStudioFieldRule>>;
  locked?: string;
};

/** One section of the public page: a heading and its text. */
export type ProgramWebsiteSectionDraft = { heading: string; body: string };

/** One question families ask, with its answer. */
export type ProgramWebsiteQuestionDraft = { question: string; answer: string };

/**
 * The program's public page, in the author's words. Facts such as dates, ages, price and location are not
 * typed here: they come from the other steps' answers.
 */
export type ProgramWebsiteDraft = {
  /** Required, at most 120 characters. */
  headline: string;
  /** Required, at most 400 characters; the description search engines show. */
  summary: string;
  /** Up to 6 short lines, each at most 120 characters. */
  highlights: readonly string[];
  /** Up to 8. */
  sections: readonly ProgramWebsiteSectionDraft[];
  /** Up to 12. */
  questions: readonly ProgramWebsiteQuestionDraft[];
};

/** A fact the page shows from another step's answers. `step` is the id of the step that answers it. */
export type ProgramStudioWebsiteFact = { label: string; value: string; step: string };

/** A claim the page makes that needs evidence before families see it, such as awarding credit. */
export type ProgramStudioWebsiteClaim = {
  id: string;
  label: string;
  state: "verified" | "needs_evidence";
  /** Why it needs evidence, or who verified it. */
  reason: string;
};

export type ProgramStudioWebsiteStep = {
  kind: "website";
  facts: readonly ProgramStudioWebsiteFact[];
  claims: readonly ProgramStudioWebsiteClaim[];
  /** Messages for one section, keyed by its index then field. */
  sectionErrors?: Partial<Record<number, Partial<Record<keyof ProgramWebsiteSectionDraft, string>>>>;
  /** Messages for one question, keyed by its index then field. */
  questionErrors?: Partial<Record<number, Partial<Record<keyof ProgramWebsiteQuestionDraft, string>>>>;
  rules?: Partial<Record<keyof ProgramWebsiteDraft, ProgramStudioFieldRule>>;
  form?: AdministrationFormState<ProgramWebsiteDraft>;
  locked?: string;
};

/** One step's answers at Review. Its Edit command opens the step through `onStepChange`. */
export type ProgramStudioReviewSection = {
  /** The step's id. */
  step: string;
  /** The step's title. */
  title: string;
  complete: boolean;
  answers: readonly { label: string; value: string }[];
};

/** Something that must happen because of the answers, and why. */
export type ProgramStudioObligation = {
  id: string;
  /** What must happen. */
  label: string;
  /** Why, such as "Because the program serves minors". Always shown. */
  reason: string;
  /** Where it comes from, such as a requirement's owner or a jurisdiction's name. */
  source?: string;
  state: "ready" | "pending" | "blocked";
};

export type ProgramReviewDraft = {
  /** A jurisdiction whose published requirements apply; "" for none. */
  jurisdictionId: string;
  /** The person has reviewed the answers and what follows from them. */
  confirmed: boolean;
};

/** Every answer, then what follows from them, then confirmation. */
export type ProgramStudioReviewStep = {
  kind: "review";
  sections: readonly ProgramStudioReviewSection[];
  /** What the organization must do. */
  organization: readonly ProgramStudioObligation[];
  /** What families must provide. */
  families: readonly ProgramStudioObligation[];
  /** What families will see and acknowledge. */
  acknowledgements: readonly ProgramStudioObligation[];
  jurisdictions: readonly ProgramStudioOption[];
  rules?: Partial<Record<keyof ProgramReviewDraft, ProgramStudioFieldRule>>;
  form?: AdministrationFormState<ProgramReviewDraft>;
  locked?: string;
};

/** One publishing action. Each is its own command; they are done in order. */
export type ProgramStudioPublishAction = {
  id: "publish" | "open_registration" | "go_live";
  /** Also the action's button text, such as "Publish the program", "Open registration" or "Put the page live". */
  title: string;
  description: string;
  state: "done" | "available" | "blocked";
  /** Why it can't be done yet. Shown when blocked. */
  blockedReason?: string;
  /** An ISO timestamp, shown in the reader's locale and time zone when done. */
  doneAt?: string;
  command: PageCommandState;
  /** Absent when the person can't take the action. */
  onAction?: () => void;
  /** Reverses a done action, such as "Close registration" or "Take the page down". */
  undo?: { label: string; onAction: () => void; command: PageCommandState };
};

/** The three separate actions that publish the program, open registration and put the page live. */
export type ProgramStudioPublishStep = {
  kind: "publish";
  actions: readonly ProgramStudioPublishAction[];
  /** Why no action can be taken here. Shown with the actions' states. */
  locked?: string;
};

export type ProgramStudioCurrentStep =
  | ProgramStudioStartStep
  | ProgramStudioAudienceStep
  | ProgramStudioOutcomesStep
  | ProgramStudioRulesStep
  | ProgramStudioCalendarStep
  | ProgramStudioAdmissionStep
  | ProgramStudioPricingStep
  | ProgramStudioWebsiteStep
  | ProgramStudioReviewStep
  | ProgramStudioPublishStep;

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

const calendarSourceOptions: readonly { value: ProgramCalendarDraft["calendarSource"]; label: string }[] = [
  { value: "own", label: "Use our own calendar" },
  { value: "academic_year", label: "Follow an academic year" },
];
const maxCalendarDates = 60;
const maxRegistrationWindows = 10;
const maxHighlights = 6;
const maxWebsiteSections = 8;
const maxWebsiteQuestions = 12;

/** A yyyy-mm-dd date in the reader's locale; the text itself when it isn't a date. */
function calendarDate(value: string, locale: string) {
  const time = Date.parse(value + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(time)) return value;
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(time);
  } catch {
    return value;
  }
}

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
 * Program Studio: a program's guided setup, one step at a time. The steps choose a starting point, say who
 * the program is for, what learners earn, the program's rules, its calendar, admission and pricing, write its
 * public page, review every answer with what follows from it, then publish the program, open registration and
 * put the page live as three separate actions. A blueprint can suggest answers, which the person may change,
 * or fix them, which the page explains. The host owns the program, its blueprints, validation, persistence,
 * each publishing command and what counts as complete.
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
          ) : step.kind === "rules" ? (
            <RulesStep step={step} />
          ) : step.kind === "calendar" ? (
            <CalendarStep step={step} />
          ) : step.kind === "admission" ? (
            <AdmissionStep step={step} />
          ) : step.kind === "pricing" ? (
            <PricingStep step={step} />
          ) : step.kind === "website" ? (
            <WebsiteStep step={step} onStepChange={onStepChange} />
          ) : step.kind === "review" ? (
            <ReviewStep step={step} onStepChange={onStepChange} />
          ) : (
            <PublishStep step={step} />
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

/** A host's options as select options, after an empty choice. */
function optionElements(placeholder: string, options: readonly ProgramStudioOption[]) {
  return [
    <option key="" value="">
      {placeholder}
    </option>,
    ...options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    )),
  ];
}

/** A field's own description with the blueprint's note under it. */
function described(text: string | undefined, rule: ProgramStudioFieldRule | undefined) {
  if (!text && !rule) return undefined;
  return (
    <Stack gap="compact">
      {text ? <span>{text}</span> : null}
      <RuleNote rule={rule} />
    </Stack>
  );
}

function CalendarStep({ step }: { step: ProgramStudioCalendarStep }) {
  const id = useId();
  const { locale } = useBrentwood();
  const {
    form,
    academicYears,
    adoptedDates = [],
    dateKinds,
    patterns,
    weekdays,
    deliveryModes,
    sites,
    timezones,
    dateErrors = {},
    rules = {},
    locked,
  } = step;
  const section = (children: ReactNode) => (
    <PageSection
      title="Calendar"
      description="When the program runs, when learners meet, how it is delivered and where."
    >
      {children}
    </PageSection>
  );
  if (!form) return section(<Notice tone="info">{locked ?? "These answers can't be changed right now."}</Notice>);
  const { draft, onDraftChange } = form;
  const pending = form.command.kind === "pending";
  const set = <K extends keyof ProgramCalendarDraft>(key: K, value: ProgramCalendarDraft[K]) =>
    onDraftChange({ ...draft, [key]: value });
  const isLocked = (key: keyof ProgramCalendarDraft) => pending || rules[key]?.kind === "locked";
  const datesLocked = isLocked("dates");
  const following = draft.calendarSource === "academic_year";
  const selfPaced = draft.pattern === "self_paced";
  const updateDate = (index: number, field: keyof ProgramCalendarDateDraft, value: string) =>
    set(
      "dates",
      draft.dates.map((date, position) => (position === index ? { ...date, [field]: value } : date)),
    );
  // Days stay in the week's order, whichever is chosen first.
  const toggleDay = (day: string, checked: boolean) =>
    set(
      "daysOfWeek",
      weekdays
        .map((option) => option.value)
        .filter((value) => (value === day ? checked : draft.daysOfWeek.includes(value))),
    );
  return section(
    <AdministrationCommandForm
      label="Calendar"
      state={form}
      submitLabel="Save calendar"
      fields={[
        { key: "startsOn", label: "Starts on", id: id + "starts" },
        { key: "endsOn", label: "Ends on", id: id + "ends" },
        { key: "reviewOn", label: "Review by", id: id + "review" },
        { key: "academicYearId", label: "Academic year", id: id + "academic-year" },
        { key: "dates", label: "Terms, closures and key dates", id: id + "dates" },
        { key: "pattern", label: "Pattern", id: id + "pattern" },
        { key: "daysOfWeek", label: "Days", id: id + "days" },
        { key: "startTime", label: "Start time", id: id + "start-time" },
        { key: "endTime", label: "End time", id: id + "end-time" },
        { key: "timezone", label: "Time zone", id: id + "timezone" },
        { key: "deliveryMode", label: "Delivery", id: id + "delivery" },
        { key: "onsiteDaysPerWeek", label: "Days on site each week", id: id + "onsite-days" },
        { key: "siteId", label: "Site", id: id + "site" },
      ]}
    >
      {(error) => {
        const rowErrors = (index: number) =>
          error("dates") || form.command.kind === "failed" ? (dateErrors[index] ?? {}) : {};
        return (
          <>
            <ChoiceGroup legend="Dates">
              <div className="grid gap-[var(--space-standard)] sm:grid-cols-2">
                <Field
                  label="Starts on"
                  description={described(undefined, rules.startsOn)}
                  error={error("startsOn")}
                  required
                >
                  <Input
                    id={id + "starts"}
                    type="date"
                    disabled={isLocked("startsOn")}
                    value={draft.startsOn}
                    onChange={(event) => set("startsOn", event.target.value)}
                  />
                </Field>
                {draft.ongoing ? (
                  <Field
                    label="Review by"
                    description={described(
                      "Ongoing programs are reviewed each year: rules, notices and the page.",
                      rules.reviewOn,
                    )}
                    error={error("reviewOn")}
                    required
                  >
                    <Input
                      id={id + "review"}
                      type="date"
                      disabled={isLocked("reviewOn")}
                      value={draft.reviewOn}
                      onChange={(event) => set("reviewOn", event.target.value)}
                    />
                  </Field>
                ) : (
                  <Field
                    label="Ends on"
                    description={described(undefined, rules.endsOn)}
                    error={error("endsOn")}
                    required
                  >
                    <Input
                      id={id + "ends"}
                      type="date"
                      disabled={isLocked("endsOn")}
                      value={draft.endsOn}
                      onChange={(event) => set("endsOn", event.target.value)}
                    />
                  </Field>
                )}
                <div className="sm:col-span-2">
                  <Stack gap="compact">
                    <CheckboxField
                      label="Runs without an end date"
                      checked={draft.ongoing}
                      disabled={isLocked("ongoing")}
                      onChange={(event) =>
                        onDraftChange({
                          ...draft,
                          ongoing: event.target.checked,
                          endsOn: event.target.checked ? "" : draft.endsOn,
                          reviewOn: event.target.checked ? draft.reviewOn : "",
                        })
                      }
                    />
                    <RuleNote rule={rules.ongoing} />
                  </Stack>
                </div>
              </div>
            </ChoiceGroup>
            <ChoiceGroup legend="Calendar">
              <Stack gap="standard">
                <Stack gap="compact">
                  <SegmentedControl
                    label="Which calendar does it follow?"
                    name={id + "source"}
                    options={calendarSourceOptions}
                    value={draft.calendarSource}
                    disabled={isLocked("calendarSource")}
                    onValueChange={(value) =>
                      onDraftChange({
                        ...draft,
                        calendarSource: value === "academic_year" ? "academic_year" : "own",
                        academicYearId: value === "academic_year" ? draft.academicYearId : "",
                      })
                    }
                  />
                  <RuleNote rule={rules.calendarSource} />
                </Stack>
                {following ? (
                  <div className="grid gap-[var(--space-standard)] sm:grid-cols-2">
                    <Field
                      label="Academic year"
                      description={described(undefined, rules.academicYearId)}
                      error={error("academicYearId")}
                      required
                    >
                      <Select
                        id={id + "academic-year"}
                        disabled={isLocked("academicYearId")}
                        value={draft.academicYearId}
                        onChange={(event) => set("academicYearId", event.target.value)}
                      >
                        {optionElements("Choose an academic year", academicYears)}
                      </Select>
                    </Field>
                  </div>
                ) : null}
                {following && adoptedDates.length ? (
                  <Stack gap="compact">
                    <Typography as="p" variant="caption" tone="muted">
                      Terms and closures from the academic year. Change them on the academic year.
                    </Typography>
                    <RecordFacts
                      columns={2}
                      items={adoptedDates.map((date) => ({
                        label: date.name,
                        value: `${date.kind}: ${calendarDate(date.startsOn, locale)}${
                          date.endsOn && date.endsOn !== date.startsOn ? ` – ${calendarDate(date.endsOn, locale)}` : ""
                        }`,
                      }))}
                    />
                  </Stack>
                ) : null}
                <ChoiceGroup
                  legend="Terms, closures and key dates"
                  error={error("dates")}
                  description={
                    <Stack gap="compact">
                      <Typography as="p" tone="muted">
                        {following
                          ? "Add dates this program keeps in addition to the academic year's."
                          : "Add the program's terms, the days it is closed and other key dates."}
                      </Typography>
                      <RuleNote rule={rules.dates} />
                    </Stack>
                  }
                >
                  <Stack gap="standard" id={id + "dates"}>
                    {draft.dates.map((date, index) => {
                      const errors = rowErrors(index);
                      const prefix = id + "date-" + index + "-";
                      const position = index + 1;
                      return (
                        <div
                          key={index}
                          role="group"
                          aria-label={`Date ${position}`}
                          className="grid gap-[var(--space-standard)] border-l border-border pl-[var(--space-standard)] sm:grid-cols-2"
                        >
                          <Field label="Kind" error={errors.kind} required>
                            <Select
                              id={prefix + "kind"}
                              disabled={datesLocked}
                              value={date.kind}
                              onChange={(event) => updateDate(index, "kind", event.target.value)}
                            >
                              {optionElements("Choose a kind", dateKinds)}
                            </Select>
                          </Field>
                          <Field label="Name" error={errors.name} required>
                            <Input
                              id={prefix + "name"}
                              maxLength={120}
                              disabled={datesLocked}
                              value={date.name}
                              onChange={(event) => updateDate(index, "name", event.target.value)}
                            />
                          </Field>
                          <Field label="Starts on" error={errors.startsOn} required>
                            <Input
                              id={prefix + "starts"}
                              type="date"
                              disabled={datesLocked}
                              value={date.startsOn}
                              onChange={(event) => updateDate(index, "startsOn", event.target.value)}
                            />
                          </Field>
                          <Field label="Ends on" description="Optional for a single day." error={errors.endsOn}>
                            <Input
                              id={prefix + "ends"}
                              type="date"
                              disabled={datesLocked}
                              value={date.endsOn}
                              onChange={(event) => updateDate(index, "endsOn", event.target.value)}
                            />
                          </Field>
                          <div className="sm:col-span-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Remove date ${position}`}
                              disabled={datesLocked}
                              onClick={() =>
                                set(
                                  "dates",
                                  draft.dates.filter((_, item) => item !== index),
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
                        disabled={datesLocked || draft.dates.length >= maxCalendarDates}
                        onClick={() => set("dates", [...draft.dates, { kind: "", name: "", startsOn: "", endsOn: "" }])}
                      >
                        Add a date
                      </Button>
                    </Inline>
                  </Stack>
                </ChoiceGroup>
              </Stack>
            </ChoiceGroup>
            <ChoiceGroup legend="When learners meet">
              <div className="grid gap-[var(--space-standard)] sm:grid-cols-2">
                <Field
                  label="Pattern"
                  description={described(undefined, rules.pattern)}
                  error={error("pattern")}
                  required
                >
                  <Select
                    id={id + "pattern"}
                    disabled={isLocked("pattern")}
                    value={draft.pattern}
                    onChange={(event) => {
                      const pattern = event.target.value;
                      onDraftChange({
                        ...draft,
                        pattern,
                        daysOfWeek: pattern === "weekly" ? draft.daysOfWeek : [],
                        startTime: pattern === "self_paced" ? "" : draft.startTime,
                        endTime: pattern === "self_paced" ? "" : draft.endTime,
                      });
                    }}
                  >
                    {optionElements("Choose how often learners meet", patterns)}
                  </Select>
                </Field>
                <Field
                  label="Time zone"
                  description={described(undefined, rules.timezone)}
                  error={error("timezone")}
                  required
                >
                  <Select
                    id={id + "timezone"}
                    disabled={isLocked("timezone")}
                    value={draft.timezone}
                    onChange={(event) => set("timezone", event.target.value)}
                  >
                    {optionElements("Choose a time zone", timezones)}
                  </Select>
                </Field>
                {draft.pattern === "weekly" ? (
                  <ChoiceGroup
                    legend="Days"
                    error={error("daysOfWeek")}
                    description={<RuleNote rule={rules.daysOfWeek} />}
                  >
                    <div id={id + "days"} className="grid gap-[var(--space-compact)] sm:grid-cols-4">
                      {weekdays.map((day) => (
                        <CheckboxField
                          key={day.value}
                          label={day.label}
                          checked={draft.daysOfWeek.includes(day.value)}
                          disabled={isLocked("daysOfWeek")}
                          onChange={(event) => toggleDay(day.value, event.target.checked)}
                        />
                      ))}
                    </div>
                  </ChoiceGroup>
                ) : null}
                {selfPaced ? null : (
                  <>
                    <Field
                      label="Start time"
                      description={described(undefined, rules.startTime)}
                      error={error("startTime")}
                      required
                    >
                      <Input
                        id={id + "start-time"}
                        type="time"
                        disabled={isLocked("startTime")}
                        value={draft.startTime}
                        onChange={(event) => set("startTime", event.target.value)}
                      />
                    </Field>
                    <Field
                      label="End time"
                      description={described(undefined, rules.endTime)}
                      error={error("endTime")}
                      required
                    >
                      <Input
                        id={id + "end-time"}
                        type="time"
                        disabled={isLocked("endTime")}
                        value={draft.endTime}
                        onChange={(event) => set("endTime", event.target.value)}
                      />
                    </Field>
                  </>
                )}
              </div>
            </ChoiceGroup>
            <ChoiceGroup legend="Delivery and site">
              <div className="grid gap-[var(--space-standard)] sm:grid-cols-2">
                <Field
                  label="Delivery"
                  description={described(undefined, rules.deliveryMode)}
                  error={error("deliveryMode")}
                  required
                >
                  <Select
                    id={id + "delivery"}
                    disabled={isLocked("deliveryMode")}
                    value={draft.deliveryMode}
                    onChange={(event) => {
                      const deliveryMode = event.target.value;
                      const blended = deliveryMode === "blended";
                      onDraftChange({
                        ...draft,
                        deliveryMode,
                        onsiteDaysPerWeek: blended ? draft.onsiteDaysPerWeek : "",
                        onsiteSupervised: blended ? draft.onsiteSupervised : false,
                      });
                    }}
                  >
                    {optionElements("Choose how it is delivered", deliveryModes)}
                  </Select>
                </Field>
                <Field label="Site" description={described(undefined, rules.siteId)} error={error("siteId")}>
                  <Select
                    id={id + "site"}
                    disabled={isLocked("siteId")}
                    value={draft.siteId}
                    onChange={(event) => set("siteId", event.target.value)}
                  >
                    {optionElements("Choose a site", sites)}
                  </Select>
                </Field>
                {draft.deliveryMode === "blended" ? (
                  <>
                    <Field
                      label="Days on site each week"
                      description={described("From 1 to 7.", rules.onsiteDaysPerWeek)}
                      error={error("onsiteDaysPerWeek")}
                      required
                    >
                      <Input
                        id={id + "onsite-days"}
                        inputMode="numeric"
                        maxLength={1}
                        disabled={isLocked("onsiteDaysPerWeek")}
                        value={draft.onsiteDaysPerWeek}
                        onChange={(event) => set("onsiteDaysPerWeek", event.target.value)}
                      />
                    </Field>
                    <div className="sm:col-span-2">
                      <Stack gap="compact">
                        <CheckboxField
                          label="Time on site is supervised"
                          checked={draft.onsiteSupervised}
                          disabled={isLocked("onsiteSupervised")}
                          onChange={(event) => set("onsiteSupervised", event.target.checked)}
                        />
                        <RuleNote rule={rules.onsiteSupervised} />
                      </Stack>
                    </div>
                  </>
                ) : null}
              </div>
            </ChoiceGroup>
          </>
        );
      }}
    </AdministrationCommandForm>,
  );
}

function AdmissionStep({ step }: { step: ProgramStudioAdmissionStep }) {
  const id = useId();
  const { form, admissions, commitments, windowErrors = {}, rules = {}, locked } = step;
  const section = (children: ReactNode) => (
    <PageSection
      title="Admission"
      description="How learners get a place, how many can join and when registration is open."
    >
      {children}
    </PageSection>
  );
  if (!form) return section(<Notice tone="info">{locked ?? "These answers can't be changed right now."}</Notice>);
  const { draft, onDraftChange } = form;
  const pending = form.command.kind === "pending";
  const set = <K extends keyof ProgramAdmissionDraft>(key: K, value: ProgramAdmissionDraft[K]) =>
    onDraftChange({ ...draft, [key]: value });
  const isLocked = (key: keyof ProgramAdmissionDraft) => pending || rules[key]?.kind === "locked";
  const windowsLocked = isLocked("registrationWindows");
  const noCapacity = draft.capacity.trim() === "";
  const updateWindow = (index: number, field: keyof ProgramRegistrationWindowDraft, value: string) =>
    set(
      "registrationWindows",
      draft.registrationWindows.map((entry, position) => (position === index ? { ...entry, [field]: value } : entry)),
    );
  return section(
    <AdministrationCommandForm
      label="Admission"
      state={form}
      submitLabel="Save admission"
      fields={[
        { key: "admission", label: "How learners are admitted", id: id + "admission" },
        { key: "commitment", label: "Commitment", id: id + "commitment" },
        { key: "capacity", label: "Capacity", id: id + "capacity" },
        { key: "registrationWindows", label: "Registration", id: id + "windows" },
      ]}
    >
      {(error) => {
        const rowErrors = (index: number) =>
          error("registrationWindows") || form.command.kind === "failed" ? (windowErrors[index] ?? {}) : {};
        return (
          <>
            <ChoiceGroup
              legend="How learners are admitted"
              error={error("admission")}
              description={<RuleNote rule={rules.admission} />}
            >
              <div id={id + "admission"} className="grid gap-[var(--space-compact)] sm:grid-cols-2">
                {admissions.map((option) => (
                  <SelectionCard
                    key={option.value}
                    kind="radio"
                    compact
                    name={id + "admission"}
                    value={option.value}
                    title={option.label}
                    detail={option.description}
                    checked={draft.admission === option.value}
                    disabled={isLocked("admission")}
                    onChange={(checked) => checked && set("admission", option.value)}
                  />
                ))}
              </div>
              <Notice tone="info">
                Guardian consent is not an admission choice. It follows from who the program is for.
              </Notice>
            </ChoiceGroup>
            <ChoiceGroup legend="Commitment" error={error("commitment")}>
              <SegmentedControl
                label="How learners join"
                name={id + "commitment"}
                options={commitments}
                value={draft.commitment}
                disabled={isLocked("commitment")}
                onValueChange={(value) => set("commitment", value)}
              />
              <RuleNote rule={rules.commitment} />
            </ChoiceGroup>
            <ChoiceGroup legend="Places">
              <div className="grid gap-[var(--space-standard)] sm:grid-cols-2">
                <Field
                  label="Capacity"
                  description={described("Leave empty for no limit.", rules.capacity)}
                  error={error("capacity")}
                >
                  <Input
                    id={id + "capacity"}
                    inputMode="numeric"
                    maxLength={5}
                    disabled={isLocked("capacity")}
                    value={draft.capacity}
                    onChange={(event) =>
                      onDraftChange({
                        ...draft,
                        capacity: event.target.value,
                        waitlist: event.target.value.trim() === "" ? false : draft.waitlist,
                      })
                    }
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Stack gap="compact">
                    <CheckboxField
                      label="Keep a waitlist when the program is full"
                      checked={draft.waitlist}
                      disabled={noCapacity || isLocked("waitlist")}
                      onChange={(event) => set("waitlist", event.target.checked)}
                    />
                    <RuleNote rule={rules.waitlist} />
                  </Stack>
                </div>
                <div className="sm:col-span-2">
                  <Stack gap="compact">
                    <CheckboxField
                      label="Families can enroll several learners together"
                      checked={draft.familyEnrollment}
                      disabled={isLocked("familyEnrollment")}
                      onChange={(event) => set("familyEnrollment", event.target.checked)}
                    />
                    <RuleNote rule={rules.familyEnrollment} />
                  </Stack>
                </div>
              </div>
            </ChoiceGroup>
            <ChoiceGroup
              legend="Registration"
              error={error("registrationWindows")}
              description={
                <Stack gap="compact">
                  <Typography as="p" tone="muted">
                    When families can register. Add a window for each registration period.
                  </Typography>
                  <RuleNote rule={rules.registrationWindows} />
                </Stack>
              }
            >
              <Stack gap="standard" id={id + "windows"}>
                {draft.registrationWindows.map((entry, index) => {
                  const errors = rowErrors(index);
                  const prefix = id + "window-" + index + "-";
                  const position = index + 1;
                  return (
                    <div
                      key={index}
                      role="group"
                      aria-label={`Registration window ${position}`}
                      className="grid gap-[var(--space-standard)] border-l border-border pl-[var(--space-standard)] sm:grid-cols-2"
                    >
                      <div className="sm:col-span-2">
                        <Field label="Label" error={errors.label} required>
                          <Input
                            id={prefix + "label"}
                            maxLength={120}
                            disabled={windowsLocked}
                            value={entry.label}
                            onChange={(event) => updateWindow(index, "label", event.target.value)}
                          />
                        </Field>
                      </div>
                      <Field label="Opens on" error={errors.opensOn} required>
                        <Input
                          id={prefix + "opens"}
                          type="date"
                          disabled={windowsLocked}
                          value={entry.opensOn}
                          onChange={(event) => updateWindow(index, "opensOn", event.target.value)}
                        />
                      </Field>
                      <Field label="Closes on" error={errors.closesOn} required>
                        <Input
                          id={prefix + "closes"}
                          type="date"
                          disabled={windowsLocked}
                          value={entry.closesOn}
                          onChange={(event) => updateWindow(index, "closesOn", event.target.value)}
                        />
                      </Field>
                      <Field
                        label="Late registration until"
                        description="Optional. Leave empty for no late registration."
                        error={errors.lateUntil}
                      >
                        <Input
                          id={prefix + "late"}
                          type="date"
                          disabled={windowsLocked}
                          value={entry.lateUntil}
                          onChange={(event) => updateWindow(index, "lateUntil", event.target.value)}
                        />
                      </Field>
                      <div className="sm:col-span-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`Remove registration window ${position}`}
                          disabled={windowsLocked}
                          onClick={() =>
                            set(
                              "registrationWindows",
                              draft.registrationWindows.filter((_, item) => item !== index),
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
                    disabled={windowsLocked || draft.registrationWindows.length >= maxRegistrationWindows}
                    onClick={() =>
                      set("registrationWindows", [
                        ...draft.registrationWindows,
                        { label: "", opensOn: "", closesOn: "", lateUntil: "" },
                      ])
                    }
                  >
                    Add a registration window
                  </Button>
                </Inline>
              </Stack>
            </ChoiceGroup>
          </>
        );
      }}
    </AdministrationCommandForm>,
  );
}

function PricingStep({ step }: { step: ProgramStudioPricingStep }) {
  const id = useId();
  const { form, priceModels, currencies, billingIntervals, refundPolicies, fundingSources, rules = {}, locked } = step;
  const section = (children: ReactNode) => (
    <PageSection
      title="Pricing"
      description="What families pay, what they can get back and which funding can pay for it."
    >
      {children}
    </PageSection>
  );
  if (!form) return section(<Notice tone="info">{locked ?? "These answers can't be changed right now."}</Notice>);
  const { draft, onDraftChange } = form;
  const pending = form.command.kind === "pending";
  const set = <K extends keyof ProgramPricingDraft>(key: K, value: ProgramPricingDraft[K]) =>
    onDraftChange({ ...draft, [key]: value });
  const isLocked = (key: keyof ProgramPricingDraft) => pending || rules[key]?.kind === "locked";
  const free = draft.priceModel === "free";
  const showsAmount = !free && draft.priceModel !== "sponsored";
  const choosePrice = (priceModel: string) => {
    const priced = priceModel !== "free" && priceModel !== "sponsored";
    onDraftChange({
      ...draft,
      priceModel,
      amount: priced ? draft.amount : "",
      billingInterval: priceModel === "subscription" ? draft.billingInterval : "",
      refundPolicy: priceModel === "free" ? "" : draft.refundPolicy,
      refundTerms: priceModel === "free" ? "" : draft.refundTerms,
    });
  };
  const toggleFunding = (key: string, checked: boolean) =>
    set(
      "fundingSources",
      fundingSources
        .map((option) => option.value)
        .filter((value) => (value === key ? checked : draft.fundingSources.includes(value))),
    );
  return section(
    <AdministrationCommandForm
      label="Pricing"
      state={form}
      submitLabel="Save pricing"
      fields={[
        { key: "priceModel", label: "Price", id: id + "price" },
        { key: "amount", label: "Amount", id: id + "amount" },
        { key: "currency", label: "Currency", id: id + "currency" },
        { key: "billingInterval", label: "Billing", id: id + "billing" },
        { key: "refundPolicy", label: "Refunds", id: id + "refunds" },
        { key: "refundTerms", label: "Refund terms", id: id + "refund-terms" },
        { key: "fundingSources", label: "Funding families can use", id: id + "funding" },
      ]}
    >
      {(error) => (
        <>
          <ChoiceGroup legend="Price" error={error("priceModel")} description={<RuleNote rule={rules.priceModel} />}>
            <div id={id + "price"} className="grid gap-[var(--space-compact)] sm:grid-cols-2">
              {priceModels.map((option) => (
                <SelectionCard
                  key={option.value}
                  kind="radio"
                  compact
                  name={id + "price"}
                  value={option.value}
                  title={option.label}
                  detail={option.description}
                  checked={draft.priceModel === option.value}
                  disabled={isLocked("priceModel")}
                  onChange={(checked) => checked && choosePrice(option.value)}
                />
              ))}
            </div>
            {showsAmount ? (
              <div className="grid gap-[var(--space-standard)] sm:grid-cols-2">
                <Field label="Amount" description={described(undefined, rules.amount)} error={error("amount")} required>
                  <Input
                    id={id + "amount"}
                    inputMode="decimal"
                    maxLength={12}
                    disabled={isLocked("amount")}
                    value={draft.amount}
                    onChange={(event) => set("amount", event.target.value)}
                  />
                </Field>
                <Field
                  label="Currency"
                  description={described(undefined, rules.currency)}
                  error={error("currency")}
                  required
                >
                  <Select
                    id={id + "currency"}
                    disabled={isLocked("currency")}
                    value={draft.currency}
                    onChange={(event) => set("currency", event.target.value)}
                  >
                    {optionElements("Choose a currency", currencies)}
                  </Select>
                </Field>
                {draft.priceModel === "subscription" ? (
                  <Field
                    label="Billing"
                    description={described(undefined, rules.billingInterval)}
                    error={error("billingInterval")}
                    required
                  >
                    <Select
                      id={id + "billing"}
                      disabled={isLocked("billingInterval")}
                      value={draft.billingInterval}
                      onChange={(event) => set("billingInterval", event.target.value)}
                    >
                      {optionElements("Choose how often families pay", billingIntervals)}
                    </Select>
                  </Field>
                ) : null}
              </div>
            ) : null}
          </ChoiceGroup>
          {free ? null : (
            <>
              <Field
                label="Refunds"
                description={described(undefined, rules.refundPolicy)}
                error={error("refundPolicy")}
                required
              >
                <Select
                  id={id + "refunds"}
                  disabled={isLocked("refundPolicy")}
                  value={draft.refundPolicy}
                  onChange={(event) => set("refundPolicy", event.target.value)}
                >
                  {optionElements("Choose a refund policy", refundPolicies)}
                </Select>
              </Field>
              <div className="sm:col-span-2">
                <Field
                  label="Refund terms"
                  description={described("Shown to families before they pay.", rules.refundTerms)}
                  error={error("refundTerms")}
                  required={draft.refundPolicy === "custom"}
                >
                  <Textarea
                    id={id + "refund-terms"}
                    rows={3}
                    maxLength={1000}
                    disabled={isLocked("refundTerms")}
                    value={draft.refundTerms}
                    onChange={(event) => set("refundTerms", event.target.value)}
                  />
                </Field>
              </div>
            </>
          )}
          <ChoiceGroup
            legend="Funding families can use"
            error={error("fundingSources")}
            description={<RuleNote rule={rules.fundingSources} />}
          >
            <div id={id + "funding"} className="grid gap-[var(--space-compact)] sm:grid-cols-2">
              {fundingSources.map((option) => (
                <CheckboxField
                  key={option.value}
                  label={option.label}
                  description={option.description}
                  checked={draft.fundingSources.includes(option.value)}
                  disabled={isLocked("fundingSources")}
                  onChange={(event) => toggleFunding(option.value, event.target.checked)}
                />
              ))}
            </div>
          </ChoiceGroup>
        </>
      )}
    </AdministrationCommandForm>,
  );
}

const claimStates: Record<ProgramStudioWebsiteClaim["state"], { tone: StatusTone; label: string }> = {
  verified: { tone: "success", label: "Verified" },
  needs_evidence: { tone: "attention", label: "Needs evidence" },
};

/** The facts the page takes from other steps, each with a way back to its step, and the page's claims. */
function WebsiteContext({
  facts,
  claims,
  onStepChange,
}: {
  facts: readonly ProgramStudioWebsiteFact[];
  claims: readonly ProgramStudioWebsiteClaim[];
  onStepChange: (id: string) => void;
}) {
  return (
    <Stack gap="standard">
      <Panel
        title="From your answers"
        headingLevel="h3"
        description="The page shows these from the other steps. Change them where they are answered."
      >
        <RecordList presentation="plain" label="Facts" empty="Facts appear here as the other steps are answered.">
          {facts.map((fact) => (
            <RecordRow
              key={fact.label}
              context={fact.label}
              title={fact.value}
              actions={
                <RecordCommand label="Change" name={`Change ${fact.label}`} onClick={() => onStepChange(fact.step)} />
              }
            />
          ))}
        </RecordList>
      </Panel>
      <Panel title="Claims" headingLevel="h3" description="What the page says that needs evidence.">
        <RecordList presentation="plain" label="Claims" empty="The page makes no claims that need evidence.">
          {claims.map((claim) => (
            <RecordRow
              key={claim.id}
              title={claim.label}
              status={<StatusBadge tone={claimStates[claim.state].tone}>{claimStates[claim.state].label}</StatusBadge>}
            >
              <Typography as="p" tone="muted">
                {claim.reason}
              </Typography>
            </RecordRow>
          ))}
        </RecordList>
      </Panel>
    </Stack>
  );
}

/** The public page as families will see it, from the draft and the facts. */
function WebsitePreview({ draft, facts }: { draft: ProgramWebsiteDraft; facts: readonly ProgramStudioWebsiteFact[] }) {
  const highlights = draft.highlights.filter((line) => line.trim());
  const sections = draft.sections.filter((section) => section.heading.trim() || section.body.trim());
  const questions = draft.questions.filter((entry) => entry.question.trim() || entry.answer.trim());
  return (
    <ArtifactPreview title="Page preview" state={{ kind: "ready" }}>
      <Stack gap="standard">
        {/* The previewed page's own header: its headline and summary. */}
        <header className="flex flex-col gap-[var(--space-compact)]">
          <Typography as="h3" variant="section" tone={draft.headline.trim() ? "default" : "muted"}>
            {draft.headline.trim() || "Your headline"}
          </Typography>
          <Typography as="p" variant="reading" tone={draft.summary.trim() ? "default" : "muted"}>
            {draft.summary.trim() || "Your summary"}
          </Typography>
        </header>
        {highlights.length ? (
          <ul aria-label="Highlights" className="list-disc space-y-[var(--space-compact)] ps-[var(--space-relaxed)]">
            {highlights.map((line, index) => (
              <li key={index}>
                <Typography>{line}</Typography>
              </li>
            ))}
          </ul>
        ) : null}
        <RecordFacts
          label="Program facts"
          columns={2}
          items={facts.map((fact) => ({ label: fact.label, value: fact.value }))}
        />
        {sections.map((section, index) => (
          <Stack key={index} gap="compact">
            <Typography as="h4" variant="subheading">
              {section.heading}
            </Typography>
            <Typography as="p" variant="reading">
              {section.body}
            </Typography>
          </Stack>
        ))}
        {questions.length ? (
          <Stack gap="compact">
            <Typography as="h4" variant="subheading">
              Questions families ask
            </Typography>
            {questions.map((entry, index) => (
              <Stack key={index} gap="compact">
                <Typography as="p" weight="strong">
                  {entry.question}
                </Typography>
                <Typography as="p" variant="reading">
                  {entry.answer}
                </Typography>
              </Stack>
            ))}
          </Stack>
        ) : null}
      </Stack>
    </ArtifactPreview>
  );
}

function WebsiteStep({ step, onStepChange }: { step: ProgramStudioWebsiteStep; onStepChange: (id: string) => void }) {
  const id = useId();
  const { form, facts, claims, sectionErrors = {}, questionErrors = {}, rules = {}, locked } = step;
  const context = <WebsiteContext facts={facts} claims={claims} onStepChange={onStepChange} />;
  const section = (children: ReactNode) => (
    <PageSection
      title="Website"
      description="The program's public page. Write what families read; facts come from your other answers."
    >
      <RailLayout railLabel="Facts and claims" rail={context}>
        {children}
      </RailLayout>
    </PageSection>
  );
  if (!form) return section(<Notice tone="info">{locked ?? "These answers can't be changed right now."}</Notice>);
  const { draft, onDraftChange } = form;
  const pending = form.command.kind === "pending";
  const set = <K extends keyof ProgramWebsiteDraft>(key: K, value: ProgramWebsiteDraft[K]) =>
    onDraftChange({ ...draft, [key]: value });
  const isLocked = (key: keyof ProgramWebsiteDraft) => pending || rules[key]?.kind === "locked";
  const highlightsLocked = isLocked("highlights");
  const sectionsLocked = isLocked("sections");
  const questionsLocked = isLocked("questions");
  const updateSection = (index: number, field: keyof ProgramWebsiteSectionDraft, value: string) =>
    set(
      "sections",
      draft.sections.map((entry, position) => (position === index ? { ...entry, [field]: value } : entry)),
    );
  const updateQuestion = (index: number, field: keyof ProgramWebsiteQuestionDraft, value: string) =>
    set(
      "questions",
      draft.questions.map((entry, position) => (position === index ? { ...entry, [field]: value } : entry)),
    );
  return (
    <Stack gap="relaxed">
      {section(
        <AdministrationCommandForm
          label="Website"
          state={form}
          submitLabel="Save page"
          fields={[
            { key: "headline", label: "Headline", id: id + "headline" },
            { key: "summary", label: "Summary", id: id + "summary" },
            { key: "highlights", label: "Highlights", id: id + "highlights" },
            { key: "sections", label: "Sections", id: id + "sections" },
            { key: "questions", label: "Questions families ask", id: id + "questions" },
          ]}
        >
          {(error) => {
            const failed = form.command.kind === "failed";
            const sectionRowErrors = (index: number) =>
              error("sections") || failed ? (sectionErrors[index] ?? {}) : {};
            const questionRowErrors = (index: number) =>
              error("questions") || failed ? (questionErrors[index] ?? {}) : {};
            return (
              <>
                <div className="sm:col-span-2">
                  <Field
                    label="Headline"
                    description={described(undefined, rules.headline)}
                    error={error("headline")}
                    required
                  >
                    <Input
                      id={id + "headline"}
                      maxLength={120}
                      disabled={isLocked("headline")}
                      value={draft.headline}
                      onChange={(event) => set("headline", event.target.value)}
                    />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field
                    label="Summary"
                    description={described("Shown in search results and link previews.", rules.summary)}
                    error={error("summary")}
                    required
                  >
                    <Textarea
                      id={id + "summary"}
                      rows={3}
                      maxLength={400}
                      disabled={isLocked("summary")}
                      value={draft.summary}
                      onChange={(event) => set("summary", event.target.value)}
                    />
                  </Field>
                </div>
                <ChoiceGroup
                  legend="Highlights"
                  error={error("highlights")}
                  description={
                    <Stack gap="compact">
                      <Typography as="p" tone="muted">
                        Up to six short lines families see first.
                      </Typography>
                      <RuleNote rule={rules.highlights} />
                    </Stack>
                  }
                >
                  <Stack gap="standard" id={id + "highlights"}>
                    {draft.highlights.map((line, index) => {
                      const position = index + 1;
                      return (
                        <div key={index} className="grid items-end gap-[var(--space-compact)] sm:grid-cols-[1fr_auto]">
                          <Field label={`Highlight ${position}`}>
                            <Input
                              id={id + "highlight-" + index}
                              maxLength={120}
                              disabled={highlightsLocked}
                              value={line}
                              onChange={(event) =>
                                set(
                                  "highlights",
                                  draft.highlights.map((item, other) => (other === index ? event.target.value : item)),
                                )
                              }
                            />
                          </Field>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-label={`Remove highlight ${position}`}
                            disabled={highlightsLocked}
                            onClick={() =>
                              set(
                                "highlights",
                                draft.highlights.filter((_, item) => item !== index),
                              )
                            }
                          >
                            Remove
                          </Button>
                        </div>
                      );
                    })}
                    <Inline>
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={highlightsLocked || draft.highlights.length >= maxHighlights}
                        onClick={() => set("highlights", [...draft.highlights, ""])}
                      >
                        Add a highlight
                      </Button>
                    </Inline>
                  </Stack>
                </ChoiceGroup>
                <ChoiceGroup
                  legend="Sections"
                  error={error("sections")}
                  description={
                    <Stack gap="compact">
                      <Typography as="p" tone="muted">
                        Up to eight sections, such as what learners do or what to bring.
                      </Typography>
                      <RuleNote rule={rules.sections} />
                    </Stack>
                  }
                >
                  <Stack gap="standard" id={id + "sections"}>
                    {draft.sections.map((entry, index) => {
                      const errors = sectionRowErrors(index);
                      const prefix = id + "section-" + index + "-";
                      const position = index + 1;
                      return (
                        <div
                          key={index}
                          role="group"
                          aria-label={`Section ${position}`}
                          className="grid gap-[var(--space-standard)] border-l border-border pl-[var(--space-standard)]"
                        >
                          <Field label="Heading" error={errors.heading} required>
                            <Input
                              id={prefix + "heading"}
                              maxLength={120}
                              disabled={sectionsLocked}
                              value={entry.heading}
                              onChange={(event) => updateSection(index, "heading", event.target.value)}
                            />
                          </Field>
                          <Field label="Text" error={errors.body} required>
                            <Textarea
                              id={prefix + "body"}
                              rows={4}
                              maxLength={4000}
                              disabled={sectionsLocked}
                              value={entry.body}
                              onChange={(event) => updateSection(index, "body", event.target.value)}
                            />
                          </Field>
                          <div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Remove section ${position}`}
                              disabled={sectionsLocked}
                              onClick={() =>
                                set(
                                  "sections",
                                  draft.sections.filter((_, item) => item !== index),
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
                        disabled={sectionsLocked || draft.sections.length >= maxWebsiteSections}
                        onClick={() => set("sections", [...draft.sections, { heading: "", body: "" }])}
                      >
                        Add a section
                      </Button>
                    </Inline>
                  </Stack>
                </ChoiceGroup>
                <ChoiceGroup
                  legend="Questions families ask"
                  error={error("questions")}
                  description={
                    <Stack gap="compact">
                      <Typography as="p" tone="muted">
                        Up to twelve questions with their answers.
                      </Typography>
                      <RuleNote rule={rules.questions} />
                    </Stack>
                  }
                >
                  <Stack gap="standard" id={id + "questions"}>
                    {draft.questions.map((entry, index) => {
                      const errors = questionRowErrors(index);
                      const prefix = id + "question-" + index + "-";
                      const position = index + 1;
                      return (
                        <div
                          key={index}
                          role="group"
                          aria-label={`Question ${position}`}
                          className="grid gap-[var(--space-standard)] border-l border-border pl-[var(--space-standard)]"
                        >
                          <Field label="Question" error={errors.question} required>
                            <Input
                              id={prefix + "question"}
                              maxLength={200}
                              disabled={questionsLocked}
                              value={entry.question}
                              onChange={(event) => updateQuestion(index, "question", event.target.value)}
                            />
                          </Field>
                          <Field label="Answer" error={errors.answer} required>
                            <Textarea
                              id={prefix + "answer"}
                              rows={3}
                              maxLength={2000}
                              disabled={questionsLocked}
                              value={entry.answer}
                              onChange={(event) => updateQuestion(index, "answer", event.target.value)}
                            />
                          </Field>
                          <div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Remove question ${position}`}
                              disabled={questionsLocked}
                              onClick={() =>
                                set(
                                  "questions",
                                  draft.questions.filter((_, item) => item !== index),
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
                        disabled={questionsLocked || draft.questions.length >= maxWebsiteQuestions}
                        onClick={() => set("questions", [...draft.questions, { question: "", answer: "" }])}
                      >
                        Add a question
                      </Button>
                    </Inline>
                  </Stack>
                </ChoiceGroup>
              </>
            );
          }}
        </AdministrationCommandForm>,
      )}
      <WebsitePreview draft={draft} facts={facts} />
    </Stack>
  );
}

const obligationRequirement = (obligation: ProgramStudioObligation): ReadinessRequirement => ({
  id: obligation.id,
  label: obligation.label,
  state: obligation.state,
  detail: obligation.reason,
  ...(obligation.source ? { sourceLabel: obligation.source } : {}),
});

function ReviewStep({ step, onStepChange }: { step: ProgramStudioReviewStep; onStepChange: (id: string) => void }) {
  const id = useId();
  const { locale } = useBrentwood();
  const { form, sections, organization, families, acknowledgements, jurisdictions, rules = {}, locked } = step;
  const remaining = sections.filter((section) => !section.complete).map((section) => section.title);
  let remainingText = remaining.join(", ");
  try {
    remainingText = new Intl.ListFormat(locale, { type: "conjunction" }).format(remaining);
  } catch {
    // The plain list stays.
  }
  return (
    <Stack gap="relaxed">
      <PageSection title="Review" description="Every answer, then what follows from them. Confirm when they are right.">
        {remaining.length ? (
          <Notice tone="info">{`Finish ${remainingText} before you confirm the review.`}</Notice>
        ) : null}
        <Stack gap="standard">
          {sections.map((section) => (
            <Panel
              key={section.step}
              title={section.title}
              headingLevel="h3"
              actions={
                <Inline gap="compact">
                  {section.complete ? null : <StatusBadge tone="attention">Not finished</StatusBadge>}
                  {form ? (
                    <RecordCommand
                      label="Edit"
                      name={`Edit ${section.title}`}
                      onClick={() => onStepChange(section.step)}
                    />
                  ) : null}
                </Inline>
              }
            >
              {section.answers.length ? (
                <RecordFacts columns={2} items={section.answers} />
              ) : (
                <Typography as="p" tone="muted">
                  Not answered yet.
                </Typography>
              )}
            </Panel>
          ))}
        </Stack>
      </PageSection>
      <ReadinessRequirements
        title="You must do"
        description="What your organization must do because of these answers."
        items={organization.map(obligationRequirement)}
      />
      <ReadinessRequirements
        title="Families must provide"
        description="What families must give you before a learner can enroll."
        items={families.map(obligationRequirement)}
      />
      <ReadinessRequirements
        title="Families will see and acknowledge"
        description="What families read and accept when they enroll."
        items={acknowledgements.map(obligationRequirement)}
      />
      <PageSection title="Confirm" description="Confirming records that you reviewed the answers; it does not publish.">
        {form ? (
          <AdministrationCommandForm
            label="Confirm review"
            state={form}
            submitLabel="Confirm review"
            fields={[
              { key: "jurisdictionId", label: "Jurisdiction", id: id + "jurisdiction" },
              { key: "confirmed", label: "Confirmation", id: id + "confirmed" },
            ]}
          >
            {(error) => {
              const pending = form.command.kind === "pending";
              const { draft, onDraftChange } = form;
              return (
                <>
                  <Field
                    label="Jurisdiction"
                    description={described(
                      "Optional. Adds that jurisdiction's published requirements.",
                      rules.jurisdictionId,
                    )}
                    error={error("jurisdictionId")}
                  >
                    <Select
                      id={id + "jurisdiction"}
                      disabled={pending || rules.jurisdictionId?.kind === "locked"}
                      value={draft.jurisdictionId}
                      onChange={(event) => onDraftChange({ ...draft, jurisdictionId: event.target.value })}
                    >
                      {optionElements("No jurisdiction", jurisdictions)}
                    </Select>
                  </Field>
                  <div className="sm:col-span-2">
                    <Stack gap="compact">
                      <CheckboxField
                        id={id + "confirmed"}
                        label="I have reviewed these answers and what follows from them"
                        checked={draft.confirmed}
                        error={error("confirmed")}
                        disabled={pending || rules.confirmed?.kind === "locked"}
                        onChange={(event) => onDraftChange({ ...draft, confirmed: event.target.checked })}
                      />
                      <RuleNote rule={rules.confirmed} />
                    </Stack>
                  </div>
                </>
              );
            }}
          </AdministrationCommandForm>
        ) : (
          <Notice tone="info">{locked ?? "This review can't be confirmed right now."}</Notice>
        )}
      </PageSection>
    </Stack>
  );
}

const publishStates: Record<ProgramStudioPublishAction["state"], { tone: StatusTone; label: string }> = {
  done: { tone: "success", label: "Done" },
  available: { tone: "info", label: "Ready" },
  blocked: { tone: "attention", label: "Blocked" },
};

function PublishStep({ step }: { step: ProgramStudioPublishStep }) {
  const { locale, timeZone } = useBrentwood();
  const { actions, locked } = step;
  const formatTime = (value: string) => {
    const time = new Date(value);
    if (Number.isNaN(time.getTime())) return value;
    try {
      return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone }).format(time);
    } catch {
      return value;
    }
  };
  return (
    <PageSection
      title="Publish"
      description="Three separate actions, done in order. Each takes effect on its own and the next waits for it."
    >
      {locked ? <Notice tone="info">{locked}</Notice> : null}
      <RecordList ordered label="Publishing actions">
        {actions.map((action) => {
          const pending = action.command.kind === "pending";
          const undo = action.undo;
          return (
            <RecordRow
              key={action.id}
              title={action.title}
              headingLevel="h3"
              status={
                <StatusBadge tone={publishStates[action.state].tone}>{publishStates[action.state].label}</StatusBadge>
              }
              actions={
                locked ? null : action.state === "available" && action.onAction ? (
                  <Button loading={pending} onClick={action.onAction}>
                    {action.title}
                  </Button>
                ) : action.state === "done" && undo ? (
                  <Button variant="outline" loading={undo.command.kind === "pending"} onClick={undo.onAction}>
                    {undo.label}
                  </Button>
                ) : null
              }
            >
              <Typography as="p" tone="muted">
                {action.description}
              </Typography>
              {action.state === "blocked" && action.blockedReason ? (
                <Typography as="p">{action.blockedReason}</Typography>
              ) : null}
              {action.state === "done" && action.doneAt ? (
                <Typography as="p" variant="caption" tone="muted">
                  Done <time dateTime={action.doneAt}>{formatTime(action.doneAt)}</time>
                </Typography>
              ) : null}
              <PageCommandNotice state={action.command} />
              {undo ? <PageCommandNotice state={undo.command} /> : null}
            </RecordRow>
          );
        })}
      </RecordList>
    </PageSection>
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
