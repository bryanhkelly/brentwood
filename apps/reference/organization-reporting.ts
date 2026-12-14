import { distributedEvidence } from "./class-instruction-state.ts";
import { aggregateParticipantEvidence, aggregateLearningDemand } from "./participant-intelligence.ts";
import { academicInstitutionMeasures } from "./reporting-state.ts";
import { demoOrganizations, networkDeliveryReady } from "./ecosystem-state.ts";
import { referenceOfferings } from "./reference-offerings.ts";
import {
  leadershipConfirmed,
  offeringCompletion,
  pilotCompletionConfirmed,
  siteProjection,
  type PilotState,
} from "./state.ts";

const networkIds = ["national-denomination", "regional-jurisdiction", "local-congregation"];
const reportPath = (id: string) => "/workspace/reporting/" + id;

export function organizationReportLinks(organizationId: string | undefined, executive: boolean) {
  const ids =
    organizationId === "national-denomination"
      ? networkIds.slice(1)
      : organizationId === "regional-jurisdiction"
        ? ["local-congregation"]
        : organizationId === "local-congregation"
          ? ["regional-jurisdiction", "national-denomination"]
          : !organizationId && executive
            ? networkIds
            : [];
  return ids.flatMap((id) => {
    const organization = demoOrganizations.find((item) => item.id === id);
    return organization ? [{ id, title: organization.name, href: "#" + reportPath(id) }] : [];
  });
}

export function organizationReport(state: PilotState, id: string) {
  const organization = demoOrganizations.find((item) => item.id === id);
  if (!organization) return undefined;
  const offerings = referenceOfferings(state);
  const local = offerings.find((item) => item.id === "network-local");
  // Registrations, attendance and assessments come from the distributed Class's own per-learner records.
  const localEvidence = distributedEvidence(state);
  const localRegistrations = local ? localEvidence.registrations : 0;
  const localCompletion = Number(offeringCompletion(state, "network-local").confirmed);
  const localAttendance = localEvidence.attended;
  const localAssessments = localEvidence.assessed;
  const operational = Number(!!local && networkDeliveryReady(state.networkDistribution));
  const m = (id: string, label: string, value: number | null, definition: string, path?: string) => ({
    id,
    label,
    value,
    definition,
    path,
  });
  const base = { title: "Organization intelligence", scope: organization.name };
  if (id === "shcu") {
    const { owned, participants, registrations, started, finished, capacity } = shcuParticipation(state);
    const evidence = aggregateParticipantEvidence(
      state.participantIntelligence,
      state.personalLearning,
      owned.map((item) => item.id),
    );
    const demand = aggregateLearningDemand(
      state.participantIntelligence,
      state.personalLearning,
      owned.map((item) => item.id),
    );
    return {
      title: "SHCU executive intelligence",
      scope: organization.name,
      measures: [
        m(
          "reach",
          "Distinct learners enrolled",
          participants.length,
          "Distinct learner identities with an SHCU placement.",
        ),
        m(
          "registrations",
          "Class registrations",
          registrations.length,
          "Confirmed synthetic placements in SHCU offerings only.",
        ),
        m(
          "activities",
          "Learning activities completed",
          registrations.reduce((sum, row) => sum + row.lessons.length, 0),
          "Completed activities in SHCU classes; not official outcomes.",
        ),
        m("classes", "Classes offered", owned.length, "SHCU offerings in the reference catalog."),
        m(
          "activity-completions",
          "Classes with all activities completed",
          finished.length,
          "Activity completion only; not an official completion decision or credential.",
        ),
        m(
          "started",
          "Registrations with learning activity",
          started.length,
          "Class placements with at least one completed activity.",
        ),
        m(
          "not-started",
          "Registrations not yet started",
          registrations.length - started.length,
          "Class placements without completed activities; not a measure of disengagement.",
        ),
        m(
          "in-progress",
          "Registrations in progress",
          started.length - finished.length,
          "Started placements with required activities remaining.",
        ),
        m("capacity", "Published class capacity", capacity, "Total seats in SHCU reference offerings."),
        m(
          "available",
          "Available class places",
          Math.max(0, capacity - registrations.length),
          "Published capacity less confirmed placements in the synthetic snapshot.",
        ),
        m("attendance", "Recorded attendance", null, "No SHCU-specific attendance records are available."),
        m(
          "official-completion",
          "Reviewed completions",
          null,
          "No SHCU-specific official completion decisions are available.",
        ),
        m("credentials", "Issued credentials", null, "No SHCU-specific credential issuance evidence is available."),
        m(
          "feedback",
          "Participants providing feedback",
          evidence.feedback,
          "Consenting participants with class feedback; unavailable below five contributors.",
        ),
        m(
          "goals",
          "Participants sharing learning goals",
          evidence.goals,
          "Consenting enrolled participants with goals; unavailable below five contributors.",
        ),
        m(
          "confidence",
          "Participants reporting confidence change",
          evidence.confidence,
          "Consenting participants with paired self-reported confidence ratings; not assessed proficiency.",
        ),
        m("retention", "Returning learners", null, "Longitudinal participation history is not available."),
        ...demand
          .filter((row) => row.kind === "Interest")
          .map((row) =>
            m(
              "demand:" + row.label,
              "Learning demand · " + row.label,
              row.value,
              "Consenting learners with an SHCU placement who selected this interest; suppressed below five contributors. Not a forecast.",
            ),
          ),
      ],
    };
  }
  if (id === "national-denomination") {
    const pilot = siteProjection(state);
    return {
      ...base,
      measures: [
        m(
          "registrations",
          "Network program registrations",
          pilot.enrolled + Number(Object.hasOwn(state.ecosystem, "demo-leadership")) + localRegistrations,
          "Pilot, leadership and local congregation registration records; not unique people.",
          reportPath("regional-jurisdiction"),
        ),
        m(
          "completions",
          "Network reviewed completions",
          Number(pilotCompletionConfirmed(state)) + Number(leadershipConfirmed(state)) + localCompletion,
          "Reviewed outcomes; independent institutions are excluded.",
          "/completion/demo-leadership",
        ),
        m("deliveries", "Distributed local classes", Number(!!local), "Classes with a pinned distributed curriculum."),
        m(
          "operational",
          "Operational distributed local classes",
          operational,
          "Pinned classes with a confirmed site and assigned facilitator.",
          "/deployments/network-local",
        ),
        m(
          "local-attendance",
          "Local attended session records",
          localAttendance,
          "Present or late outcomes for the represented local learner; missing evidence is unavailable.",
          "/deployments/network-local",
        ),
        m(
          "local-assessments",
          "Local recorded assessment results",
          localAssessments,
          "Recorded 0–5 point assessment results for the represented local learner.",
          "/deployments/network-local",
        ),
      ],
    };
  }
  if (id === "regional-jurisdiction" || id === "local-congregation") {
    return {
      ...base,
      measures: [
        m(
          "registrations",
          "Local program registrations",
          localRegistrations,
          "Confirmed local congregation registrations.",
          "/classes/network-local",
        ),
        m(
          "completions",
          "Local reviewed completions",
          localCompletion,
          "Reviewed local outcomes, not activity clicks.",
          "/completion/network-local",
        ),
        m(
          "classes",
          "Distributed local classes",
          Number(!!local),
          "Local classes with pinned curriculum.",
          "/deployments/network-local",
        ),
        m(
          "operational",
          "Operational distributed local classes",
          operational,
          "Pinned classes with a confirmed site and assigned facilitator.",
          "/deployments/network-local",
        ),
        m(
          "attendance",
          "Local attended session records",
          localAttendance,
          "Present or late outcomes for the represented local learner; missing evidence is unavailable.",
          "/deployments/network-local",
        ),
        m(
          "assessments",
          "Local recorded assessment results",
          localAssessments,
          "Recorded 0–5 point assessment results for the represented local learner.",
          "/deployments/network-local",
        ),
        m(
          "capacity",
          "Available local places",
          local ? local.capacity - localRegistrations : null,
          "Unoccupied local class places; unavailable before a local Class is pinned.",
        ),
      ],
    };
  }
  const owned = offerings.filter((item) => item.organization === organization.name);
  const enrolled = owned.filter((item) => Object.hasOwn(state.ecosystem, item.id));
  return {
    ...base,
    measures: [
      m(
        "registrations",
        "Institutional registrations",
        enrolled.length,
        "Confirmed registrations at this institution only.",
      ),
      m(
        "activities",
        "Institutional activities completed",
        enrolled.reduce((sum, item) => sum + (state.ecosystem[item.id]?.length ?? 0), 0),
        "Completed activities; does not imply official completion or credit.",
      ),
      ...(id === "secondary-academy"
        ? [
            m(
              "pending",
              "Pending applications",
              Number(state.academicAdmissions["demo-secondary"] === "submitted"),
              "Applications awaiting institutional review.",
              "/enrollments/demo-secondary",
            ),
            m(
              "official-grades",
              "Current official grade decisions",
              academicInstitutionMeasures(state).officialGrades,
              "Current adopted official grade, not draft or released assessment scores.",
              "/academic-records/demo-secondary",
            ),
            m(
              "report-cards",
              "Released report cards",
              Number(state.academicRecord.reportCard),
              "Released academic report cards.",
              "/academic-records/demo-secondary",
            ),
            m(
              "transcripts",
              "Issued transcripts",
              Number(state.academicRecord.transcript),
              "Separately issued academic transcripts.",
              "/academic-records/demo-secondary",
            ),
          ]
        : id === "theological-institute"
          ? [
              m(
                "pending",
                "Pending applications",
                Number(state.academicAdmissions["demo-ministry"] === "submitted"),
                "Applications awaiting institutional review.",
                "/enrollments/demo-ministry",
              ),
              m(
                "completions",
                "Reviewed completions",
                Number(offeringCompletion(state, "demo-ministry").confirmed),
                "Reviewed noncredit ministry completions.",
                "/completion/demo-ministry",
              ),
            ]
          : []),
    ],
  };
}

/** Only SHCU-owned offerings; placement owners represent distinct fictional identities. */
export function shcuParticipation(state: PilotState) {
  const owned = referenceOfferings(state).filter((item) => item.organization === "South Hayward Community University");
  const placements = [state.ecosystem, ...Object.values(state.personalLearning)];
  const participants = placements.filter((placement) => owned.some((item) => Object.hasOwn(placement, item.id)));
  const registrations = participants.flatMap((placement) =>
    owned
      .filter((item) => Object.hasOwn(placement, item.id))
      .map((item) => ({ item, lessons: item.lessons.filter((lesson) => placement[item.id]?.includes(lesson)) })),
  );
  const started = registrations.filter((row) => row.lessons.length > 0);
  const finished = registrations.filter(
    ({ item, lessons }) => item.lessons.length > 0 && item.lessons.length === lessons.length,
  );
  return {
    owned,
    participants,
    registrations,
    started,
    finished,
    capacity: owned.reduce((sum, item) => sum + item.capacity, 0),
  };
}
