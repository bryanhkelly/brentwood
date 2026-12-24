import type {
  ProgramAdmissionDraft,
  ProgramAudienceDraft,
  ProgramCalendarDraft,
  ProgramOutcomesDraft,
  ProgramPricingDraft,
  ProgramReviewDraft,
  ProgramRulesDraft,
  ProgramStartDraft,
  ProgramWebsiteDraft,
} from "../../index";

export type ProgramStudioDraft = {
  current: string;
  complete: string[];
  start: ProgramStartDraft;
  audience: ProgramAudienceDraft;
  outcomes: ProgramOutcomesDraft;
  rules: ProgramRulesDraft;
  calendar: ProgramCalendarDraft;
  admission: ProgramAdmissionDraft;
  pricing: ProgramPricingDraft;
  website: ProgramWebsiteDraft;
  review: ProgramReviewDraft;
};

const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
const strings = (value: unknown, fields: string) =>
  record(value) && fields.split(" ").every((key) => typeof value[key] === "string");
const booleans = (value: unknown, fields: string) =>
  record(value) && fields.split(" ").every((key) => typeof value[key] === "boolean");
const choices = (value: unknown, allowed: readonly string[]) => typeof value === "string" && allowed.includes(value);
const array = (value: unknown, max: number, check: (item: unknown) => boolean) =>
  Array.isArray(value) && value.length <= max && value.every(check);
const textArray = (value: unknown, max: number) => array(value, max, (item) => typeof item === "string");
const steps = [
  "start",
  "audience",
  "outcomes",
  "rules",
  "calendar",
  "admission",
  "pricing",
  "website",
  "review",
  "publish",
];

/** Validate restored private draft data before exposing it to the presentation or its field validators.
 * Incomplete answers are valid drafts; operational confirmation is always evaluated again by the host. */
export function restoreStudioDraft(encoded: unknown): ProgramStudioDraft | undefined {
  if (typeof encoded !== "string" || encoded.length > 120000) return undefined;
  try {
    const data: unknown = JSON.parse(encoded);
    if (!record(data) || !choices(data.current, steps) || !array(data.complete, 10, (item) => choices(item, steps)))
      return undefined;
    const { start, audience, outcomes, rules, calendar, admission, pricing, website, review } = data;
    if (
      !record(start) ||
      !strings(start, "title description") ||
      !(start.blueprintId === null || typeof start.blueprintId === "string")
    )
      return undefined;
    if (
      !record(audience) ||
      !choices(audience.audience, ["minors", "adults", "both"]) ||
      !choices(audience.minorBasis, ["grade", "age"]) ||
      !choices(audience.ageMeasuredOn, ["program_start", "cutoff_date", "enrollment_date"]) ||
      !choices(audience.familyParticipation, ["none", "guardian_may_attend", "guardian_must_attend"]) ||
      !strings(audience, "customMinAge customMaxAge ageCutoffDate") ||
      !booleans(audience, "ageExceptionsAllowed") ||
      !textArray(audience.minorBands, 32) ||
      !textArray(audience.adultBands, 32)
    )
      return undefined;
    if (
      !record(outcomes) ||
      !(typeof outcomes.isCredit === "boolean" || outcomes.isCredit === null) ||
      !(typeof outcomes.isCertificate === "boolean" || outcomes.isCertificate === null) ||
      !array(
        outcomes.credentials,
        30,
        (item) =>
          record(item) &&
          strings(item, "type issuerName unitType unitAmount contactHours certifyingBody examName completionRule") &&
          (item.issuerOrganizationId === undefined || typeof item.issuerOrganizationId === "string"),
      )
    )
      return undefined;
    if (
      !record(rules) ||
      !choices(rules.attendanceStyle, ["", "per_session", "daily_sign_in_out"]) ||
      !strings(rules, "minimumAttendancePercent minimumSeatHours learnersPerAdult") ||
      !booleans(rules, "assessmentRequired curriculumApprovalRequired") ||
      !array(rules.eligibility, 10, (item) => strings(item, "kind description verification"))
    )
      return undefined;
    if (
      !record(calendar) ||
      !strings(
        calendar,
        "startsOn endsOn reviewOn academicYearId pattern startTime endTime timezone deliveryMode onsiteDaysPerWeek siteId",
      ) ||
      !choices(calendar.calendarSource, ["own", "academic_year"]) ||
      !booleans(calendar, "ongoing onsiteSupervised") ||
      !array(calendar.dates, 60, (item) => strings(item, "kind name startsOn endsOn")) ||
      !textArray(calendar.daysOfWeek, 7)
    )
      return undefined;
    if (
      !record(admission) ||
      !strings(admission, "admission commitment capacity") ||
      !booleans(admission, "waitlist familyEnrollment") ||
      !array(admission.registrationWindows, 10, (item) => strings(item, "label opensOn closesOn lateUntil"))
    )
      return undefined;
    if (
      !record(pricing) ||
      !strings(pricing, "priceModel amount currency billingInterval refundPolicy refundTerms") ||
      !textArray(pricing.fundingSources, 30)
    )
      return undefined;
    if (
      !record(website) ||
      !strings(website, "headline summary") ||
      !textArray(website.highlights, 6) ||
      !array(website.sections, 8, (item) => strings(item, "heading body")) ||
      !array(website.questions, 12, (item) => strings(item, "question answer"))
    )
      return undefined;
    if (!record(review) || !strings(review, "jurisdictionId") || !booleans(review, "confirmed")) return undefined;
    return data as ProgramStudioDraft;
  } catch {
    return undefined;
  }
}
