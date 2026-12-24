import { isCurriculumWithdrawn } from "../../src/reference/fixtures/curriculum-state.ts";
import { precondition, type CommandContract, type RegisteredContract } from "./interaction-contract.ts";
import { eligibleFaculty, siteRegistrationBlocker, type PilotState } from "./state.ts";

/**
 * Program Class publication and registration, and the pilot deployment's curriculum adoption and
 * immutable Class pin. Configuration (`configureProgramClass`) remains a draft save in `state.ts`.
 */

type ProgramInput = { programId: string };
type PilotCommand<Input> = CommandContract<PilotState, Input, void>;

function programClass(state: PilotState, programId: string) {
  const planned = state.programPlans.find((item) => item.id === programId);
  return { planned, record: planned?.classRecord };
}

function programPrerequisite(state: PilotState, programId: string) {
  const { planned, record } = programClass(state, programId);
  if (!planned) return precondition("This Program is not available.");
  if (!record?.schedule) return precondition("Set up the Program's Class and schedule before publishing it.");
  if (planned.admission !== "Direct registration")
    return precondition(
      "This setup publishes direct-registration Classes only. Use the guardian or institutional admission journey for this Program profile.",
    );
  const siteId = record.deployment.site ?? "center";
  if (state.institutions.sites.find((row) => row.id === siteId)?.status !== "active")
    return precondition("The Class site is archived. Reopen the site or move the Class before changing it.");
  if (!eligibleFaculty(state, siteId).some((row) => row.id === record.deployment.facultyId))
    return precondition(
      "The lead instructor no longer has active Instructor access at this site. Assign an active Instructor.",
    );
  return null;
}

function updateProgramClass(
  state: PilotState,
  programId: string,
  change: { published?: boolean; registrationOpen?: boolean },
): PilotState {
  return {
    ...state,
    programPlans: state.programPlans.map((item) =>
      item.id === programId && item.classRecord ? { ...item, classRecord: { ...item.classRecord, ...change } } : item,
    ),
  };
}

const publish: PilotCommand<ProgramInput> = {
  id: "program-class.publish",
  kind: "command",
  summary: "Publish a configured direct-registration Program Class for discovery. Registration stays closed.",
  roles: ["site-administrator"],
  sdk: {
    status: "partial",
    gap: "Publication uses the configured local curriculum; the optional production courseVersionIds UUID array requires production identity mapping.",
    operationId: "publishOffering",
    method: "POST",
    path: "/api/v1/offerings/publications",
  },
  effects: ["discovery", "deployment", "calendar", "facilitation", "intelligence"],
  satisfied: (state, { programId }) =>
    programClass(state, programId).record?.published ? "The Class is already published." : null,
  validate: (state, { programId }) => programPrerequisite(state, programId),
  apply: (state, { programId }) => updateProgramClass(state, programId, { published: true }),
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
  satisfied: (state, { programId, open }) => {
    const record = programClass(state, programId).record;
    return record?.published && record.registrationOpen === open
      ? "Registration is already " + (open ? "open." : "closed.")
      : null;
  },
  validate: (state, { programId, open }) => {
    const record = programClass(state, programId).record;
    const siteBlocker =
      open && record ? siteRegistrationBlocker(state.institutions, record.deployment.site ?? "center") : null;
    return (
      programPrerequisite(state, programId) ??
      (record?.published ? null : precondition("Publish the Class before changing registration.")) ??
      (siteBlocker ? precondition(siteBlocker) : null)
    );
  },
  apply: (state, { programId, open }) => updateProgramClass(state, programId, { registrationOpen: open }),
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
