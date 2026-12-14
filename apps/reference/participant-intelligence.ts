import { isLearnerRecordId } from "./persona.ts";
import { personalLearningOfferings, type PersonalLearningState } from "./ecosystem-state.ts";

export const participantGoals = [
  "Digital confidence",
  "Career development",
  "Financial literacy",
  "Community involvement",
  "Personal enrichment",
] as const;
export type ParticipantGoal = (typeof participantGoals)[number];
export const participantInterests = [
  "Personal finance",
  "Technology & AI",
  "Health & wellness",
  "Community service",
  "Business & entrepreneurship",
  "History & culture",
  "Faith & theology",
  "Arts & creativity",
] as const;
export const participantHobbies = [
  "Reading",
  "Computers & technology",
  "Volunteering",
  "Fitness & recreation",
  "Cooking",
  "Gardening",
  "Music",
  "Arts & crafts",
  "Travel",
] as const;
export type ParticipantInterest = (typeof participantInterests)[number];
export type ParticipantHobby = (typeof participantHobbies)[number];
export type ClassReflection = { satisfaction: number; confidenceBefore?: number; confidenceAfter?: number };
export type ParticipantProfile = {
  goals: ParticipantGoal[];
  interests?: ParticipantInterest[];
  hobbies?: ParticipantHobby[];
  otherInterests?: string;
  otherHobbies?: string;
  otherGoals?: string;
  preferenceSetup?: "completed" | "skipped";
  shareAggregate: boolean;
  reflections: Record<string, ClassReflection>;
};
export type ParticipantIntelligenceState = Record<string, ParticipantProfile>;

export const emptyParticipantProfile = (): ParticipantProfile => ({
  goals: [],
  interests: [],
  hobbies: [],
  otherInterests: "",
  otherHobbies: "",
  otherGoals: "",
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
      if (!(["adult", "olderAdult", "teaching"].includes(owner) || isLearnerRecordId(owner))) return [];
      const profile = record(candidate);
      const goals = participantGoals.filter((goal) => Array.isArray(profile.goals) && profile.goals.includes(goal));
      const interests = participantInterests.filter(
        (item) => Array.isArray(profile.interests) && profile.interests.includes(item),
      );
      const hobbies = participantHobbies.filter(
        (item) => Array.isArray(profile.hobbies) && profile.hobbies.includes(item),
      );
      const text = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, 300) : "");
      const preferenceSetup =
        profile.preferenceSetup === "completed" || profile.preferenceSetup === "skipped"
          ? profile.preferenceSetup
          : undefined;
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
      return [
        [
          owner,
          {
            goals,
            interests,
            hobbies,
            otherInterests: text(profile.otherInterests),
            otherHobbies: text(profile.otherHobbies),
            otherGoals: text(profile.otherGoals),
            ...(preferenceSetup ? { preferenceSetup } : {}),
            shareAggregate: profile.shareAggregate === true,
            reflections,
          },
        ],
      ];
    }),
  );
}

export function saveParticipantProfile(
  state: ParticipantIntelligenceState,
  placements: PersonalLearningState,
  owner: string,
  profile: ParticipantProfile,
) {
  if (!(["adult", "olderAdult", "teaching"].includes(owner) || isLearnerRecordId(owner))) return state;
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

/** Preserve earlier account text when a learner first adopts the structured profile. */
export function learningPreferenceDraft(
  profile: ParticipantProfile | undefined,
  legacy: Record<string, string> = {},
): ParticipantProfile {
  const current = { ...emptyParticipantProfile(), ...profile };
  if (current.preferenceSetup) return current;
  return {
    ...current,
    otherGoals: current.otherGoals || (legacy.goals ?? "").slice(0, 300),
    otherInterests: current.otherInterests || (legacy.interests ?? "").slice(0, 300),
  };
}

/** Scoped, consented demand signals. Suppress small contributor and per-topic counts; never return free text. */
export function aggregateLearningDemand(
  state: ParticipantIntelligenceState,
  placements: PersonalLearningState,
  classIds: readonly string[],
) {
  const contributors = Object.entries(state).filter(
    ([owner, profile]) => profile.shareAggregate && classIds.some((id) => Object.hasOwn(placements[owner] ?? {}, id)),
  );
  const topics = [
    ...participantInterests.map((label) => ({ kind: "Interest" as const, label })),
    ...participantHobbies.map((label) => ({ kind: "Hobby" as const, label })),
  ];
  return topics.map(({ kind, label }) => {
    const count = contributors.filter(([, profile]) =>
      (kind === "Interest" ? profile.interests : profile.hobbies)?.some((item) => item === label),
    ).length;
    return { kind, label, value: contributors.length >= 5 && count >= 5 ? count : null };
  });
}
