import { communityZoneName } from "./community-schedule";
import { AgendaList, Avatar, Button, DashboardPanel, DashboardPreviewList, Link, Stack } from "@becomuna/brentwood";
import { projectCalendar } from "./calendar";
import { assignmentStatus } from "./assignment-state";
import { LearningActions, type InternalLearningShare } from "./learning-discovery";
import { discoverCommunityEvents } from "./community-discovery";
import { learningRecommendationReason, personalLearningRecommendations, publicLearningPath } from "./ecosystem-state";
import { isLearnerRecordId, type Workspace } from "./persona";
import { offeringProfileBrand } from "./profile-brand";
import {
  accountSectionPath,
  assignmentPath,
  calendarPath,
  communityEventPath,
  myLearningSectionPath,
  routes,
} from "./routes";
import type { PilotState } from "./state";
import { personalReferenceOfferings } from "./reference-offerings";

const referenceDate = "2026-12-06";
const dateFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const shortDate = (date: string) => dateFormat.format(new Date(date + "T12:00:00Z"));

/** Shared reference projection for the learner agenda and task-queue deduplication. */
export function learnerAgendaEntries(state: PilotState, persona: Workspace, asOfDate = referenceDate) {
  return projectCalendar(state, persona)
    .filter(
      (entry) =>
        entry.date >= asOfDate &&
        !entry.cancelled &&
        !entry.title.endsWith(" (Declined)") &&
        (entry.blocksTime === true ||
          entry.sourceLabel === "Personal" ||
          entry.sourceLabel === "Classes" ||
          (entry.sourceLabel === "Assignments" &&
            state.assignments.some(
              (record) => record.id === entry.assignmentId && assignmentStatus(record) === "Assigned",
            ))),
    )
    .sort((a, b) => a.date.localeCompare(b.date) || (a.startMinute ?? 0) - (b.startMinute ?? 0))
    .slice(0, 5);
}

/** Home is a bounded, actionable preview of learning opportunities. Registration remains on the linked record. */
export function AdultLearningRail({
  state,
  persona,
  onToggle,
  internal,
  section,
  asOfDate,
}: {
  state: PilotState;
  persona: Workspace;
  onToggle: (id: string) => void;
  internal?: InternalLearningShare;
  section: "schedule" | "discovery";
  asOfDate?: string;
}) {
  const placements = persona === "dashboard" ? state.ecosystem : (state.personalLearning[persona] ?? {});
  const profile = state.participantIntelligence[persona];
  const saved = state.savedLearning?.[persona] ?? [];
  const scheduled = learnerAgendaEntries(state, persona, asOfDate).map((entry) => ({
    ...entry,
    title: entry.title.replace(/ \(Registered\)$/, ""),
    timeLabel: shortDate(entry.date) + " · " + entry.timeLabel,
    recordHref: "#" + (entry.assignmentId ? assignmentPath(entry.assignmentId) : calendarPath(entry.date, entry.id)),
  }));
  const time = (value: string) => {
    const [hour, minute] = value.split(":").map(Number);
    return (hour! % 12 || 12) + ":" + String(minute).padStart(2, "0") + (hour! < 12 ? " AM" : " PM");
  };
  const classes = personalLearningRecommendations(
    placements,
    profile?.goals,
    profile,
    personalReferenceOfferings(state),
  )
    .filter((offering) => offering.schedule && offering.schedule.date >= referenceDate)
    .slice(0, 3)
    .map((offering) => ({
      id: offering.id,
      title: offering.title,
      leading: (
        <Avatar
          name={offering.title}
          photoSrc={offeringProfileBrand(offering).imageSrc}
          shape="square"
          fallbackIcon="class"
        />
      ),
      subtitle: offering.organization,
      description:
        shortDate(offering.schedule!.date) +
        " · " +
        time(offering.schedule!.start) +
        " " +
        communityZoneName(offering.timezone) +
        " · " +
        offering.delivery,
      meta: learningRecommendationReason(offering, placements, profile?.goals, profile),
      href: "#" + publicLearningPath(offering.id),
      primaryAction: (
        <Button asChild size="sm">
          <Link variant="standalone" href={"#" + publicLearningPath(offering.id)}>
            {offering.admission === "application"
              ? "Apply"
              : offering.experienceProfile === "community-workshop" || offering.admission === "guardian"
                ? "Register"
                : "Enroll"}
          </Link>
        </Button>
      ),
      actions: (
        <LearningActions
          id={offering.id}
          offering={offering}
          saved={saved.includes(offering.id)}
          onToggle={onToggle}
          internal={internal}
          iconOnly
          showDetails={false}
        />
      ),
    }));
  // Community event registrations are keyed to seeded workspaces; created learners see none yet.
  const events = (
    isLearnerRecordId(persona) ? [] : discoverCommunityEvents(state.communityEvents, persona, referenceDate, profile)
  )
    .slice(0, 1)
    .map(({ event, reason }) => ({
      id: event.id,
      title: event.title,
      leading: <Avatar name={event.title} shape="square" fallbackIcon="calendar" />,
      subtitle: "Community event",
      description: shortDate(event.date) + " · " + time(event.start) + " Pacific",
      meta: reason,
      href: "#" + communityEventPath(event.id),
    }));
  return section === "schedule" ? (
    <DashboardPanel title="Your agenda" action={<Link href={"#" + routes.calendar.path}>View calendar</Link>}>
      <AgendaList entries={scheduled} emptyMessage="No upcoming commitments." />
    </DashboardPanel>
  ) : (
    <DashboardPanel
      title="Discover learning"
      action={
        <Link href={"#" + (persona === "dashboard" ? routes.discovery.path : myLearningSectionPath("discover"))}>
          Explore
        </Link>
      }
    >
      <Stack gap="compact">
        <DashboardPreviewList
          presentation="cards"
          columns={2}
          items={[...classes, ...events]}
          emptyMessage="No upcoming opportunities to explore."
        />
        <Link href={"#" + accountSectionPath("learning")}>
          {profile?.preferenceSetup ? "Edit learning interests" : "Personalize recommendations"}
        </Link>
      </Stack>
    </DashboardPanel>
  );
}
