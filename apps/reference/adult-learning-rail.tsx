import { Avatar, DashboardPanel, DashboardPreviewList, Link, Stack } from "@becomuna/brentwood";
import { projectCalendar } from "./calendar";
import { discoverCommunityEvents } from "./community-discovery";
import { learningRecommendationReason, personalLearningRecommendations, publicLearningPath } from "./ecosystem-state";
import type { Persona } from "./persona";
import { offeringProfileBrand } from "./profile-brand";
import { accountSectionPath, calendarPath, communityEventPath, routes } from "./routes";
import type { PilotState } from "./state";

const referenceDate = "2026-12-06";
const dateFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const shortDate = (date: string) => dateFormat.format(new Date(date + "T12:00:00Z"));

/** Home is a glanceable summary, not another catalog. Detailed actions live on the linked records. */
export function AdultLearningRail({ state, persona }: { state: PilotState; persona: Persona }) {
  const placements = state.personalLearning[persona] ?? {};
  const profile = state.participantIntelligence[persona];
  const scheduled = projectCalendar(state, persona)
    .filter(
      (entry) =>
        entry.date >= referenceDate &&
        !entry.cancelled &&
        !entry.title.endsWith(" (Declined)") &&
        (entry.blocksTime === true || entry.sourceLabel === "Personal"),
    )
    .slice(0, 3)
    .map((entry) => ({
      id: entry.id,
      title: entry.title.replace(/ \(Registered\)$/, ""),
      description: shortDate(entry.date) + " · " + entry.timeLabel,
      href: "#" + calendarPath(entry.date, entry.id),
    }));
  const classes = personalLearningRecommendations(placements, profile?.goals, profile)
    .filter((offering) => offering.schedule && offering.schedule.date >= referenceDate)
    .slice(0, 3)
    .map((offering) => ({
      id: offering.id,
      title: offering.title,
      leading: <Avatar name={offering.title} photoSrc={offeringProfileBrand(offering).imageSrc} shape="square" fallbackIcon="class" />,
      description: offering.organization + " · " + shortDate(offering.schedule!.date) + " · " + offering.schedule!.start + " · " + offering.delivery,
      meta: learningRecommendationReason(offering, placements, profile?.goals, profile),
      href: "#" + publicLearningPath(offering.id),
    }));
  const events = discoverCommunityEvents(state.communityEvents, persona, referenceDate, profile)
    .slice(0, 1)
    .map(({ event, reason }) => ({
      id: event.id,
      title: event.title,
      leading: <Avatar name={event.title} shape="square" fallbackIcon="calendar" />,
      description: shortDate(event.date) + " · " + event.start + " · Community event",
      meta: reason,
      href: "#" + communityEventPath(event.id),
    }));
  return (
    <>
      <DashboardPanel title="Your schedule" action={<Link href={"#" + routes.calendar.path}>Calendar</Link>}>
        <DashboardPreviewList items={scheduled} emptyMessage="No upcoming commitments." />
      </DashboardPanel>
      <DashboardPanel title="Discover learning" action={<Link href={"#" + routes.learning.path}>Explore</Link>}>
        <Stack gap="compact">
          <DashboardPreviewList items={[...classes, ...events]} emptyMessage="No upcoming opportunities to explore." />
          <Link href={"#" + accountSectionPath("learning")}>
            {profile?.preferenceSetup ? "Edit learning interests" : "Personalize recommendations"}
          </Link>
        </Stack>
      </DashboardPanel>
    </>
  );
}
