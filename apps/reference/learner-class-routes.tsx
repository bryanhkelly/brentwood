import { NotFoundPage } from "@becomuna/brentwood";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { ClassDiscussionThreads } from "./class-discussion-threads";
import { offerWaitlistSeats, programClass } from "./class-instruction-state";
import { ProgramClassCurriculum } from "./class-materials";
import { DemoOfferingClass, DemoOfferingRegistration } from "./ecosystem-learning";
import { nextLearningAfterClass, personalLearningPath } from "./ecosystem-state";
import { EducatorLearnerClass } from "./educator-delivery";
import { transferPersonalEnrollment, withdrawPersonalEnrollment } from "./enrollment-change-state";
import { ClassExperience } from "./learner-class-experience";
import { LearningActions, LearningDiscovery, type InternalLearningShare } from "./learning-discovery";
import { PersonalEnrollmentChange } from "./personal-enrollment-change";
import type { Persona, Workspace } from "./persona";
import { navigate } from "./reference-navigation";
import type { personalReferenceOfferings, referenceOfferings } from "./reference-offerings";
import { myLearningSectionPath, routes, type resolveRoute } from "./routes";
import type { PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

type ClassInputs = {
  state: PilotState;
  update: (next: PilotState) => void;
  dataKey: Workspace;
  epoch: number;
  focusMode: boolean;
  storageFailed: boolean;
};

/** Personal Class composition retains the enrollment check and workspace-scoped transitions. */
export function renderPersonalClassRoute({
  route,
  state,
  update,
  activeRole,
  dataKey,
  epoch,
  focusMode,
  storageFailed,
  personalOfferings,
  personalPlacements,
  savedLearning,
  toggleSaved,
  internalShare,
  discoveryProps,
}: ClassInputs & {
  route: Extract<Route, { kind: "personalLearningClass" }>;
  activeRole: Persona;
  personalOfferings: ReturnType<typeof personalReferenceOfferings>;
  personalPlacements: PilotState["personalLearning"][string];
  savedLearning: readonly string[];
  toggleSaved: (id: string) => void;
  internalShare: InternalLearningShare;
  discoveryProps: Omit<Parameters<typeof LearningDiscovery>[0], "offerings">;
}) {
  const offering = personalOfferings.find((entry) => entry.id === route.classId);
  return offering && Object.hasOwn(personalPlacements, offering.id) ? (
    <DemoOfferingClass
      noteOwner={dataKey}
      materials={
        programClass(state, route.classId) ? (
          <ProgramClassCurriculum state={state} classId={route.classId} />
        ) : undefined
      }
      discussions={
        programClass(state, route.classId) ? (
          <ClassDiscussionThreads
            state={state}
            update={update}
            storageFailed={storageFailed}
            classId={route.classId}
            workspace={dataKey}
          />
        ) : undefined
      }
      key={activeRole + route.classId + epoch}
      focused={focusMode}
      id={route.classId}
      lessonId={route.lesson}
      enrollmentActions={
        // Completed Classes are final; only active enrollments can be withdrawn or transferred.
        offering.lessons.every((lesson) => personalPlacements[offering.id]?.includes(lesson)) ? undefined : (
          <PersonalEnrollmentChange
            offering={offering}
            placements={personalPlacements}
            offerings={personalOfferings}
            onWithdraw={() => {
              const change = withdrawPersonalEnrollment(
                personalPlacements,
                state.personalEnrollmentHistory[dataKey] ?? [],
                offering.id,
              );
              // A freed seat is offered to the first learner on the Class waitlist.
              update(
                offerWaitlistSeats(
                  {
                    ...state,
                    personalLearning: { ...state.personalLearning, [dataKey]: change.placements },
                    personalEnrollmentHistory: {
                      ...state.personalEnrollmentHistory,
                      [dataKey]: change.history,
                    },
                  },
                  offering.id,
                ),
              );
              navigate(myLearningSectionPath("history"));
            }}
            onTransfer={(toOfferingId) => {
              const change = transferPersonalEnrollment(
                personalPlacements,
                state.personalEnrollmentHistory[dataKey] ?? [],
                offering.id,
                toOfferingId,
                personalOfferings,
              );
              if (!Object.hasOwn(change.placements, toOfferingId)) return;
              update({
                ...state,
                personalLearning: { ...state.personalLearning, [dataKey]: change.placements },
                personalEnrollmentHistory: { ...state.personalEnrollmentHistory, [dataKey]: change.history },
              });
              navigate(personalLearningPath(toOfferingId));
            }}
          />
        )
      }
      learningActions={
        <LearningActions
          id={offering.id}
          offering={offering}
          saved={savedLearning.includes(offering.id)}
          onToggle={toggleSaved}
          internal={internalShare}
          iconOnly
          outlined
          showDetails={false}
        />
      }
      nextLearning={
        <LearningDiscovery
          placements={discoveryProps.placements}
          saved={discoveryProps.saved}
          onToggle={discoveryProps.onToggle}
          internal={discoveryProps.internal}
          goals={discoveryProps.goals}
          preferences={discoveryProps.preferences}
          registrationAllowed={discoveryProps.registrationAllowed}
          title={
            offering.lessons.every((lesson) => personalPlacements[offering.id]?.includes(lesson))
              ? "Continue your learning journey"
              : "Related classes"
          }
          offerings={nextLearningAfterClass(
            offering.id,
            personalPlacements,
            discoveryProps.goals,
            discoveryProps.preferences,
          )}
          empty="No additional related classes are available yet."
        />
      }
      state={{ ...state, ecosystem: personalPlacements }}
      update={(candidate) =>
        update({
          ...state,
          personalLearning: { ...state.personalLearning, [dataKey]: candidate.ecosystem },
          learnerNotes: candidate.learnerNotes,
        })
      }
      go={(destination) =>
        navigate(
          destination.startsWith("/learning/classes/")
            ? destination.replace("/learning/classes/", "/personal-learning/classes/")
            : routes.learning.path,
        )
      }
    />
  ) : (
    <NotFoundPage message="No personal enrollment in this class." onReturn={() => navigate(routes.learning.path)} />
  );
}

export function ownsInstitutionClassRoute(
  route: Route,
  state: PilotState,
  demoOfferings: ReturnType<typeof referenceOfferings>,
) {
  return (
    route.kind === "demoRegistration" ||
    (route.kind === "class" &&
      ((route.classId === pilotClass.id &&
        (!route.lesson || pilotLessons.some((lesson) => lesson.id === route.lesson))) ||
        demoOfferings.some((offering) => offering.id === route.classId) ||
        state.practice.offerings.some((offering) => offering.id === route.classId)))
  );
}

/** Preserve the existing Class resolution order: pilot, distributed, independent educator, registration. */
export function renderInstitutionClassRoute({
  route,
  state,
  update,
  dataKey,
  epoch,
  focusMode,
  storageFailed,
  demoOfferings,
  openInstructorMessage,
  openClassHelp,
}: ClassInputs & {
  route: Route;
  demoOfferings: ReturnType<typeof referenceOfferings>;
  openInstructorMessage: () => void;
  openClassHelp: () => void;
}) {
  if (
    route.kind === "class" &&
    route.classId === pilotClass.id &&
    (!route.lesson || pilotLessons.some((lesson) => lesson.id === route.lesson))
  ) {
    return (
      <ClassExperience
        key={epoch}
        state={state}
        update={update}
        lessonId={route.lesson}
        tab={route.tab}
        storageFailed={storageFailed}
        focused={focusMode}
        onMessageInstructor={openInstructorMessage}
        workspace={dataKey}
        onGetHelp={openClassHelp}
      />
    );
  } else if (route.kind === "class" && demoOfferings.some((offering) => offering.id === route.classId)) {
    return (
      <DemoOfferingClass
        noteOwner={dataKey}
        key={route.classId + epoch}
        focused={focusMode}
        id={route.classId}
        lessonId={route.lesson}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "class" && state.practice.offerings.some((offering) => offering.id === route.classId)) {
    return (
      <EducatorLearnerClass
        key={route.classId + epoch}
        focused={focusMode}
        id={route.classId}
        lessonId={route.lesson}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "demoRegistration") {
    return (
      <DemoOfferingRegistration
        id={route.offeringId}
        guardian={route.guardian}
        state={state}
        update={update}
        go={navigate}
      />
    );
  }
  return undefined;
}
