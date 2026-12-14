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
  state: Pick<PilotState, "staffInvitations" | "institutions" | "networkDistribution">,
  siteId = state.networkDistribution.siteId,
): readonly { id: string; name: string }[] {
  const selectedSite = state.institutions.sites.find((site) => site.id === siteId);
  if (siteId && (!selectedSite || selectedSite.status !== "active")) return [];
  return [
    { id: "jordan", name: "Jordan Williams" },
    ...activeFacilitators(state.staffInvitations, state.institutions.sites, "local-congregation")
      .filter((person) => !selectedSite || person.site === selectedSite.id)
      .map((person) => ({
        id: person.id,
        name: person.name,
      })),
  ];
}

export function networkLocation(state: Pick<PilotState, "institutions" | "networkDistribution">) {
  const organization = state.institutions.organizations.find((row) => row.id === "local-congregation");
  const site = state.institutions.sites.find((row) => row.id === state.networkDistribution.siteId);
  return {
    organization: organization?.name ?? "Local Congregation",
    site: site?.name ?? organization?.name ?? "Local Congregation",
    ...(site ? { timezone: site.timezone } : {}),
  };
}

export function networkOperationallyReady(
  state: Pick<PilotState, "networkDistribution" | "staffInvitations" | "institutions">,
) {
  const site = state.institutions.sites.find((row) => row.id === state.networkDistribution.siteId);
  return Boolean(
    site &&
    site.organizationId === "local-congregation" &&
    site.status === "active" &&
    networkDeliveryReady(state.networkDistribution, availableNetworkFacilitators(state)),
  );
}

/** Shared read projection for fixed, national and explicitly published Program Classes. */
export function referenceOfferings(state: PilotState) {
  const programs = programOfferings(
    state.programPlans,
    [{ id: "digital", curriculum: state.curriculum }, ...state.authoredCourses],
    siteLocator(state.institutions, siteProjection(state).site),
    (id) => facultyName(state, id),
    state.staffInvitations,
  );
  return ecosystemOfferings(
    state.networkDistribution,
    state.curriculum.versions,
    programs,
    availableNetworkFacilitators(state),
    networkLocation(state),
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
