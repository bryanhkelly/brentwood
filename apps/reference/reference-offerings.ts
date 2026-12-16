import { ecosystemOfferings, personalLearningOfferings, programOfferings } from "./ecosystem-state.ts";
import { facultyName, siteProjection, type PilotState } from "./state.ts";
import { siteLocator } from "./institution-state.ts";

/** Shared read projection for fixed, national and explicitly published Program Classes. */
export function referenceOfferings(state: PilotState) {
  const programs = programOfferings(
    state.programPlans,
    [{ id: "digital", curriculum: state.curriculum }, ...state.authoredCourses],
    siteLocator(state.institutions, siteProjection(state).site),
    (id) => facultyName(state, id),
  );
  return ecosystemOfferings(state.networkDistribution, state.curriculum.versions, programs);
}

/** Direct-admission Classes available to the independent adult and teacher learning workspaces. */
export function personalReferenceOfferings(state: PilotState) {
  const personalIds = new Set(personalLearningOfferings.map((offering) => offering.id));
  return referenceOfferings(state).filter(
    (offering) =>
      offering.admission === "direct" &&
      // Program Classes and the distributed Class accept personal learners under their own registration rules.
      (personalIds.has(offering.id) || offering.id.startsWith("program-") || offering.id === "network-local"),
  );
}

/** Each personal workspace is a distinct fictional learner; institutional placement is tracked separately. */
/** Seats counted against capacity: registrations plus seats held for waitlisted learners. */
export function programSeatsTaken(state: PilotState, id: string) {
  return programRegistrationCount(state, id) + (state.classInstruction[id]?.seatOffers?.length ?? 0);
}

export function programRegistrationCount(state: PilotState, id: string) {
  return (
    Number(Object.hasOwn(state.ecosystem, id)) +
    Object.values(state.personalLearning).filter((placements) => Object.hasOwn(placements, id)).length
  );
}
