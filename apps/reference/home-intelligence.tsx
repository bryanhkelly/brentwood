import {
  DashboardPanel,
  DashboardPreviewList,
  Grid,
  Link,
  MetricCard,
  PageFrame,
  PageHeader,
  ReportChart,
  Stack,
  Typography,
  type ReportMeasureContext,
} from "@becomuna/brentwood";
import { activities } from "../../src/reference/fixtures/pilot-teaching";
import {
  attendanceFor,
  enrolledPeople,
  leadershipConfirmed,
  offeringCompletion,
  progress,
  siteProjection,
  type PilotState,
} from "./state";
import { routes } from "./routes";
import type { Persona } from "./persona";
import { demoOfferings, demoEnrollmentCount, demoCompletionCount, ecosystemOfferings, personalLearningOfferings } from "./ecosystem-state";
import { organizationReport, organizationReportLinks } from "./organization-reporting";

type Measure = { id: string; label: string; value: number | null; definition: string; path?: string };
type Scope = { title: string; scope: string; measures: Measure[] };

export function homeGreeting(name: string, values: Record<string, string>, now: string) {
  const zone = ["America/Los_Angeles", "America/Chicago", "America/New_York", "UTC"].includes(values.timezone ?? "")
    ? values.timezone
    : "America/Los_Angeles";
  const date = new Date(now);
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: zone }).format(date),
  );
  return {
    greeting: "Good " + (hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening") + ", " + name.split(" ")[0] + ".",
    date: new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: zone }).format(
      date,
    ),
  };
}

export { homeEditorial } from "./home-editorial";

export function scopeMeasures(persona: Persona, state: PilotState): Scope {
  const p = progress(state);
  const a = attendanceFor(state, "alex");
  const roster = enrolledPeople(state);
  const site = siteProjection(state);
  const availableOfferings = ecosystemOfferings(state.networkDistribution, state.curriculum.versions);
  const centerOfferings = demoOfferings.filter((offering) => offering.site === "Community Learning Center");
  const recorded = roster.filter((row) => Boolean(state.attendance[row.id + ":m3"])).length;
  const m = (id: string, label: string, value: number | null, definition: string, path?: string): Measure => ({
    id,
    label,
    value,
    definition,
    path,
  });
  const personal = [
    m(
      "completed",
      "Learning activities completed",
      p.value,
      "Completed activities in the four-session pilot.",
      persona === "dashboard" ? routes.learning.path : routes.family.path,
    ),
    m(
      "attended",
      "Sessions attended",
      a.attended,
      "Recorded present or late sessions.",
      persona === "dashboard" ? routes.attendance.path : routes.familyRecords.path,
    ),
    m("recorded", "Sessions with attendance recorded", a.recorded, "Sessions with a recorded attendance outcome."),
    m(
      "score",
      "Released assessment points",
      state.scores["alex:a1"]?.trim() ? Number(state.scores["alex:a1"]) : null,
      "Released Source evaluation result, out of " + activities[0]!.max + " points.",
      persona === "dashboard" ? routes.grades.path : undefined,
    ),
  ];
  switch (persona) {
    case "adult":
    case "olderAdult": {
      const placements = state.personalLearning[persona] ?? {};
      return {
        title: "My learning intelligence",
        scope: (persona === "adult" ? "Danielle Mitchell" : "Evelyn Brooks") + " · own learning",
        measures: [
          m("activities", "Activities completed", Object.values(placements).reduce((sum, lessons) => sum + lessons.length, 0), "Personal fictional learning activities.", routes.learning.path),
          m("classes", "Classes enrolled", demoEnrollmentCount(placements, personalLearningOfferings), "Personal placements.", routes.learning.path),
          m("completed", "Classes completed", demoCompletionCount(placements, personalLearningOfferings), "All activities completed.", routes.learning.path),
        ],
      };
    }
    case "dashboard":
      return {
        title: "My learning intelligence",
        scope: "Alex Morgan · own learning",
        measures: [
          {
            ...personal[0]!,
            value: p.value + Object.values(state.ecosystem).reduce((total, lessons) => total + lessons.length, 0),
            definition: "Completed activities in the pilot and enrolled fictional offerings.",
          },
          ...personal.slice(1),
          m(
            "additional-completions",
            "Additional classes completed",
            demoCompletionCount(state.ecosystem, availableOfferings),
            "Enrolled additional offerings with all required demonstration activities completed.",
            routes.learning.path,
          ),
        ],
      };
    case "family":
      return { title: "Family intelligence", scope: "Alex Morgan · represented learner", measures: personal };
    case "teaching":
      return {
        title: "Teaching intelligence",
        scope: "Assigned AI & Digital Skills class",
        measures: [
          m("enrolled", "Enrolled learners", roster.length, "Learners in the assigned pilot roster."),
          m(
            "attendance",
            "Attendance records submitted",
            recorded,
            "Learners with attendance recorded for session m3.",
            routes.staffAttendance.path,
          ),
          m(
            "scores",
            "Assessment scores recorded",
            roster.reduce(
              (total, row) =>
                total +
                activities.filter((activity) => Boolean(state.scores[row.id + ":" + activity.id]?.trim())).length,
              0,
            ),
            "Recorded score cells across the assigned class, including unreleased scores.",
            routes.scoring.path,
          ),
        ],
      };
    case "facilitation":
      return {
        title: "Session intelligence",
        scope: "Assigned pilot room and session m3",
        measures: [
          m("roster", "Assigned learners", roster.length, "Assigned pilot session roster."),
          m(
            "recorded",
            "Attendance records submitted",
            recorded,
            "Learners with a recorded attendance outcome for m3.",
            routes.session.path,
          ),
          m(
            "missing",
            "Attendance still unrecorded",
            roster.length - recorded,
            "Assigned learners without an attendance outcome for m3.",
          ),
        ],
      };
    case "practice":
      return {
        title: "Practice intelligence",
        scope: "Independent educator · own offerings",
        measures: [
          m(
            "offerings",
            "Published offerings",
            state.practice.offerings.filter((row) => row.status === "published").length,
            "Own offerings currently published.",
            routes.offerings.path,
          ),
          m(
            "registrations",
            "Confirmed registrations",
            state.practice.offerings.filter((row) => row.registered).length,
            "Own offerings with confirmed fictional registrations.",
          ),
          m(
            "settlements",
            "Settled payments",
            state.practice.offerings.filter((row) => row.payment === "settled").length,
            "Count of recorded simulated settlements, not revenue.",
            routes.educatorEarnings.path,
          ),
        ],
      };
    case "registrar":
      return {
        title: "Enrollment intelligence",
        scope: site.site + " · pilot enrollment",
        measures: [
          m(
            "pending",
            "Applications awaiting review",
            Number(!state.applicantEnrolled) + Number(state.afterSchoolAdmission === "consented"),
            "Unresolved pilot and after-school applications.",
            routes.enrollment.path,
          ),
          m("enrolled", "Enrolled learners", site.enrolled, "Confirmed pilot roster."),
          m("capacity", "Available places", site.available, "Unoccupied pilot seats."),
        ],
      };
    case "siteHome":
      return {
        title: "Site intelligence",
        scope: site.site + " · local learning",
        measures: [
          m(
            "enrolled",
            "Program registrations",
            site.enrolled + demoEnrollmentCount(state.ecosystem, centerOfferings),
            "Confirmed pilot roster and additional local registrations; not unique people.",
            routes.classes.path,
          ),
          m(
            "available",
            "Available places",
            site.available +
              centerOfferings.reduce((total, offering) => total + offering.capacity, 0) -
              demoEnrollmentCount(state.ecosystem, centerOfferings),
            "Unoccupied pilot and additional local offering seats.",
          ),
          m(
            "attendance",
            "Attendance records submitted",
            recorded,
            "Recorded attendance outcomes for the local pilot session m3.",
            routes.classes.path,
          ),
        ],
      };
    case "intelligence":
      return {
        title: "Network intelligence",
        scope: "National Denomination · fictional initiative evidence",
        measures: [
          m(
            "enrolled",
            "National initiative registrations",
            site.enrolled +
              demoEnrollmentCount(
                state.ecosystem,
                availableOfferings.filter((offering) => offering.national),
              ),
            "Digital-skills pilot roster and national initiative registrations across local deliveries; not unique people.",
            routes.intelligence.path,
          ),
          m(
            "available",
            "National initiative completions",
            Number(state.completionAwarded) +
              Number(leadershipConfirmed(state)) +
              Number(offeringCompletion(state, "network-local").confirmed),
            "Reviewed digital-skills, local delivery and leadership completions; activity progress alone does not count.",
            routes.geography.path,
          ),
          m(
            "attendance",
            "National initiatives",
            1 + demoOfferings.filter((offering) => offering.national).length,
            "Leadership and digital-skills initiatives; no independent university data included.",
            routes.impact.path,
          ),
        ],
      };
    case "platform":
      return {
        title: "Platform intelligence",
        scope: "Reference role-grant registry",
        measures: [
          m(
            "grants",
            "Role grant records",
            state.grantRegistry.grants.length,
            "Number of fictional role grant records.",
            routes.platform.path,
          ),
          m(
            "revoked",
            "Revoked grants",
            state.grantRegistry.grants.filter((row) => row.state === "Revoked").length,
            "Grant records in revoked state.",
          ),
          m(
            "history",
            "Governance history entries",
            state.grantRegistry.history.length,
            "Recorded fictional grant history entries.",
          ),
        ],
      };
  }
}

export function WorkspaceIntelligenceSummary({ scope }: { scope: Scope }) {
  return (
    <DashboardPanel title={scope.title} action={<Link href={"#" + routes.scopedReporting.path}>View reporting</Link>}>
      <Grid columns={3}>
        {scope.measures.slice(0, 3).map((item) => (
          <Typography key={item.id} as="p">
            {item.label + ": " + (item.value ?? "Unavailable")}
          </Typography>
        ))}
      </Grid>
    </DashboardPanel>
  );
}

export function ScopedReporting({
  persona,
  state,
  asOf,
  organizationId,
}: {
  persona: Persona;
  state: PilotState;
  asOf: string;
  organizationId?: string;
}) {
  const scoped = organizationId ? organizationReport(state, organizationId) : undefined;
  const scope = scoped ?? scopeMeasures(persona, state);
  const drilldowns = organizationReportLinks(organizationId, persona === "intelligence");
  const period = "Current reference snapshot";
  return (
    <PageFrame width="dashboard">
      <PageHeader
        title="Reporting & Intelligence"
        eyebrow={scope.title}
        subtitle={scope.scope + " · " + period}
        actions={
          organizationId ? <Link href={"#/organizations/" + organizationId}>Organization profile</Link> : undefined
        }
      />
      <Stack gap="relaxed">
        <Typography as="p" tone="muted">
          Illustrative, browser-local evidence. Captured for this view at {asOf}.
        </Typography>
        <Grid columns={3}>
          {scope.measures.map((item) => (
            <MetricCard key={item.id} label={item.label} value={item.value ?? "Unavailable"} hint={item.definition} />
          ))}
        </Grid>
        {scope.measures.map((item) => {
          const context: ReportMeasureContext = {
            id: (organizationId ?? persona) + "." + item.id,
            definition: item.definition,
            unit: "count",
            population: scope.scope,
            aggregation: "Count of supplied records or recorded points as defined above",
            scope: scope.scope,
            period,
            timeBasis: "Current browser-local state",
            asOf,
            source: "Shared fictional ecosystem state",
            verification: "Illustrative; not production evidence",
            missingValues: "Unavailable is not zero",
          };
          return (
            <ReportChart
              key={item.id}
              headingLevel="h2"
              measureContext={context}
              spec={{
                kind: "comparison",
                title: item.label,
                description: item.definition,
                valueLabel: item.label,
                points: [{ id: item.id, label: "Current snapshot", value: item.value }],
              }}
            />
          );
        })}
        {drilldowns.length > 0 && (
          <DashboardPanel title="Organization drill-down">
            <DashboardPreviewList items={drilldowns} />
          </DashboardPanel>
        )}
        <DashboardPanel title="Related workspaces">
          <DashboardPreviewList
            items={scope.measures.flatMap((item) =>
              item.path ? [{ id: item.id, title: item.label, href: "#" + item.path }] : [],
            )}
          />
        </DashboardPanel>
      </Stack>
    </PageFrame>
  );
}
