import { isCurriculumWithdrawn } from "../../src/reference/fixtures/curriculum-state.ts";
import { precondition, type CommandContract, type RegisteredContract } from "./interaction-contract.ts";
import { type PilotState } from "./state.ts";

/**
 * Program Class publication and registration, and the pilot deployment's curriculum adoption and
 * immutable Class pin. Configuration (`configureProgramClass`) remains a draft save in `state.ts`.
 */

type ProgramInput = { programId: string; classId: string };
type PilotCommand<Input> = CommandContract<PilotState, Input, void>;

function programClass(state: PilotState, programId: string, classId: string) {
  const planned = state.programPlans.find((item) => item.id === programId);
  return { planned, record: planned?.classRecords.find((item) => item.id === classId) };
}

function programPrerequisite(state: PilotState, programId: string, classId: string) {
  const { planned, record } = programClass(state, programId, classId);
  if (!planned || !record) return precondition("This Program Class is not available.");
  if (!record.schedules.length) return precondition("Set up the Program's Class and schedule before publishing it.");
  if (planned.admission !== "Direct registration")
    return precondition(
      "This setup publishes direct-registration Classes only. Use the guardian or institutional admission journey for this Program profile.",
    );
  return null;
}

function programOperationReadiness(state: PilotState, programId: string, classId: string) {
  const { planned, record } = programClass(state, programId, classId);
  if (!planned || !record) return precondition("This Program Class is not available.");
  const siteId = record.deployment.site ?? "center";
  const organization = state.institutions.organizations.find(
    (item) => item.id === planned.organizationId && item.status === "active",
  );
  const site = state.institutions.sites.find(
    (item) => item.id === siteId && item.organizationId === planned.organizationId && item.status === "active",
  );
  if (!organization || !site)
    return precondition("Reopen the Program's organization and Class site before registration.");
  const faculty =
    planned.organizationId === "community" && record.deployment.facultyId === "teacher"
      ? true
      : state.staffInvitations.some(
          (item) =>
            item.id === record.deployment.facultyId &&
            item.site === siteId &&
            item.role === "Instructor" &&
            item.status === "active",
        );
  return faculty ? null : precondition("Assign an active Instructor at the Class site before registration.");
}

function updateProgramClass(
  state: PilotState,
  programId: string,
  classId: string,
  change: { published?: boolean; registrationOpen?: boolean },
): PilotState {
  return {
    ...state,
    programPlans: state.programPlans.map((item) =>
      item.id === programId
        ? {
            ...item,
            classRecords: item.classRecords.map((record) =>
              record.id === classId ? { ...record, ...change } : record,
            ),
          }
        : item,
    ),
  };
}

const publish: PilotCommand<ProgramInput> = {
  id: "program-class.publish",
  kind: "command",
  summary: "Publish a configured direct-registration Program Class for discovery. Registration stays closed.",
  roles: ["site-administrator"],
  sdk: {
    status: "mapped",
    operationId: "publishOffering",
    method: "POST",
    path: "/api/v1/offerings/publications",
  },
  effects: ["discovery", "deployment", "calendar", "facilitation", "intelligence"],
  satisfied: (state, { programId, classId }) =>
    programClass(state, programId, classId).record?.published ? "The Class is already published." : null,
  validate: (state, { programId, classId }) =>
    programPrerequisite(state, programId, classId) ?? programOperationReadiness(state, programId, classId),
  apply: (state, { programId, classId }) => updateProgramClass(state, programId, classId, { published: true }),
};

const setRegistration: PilotCommand<ProgramInput & { open: boolean }> = {
  id: "program-class.set-registration",
  kind: "command",
  summary: "Open or close direct registration for a published Program Class. Closing retains existing placements.",
  roles: ["site-administrator", "registrar"],
  sdk: {
    status: "mapped",
    operationId: "setClassRegistration",
    method: "POST",
    path: "/api/v1/classes/{classId}/registration",
  },
  effects: ["discovery", "registration", "registrar", "intelligence"],
  satisfied: (state, { programId, classId, open }) => {
    const record = programClass(state, programId, classId).record;
    return record?.published &&
      record.registrationOpen === open &&
      (!open || !programOperationReadiness(state, programId, classId))
      ? "Registration is already " + (open ? "open." : "closed.")
      : null;
  },
  validate: (state, { programId, classId, open }) =>
    programPrerequisite(state, programId, classId) ??
    (programClass(state, programId, classId).record?.published
      ? open
        ? programOperationReadiness(state, programId, classId)
        : null
      : precondition("Publish the Class before changing registration.")),
  apply: (state, { programId, classId, open }) =>
    updateProgramClass(state, programId, classId, { registrationOpen: open }),
};

const adoptForDeployment: PilotCommand<void> = {
  id: "pilot-deployment.adopt-curriculum",
  kind: "command",
  summary: "Adopt the published curriculum version for the pilot deployment.",
  roles: ["site-administrator"],
  sdk: {
    status: "gap",
    gap: "No operation records deployment-level adoption of a curriculum version; adoptCurriculum is Class-scoped.",
  },
  effects: ["deployment", "curriculum"],
  satisfied: (state) =>
    state.curriculum.published !== null && state.deploymentCurriculumVersion === state.curriculum.published
      ? "The deployment already uses version " + state.curriculum.published + "."
      : null,
  validate: (state) =>
    state.curriculum.published === null ||
    !state.curriculum.versions.some((item) => item.id === state.curriculum.published)
      ? precondition("Publish a curriculum version before adopting it.")
      : null,
  apply: (state) => ({ ...state, deploymentCurriculumVersion: state.curriculum.published }),
};

const pinPilotClass: PilotCommand<void> = {
  id: "pilot-class.pin-curriculum",
  kind: "command",
  summary: "Pin the deployment's adopted curriculum version to the pilot Class. Later releases do not change it.",
  roles: ["site-administrator"],
  sdk: {
    status: "mapped",
    operationId: "adoptCurriculum",
    method: "POST",
    path: "/api/v1/classes/{classId}/curriculum-adoptions",
  },
  effects: ["deployment", "facilitation", "learner"],
  satisfied: (state) =>
    state.classCurriculumVersion !== null
      ? "The Class remains pinned to version " + state.classCurriculumVersion + "."
      : null,
  validate: (state) => {
    const version = state.deploymentCurriculumVersion;
    if (version === null)
      return precondition("Adopt a curriculum version for the deployment before pinning the Class.");
    if (
      !state.curriculum.versions.some((item) => item.id === version) ||
      isCurriculumWithdrawn(state.curriculum, version)
    )
      return precondition("The adopted version was withdrawn. Adopt a current version before pinning the Class.");
    return null;
  },
  apply: (state) => ({ ...state, classCurriculumVersion: state.deploymentCurriculumVersion }),
};

export const programClassOperations = { publish, setRegistration, adoptForDeployment, pinPilotClass } as const;

export const programClassContracts: readonly RegisteredContract[] = Object.values(
  programClassOperations,
) as readonly RegisteredContract[];
