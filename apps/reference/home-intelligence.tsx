import { distributedEvidence } from "./class-instruction-state.ts";
import { credentialInForce, visibleCredentialRecords } from "./record-access";
import { useState } from "react";
import {
  DashboardLayout,
  DashboardPanel,
  DashboardPreviewList,
  MetricCard,
  ReportChart,
  PageFrame,
  PageHeader,
  Grid,
  Link,
  Notice,
  ReportMatrix,
  ReportWorkspace,
  Stack,
  Typography,
  type ReportMeasureContext,
  type ReportWorkspaceVisual,
} from "@becomuna/brentwood";
import { teachingPortfolio, teachingWork } from "./teaching-state";
import {
  applicant,
  attendanceFor,
  enrolledPeople,
  leadershipConfirmed,
  pilotCompletionConfirmed,
  pilotRegistered,
  pilotSessionCoverage,
  progress,
  siteProjection,
  type PilotState,
} from "./state";
import { routes, staffClassPath } from "./routes";
import { isLearnerRecordId, workspacePersona, type Workspace } from "./persona";
import { demoOfferings, demoEnrollmentCount, demoCompletionCount, personalSkillEvidence } from "./ecosystem-state";
import { personalReferenceOfferings, referenceOfferings } from "./reference-offerings";
import { organizationReport, organizationReportLinks, shcuParticipation } from "./organization-reporting";
import { scopedBreakdown } from "./scoped-analytics";
import { familyStudentEvidence } from "./family-state";
import { operationalPriorities } from "./operational-priorities";
import { InstructionalIntelligencePanel } from "./instructional-intelligence-panel";
import { instructionalEvidence } from "./instructional-intelligence";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";

type Measure = { id: string; label: string; value: number | null; definition: string; path?: string };
type Scope = { title: string; scope: string; measures: Measure[] };

export function homeGreeting(name: string | undefined, values: Record<string, string>, now: string) {
  const zone = ["America/Los_Angeles", "America/Chicago", "America/New_York", "UTC"].includes(values.timezone ?? "")
    ? values.timezone
    : "America/Los_Angeles";
  const date = new Date(now);
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: zone }).format(date),
  );
  return {
    greeting: "Good " + (hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening") + (name ? ", " + name : "") + ".",
    date: new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: zone }).format(
      date,
    ),
  };
}

import { nextRoom, roomLearners, roomLearningPlan } from "./room-supervision";
export { homeEditorial } from "./home-editorial";

export function scopeMeasures(workspace: Workspace, state: PilotState): Scope {
  const persona = workspacePersona(workspace);
  const p = progress(state);
  const a = attendanceFor(state, "alex");
  const roster = enrolledPeople(state);
  const site = siteProjection(state);
  const availableOfferings = referenceOfferings(state);
  const personalOfferings = personalReferenceOfferings(state);
  const centerOfferings = demoOfferings.filter((offering) => offering.site === "Community Learning Center");
  const recorded = pilotSessionCoverage(state, "m3")?.recorded ?? 0;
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
      state.assessment.released ? Number(state.assessment.score) : null,
      "Released assessment result, out of 5 points. Draft score cells are not released grades.",
      persona === "dashboard" ? routes.grades.path : undefined,
    ),
  ];
  switch (persona) {
    case "adult":
    case "olderAdult": {
      const placements = state.personalLearning[workspace] ?? {};
      const owner = isLearnerRecordId(workspace)
        ? (state.learnerAccounts.find((row) => row.id === workspace)?.name ?? "Learner")
        : persona === "adult"
          ? "Danielle Mitchell"
          : "Evelyn Brooks";
      return {
        title: "My learning intelligence",
        scope: owner + " · own learning",
        measures: [
          m(
            "activities",
            "Activities completed",
            Object.values(placements).reduce((sum, lessons) => sum + lessons.length, 0),
            "Personal learning activities.",
            routes.learning.path,
          ),
          m(
            "classes",
            "Classes enrolled",
            demoEnrollmentCount(placements, personalOfferings),
            "Personal placements.",
            routes.learning.path,
          ),
          m(
            "completed",
            "Classes completed",
            demoCompletionCount(placements, personalOfferings),
            "All activities completed.",
            routes.learning.path,
          ),
          m(
            "credentials",
            "Credentials earned",
            visibleCredentialRecords(state, workspace).filter(credentialInForce).length,
            "Issued credentials, distinct from activity completion.",
            routes.learning.path,
          ),
          m(
            "goals",
            "Personal learning goals",
            state.participantIntelligence[workspace]?.goals.length ?? 0,
            "Voluntarily selected goals.",
            routes.learning.path,
          ),
          m(
            "feedback",
            "Class reflections submitted",
            Object.keys(state.participantIntelligence[workspace]?.reflections ?? {}).length,
            "Personal completed-class reflections.",
            routes.learning.path,
          ),
          m(
            "skill-evidence",
            "Skills with activity evidence",
            personalSkillEvidence(placements).length,
            "Skills supported by completed activities; not verified competencies.",
            routes.learning.path,
          ),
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
            definition: "Completed activities in enrolled offerings.",
          },
          ...personal.slice(1),
          m(
            "additional-completions",
            "Additional classes completed",
            demoCompletionCount(state.ecosystem, availableOfferings),
            "Enrolled additional offerings with all required activities completed.",
            routes.learning.path,
          ),
        ],
      };
    case "family": {
      const students = familyStudentEvidence(state);
      return {
        title: "Family intelligence",
        scope: "Morgan family · authorized students",
        measures: [
          m("students", "Students", students.length, "Explicit guardian relationships.", routes.familyMembers.path),
          m(
            "attended",
            "Sessions attended",
            students.reduce((sum, student) => sum + student.attendance.attended, 0),
            "Present or late session records across authorized students.",
            routes.familyMembers.path,
          ),
          m(
            "recorded",
            "Sessions with attendance recorded",
            students.reduce((sum, student) => sum + student.attendance.recorded, 0),
            "Recorded student-session outcomes across authorized students.",
            routes.familyMembers.path,
          ),
          m(
            "completed",
            "Alex · activities completed",
            students.find((student) => student.id === "alex")?.progress?.value ?? null,
            "Available individual activity completion evidence for Alex only.",
            routes.familyMembers.path + "?learner=alex",
          ),
          m(
            "teacher-feedback",
            "Assignments with released feedback",
            students.reduce((sum, student) => sum + student.results.filter((row) => row.feedback.trim()).length, 0),
            "Released learner-assignment feedback across authorized students; excludes draft teacher feedback.",
            routes.familyMembers.path,
          ),
        ],
      };
    }
    case "teaching": {
      const instruction = instructionalEvidence(state, "teaching", pilotClass.id);
      return {
        title: "Teaching intelligence",
        scope: "Assigned teaching portfolio",
        measures: [
          m(
            "classes",
            "Assigned classes",
            teachingPortfolio(state, "teaching").length,
            "Connected instructional assignments.",
            routes.myTeaching.path,
          ),
          m(
            "work",
            "Outstanding work",
            teachingWork(state, "teaching").length,
            "Open work items derived from reference records.",
            routes.teachingQueue.path,
          ),
          m(
            "attendance",
            "Session attendance records submitted",
            recorded,
            "Learners with attendance recorded for session m3.",
            staffClassPath("digital", "instructor", "attendance"),
          ),
          ...(instruction?.measures
            .filter((item) => ["released", "teacher-feedback", "reviewed", "learner-feedback"].includes(item.id))
            .map((item) => ({ ...item, label: "Pilot · " + item.label })) ?? []),
        ],
      };
    }
    case "facilitation": {
      const a = nextRoom(state),
        p = state.roomSupervision[a.id],
        people = roomLearners(a);
      return {
        title: "Room intelligence",
        scope: "Assigned physical room · " + a.label,
        measures: [
          m("roster", "Expected learners", people.length, "Physical room roster.", routes.liveRoom.path),
          m(
            "here",
            "Learners here",
            people.filter((x) => p?.presence[x.id]?.status === "here").length,
            "Physical presence, not class attendance.",
            routes.liveRoom.path,
          ),
          m(
            "classes",
            "Scheduled classes",
            new Set(roomLearningPlan(state, a).map((x) => x.classId)).size,
            "Distinct classes represented in the room.",
          ),
          m(
            "missing",
            "Presence unrecorded",
            people.filter((x) => !p?.presence[x.id]).length,
            "Expected learners without a presence record.",
          ),
          m(
            "support",
            "Open assistance requests",
            p?.assistance.filter((x) => x.status !== "resolved").length ?? 0,
            "Explicit learner requests still open.",
            routes.liveRoom.path,
          ),
          m(
            "resolved",
            "Resolved requests",
            p?.assistance.filter((x) => x.status === "resolved").length ?? 0,
            "Learner requests marked resolved.",
          ),
          m(
            "handoffs",
            "Completed handoffs",
            p?.handoffs.filter((x) => x.acceptedAt).length ?? 0,
            "Accepted room responsibility transfers.",
          ),
        ],
      };
    }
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
            "Own offerings with confirmed registrations.",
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
            Number(!pilotRegistered(state, applicant.id)) + Number(state.afterSchoolAdmission === "consented"),
            "Unresolved pilot and after-school applications.",
            routes.enrollment.path,
          ),
          m("enrolled", "Enrolled learners", site.enrolled, "Confirmed pilot roster.", routes.enrollment.path),
          m(
            "attendance-coverage",
            "Learners with recorded attendance",
            roster.filter((row) => attendanceFor(state, row.id).recorded > 0).length,
            "Distinct pilot learners with at least one recorded attendance outcome.",
          ),
          m("capacity", "Available places", site.available, "Unoccupied pilot seats.", routes.enrollment.path),
          m(
            "held",
            "Held places",
            site.held,
            "Reserved pilot seats; not included in available capacity.",
            routes.enrollment.path,
          ),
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
          m(
            "reviewed",
            "Reviewed pilot completions",
            Number(pilotCompletionConfirmed(state)),
            "Confirmed pilot completion decisions only, not all local classes.",
            routes.classes.path,
          ),
          m(
            "attendance-coverage",
            "Pilot learners with attendance records",
            roster.filter((row) => attendanceFor(state, row.id).recorded > 0).length,
            "Distinct local pilot learners with at least one recorded session outcome.",
            routes.classes.path,
          ),
        ],
      };
    case "shcuExecutive":
      return (
        organizationReport(state, "shcu") ?? {
          title: "SHCU executive intelligence",
          scope: "SHCU reference",
          measures: [],
        }
      );
    case "intelligence":
      return {
        title: "Network intelligence",
        scope: "National Denomination · initiative evidence",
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
            Number(pilotCompletionConfirmed(state)) +
              Number(leadershipConfirmed(state)) +
              distributedEvidence(state).completions,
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
            "Number of role grant records.",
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
            "Recorded grant history entries.",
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
          <MetricCard
            key={item.id}
            surface="plain"
            emphasis="compact"
            label={item.label}
            value={item.value ?? "Unavailable"}
          />
        ))}
      </Grid>
    </DashboardPanel>
  );
}

export function ScopedReporting({
  persona: workspace,
  state,
  asOf,
  organizationId,
}: {
  /** The workspace whose reporting is shown: a persona or a created learner. */
  persona: Workspace;
  state: PilotState;
  asOf: string;
  organizationId?: string;
}) {
  const persona = workspacePersona(workspace);
  const effectiveOrganization = persona === "shcuExecutive" ? "shcu" : organizationId;
  const isShcu = effectiveOrganization === "shcu";
  const isNetworkReport = ["national-denomination", "regional-jurisdiction", "local-congregation"].includes(
    effectiveOrganization ?? "",
  );
  const scoped = effectiveOrganization ? organizationReport(state, effectiveOrganization) : undefined;
  const scope = scoped ?? scopeMeasures(workspace, state);
  const drilldowns = organizationReportLinks(effectiveOrganization, persona === "intelligence");
  const period = "Current reference snapshot";
  const breakdown = scopedBreakdown(persona, state, effectiveOrganization);
  const priorities = effectiveOrganization ? [] : operationalPriorities(state, persona);
  const [reportSection, setReportSection] = useState("overview");
  const [selection, setSelection] = useState<string | null>(null);
  const [investigation, setInvestigation] = useState<string | null>(null);
  const focusGroup = (id: string | null) => {
    setInvestigation(null);
    setSelection(id);
  };
  const focused = breakdown?.rows.find((row) => row.id === selection);
  const detail = breakdown?.rows.find((row) => row.id === investigation);
  function context(id: string, definition: string, source: string): ReportMeasureContext {
    return {
      id: (effectiveOrganization ?? persona) + "." + id,
      definitionVersion: "reference-v1",
      definition,
      unit: "count",
      population: scope.scope,
      aggregation: definition,
      scope: scope.scope,
      period,
      timeBasis: "Current browser-local state",
      asOf,
      source,
      verification: "Illustrative; not production evidence",
      missingValues: "Unavailable is not zero",
    };
  }
  const visuals: ReportWorkspaceVisual[] =
    breakdown && !isNetworkReport && breakdown.rows.length > 1
      ? breakdown.columns.slice(0, 2).map((column) => ({
          id: column.id,
          spec: {
            kind: "comparison",
            title: column.label + " by group",
            description: "Select a group to highlight related visuals. Headline measures retain their full scope.",
            valueLabel: column.label,
            points: breakdown.rows.map((row) => ({
              id: row.id,
              label: row.label,
              value: row.values[column.id] ?? null,
            })),
          },
          context: context(column.id, breakdown.definition, breakdown.source),
          interaction: {
            selectedId: focused?.id ?? null,
            onSelectionChange: focusGroup,
            onInvestigate: setInvestigation,
          },
        }))
      : [];
  const roleHighlights = !effectiveOrganization
    ? (() => {
        const get = (id: string) => scope.measures.find((row) => row.id === id)?.value ?? 0;
        switch (persona) {
          case "dashboard":
          case "family":
            return [
              {
                id: "attendance",
                label: "Recorded participation",
                detail:
                  get("attended") +
                  " of " +
                  get("recorded") +
                  " recorded sessions were attended. Unrecorded sessions are not assumed absent.",
              },
            ];
          case "adult":
          case "olderAdult":
            return [
              {
                id: "achievement",
                label: "Learning achievement",
                detail:
                  get("completed") +
                  " classes with all activities completed and " +
                  get("credentials") +
                  " issued credentials. These are distinct measures.",
              },
            ];
          case "facilitation":
            return [
              {
                id: "support",
                label: "Room support",
                detail:
                  get("missing") +
                  " expected learners have no presence record; " +
                  get("support") +
                  " assistance requests are open.",
              },
            ];
          case "registrar":
            return [
              {
                id: "capacity",
                label: "Enrollment priorities",
                detail:
                  get("pending") +
                  " applications awaiting review; " +
                  get("capacity") +
                  " available pilot places and " +
                  get("held") +
                  " held places.",
              },
            ];
          case "siteHome":
            return [
              {
                id: "outcomes",
                label: "Local evidence",
                detail:
                  get("attendance-coverage") +
                  " pilot learners have recorded attendance; " +
                  get("reviewed") +
                  " reviewed pilot completions. No outcome is inferred for other classes.",
              },
            ];
          case "teaching":
            return [
              {
                id: "work",
                label: "Instructional priorities",
                detail:
                  get("work") + " outstanding work items across the assigned portfolio. See class evidence below.",
              },
            ];
          default:
            return [];
        }
      })()
    : [];
  const shcuSections = [
    { id: "overview", label: "Overview", ids: ["reach", "registrations", "classes", "started"] },
    {
      id: "participation",
      label: "Participation",
      ids: ["registrations", "started", "not-started", "in-progress", "activities", "activity-completions"],
    },
    {
      id: "outcomes",
      label: "Outcomes",
      ids: ["activity-completions", "official-completion", "credentials", "attendance", "retention"],
    },
    { id: "evidence", label: "Participant evidence", ids: ["feedback", "goals", "confidence"] },
    { id: "demand", label: "Learning demand", ids: [] },
  ];
  const visibleMeasures = isShcu
    ? scope.measures.filter((item) =>
        reportSection === "demand"
          ? item.id.startsWith("demand:")
          : shcuSections.find((section) => section.id === reportSection)?.ids.includes(item.id),
      )
    : scope.measures;
  if (isShcu && (reportSection === "overview" || reportSection === "participation")) {
    const { registrations, started, finished } = shcuParticipation(state);
    const measureContext = context(
      "placement-stages",
      "Nested placement stages; activity completion is not official completion.",
      "SHCU reference placements and learning activity",
    );
    visuals.unshift({
      id: "participation-funnel",
      span: "full",
      context: measureContext,
      spec: {
        kind: "funnel",
        title: "Learning participation funnel",
        description: "Each stage is a subset of the preceding stage.",
        valueLabel: "Class placements",
        population: "Current SHCU registrations",
        nestedCohort: true,
        points: [
          { id: "registered", label: "Registered", value: registrations.length },
          { id: "started", label: "Started", value: started.length },
          { id: "finished", label: "All activities completed", value: finished.length },
        ],
      },
    });
    if (registrations.length > 0) {
      visuals.push({
        id: "participation-status",
        context: context(
          "participation-status",
          "Mutually exclusive current placement states.",
          "SHCU reference placements and learning activity",
        ),
        spec: {
          kind: "distribution",
          title: "Participation status",
          description: "Every registration is counted once.",
          valueLabel: "Class placements",
          total: registrations.length,
          population: "Current SHCU registrations",
          points: [
            { id: "not-started", label: "Not started", value: registrations.length - started.length },
            { id: "in-progress", label: "In progress", value: started.length - finished.length },
            { id: "finished", label: "All activities completed", value: finished.length },
          ],
        },
      });
    }
  }
  return (
    <>
      <ReportWorkspace
        title="Reporting & Intelligence"
        eyebrow={scope.title}
        scope={scope.scope}
        period={period}
        asOf={asOf}
        sections={
          isShcu
            ? shcuSections.map((section) => ({
                id: section.id,
                label: section.label,
                onOpen: () => {
                  setReportSection(section.id);
                  setSelection(null);
                  setInvestigation(null);
                },
              }))
            : undefined
        }
        activeSection={isShcu ? reportSection : undefined}
        measures={visibleMeasures.map((item) => ({
          ...item,
          context: context(item.id, item.definition, "Participation records"),
        }))}
        visuals={
          isShcu && reportSection === "demand" && visibleMeasures.some((item) => item.value !== null)
            ? [
                {
                  id: "learning-demand",
                  context: context(
                    "learning-demand",
                    "Consenting SHCU learners selecting each interest; categories may overlap and small groups are withheld.",
                    "Optional learner interest profiles",
                  ),
                  spec: {
                    kind: "comparison",
                    title: "Reported learning interests",
                    description:
                      "Interest selections by consenting enrolled learners; not a forecast or a partition of learners.",
                    valueLabel: "Participants",
                    points: visibleMeasures.map((item) => ({
                      id: item.id,
                      label: item.label.replace("Learning demand · ", ""),
                      value: item.value,
                    })),
                  },
                  span: "full",
                },
              ]
            : isShcu && reportSection !== "overview" && reportSection !== "participation"
              ? []
              : visuals
        }
        highlights={
          isShcu && reportSection === "overview"
            ? (() => {
                const { registrations, started, finished, capacity } = shcuParticipation(state);
                return [
                  {
                    id: "engagement",
                    label: "Learning activity",
                    detail:
                      started.length +
                      " of " +
                      registrations.length +
                      " registrations have started; " +
                      finished.length +
                      " have completed all activities.",
                  },
                  {
                    id: "capacity",
                    label: "Available learning places",
                    detail:
                      Math.max(0, capacity - registrations.length) +
                      " published seats remain available in this snapshot.",
                  },
                  {
                    id: "evidence",
                    label: "Outcome evidence",
                    detail: "Reviewed completion, attendance and credentials are not yet available.",
                  },
                ];
              })()
            : roleHighlights
        }
        detail={
          (detail ?? focused) && breakdown
            ? {
                id: (detail ?? focused)!.id,
                title: (detail ?? focused)!.label,
                content: (
                  <Stack gap="compact">
                    <Typography as="p" tone="muted">
                      {scope.scope}
                    </Typography>
                    {breakdown.columns.map((column) => (
                      <Typography key={column.id} as="p">
                        {column.label}: {(detail ?? focused)!.values[column.id] ?? "Unavailable"}
                      </Typography>
                    ))}
                    <Typography as="p" tone="muted">
                      {breakdown.definition}
                    </Typography>
                    {(detail ?? focused)!.path && (
                      <Link href={"#" + (detail ?? focused)!.path}>Open related workspace</Link>
                    )}
                  </Stack>
                ),
                onClear: () => {
                  setInvestigation(null);
                  setSelection(null);
                },
              }
            : undefined
        }
        filterSummary={focused ? "Focused: " + focused.label + " · headline totals unchanged" : undefined}
        onReset={focused ? () => setSelection(null) : undefined}
        actions={
          isShcu ? (
            <Link href={"#" + routes.shcuExecutive.path}>Executive home</Link>
          ) : organizationId ? (
            <Link href={"#/organizations/" + organizationId}>Organization profile</Link>
          ) : undefined
        }
        matrix={
          isShcu && reportSection === "demand" ? (
            <DashboardPanel title="Learning demand evidence">
              <Stack gap="compact">
                <Typography as="p">
                  Interests are volunteered by learners and aggregated only within the authorized institution.
                </Typography>
                <Typography as="p" tone="muted">
                  Interest categories with fewer than five consenting contributors are withheld. Reported interests
                  indicate potential demand, not confirmed registrations or forecast enrollment.
                </Typography>
                {!visibleMeasures.some((item) => item.value !== null) && (
                  <Notice>There are not yet enough reportable interest selections to show a breakdown.</Notice>
                )}
              </Stack>
            </DashboardPanel>
          ) : (
            breakdown &&
            (!isShcu || reportSection === "overview" || reportSection === "participation") && (
              <ReportMatrix
                title={breakdown.title}
                columns={breakdown.columns}
                rows={breakdown.rows.map((row) => ({
                  ...row,
                  onOpen: isNetworkReport ? undefined : () => setInvestigation(row.id),
                }))}
                selectedId={isNetworkReport ? null : (focused?.id ?? null)}
                onSelectionChange={isNetworkReport ? undefined : focusGroup}
              />
            )
          )
        }
        dataLabel="Current snapshot"
        notice={
          <Notice>
            {isShcu
              ? "Scope: SHCU class participation. National history and funding data are excluded."
              : "Current period only. Historical comparisons are not included."}
          </Notice>
        }
        footer={
          <Stack gap="standard">
            {priorities.length > 0 && (
              <DashboardPanel title="Operational priorities" description="Current work supported by recorded evidence.">
                <DashboardPreviewList items={priorities.slice(0, 5)} />
                {priorities.length > 5 && (persona === "teaching" || persona === "practice") && (
                  <Link href={"#" + (persona === "teaching" ? routes.teachingQueue.path : routes.offerings.path)}>
                    View remaining work
                  </Link>
                )}
              </DashboardPanel>
            )}
            {!effectiveOrganization && (persona === "teaching" || persona === "practice") && (
              <InstructionalIntelligencePanel state={state} teachingRole={persona} expanded />
            )}
            {drilldowns.length > 0 && (
              <DashboardPanel title="Organization drill-down">
                <DashboardPreviewList items={drilldowns} />
              </DashboardPanel>
            )}
            {isShcu ? (
              <ShcuEvidenceReadiness />
            ) : (
              <DashboardPanel title="Related workspaces">
                <DashboardPreviewList
                  items={scope.measures.flatMap((item) =>
                    item.path ? [{ id: item.id, title: item.label, href: "#" + item.path }] : [],
                  )}
                />
              </DashboardPanel>
            )}
          </Stack>
        }
      />
    </>
  );
}

function ShcuEvidenceReadiness() {
  return (
    <DashboardPanel title="Evidence readiness">
      <Stack gap="compact">
        <Typography as="p">
          System-derived: registrations, capacity, class activity and distinct represented learners.
        </Typography>
        <Typography as="p">
          Participant-provided: optional goals, class reflections and paired confidence ratings. Aggregates require at
          least five consenting contributors.
        </Typography>
        <Typography as="p">
          Still needed from the site: recorded attendance, reviewed completions and issued credentials. Retention
          requires dated repeat-participation records.
        </Typography>
        <Typography as="p" tone="muted">
          Funding, budgets and external outcomes are outside this first executive experience.
        </Typography>
      </Stack>
    </DashboardPanel>
  );
}

export function ShcuExecutiveHome({ state }: { state: PilotState }) {
  const projection = shcuParticipation(state);
  const { registrations, started, finished, capacity, participants } = projection;
  const breakdown = scopedBreakdown("shcuExecutive", state, "shcu");
  const readiness = organizationReport(state, "shcu")?.measures ?? [];
  return (
    <PageFrame width="dashboard">
      <PageHeader title="South Hayward Community University" subtitle="Executive sponsor" />
      <DashboardLayout
        tasks={
          <DashboardPanel title="Leadership priorities">
            <DashboardPreviewList
              items={[
                {
                  id: "participation",
                  title: "Review participation evidence",
                  description: "Current registrations and learning activity",
                  href: "#" + routes.scopedReporting.path,
                },
              ]}
            />
          </DashboardPanel>
        }
        primary={
          <Stack gap="standard">
            <DashboardPanel
              title="SHCU executive intelligence"
              action={<Link href={"#" + routes.scopedReporting.path}>View reporting</Link>}
            >
              <Grid columns={4} gap="compact">
                <MetricCard label="Distinct learners" value={participants.length} hint="Represented SHCU learners" />
                <MetricCard label="Class registrations" value={registrations.length} hint="Confirmed placements" />
                <MetricCard label="Started learning" value={started.length} hint="At least one completed activity" />
                <MetricCard
                  label="Available places"
                  value={Math.max(0, capacity - registrations.length)}
                  hint={"Of " + capacity + " published places"}
                />
              </Grid>
            </DashboardPanel>
            <Grid columns={2} gap="compact">
              <ReportChart
                headingLevel="h2"
                exactValues="disclosure"
                spec={{
                  kind: "funnel",
                  title: "Learning participation",
                  description: "Nested stages in the current SHCU placement population.",
                  valueLabel: "Registrations",
                  population: "SHCU class placements",
                  nestedCohort: true,
                  points: [
                    { id: "registered", label: "Registered", value: registrations.length },
                    { id: "started", label: "Started", value: started.length },
                    { id: "finished", label: "All activities completed", value: finished.length },
                  ],
                }}
              />
              <DashboardPanel
                title="Evidence available for decisions"
                action={<Link href={"#" + routes.scopedReporting.path}>Explore intelligence</Link>}
              >
                <Stack gap="compact">
                  <Typography as="p">
                    System activity is available from current registrations and recorded learning activities.
                  </Typography>
                  {readiness
                    .filter((item) =>
                      [
                        "attendance",
                        "official-completion",
                        "credentials",
                        "retention",
                        "feedback",
                        "goals",
                        "confidence",
                      ].includes(item.id),
                    )
                    .map((item) => (
                      <Typography key={item.id} as="p" tone="muted">
                        {item.label}: {item.value === null ? "Not yet reportable" : String(item.value)}
                      </Typography>
                    ))}
                </Stack>
              </DashboardPanel>
            </Grid>
            {breakdown && <ReportMatrix title={breakdown.title} columns={breakdown.columns} rows={breakdown.rows} />}
            <ShcuEvidenceReadiness />
          </Stack>
        }
      />
    </PageFrame>
  );
}
