import { ecosystemOfferings } from "./ecosystem-state.ts";
import { currentAcademicCredit } from "./academic-state.ts";
import { attendanceFor, enrolledPeople, leadershipConfirmed, offeringCompletion, type PilotState } from "./state.ts";

export type IntelligenceKind = "intelligence" | "geography" | "funding" | "impact" | "reports" | "analysis";
export type ReportingMeasure = {
  id: string;
  label: string;
  value: number | null;
  unit: "count" | "usd" | "percent" | "decimal";
  definition: string;
  source: string;
  path: string;
  suppressed?: boolean;
};

export function currentIntelligence(
  state: PilotState,
  kind: IntelligenceKind,
  site: "all" | "center" | "east-bay" = "all",
): ReportingMeasure[] {
  const m = (
    id: string,
    label: string,
    value: number | null,
    unit: ReportingMeasure["unit"],
    definition: string,
    source: string,
    path: string,
    suppressed = false,
  ): ReportingMeasure => ({
    id,
    label,
    value: suppressed ? null : value,
    unit,
    definition,
    source,
    path,
    ...(suppressed ? { suppressed: true } : {}),
  });
  const awards = (state.opportunities.fundingAwards ?? []).filter((row) => site === "all" || row.site === site);
  const claims = (state.opportunities.fundingClaims ?? []).filter((row) =>
    awards.some((award) => award.id === row.awardId),
  );
  const orders = (state.licensing.orders ?? []).filter((row) => site === "all" || row.site === site);
  const funding = [
    m(
      "funding_award_commitment",
      "Funding commitments",
      awards.reduce((sum, row) => sum + row.amountCents, 0) / 100,
      "usd",
      "Sum of native simulated award commitments, not cash received.",
      "Funding awards",
      "/intelligence/funding",
    ),
    m(
      "funding_claims",
      "Claims submitted",
      claims.reduce((sum, row) => sum + row.amountCents, 0) / 100,
      "usd",
      "Sum of scoped claims against those awards; not settlement.",
      "Funding claims",
      "/intelligence/funding",
    ),
    m(
      "funding_reconciled_receipts",
      "Reconciled disbursements",
      claims.reduce((sum, row) => sum + (row.disbursement?.amountCents ?? 0), 0) / 100,
      "usd",
      "Sum of simulated reconciled claim disbursements only.",
      "Funding disbursement records",
      "/intelligence/funding",
    ),
    m(
      "curriculum_order_commitments",
      "Curriculum order commitments",
      orders.reduce((sum, row) => sum + row.amountCents, 0) / 100,
      "usd",
      "Pinned order amount, including unpaid commitments.",
      "Curriculum orders",
      "/intelligence/funding",
    ),
    m(
      "curriculum_allocated_payments",
      "Allocated curriculum payments",
      orders
        .filter((row) => row.status !== "pending" && row.paymentReference)
        .reduce((sum, row) => sum + row.amountCents, 0) / 100,
      "usd",
      "Only orders with recorded simulated seller payment allocation; excludes legacy license acquisitions without payment evidence.",
      "Curriculum payment allocation",
      "/intelligence/funding",
    ),
    m(
      "curriculum_fulfillments",
      "Fulfilled curriculum orders",
      orders.filter((row) => row.status === "fulfilled" && row.licenseId).length,
      "count",
      "Orders with recorded license lineage; not enrollments.",
      "Curriculum fulfillment",
      "/intelligence/funding",
    ),
  ];
  if (kind === "funding") return funding;
  // Use only the retained national initiative population, not independent institutions or educator commerce.
  const network = ecosystemOfferings(state.networkDistribution, state.curriculum.versions).filter(
    (row) => row.national,
  );
  const registrations =
    enrolledPeople(state).length + network.filter((row) => Object.hasOwn(state.ecosystem, row.id)).length;
  const completions =
    Number(state.completionAwarded) +
    Number(leadershipConfirmed(state)) +
    Number(offeringCompletion(state, "network-local").confirmed);
  const roster = enrolledPeople(state);
  const attendance = roster.map((row) => attendanceFor(state, row.id));
  const attested = attendance.reduce((sum, row) => sum + row.recorded, 0);
  const present = attendance.reduce((sum, row) => sum + row.attended, 0);
  const attendancePopulation = attendance.filter((row) => row.recorded > 0).length;
  const learning = [
    m(
      "class_enrollment_records",
      "National initiative registrations",
      registrations,
      "count",
      "Confirmed pilot roster and national initiative registrations, not distinct learners.",
      "Pilot roster and national offering registrations",
      "/workspace/reporting/national-denomination",
    ),
    m(
      "completion_decisions",
      "Reviewed completion decisions",
      completions,
      "count",
      "Reviewed pilot, leadership and local delivery completions; activity clicks and credentials are not additional completion decisions.",
      "Completion records",
      "/workspace/reporting/national-denomination",
    ),
    m(
      "attendance_present_or_late_rate",
      "Pilot attendance rate",
      attested ? (100 * present) / attested : null,
      "percent",
      "Present or late divided by current recorded attendance outcomes. Withhold populations below five distinct recorded learners.",
      "Pilot attendance",
      "/workspace/reporting",
      attendancePopulation > 0 && attendancePopulation < 5,
    ),
    m(
      "survey_response_records",
      "Pilot survey responses",
      state.surveyResponse.trim() ? 1 : 0,
      "count",
      "Response count, not satisfaction or unique respondents. The small pilot population is withheld regardless of response state.",
      "Pilot survey response",
      "/surveys",
      true,
    ),
  ];
  if (kind === "impact" || kind === "analysis") return learning;
  if (kind === "geography")
    return [
      m(
        "local_delivery",
        "Distributed local classes",
        Number(network.some((row) => row.id === "network-local")),
        "count",
        "Published distributed local Class records. No geographic coordinates or region are inferred.",
        "Network distribution",
        "/workspace/reporting/local-congregation",
      ),
      m(
        "online_delivery",
        "National online program",
        network.filter((row) => row.id === "demo-leadership").length,
        "count",
        "National online offering; not assigned to a physical region.",
        "National program catalog",
        "/workspace/reporting/national-denomination",
      ),
      m(
        "geographic_coverage",
        "Verified geographic coverage",
        null,
        "count",
        "No effective geographic assignment and boundary-version evidence exists in the local fixture.",
        "Geographic attribution unavailable",
        "/workspace/reporting/national-denomination",
      ),
    ];
  if (kind === "reports")
    return [
      ...learning,
      m(
        "official_grade_decisions",
        "Current official academic grade",
        null,
        "count",
        "Independent academic institution is outside the national initiative scope.",
        "Restricted independent institution",
        "/workspace/reporting/secondary-academy",
      ),
      m(
        "academic_credits_awarded",
        "Academic credits awarded",
        null,
        "decimal",
        "Independent academy is outside the national initiative scope.",
        "Restricted independent institution",
        "/workspace/reporting/secondary-academy",
      ),
    ];
  return learning;
}

export function academicInstitutionMeasures(state: PilotState) {
  return {
    officialGrades: Number(!!state.academicRecord.officialGrade),
    credits: currentAcademicCredit(state.academicRecord),
  };
}
