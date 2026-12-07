import { personalLearningOfferings, type PersonalLearningState } from "./ecosystem-state.ts";

export const participantGoals = [
  "Digital confidence",
  "Career development",
  "Financial literacy",
  "Community involvement",
  "Personal enrichment",
] as const;
export type ParticipantGoal = (typeof participantGoals)[number];
export type ClassReflection = { satisfaction: number; confidenceBefore?: number; confidenceAfter?: number };
export type ParticipantProfile = {
  goals: ParticipantGoal[];
  shareAggregate: boolean;
  reflections: Record<string, ClassReflection>;
};
export type ParticipantIntelligenceState = Record<string, ParticipantProfile>;

export const emptyParticipantProfile = (): ParticipantProfile => ({
  goals: [],
  shareAggregate: false,
  reflections: {},
});
const validScore = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

export function restoreParticipantIntelligence(
  raw: unknown,
  placements: PersonalLearningState,
): ParticipantIntelligenceState {
  return Object.fromEntries(
    Object.entries(record(raw)).flatMap(([owner, candidate]) => {
      if (!["adult", "olderAdult", "teaching"].includes(owner)) return [];
      const profile = record(candidate);
      const goals = participantGoals.filter((goal) => Array.isArray(profile.goals) && profile.goals.includes(goal));
      const reflections = Object.fromEntries(
        Object.entries(record(profile.reflections)).flatMap(([classId, value]) => {
          const offering = personalLearningOfferings.find((item) => item.id === classId);
          const completed = placements[owner]?.[classId];
          const reflection = record(value);
          if (
            !offering ||
            !completed ||
            !offering.lessons.every((lesson) => completed.includes(lesson)) ||
            !validScore(reflection.satisfaction)
          )
            return [];
          return [
            [
              classId,
              {
                satisfaction: reflection.satisfaction,
                ...(validScore(reflection.confidenceBefore) && validScore(reflection.confidenceAfter)
                  ? {
                      confidenceBefore: reflection.confidenceBefore,
                      confidenceAfter: reflection.confidenceAfter,
                    }
                  : {}),
              },
            ],
          ];
        }),
      );
      return [[owner, { goals, shareAggregate: profile.shareAggregate === true, reflections }]];
    }),
  );
}

export function saveParticipantProfile(
  state: ParticipantIntelligenceState,
  placements: PersonalLearningState,
  owner: string,
  profile: ParticipantProfile,
) {
  if (!["adult", "olderAdult", "teaching"].includes(owner)) return state;
  return { ...state, ...restoreParticipantIntelligence({ [owner]: profile }, placements) };
}

/** Optional participant evidence: no individual responses or small-cohort statistics in executive reports. */
export function aggregateParticipantEvidence(
  state: ParticipantIntelligenceState,
  placements: PersonalLearningState,
  classIds: readonly string[],
) {
  const contributors = Object.entries(state).filter(
    ([owner, profile]) => profile.shareAggregate && classIds.some((id) => Object.hasOwn(placements[owner] ?? {}, id)),
  );
  const goalContributors = contributors.filter(([, profile]) => profile.goals.length > 0);
  const feedbackContributors = contributors.filter(([, profile]) =>
    classIds.some((id) => Boolean(profile.reflections[id])),
  );
  const pairedContributors = feedbackContributors.filter(([, profile]) =>
    classIds.some((id) => {
      const reflection = profile.reflections[id];
      return reflection && validScore(reflection.confidenceBefore) && validScore(reflection.confidenceAfter);
    }),
  );
  return {
    goals: goalContributors.length >= 5 ? goalContributors.length : null,
    feedback: feedbackContributors.length >= 5 ? feedbackContributors.length : null,
    confidence: pairedContributors.length >= 5 ? pairedContributors.length : null,
  };
}
