import {
  Avatar,
  DashboardProgress,
  EntityCard,
  Grid,
  Inline,
  Link,
  MyLearningPage,
  PageSection,
  Panel,
  RecordAttribution,
  Stack,
  Typography,
  type MyLearningPageProps,
} from "@becomuna/brentwood";
import type { ReactNode } from "react";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { launchSchedule } from "../../src/reference/fixtures/site-launch-state";
import {
  learningRecommendationReason,
  personalLearningPath,
  personalLearningRecommendations,
  personalProgramProjection,
  personalSkillEvidence,
  publicLearningPath,
  receivedLearningShares,
} from "./ecosystem-state";
import { CommunityDiscovery, LearningCollections, LearningDiscovery } from "./learning-discovery";
import { saveParticipantProfile } from "./participant-intelligence";
import { ParticipantLearningProfile } from "./participant-learning-profile";
import type { Persona, Workspace } from "./persona";
import { institutionAttribution } from "./profile-brand";
import { navigate } from "./reference-navigation";
import type { personalReferenceOfferings } from "./reference-offerings";
import { accountSectionPath, myLearningSectionPath, onboardingPaths, routes } from "./routes";
import type { PilotState, progress } from "./state";

type LearningClass = MyLearningPageProps["classes"][number];
type PersonalClass = LearningClass & {
  organization: string;
  progress: { value: number; max: number };
};
type DiscoveryProps = Omit<Parameters<typeof LearningDiscovery>[0], "offerings">;

export function renderPersonalLearning({
  state,
  update,
  activeRole,
  dataKey,
  name,
  section,
  personalClasses,
  personalResume,
  achievementCollection,
  personalOfferings,
  personalPlacements,
  discoveryProps,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  activeRole: Persona;
  dataKey: Workspace;
  name: string;
  section?: string;
  personalClasses: readonly PersonalClass[];
  personalResume: MyLearningPageProps["resume"];
  achievementCollection: ReactNode;
  personalOfferings: ReturnType<typeof personalReferenceOfferings>;
  personalPlacements: PilotState["personalLearning"][string];
  discoveryProps: DiscoveryProps;
}) {
  const learningPreferences = state.participantIntelligence[dataKey];
  const learningGoals = learningPreferences?.goals ?? [];
  const discoveryPreferences = discoveryProps.preferences ?? {};
  const savedLearning = discoveryProps.saved;
  const personalPrograms = personalProgramProjection(dataKey, personalPlacements);
  const personalSkills = personalSkillEvidence(personalPlacements);
  const recommendations = personalLearningRecommendations(
    personalPlacements,
    learningGoals,
    discoveryPreferences,
    personalOfferings,
  );
  const personalizedRecommendations = recommendations.filter((offering) =>
    learningRecommendationReason(offering, personalPlacements, learningGoals, discoveryPreferences),
  );
  const upcomingLearning = personalOfferings
    .filter((offering) => offering.schedule && offering.schedule.date >= "2026-12-06")
    .sort((a, b) => a.schedule!.date.localeCompare(b.schedule!.date));
  return (
    <MyLearningPage
      key={activeRole}
      learnerName={name}
      section={section ?? "overview"}
      onSectionChange={(section) => navigate(myLearningSectionPath(section))}
      classes={personalClasses}
      resume={personalResume}
      achievements={achievementCollection}
      onOpen={(id) => navigate(personalLearningPath(id))}
      overview={
        <Stack gap="relaxed">
          <LearningDiscovery {...discoveryProps} title="Upcoming classes" offerings={upcomingLearning} />
          <Link href={"#" + routes.calendar.path}>View learning opportunities on your calendar</Link>
          <Link href={"#" + accountSectionPath("learning")}>Edit my goals, interests and hobbies</Link>
          <LearningDiscovery
            {...discoveryProps}
            title="Recommended for you"
            offerings={personalizedRecommendations.slice(0, 3)}
            empty="Explore upcoming classes to discover something new."
          />
        </Stack>
      }
      sections={[
        { id: "achievements", label: "Achievements", content: achievementCollection },
        ...(["adult", "olderAdult", "teaching"].includes(activeRole)
          ? [
              {
                id: "goals",
                label: "Goals & feedback",
                content: (
                  <ParticipantLearningProfile
                    key={activeRole}
                    profile={state.participantIntelligence[dataKey]}
                    placements={personalPlacements}
                    onSave={(profile) =>
                      update({
                        ...state,
                        participantIntelligence: saveParticipantProfile(
                          state.participantIntelligence,
                          state.personalLearning,
                          activeRole,
                          profile,
                        ),
                      })
                    }
                  />
                ),
              },
            ]
          : []),
        {
          id: "programs",
          label: "Programs",
          content: (
            <Panel title="My programs">
              <Stack>
                {personalPrograms.length === 0 && (
                  <Typography as="p" tone="muted">
                    No program memberships recorded.
                  </Typography>
                )}
                <Grid columns={2}>
                  {personalPrograms.map((program) => (
                    <EntityCard
                      key={program.id}
                      eyebrow="Learning pathway"
                      title={program.title}
                      leading={<Avatar name={program.title} shape="square" fallbackIcon="program" />}
                      meta={program.completed + " of " + program.classes.length + " required classes completed"}
                    >
                      <Stack>
                        <DashboardProgress
                          label={program.title + " progress"}
                          value={program.completed}
                          max={program.classes.length}
                        />
                        {program.classes.map((offering) => (
                          <Link
                            key={offering.id}
                            href={
                              "#" +
                              (Object.hasOwn(personalPlacements, offering.id)
                                ? personalLearningPath(offering.id)
                                : publicLearningPath(offering.id))
                            }
                          >
                            {offering.title}
                          </Link>
                        ))}
                      </Stack>
                    </EntityCard>
                  ))}
                </Grid>
              </Stack>
            </Panel>
          ),
        },
        {
          id: "skills",
          label: "Skills",
          content: (
            <Panel title="Skills and learning evidence">
              <Stack>
                {personalSkills.length === 0 && (
                  <Typography as="p" tone="muted">
                    No mapped learning evidence yet.
                  </Typography>
                )}
                {personalSkills.map((skill) => (
                  <PageSection title={skill.skill} key={skill.skill} headingLevel="h3">
                    <Link href={"#" + personalLearningPath(skill.classId)}>View supporting class</Link>
                  </PageSection>
                ))}
                <Typography as="p" tone="muted">
                  Completed activities provide learning evidence, not independent competency certification.
                </Typography>
              </Stack>
            </Panel>
          ),
        },
        {
          id: "portfolio",
          label: "Portfolio",
          content: (
            <Panel title="Learning portfolio">
              <Stack>
                <Typography as="p" tone="muted">
                  Private collection of completed learning evidence. Public sharing is not enabled.
                </Typography>
                {personalSkills.map((skill) => (
                  <PageSection title={skill.skill} key={skill.skill} headingLevel="h3">
                    <Typography as="p">{skill.lessons.join(" · ")}</Typography>
                    <Link href={"#" + personalLearningPath(skill.classId)}>Open source evidence</Link>
                  </PageSection>
                ))}
                {!personalSkills.length && <Typography as="p">No portfolio evidence recorded.</Typography>}
              </Stack>
            </Panel>
          ),
        },
        {
          id: "history",
          label: "History",
          content: (
            <Panel title="Learning record">
              <Stack>
                <Typography as="p" tone="muted">
                  Records grouped by class. Individual activity completion dates are unavailable.
                </Typography>
                {personalClasses.map((entry) => (
                  <Stack key={entry.id}>
                    <Link href={"#" + personalLearningPath(entry.id)}>{entry.title}</Link>
                    <Typography as="p">
                      <RecordAttribution {...institutionAttribution(entry.organization)} /> · {entry.status.label} ·{" "}
                      {entry.progress.value} of {entry.progress.max} activities
                    </Typography>
                  </Stack>
                ))}
                {(state.personalEnrollmentHistory[dataKey] ?? []).map((change, index) => {
                  const left = personalOfferings.find((item) => item.id === change.offeringId);
                  const to = personalOfferings.find((item) => item.id === change.toOfferingId);
                  return (
                    <Stack key={change.offeringId + ":" + index}>
                      <Typography as="p">{left?.title ?? change.offeringId}</Typography>
                      <Typography as="p">
                        {change.kind === "withdrawn"
                          ? "Withdrawn"
                          : "Transferred to " + (to?.title ?? "another class")}{" "}
                        · {change.completed.length} of {left?.lessons.length ?? change.completed.length} activities
                        completed before the change
                      </Typography>
                    </Stack>
                  );
                })}
              </Stack>
            </Panel>
          ),
        },
        {
          id: "discover",
          label: "Explore",
          content: (
            <Stack gap="relaxed">
              <LearningCollections {...discoveryProps} profile={learningPreferences} />
              <LearningDiscovery
                {...discoveryProps}
                offerings={[
                  ...recommendations,
                  ...personalOfferings.filter((offering) => Object.hasOwn(personalPlacements, offering.id)),
                ]}
                searchable
              />
              {["adult", "olderAdult", "teaching"].includes(activeRole) && (
                <CommunityDiscovery
                  events={state.communityEvents}
                  persona={dataKey}
                  profile={learningPreferences}
                  date="2026-12-06"
                />
              )}
            </Stack>
          ),
        },
        {
          id: "shared-with-me",
          label: "Shared with me",
          content: (
            <LearningDiscovery
              {...discoveryProps}
              title="Classes recommended by other learners"
              offerings={personalOfferings.filter((offering) =>
                receivedLearningShares(state.learningShares ?? [], dataKey).some(
                  (share) => share.offeringId === offering.id,
                ),
              )}
              empty="Recommendations from other learners will appear here."
            />
          ),
        },
        {
          id: "saved",
          label: "Saved",
          content: (
            <LearningDiscovery
              {...discoveryProps}
              title="Saved for later"
              offerings={personalOfferings.filter((item) => savedLearning.includes(item.id))}
              empty="Save a class to return to it later."
            />
          ),
        },
      ]}
    />
  );
}

export function renderStudentLearning({
  state,
  name,
  studentResume,
  achievementCollection,
  item,
  result,
  ecosystemClasses,
  practiceClasses,
  open,
}: {
  state: PilotState;
  name: string;
  studentResume: MyLearningPageProps["resume"];
  achievementCollection: ReactNode;
  item: Omit<LearningClass, "dates" | "status">;
  result: ReturnType<typeof progress>;
  ecosystemClasses: readonly LearningClass[];
  practiceClasses: readonly LearningClass[];
  open: (id: string) => void;
}) {
  const sessions = launchSchedule(state.launch);
  const scheduleRange = sessions[0]!.label + " – " + sessions.at(-1)!.label;
  return (
    <MyLearningPage
      learnerName={name}
      resume={studentResume}
      achievements={
        <Stack gap="relaxed">
          {achievementCollection}
          <Panel title="Academic records">
            <Inline>
              <Link href={"#" + routes.records.path}>Open transcripts</Link>
              <Link href={"#" + routes.reportCards.path}>Open report cards</Link>
            </Inline>
          </Panel>
        </Stack>
      }
      relatedNavigation={
        <Inline>
          <Link href={"#" + routes.activity.path}>Learning activity</Link>
          <Link href={"#" + routes.discovery.path}>Discover learning</Link>
          <Link href={"#" + onboardingPaths.student}>Student onboarding</Link>
        </Inline>
      }
      classes={[
        {
          ...item,
          organization: "Community Learning Network",
          participation: "Noncredit learning",
          dates: scheduleRange,
          delivery: pilotClass.delivery,
          status:
            result.value === result.max
              ? { label: "Completed", tone: "success" }
              : { label: "In progress", tone: "info" },
        },
        ...ecosystemClasses,
        ...practiceClasses,
      ]}
      onOpen={open}
    />
  );
}
