import {
  DashboardPanel,
  DashboardPreviewList,
  LearnerDashboardPage,
  Link,
  type LearnerDashboardPageProps,
} from "@becomuna/brentwood";
import { credentialVersions } from "../../src/reference/fixtures/completion-state";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { meetings } from "../../src/reference/fixtures/pilot-teaching";
import { AdultLearningRail } from "./adult-learning-rail";
import { assessmentTitle } from "./assessment-state";
import { assignmentStatus, releasedGrade } from "./assignment-state";
import { attendanceCells } from "./class-instruction-state";
import { personalLearningPath } from "./ecosystem-state";
import type { InternalLearningShare } from "./learning-discovery";
import type { notificationItems } from "./notification-state";
import { bestParticipationStreak, participationStreak } from "./participation-streak";
import type { Workspace } from "./persona";
import type { visibleCredentialRecords } from "./record-access";
import { navigate } from "./reference-navigation";
import { assignmentPath, classPath, routes } from "./routes";
import type { PilotState, progress } from "./state";

type MomentumClass = {
  id: string;
  title: string;
  href: string;
  progress: { value: number; max: number };
};

function learnerMomentum({
  credentials,
  credentialHref,
  classes,
  attendance,
  pendingBadges = [],
}: {
  credentials: ReturnType<typeof visibleCredentialRecords>;
  credentialHref: (id: string) => string;
  classes: readonly MomentumClass[];
  attendance?: readonly (string | undefined)[];
  pendingBadges?: readonly { id: string; title: string; value: number; max: number; href: string }[];
}): NonNullable<import("@becomuna/brentwood").LearnerDashboardPageProps["momentum"]> {
  const current = participationStreak(attendance);
  const best = bestParticipationStreak(attendance);
  const milestones = classes
    .filter(({ progress }) => progress.max > 0 && progress.value > 0 && progress.value < progress.max)
    .sort((a, b) => b.progress.value / b.progress.max - a.progress.value / a.progress.max)
    .map((entry) => ({
      id: entry.id,
      title: entry.title,
      context: entry.progress.max - entry.progress.value + " activities remaining",
      ...entry.progress,
      href: entry.href,
      kind: "milestone" as const,
    }));
  return {
    learningHref: "#" + routes.learning.path,
    achievementsHref: "#" + routes.credentials.path,
    streak: current !== null && best !== null ? { current, best, context: "Recorded pilot attendance" } : undefined,
    completedActivities: classes.reduce((sum, entry) => sum + entry.progress.value, 0),
    completedClasses: classes.filter(({ progress }) => progress.max > 0 && progress.value === progress.max).length,
    earnedBadges: credentials
      .filter((record) => record.kind === "digital_badge" && ["Confirmed", "Issued"].includes(record.status.label))
      .map((record) => ({ ...record, href: credentialHref(record.id) })),
    upcoming: [
      ...pendingBadges.map((badge) => ({
        ...badge,
        kind: "badge" as const,
        context:
          badge.value === badge.max
            ? "Activities complete. Review and issuance required."
            : badge.max - badge.value + " required activities remaining. Review and issuance required.",
      })),
      ...milestones,
    ],
  };
}

type DashboardClass = LearnerDashboardPageProps["classes"][number] & MomentumClass;
type SharedDashboardInputs = {
  state: PilotState;
  dataKey: Workspace;
  toggleSaved: (id: string) => void;
  internalShare: InternalLearningShare;
  agendaDate: string;
  personalCredentials: ReturnType<typeof visibleCredentialRecords>;
  credentialHref: (id: string) => string;
};

export function renderStudentDashboard({
  state,
  dataKey,
  toggleSaved,
  internalShare,
  agendaDate,
  personalCredentials,
  credentialHref,
  item,
  ecosystemClasses,
  practiceClasses,
  studentHomeResume,
  result,
  name,
  agendaAssignmentIds,
  revision,
  notifications,
  open,
}: SharedDashboardInputs & {
  item: DashboardClass;
  ecosystemClasses: readonly DashboardClass[];
  practiceClasses: readonly DashboardClass[];
  studentHomeResume: LearnerDashboardPageProps["resume"];
  result: ReturnType<typeof progress>;
  name: string;
  agendaAssignmentIds: ReadonlySet<string>;
  revision?: PilotState["assignments"][number];
  notifications: ReturnType<typeof notificationItems>;
  open: (id: string) => void;
}) {
  return (
    <LearnerDashboardPage
      classes={[item, ...ecosystemClasses, ...practiceClasses]}
      resume={studentHomeResume}
      overallProgress={{
        value:
          result.value +
          [...ecosystemClasses, ...practiceClasses].reduce((sum, entry) => sum + entry.progress.value, 0),
        max:
          result.max + [...ecosystemClasses, ...practiceClasses].reduce((sum, entry) => sum + entry.progress.max, 0),
      }}
      welcome={{
        title: "Welcome, " + name.split(" ")[0] + ".",
        context: "Your learning day · December 2026",
      }}
      tasks={state.assignments
        .filter(
          (record) =>
            ["Assigned", "Revision requested"].includes(assignmentStatus(record)) &&
            !agendaAssignmentIds.has(record.id) &&
            !(record.id === revision?.id && item.openAllowed),
        )
        .sort(
          (a, b) =>
            Number(assignmentStatus(b) === "Revision requested") -
              Number(assignmentStatus(a) === "Revision requested") ||
            (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"),
        )
        .map((record) => ({
          id: record.id,
          title: record.title,
          description: pilotClass.title + (record.dueDate ? " · Due " + record.dueDate : ""),
          status: assignmentStatus(record),
          actionLabel: assignmentStatus(record) === "Revision requested" ? "Revise assignment" : "View assignment",
          actionAllowed: true,
        }))}
      onTaskOpen={(id) => navigate(assignmentPath(id))}
      tasksHref={"#" + routes.assignments.path}
      releasedGrades={[
        ...state.assignments.flatMap((record) => {
          const grade = releasedGrade(record);
          return grade
            ? [
                {
                  id: record.id,
                  title: record.title,
                  description: pilotClass.title,
                  meta: grade.points + " / " + record.max,
                  href: "#" + routes.grades.path,
                },
              ]
            : [];
        }),
        ...(state.assessment.released
          ? [
              {
                id: "assessment-pilot",
                title: assessmentTitle,
                description: pilotClass.title,
                meta: state.assessment.score + " / 5",
                href: "#" + routes.grades.path,
              },
            ]
          : []),
      ]}
      community={[
        {
          id: "groups",
          title: "Study groups",
          description: "Learn with your community",
          href: "#" + routes.groups.path,
        },
        {
          id: "discover",
          title: "Discover learning",
          description: "Explore more opportunities",
          href: "#" + routes.discovery.path,
        },
      ]}
      discovery={
        <AdultLearningRail
          section="discovery"
          state={state}
          persona={dataKey}
          onToggle={toggleSaved}
          internal={internalShare}
        />
      }
      agenda={
        <AdultLearningRail
          section="schedule"
          state={state}
          persona={dataKey}
          onToggle={toggleSaved}
          asOfDate={agendaDate}
        />
      }
      contextRail={
        <>
          <DashboardPanel
            title="Recent announcements"
            action={<Link href={"#" + routes.notifications.path}>View all</Link>}
          >
            <DashboardPreviewList
              items={notifications
                .filter((item) => item.status !== "dismissed" && !item.snoozedUntil)
                // Announcements lead this panel; other notifications follow, newest first.
                .sort(
                  (a, b) =>
                    Number(b.id.includes("announcement:")) - Number(a.id.includes("announcement:")) ||
                    b.occurredAt.localeCompare(a.occurredAt),
                )
                .slice(0, 3)
                .map((item) => ({
                  id: item.id,
                  title: item.title,
                  description: item.body,
                  meta: item.status === "unread" ? "New" : "Read",
                  href: "#" + routes.notifications.path,
                }))}
            />
          </DashboardPanel>
        </>
      }
      momentum={learnerMomentum({
        credentials: personalCredentials,
        credentialHref,
        classes: [item, ...ecosystemClasses, ...practiceClasses],
        attendance: meetings.map((meeting) => attendanceCells(state)["alex:" + meeting.id]),
        pendingBadges: credentialVersions(state.completion)
          .filter(
            (version, _, versions) =>
              version.kind === "digital_badge" &&
              version.state === "published" &&
              !versions.some(
                (other) =>
                  other.definitionId === version.definitionId &&
                  other.state === "published" &&
                  other.revision > version.revision,
              ) &&
              !state.completion.awards.some((award) => award.definitionId === version.definitionId),
          )
          .map((version) => ({
            id: version.id,
            title: version.title,
            value: result.value,
            max: result.max,
            href: "#" + classPath(pilotClass.id),
          })),
      })}
      highlights={
        state.assignments.some((record) => ["Submitted", "Resubmitted"].includes(assignmentStatus(record))) ? (
          <DashboardPanel
            title="Awaiting feedback"
            action={<Link href={"#" + routes.assignments.path}>View assignments</Link>}
          >
            <DashboardPreviewList
              items={state.assignments
                .filter((record) => ["Submitted", "Resubmitted"].includes(assignmentStatus(record)))
                .map((record) => ({
                  id: record.id,
                  title: record.title,
                  description: pilotClass.title,
                  meta: assignmentStatus(record),
                  href: "#" + assignmentPath(record.id),
                }))}
            />
          </DashboardPanel>
        ) : undefined
      }
      onOpen={open}
    />
  );
}

export function renderAdultDashboard({
  state,
  dataKey,
  toggleSaved,
  internalShare,
  agendaDate,
  personalCredentials,
  credentialHref,
  greeting,
  personalClasses,
  personalResume,
}: SharedDashboardInputs & {
  greeting: { greeting: string; date: string };
  personalClasses: readonly (DashboardClass & { status: { label: string } })[];
  personalResume: LearnerDashboardPageProps["resume"];
}) {
  return (
    <LearnerDashboardPage
      welcome={{ title: greeting.greeting, context: greeting.date }}
      classes={personalClasses.filter((entry) => entry.status.label !== "Completed")}
      resume={personalResume}
      momentum={learnerMomentum({ credentials: personalCredentials, credentialHref, classes: personalClasses })}
      discovery={
        <AdultLearningRail
          section="discovery"
          state={state}
          persona={dataKey}
          onToggle={toggleSaved}
          internal={internalShare}
        />
      }
      agenda={
        <AdultLearningRail
          section="schedule"
          state={state}
          persona={dataKey}
          onToggle={toggleSaved}
          asOfDate={agendaDate}
        />
      }
      onOpen={(id) => navigate(personalLearningPath(id))}
    />
  );
}
