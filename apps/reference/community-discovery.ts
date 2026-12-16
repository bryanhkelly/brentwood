import { publicLearningOffering, type DemoOffering, type EcosystemState } from "./ecosystem-state.ts";
import { canViewEvent, canRegisterEvent, type CommunityEvent } from "./event-state.ts";
import type { Workspace } from "./persona.ts";
import type { ParticipantProfile } from "./participant-intelligence.ts";

export const learningCollections = [
  {
    id: "financial-confidence",
    title: "Financial confidence",
    description: "Explore everyday money management and retirement questions.",
    classIds: ["demo-finance", "demo-ira-rollovers", "demo-social-security"],
    interests: ["Personal finance"],
    goals: ["Financial literacy"],
  },
  {
    id: "digital-confidence",
    title: "Digital confidence",
    description: "Build confidence with everyday technology, AI and online safety.",
    classIds: ["demo-technology", "demo-shcu-digital", "demo-online-safety"],
    interests: ["Technology & AI"],
    goals: ["Digital confidence", "Career development"],
  },
  {
    id: "community-wellness",
    title: "Community wellness",
    description: "Learn about health education and community resources.",
    classIds: ["demo-community", "demo-finance"],
    interests: ["Health & wellness", "Community service"],
    goals: ["Community involvement", "Personal enrichment"],
  },
] as const;

export function collectionOfferings(id: string): DemoOffering[] {
  const collection = learningCollections.find((item) => item.id === id);
  return (collection?.classIds ?? []).flatMap((classId) => {
    const offering = publicLearningOffering(classId);
    return offering ? [offering] : [];
  });
}

export function collectionSuggestions(profile?: ParticipantProfile) {
  return [...learningCollections].sort((a, b) => score(b) - score(a));
  function score(collection: (typeof learningCollections)[number]) {
    return (
      collection.interests.filter((item) => profile?.interests?.some((interest) => interest === item)).length +
      collection.goals.filter((item) => profile?.goals.some((goal) => goal === item)).length
    );
  }
}

const topicWords: Record<string, readonly string[]> = {
  "Personal finance": ["finance", "financial", "retirement", "budget", "money"],
  "Technology & AI": ["technology", "digital", "artificial intelligence", "online safety", "computer"],
  "Health & wellness": ["health", "wellness", "fitness"],
  "Community service": ["volunteer", "community service", "service project"],
  "Business & entrepreneurship": ["business", "entrepreneur"],
  "History & culture": ["history", "culture"],
  "Faith & theology": ["faith", "theology", "bible"],
  "Arts & creativity": ["art", "craft", "music", "creative"],
  Reading: ["reading", "book club"],
  Cooking: ["cooking", "culinary"],
  Gardening: ["garden", "gardening"],
  Music: ["music", "choir"],
  Travel: ["travel"],
  Volunteering: ["volunteer", "community service"],
  "Computers & technology": ["computer", "technology", "digital"],
  "Arts & crafts": ["art", "craft"],
  "Fitness & recreation": ["fitness", "recreation"],
};

/** Only published, accessible, not-yet-registered upcoming events. Explicit keyword matches, not inferred sensitive traits. */
export function discoverCommunityEvents(
  events: readonly CommunityEvent[],
  persona: Workspace,
  date: string,
  profile?: ParticipantProfile,
) {
  const choices = [...(profile?.interests ?? []), ...(profile?.hobbies ?? [])];
  return events
    .filter(
      (event) =>
        event.status === "published" &&
        event.date >= date &&
        canViewEvent(event, persona) &&
        canRegisterEvent(event, persona) &&
        !event.registrations.some((row) => row.person === persona && row.status !== "cancelled"),
    )
    .map((event) => {
      const words = (event.title + " " + event.description)
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(Boolean)
        .join(" ");
      const match = choices.find((choice) =>
        topicWords[choice]?.some((word) => (" " + words + " ").includes(" " + word + " ")),
      );
      return { event, reason: match ? "Matches your interest or hobby: " + match : undefined };
    })
    .sort((a, b) => Number(!!b.reason) - Number(!!a.reason) || a.event.date.localeCompare(b.event.date));
}

export function collectionProgress(id: string, placements: EcosystemState) {
  const offerings = collectionOfferings(id);
  return {
    total: offerings.length,
    completed: offerings.filter((offering) =>
      offering.lessons.every((lesson) => placements[offering.id]?.includes(lesson)),
    ).length,
  };
}
