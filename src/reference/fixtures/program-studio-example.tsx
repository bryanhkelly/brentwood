import { useState } from "react";
import {
  ProgramStudioPage,
  type AdministrationFormState,
  type ProgramAudienceBand,
  type ProgramAudienceDraft,
  type ProgramCredentialTypeOption,
  type ProgramOutcomesDraft,
  type ProgramRulesDraft,
  type ProgramStartDraft,
  type ProgramStudioAudienceStep,
  type ProgramStudioBlueprint,
  type ProgramStudioPageProps,
  type ProgramStudioStep,
} from "../../index";

type Command = AdministrationFormState<ProgramStartDraft>["command"];

/** The audience bands the host's catalog offers. */
export const programAudienceBands: readonly ProgramAudienceBand[] = [
  { key: "grade_pre_k", audience: "minors", basis: "grade", label: "Pre-K", minAge: 3, maxAge: 5 },
  { key: "grade_k_2", audience: "minors", basis: "grade", label: "Grades K–2", minAge: 4, maxAge: 9 },
  { key: "grade_3_5", audience: "minors", basis: "grade", label: "Grades 3–5", minAge: 7, maxAge: 12 },
  { key: "grade_6_8", audience: "minors", basis: "grade", label: "Grades 6–8", minAge: 10, maxAge: 15 },
  { key: "grade_9_12", audience: "minors", basis: "grade", label: "Grades 9–12", minAge: 13, maxAge: 19 },
  { key: "age_0_4", audience: "minors", basis: "age", label: "Ages 0–4", minAge: 0, maxAge: 4 },
  { key: "age_5_7", audience: "minors", basis: "age", label: "Ages 5–7", minAge: 5, maxAge: 7 },
  { key: "age_8_10", audience: "minors", basis: "age", label: "Ages 8–10", minAge: 8, maxAge: 10 },
  { key: "age_11_13", audience: "minors", basis: "age", label: "Ages 11–13", minAge: 11, maxAge: 13 },
  { key: "age_14_17", audience: "minors", basis: "age", label: "Ages 14–17", minAge: 14, maxAge: 17 },
  { key: "adult_early", audience: "adults", basis: null, label: "Young adults", minAge: 18, maxAge: 24 },
  { key: "adult_core", audience: "adults", basis: null, label: "Adults", minAge: 25, maxAge: 54 },
  { key: "adult_older", audience: "adults", basis: null, label: "Older adults", minAge: 55, maxAge: 64 },
  { key: "adult_senior", audience: "adults", basis: null, label: "Seniors", minAge: 65, maxAge: null },
];

const credential = (
  key: string,
  outcome: "credit" | "certificate",
  label: string,
  needs: Partial<Omit<ProgramCredentialTypeOption, "key" | "outcome" | "label">> = {},
): ProgramCredentialTypeOption => ({
  key,
  outcome,
  label,
  requiresIssuer: false,
  requiresUnits: false,
  requiresContactHours: false,
  requiresCertifyingBody: false,
  requiresExamName: false,
  requiresCompletionRule: false,
  requiresCredit: false,
  ...needs,
});

export const programCredentialTypes: readonly ProgramCredentialTypeOption[] = [
  credential("high_school", "credit", "High school credit", { requiresIssuer: true, requiresUnits: true }),
  credential("college", "credit", "College credit", { requiresIssuer: true, requiresUnits: true }),
  credential("dual_credit", "credit", "Dual credit", { requiresIssuer: true, requiresUnits: true }),
  credential("ceu", "credit", "Continuing education units", { requiresIssuer: true, requiresContactHours: true }),
  credential("completion_certificate", "certificate", "Certificate of completion", { requiresCompletionRule: true }),
  credential("participation_certificate", "certificate", "Certificate of participation"),
  credential("industry_certification_prep", "certificate", "Industry certification preparation", {
    requiresCertifyingBody: true,
    requiresExamName: true,
  }),
  credential("badge", "certificate", "Digital badge"),
  credential("diploma", "certificate", "Diploma", { requiresIssuer: true, requiresCredit: true }),
  credential("equivalency_exam_prep", "certificate", "Equivalency exam preparation", { requiresExamName: true }),
];

export const programUnitTypes = [
  { value: "carnegie_unit", label: "Carnegie units" },
  { value: "semester_hour", label: "Semester hours" },
  { value: "quarter_hour", label: "Quarter hours" },
  { value: "ceu", label: "CEUs" },
] as const;

export const programBlueprints: readonly ProgramStudioBlueprint[] = [
  {
    id: "bp-after-school",
    title: "After-school enrichment",
    summary: "Grades K–8, families may attend, no credit.",
    owner: "Becomuna",
  },
  {
    id: "bp-high-school-credit",
    title: "High school credit course",
    summary: "Grades 9–12 for high school credit.",
    owner: "Becomuna",
  },
  {
    id: "bp-adult-workforce",
    title: "Adult workforce training",
    summary: "Adults, with a certificate of completion.",
    owner: "Harbor Learning Network",
  },
];

const blueprintAudience: Record<string, Partial<ProgramAudienceDraft>> = {
  "bp-after-school": {
    audience: "minors",
    minorBasis: "grade",
    minorBands: ["grade_k_2", "grade_3_5", "grade_6_8"],
    familyParticipation: "guardian_may_attend",
  },
  "bp-high-school-credit": { audience: "minors", minorBasis: "grade", minorBands: ["grade_9_12"] },
  "bp-adult-workforce": { audience: "adults", adultBands: ["adult_early", "adult_core", "adult_older"] },
};

const emptyAudience: ProgramAudienceDraft = {
  audience: "minors",
  minorBasis: "grade",
  minorBands: [],
  adultBands: [],
  customMinAge: "",
  customMaxAge: "",
  ageMeasuredOn: "program_start",
  ageCutoffDate: "",
  familyParticipation: "none",
  ageExceptionsAllowed: false,
};

/** Further enrollment conditions the host offers, and how each may be checked. */
export const programEligibilityKinds = [
  { value: "residency", label: "Where the learner lives" },
  { value: "prerequisite", label: "A prerequisite" },
  { value: "membership", label: "Membership" },
  { value: "income", label: "Household income" },
  { value: "other", label: "Something else" },
] as const;

export const programVerifications = [
  { value: "self_attested", label: "The family says so" },
  { value: "document", label: "A document is checked" },
  { value: "staff_review", label: "Staff review it" },
] as const;

export const emptyProgramRules: ProgramRulesDraft = {
  attendanceStyle: "",
  minimumAttendancePercent: "",
  minimumSeatHours: "",
  assessmentRequired: false,
  eligibility: [],
  learnersPerAdult: "",
  curriculumApprovalRequired: false,
};

/** Rules answered for an after-school program, with two further enrollment conditions. */
export const filledProgramRules: ProgramRulesDraft = {
  attendanceStyle: "daily_sign_in_out",
  minimumAttendancePercent: "80",
  minimumSeatHours: "",
  assessmentRequired: false,
  eligibility: [
    {
      kind: "residency",
      description: "Lives in the Riverbend school district.",
      verification: "document",
    },
    {
      kind: "prerequisite",
      description: "Finished Riverbend Explorers: First Steps.",
      verification: "staff_review",
    },
  ],
  learnersPerAdult: "12",
  curriculumApprovalRequired: true,
};

const stepTitles = [
  ["start", "Start from", "A blueprint or a blank program"],
  ["audience", "Who it's for", "Ages, grades and families"],
  ["outcomes", "What learners earn", "Credit and certificates"],
  ["rules", "Rules", "Attendance and requirements"],
  ["calendar", "Calendar", "Terms and sessions"],
  ["admission", "Admission", "How learners are admitted"],
  ["pricing", "Pricing", "Tuition and fees"],
  ["website", "Website", "The public program page"],
  ["review", "Review", "Check everything"],
  ["publish", "Publish", "Open the program"],
] as const;

function audienceErrors(draft: ProgramAudienceDraft) {
  const errors: Partial<Record<keyof ProgramAudienceDraft, string>> = {};
  const custom = draft.customMinAge.trim() !== "";
  if (draft.audience !== "adults" && draft.minorBands.length === 0 && !custom)
    errors.minorBands = "Choose at least one grade or age band.";
  if (draft.audience !== "minors" && draft.adultBands.length === 0 && !custom)
    errors.adultBands = "Choose at least one adult band.";
  if (draft.customMinAge && !/^\d{1,3}$/.test(draft.customMinAge)) errors.customMinAge = "Enter an age in years.";
  if (draft.customMaxAge && !/^\d{1,3}$/.test(draft.customMaxAge)) errors.customMaxAge = "Enter an age in years.";
  if (draft.ageMeasuredOn === "cutoff_date" && !draft.ageCutoffDate) errors.ageCutoffDate = "Choose the cutoff date.";
  return errors;
}

function outcomesErrors(draft: ProgramOutcomesDraft) {
  const errors: Partial<Record<keyof ProgramOutcomesDraft, string>> = {};
  const credentialErrors: Record<string, Record<string, string>> = {};
  if (draft.isCredit === null) errors.isCredit = "Say whether the program awards credit.";
  if (draft.isCertificate === null) errors.isCertificate = "Say whether the program awards a certificate.";
  for (const outcome of ["credit", "certificate"] as const) {
    const yes = outcome === "credit" ? draft.isCredit : draft.isCertificate;
    const chosen = draft.credentials.filter(
      (item) => programCredentialTypes.find((type) => type.key === item.type)?.outcome === outcome,
    );
    if (yes && chosen.length === 0)
      errors[outcome === "credit" ? "isCredit" : "isCertificate"] = `Choose at least one kind of ${outcome}.`;
  }
  for (const item of draft.credentials) {
    const type = programCredentialTypes.find((option) => option.key === item.type);
    if (!type) continue;
    const missing: Record<string, string> = {};
    if (type.requiresIssuer && !item.issuerOrganizationId && !item.issuerName.trim())
      missing.issuerName = "Say who awards it.";
    if (type.requiresUnits && !item.unitType) missing.unitType = "Choose a unit.";
    if (type.requiresUnits && !/^\d+(\.\d+)?$/.test(item.unitAmount)) missing.unitAmount = "Enter a number of units.";
    if (type.requiresContactHours && !/^\d+(\.\d+)?$/.test(item.contactHours))
      missing.contactHours = "Enter the contact hours.";
    if (type.requiresCertifyingBody && !item.certifyingBody.trim())
      missing.certifyingBody = "Name the certifying body.";
    if (type.requiresExamName && !item.examName.trim()) missing.examName = "Name the exam.";
    if (type.requiresCompletionRule && !item.completionRule.trim())
      missing.completionRule = "Say what learners must complete.";
    if (Object.keys(missing).length) credentialErrors[item.type] = missing;
  }
  if (Object.keys(credentialErrors).length) errors.credentials = "Some credentials need more details.";
  return { errors, credentialErrors };
}

export function programRulesErrors(draft: ProgramRulesDraft) {
  const errors: Partial<Record<keyof ProgramRulesDraft, string>> = {};
  const eligibilityErrors: Record<number, Record<string, string>> = {};
  if (!draft.attendanceStyle) errors.attendanceStyle = "Choose how attendance is taken.";
  if (
    draft.minimumAttendancePercent &&
    (!/^\d{1,3}$/.test(draft.minimumAttendancePercent) ||
      Number(draft.minimumAttendancePercent) < 1 ||
      Number(draft.minimumAttendancePercent) > 100)
  )
    errors.minimumAttendancePercent = "Enter a whole number from 1 to 100.";
  if (draft.minimumSeatHours && !/^\d+(\.\d+)?$/.test(draft.minimumSeatHours))
    errors.minimumSeatHours = "Enter a number of hours.";
  if (draft.learnersPerAdult && !/^[1-9]\d{0,2}$/.test(draft.learnersPerAdult))
    errors.learnersPerAdult = "Enter a whole number of learners.";
  draft.eligibility.forEach((rule, index) => {
    const missing: Record<string, string> = {};
    if (!rule.kind) missing.kind = "Choose a kind.";
    if (!rule.description.trim()) missing.description = "Describe the condition.";
    if (!rule.verification) missing.verification = "Choose how it's checked.";
    if (Object.keys(missing).length) eligibilityErrors[index] = missing;
  });
  if (Object.keys(eligibilityErrors).length) errors.eligibility = "Some conditions need more details.";
  return { errors, eligibilityErrors };
}

/**
 * Fictional Program Studio state: a new program is created at the first save of Who it's for, then each
 * step saves on its own. Saving is simulated locally.
 */
/** The organization and the partners it has a relationship with. */
export const programIssuers = [
  { value: "org-riverbend", label: "Riverbend Learning Center" },
  { value: "org-prairie-hs", label: "Prairie High School (partner)" },
] as const;

export function useProgramStudioProps({
  frameId,
  backHref = "#/programs",
  initialStep = "start",
  existing = false,
  answeredByBlueprint = false,
  withIssuers = false,
  initialRules = emptyProgramRules,
}: {
  frameId?: string;
  backHref?: string;
  initialStep?: "start" | "audience" | "outcomes" | "rules";
  /** An existing program opens with its starting point chosen. */
  existing?: boolean;
  /** The blueprint answered Who it's for completely. */
  answeredByBlueprint?: boolean;
  /** Issuers are chosen from the organization and its partners. */
  withIssuers?: boolean;
  /** The Rules step's answers when it opens. */
  initialRules?: ProgramRulesDraft;
} = {}): ProgramStudioPageProps {
  const [current, setCurrent] = useState<string>(initialStep);
  const [complete, setComplete] = useState<string[]>(existing ? ["start"] : []);
  const [start, setStart] = useState<ProgramStartDraft>({
    blueprintId: existing ? "bp-after-school" : null,
    title: existing ? "Riverbend Explorers" : "",
    description: "",
  });
  const [startCommand, setStartCommand] = useState<Command>({ kind: "idle" });
  const [audience, setAudience] = useState<ProgramAudienceDraft>({
    ...emptyAudience,
    ...(existing ? blueprintAudience["bp-after-school"] : {}),
  });
  const [audienceCommand, setAudienceCommand] = useState<Command>({ kind: "idle" });
  const [audienceDirty, setAudienceDirty] = useState(false);
  const [outcomes, setOutcomes] = useState<ProgramOutcomesDraft>({
    isCredit: null,
    isCertificate: null,
    credentials: [],
  });
  const [outcomesCommand, setOutcomesCommand] = useState<Command>({ kind: "idle" });
  const [rules, setRules] = useState<ProgramRulesDraft>(initialRules);
  const [rulesCommand, setRulesCommand] = useState<Command>({ kind: "idle" });

  const finish = (step: string, next: string, setCommand: (command: Command) => void) => {
    setCommand({ kind: "pending" });
    window.setTimeout(() => {
      setCommand({ kind: "accepted", detail: "Saved." });
      setComplete((done) => (done.includes(step) ? done : [...done, step]));
      setCurrent(next);
    }, 300);
  };

  const steps: ProgramStudioStep[] = stepTitles.map(([id, title, description]) => ({
    id,
    title,
    description,
    status: id === current ? "current" : complete.includes(id) ? "complete" : "upcoming",
  }));
  const blueprint = programBlueprints.find((item) => item.id === start.blueprintId) ?? null;
  const ruled = blueprint
    ? (Object.fromEntries(
        Object.keys(blueprintAudience[blueprint.id] ?? {}).map((key) => [
          key,
          {
            kind: blueprint.owner === "Becomuna" ? "defaulted" : key === "audience" ? "locked" : "defaulted",
            source: blueprint.title,
          },
        ]),
      ) as ProgramStudioAudienceStep["rules"])
    : undefined;

  const startErrors = {
    ...(start.title.trim() ? {} : { title: "Name the program." }),
    ...(start.description.trim() ? {} : { description: "Describe the program in a sentence or two." }),
  };
  const outcomeCheck = outcomesErrors(outcomes);
  const rulesCheck = programRulesErrors(rules);

  const step: ProgramStudioPageProps["step"] =
    current === "start"
      ? {
          kind: "start",
          blueprints: programBlueprints,
          chosen: blueprint,
          form: existing
            ? undefined
            : {
                draft: start,
                onDraftChange: (draft) => {
                  setStart(draft);
                  const defaults = draft.blueprintId ? blueprintAudience[draft.blueprintId] : undefined;
                  setAudience({ ...emptyAudience, ...defaults });
                },
                errors: startErrors,
                command: startCommand,
                onSubmit: () => finish("start", "audience", setStartCommand),
              },
        }
      : current === "audience"
        ? {
            kind: "audience",
            bands: programAudienceBands,
            rules: ruled,
            answeredBy: answeredByBlueprint && blueprint ? blueprint.title : undefined,
            form: {
              draft: audience,
              onDraftChange: (draft) => {
                setAudience(draft);
                setAudienceDirty(true);
              },
              errors: audienceErrors(audience),
              dirty: audienceDirty,
              command: audienceCommand,
              onSubmit: () => finish("audience", "outcomes", setAudienceCommand),
            },
          }
        : current === "outcomes"
          ? {
              kind: "outcomes",
              credentialTypes: programCredentialTypes,
              unitTypes: programUnitTypes,
              ...(withIssuers ? { issuers: programIssuers } : {}),
              credentialErrors: outcomeCheck.credentialErrors,
              form: {
                draft: outcomes,
                onDraftChange: setOutcomes,
                errors: outcomeCheck.errors,
                command: outcomesCommand,
                onSubmit: () => finish("outcomes", "rules", setOutcomesCommand),
              },
            }
          : {
              kind: "rules",
              eligibilityKinds: programEligibilityKinds,
              verifications: programVerifications,
              eligibilityErrors: rulesCheck.eligibilityErrors,
              form: {
                draft: rules,
                onDraftChange: setRules,
                errors: rulesCheck.errors,
                command: rulesCommand,
                onSubmit: () => finish("rules", "rules", setRulesCommand),
              },
            };

  return {
    frameId,
    programName: existing || complete.includes("start") ? start.title : undefined,
    steps,
    onStepChange: (id) => {
      if (id === "start" || id === "audience" || id === "outcomes" || id === "rules") {
        if (id !== "start" && !complete.includes("start") && !existing) return;
        setCurrent(id);
      }
    },
    step,
    back: { label: "Back to programs", href: backHref },
  };
}

export function ProgramStudioExample(props: Parameters<typeof useProgramStudioProps>[0]) {
  return <ProgramStudioPage {...useProgramStudioProps(props)} />;
}
