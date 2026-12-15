import {
  ecosystemOfferings,
  networkDeliveryReady,
  personalLearningOfferings,
  programOfferings,
} from "./ecosystem-state.ts";
import { facultyName, siteProjection, type PilotState } from "./state.ts";
import { siteLocator } from "./institution-state.ts";
import { activeFacilitators } from "./staff-state.ts";

export function availableNetworkFacilitators(
  state: Pick<PilotState, "staffInvitations" | "institutions">,
): readonly { id: string; name: string }[] {
  return [
    { id: "jordan", name: "Jordan Williams" },
    ...activeFacilitators(state.staffInvitations, state.institutions.sites, "local-congregation").map((person) => ({
      id: person.id,
      name: person.name,
    })),
  ];
}

export function networkOperationallyReady(
  state: Pick<PilotState, "networkDistribution" | "staffInvitations" | "institutions">,
) {
  return networkDeliveryReady(state.networkDistribution, availableNetworkFacilitators(state));
}

/** Shared read projection for fixed, national and explicitly published Program Classes. */
export function referenceOfferings(state: PilotState) {
  const programs = programOfferings(
    state.programPlans,
    [{ id: "digital", curriculum: state.curriculum }, ...state.authoredCourses],
    siteLocator(state.institutions, siteProjection(state).site),
    (id) => facultyName(state, id),
    state.staffInvitations,
  ).map((offering) => ({
    ...offering,
    registrationOpen:
      offering.registrationOpen && programRegistrationCount(state, offering.id) < (offering.capacity ?? Infinity),
  }));
  return ecosystemOfferings(
    state.networkDistribution,
    state.curriculum.versions,
    programs,
    availableNetworkFacilitators(state),
  );
}

/** Direct-admission Classes available to the independent adult and teacher learning workspaces. */
export function personalReferenceOfferings(state: PilotState) {
  const personalIds = new Set(personalLearningOfferings.map((offering) => offering.id));
  return referenceOfferings(state).filter(
    (offering) =>
      offering.admission === "direct" &&
      (personalIds.has(offering.id) || /^(program|class)-[1-9]\d*$/.test(offering.id)),
  );
}

/** Each personal workspace is a distinct fictional learner; institutional placement is tracked separately. */
export function programRegistrationCount(state: PilotState, id: string) {
  return (
    Number(Object.hasOwn(state.ecosystem, id)) +
    Object.values(state.personalLearning).filter((placements) => Object.hasOwn(placements, id)).length
  );
}
