import { displayDate } from "./dates.ts";
import {
  BackNavigation,
  DashboardPanel,
  DashboardPreviewList,
  EntityCard,
  GuardianDashboardPage,
  Link,
  Notice,
  NotFoundPage,
  Stack,
  Typography,
} from "@becomuna/brentwood";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { projectCalendar } from "./calendar";
import { dailyDate, dailyLabel } from "./daily-attendance-state";
import { familyStudentEvidence } from "./family-state";
import { guardianRegistrationStatus } from "./guardian-change-state";
import { navigate } from "./reference-navigation";
import { onboardingPaths, routes, type resolveRoute } from "./routes";
import type { PilotState } from "./state";

export function renderGuardianRoute({
  route,
  state,
  name,
}: {
  route: ReturnType<typeof resolveRoute>;
  state: PilotState;
  name: string;
}) {
  const evidence = familyStudentEvidence(state);
  const calendar = projectCalendar(state, "family").filter(
    (entry) => entry.date >= "2026-12-06" && entry.scopes?.includes("family") && !entry.cancelled,
  );
  const timeline = (entries: typeof calendar) =>
    entries.slice(0, 4).map((entry) => ({ ...entry, timeLabel: displayDate(entry.date) + " · " + entry.timeLabel }));
  const familyLearners = evidence.map((student) => ({
    id: student.id,
    name: student.name,
    detail: student.detail,
    classes: 1,
    progress: student.progress,
    currentLearning: pilotClass.title,
    attendance: student.attendance.attended + " of " + student.attendance.recorded,
    upcoming: timeline(student.id === "alex" ? calendar : calendar.filter((entry) => entry.record?.kind === "session")),
    href: "#" + routes.familyMembers.path + "?learner=" + student.id,
    update: student.progress ? undefined : "Individual lesson completion has not been published.",
  }));
  const selected = route.kind === "familyMembers" ? route.learnerId : undefined;
  const selectedLearner = familyLearners.find((student) => student.id === selected);
  const selectedEvidence = evidence.find((student) => student.id === selected);
  const totals = evidence.reduce(
    (sum, student) => ({
      attended: sum.attended + student.attendance.attended,
      recorded: sum.recorded + student.attendance.recorded,
    }),
    { attended: 0, recorded: 0 },
  );
  const familyLearner = {
    name: "Your family",
    classes: familyLearners.length,
    attendance: totals.attended + " of " + totals.recorded,
    upcoming: timeline(calendar),
  };
  const authorized = selected === undefined || !!selectedLearner;
  return !authorized ? (
    <NotFoundPage
      message="This student is not available in your family workspace."
      onReturn={() => navigate(routes.familyMembers.path)}
    />
  ) : (
    <GuardianDashboardPage
      welcome={
        route.kind === "family"
          ? {
              title: "Welcome, " + name.split(" ")[0] + ".",
              context: "Family workspace · December 2026",
            }
          : undefined
      }
      heading={route.kind === "familyMembers" && !selected ? "My Family" : undefined}
      profile={!!selected}
      learners={selected ? undefined : familyLearners}
      directory={route.kind === "familyMembers" && !selected}
      navigation={
        selected ? (
          <BackNavigation label="Back to My Family" onBack={() => navigate(routes.familyMembers.path)} />
        ) : undefined
      }
      onViewDetails={undefined}
      related={
        selectedEvidence ? (
          <Stack gap="relaxed">
            <DashboardPanel title="Released assignment results">
              <Stack gap="compact">
                {selectedEvidence.results.map((record) => (
                  <EntityCard
                    key={record.id}
                    size="sm"
                    title={record.title}
                    subtitle={record.points + " / " + record.max + " points"}
                  >
                    {record.feedback || "No written feedback released."}
                  </EntityCard>
                ))}
                {selectedEvidence.results.length === 0 && <Notice>No assignment results have been released.</Notice>}
              </Stack>
            </DashboardPanel>
            {selected === "alex" ? (
              <DashboardPanel title="Student records">
                <DashboardPreviewList
                  items={[
                    { id: "attendance", title: "Attendance", href: "#" + routes.familyRecords.path },
                    { id: "report-cards", title: "Report cards", href: "#/family/report-cards" },
                    { id: "transcripts", title: "Transcripts", href: "#/family/transcripts" },
                    { id: "credentials", title: "Credentials", href: "#" + routes.credentials.path },
                  ]}
                />
              </DashboardPanel>
            ) : (
              <DashboardPanel title="Attendance records">
                <Stack gap="compact">
                  {selectedEvidence.daily.map((record) => (
                    <Typography as="p" key={record.id}>
                      {dailyDate(record.date)} · {dailyLabel(record.state)}
                    </Typography>
                  ))}
                  {selectedEvidence.daily.length === 0 && <Notice>No official daily attendance recorded.</Notice>}
                </Stack>
              </DashboardPanel>
            )}
          </Stack>
        ) : undefined
      }
      metricsAction={!selected && <Link href={"#" + routes.scopedReporting.path}>View reporting</Link>}
      tasks={
        selected && selected !== "alex" ? undefined : (
          <Stack gap="relaxed">
            <DashboardPanel title="Enrollment applications">
              <DashboardPreviewList
                items={[
                  {
                    id: "after-school",
                    title: "After-School Learning",
                    description: "Alex Morgan · " + guardianRegistrationStatus(state),
                    href: "#/family/registration/demo-after-school",
                  },
                ]}
              />
            </DashboardPanel>
            <DashboardPanel title="Supporting your learner">
              <DashboardPreviewList
                items={[
                  {
                    id: "attendance",
                    title: "Attendance",
                    description: "Review attendance or report an absence",
                    href: "#" + routes.familyRecords.path,
                  },
                  {
                    id: "onboarding",
                    title: "Family onboarding",
                    description: "Prepare application and participation requirements",
                    href: "#" + onboardingPaths.family,
                  },
                  {
                    id: "records",
                    title: "Report cards",
                    description: "Review released academic results",
                    href: "#/family/report-cards",
                  },
                  {
                    id: "transcripts",
                    title: "Transcripts",
                    description: "View issued records",
                    href: "#/family/transcripts",
                  },
                  {
                    id: "groups",
                    title: "Study groups",
                    description: "Manage participation permissions",
                    href: "#" + routes.guardianGroups.path,
                  },
                  {
                    id: "field-trips",
                    title: "Field trips",
                    description: "Sign or decline trip permissions",
                    href: "#" + routes.guardianFieldTrips.path,
                  },
                  {
                    id: "conferences",
                    title: "Teacher conferences",
                    description: "Meet with educators",
                    href: "#" + routes.conferences.path,
                  },
                ]}
              />
            </DashboardPanel>
          </Stack>
        )
      }
      state={{
        kind: "ready",
        learner: selectedLearner ?? familyLearner,
      }}
    />
  );
}
