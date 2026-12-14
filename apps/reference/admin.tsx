import { useState } from "react";
import { intakeFacts, type IntakeKey } from "./intake-records";
import { nextProgramClassId, programProfiles } from "./program-plan-state";
import {
  Button,
  Link,
  DropdownMenu,
  ActionDialog,
  Grid,
  Input,
  ColumnConfiguration,
  SavedViewPicker,
  Drawer,
  Field,
  useFormValidation,
  Select,
  Inline,
  ClassAdministrationPage,
  ClassDirectoryPage,
  ClassRegistrationPage,
  DeploymentDirectoryPage,
  DeploymentRecordPage,
  EnrollmentOperationsPage,
  OrganizationDirectoryPage,
  OrganizationRecordPage,
  PeopleDirectoryPage,
  ProgramAdministrationPage,
  ProgramProfilePage,
  RegistrarDashboardPage,
  SiteLeaderDashboardPage,
  OnboardingChecklist,
  Stack,
  Panel,
  RecordFacts,
  Typography,
  Notice,
  PageFrame,
  PageHeader,
  SiteProfilePage,
  type DirectorySort,
  type EnrollmentQueueRow,
  type EnrollmentQueueView,
} from "@becomuna/brentwood";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import {
  initialOperationsPlan,
  launchRooms,
  launchSchedule,
  validLaunchFunding,
} from "../../src/reference/fixtures/site-launch-state";
import {
  demoPortrait,
  exampleClassArtwork,
  exampleOrganizationMark,
  exampleSiteArtwork,
} from "../../src/reference/fixtures/example-record-images";
import {
  calendarRecordPath,
  curriculumLibraryPath,
  curriculumPath,
  educatorClassPath,
  enrollmentPath,
  onboardingPaths,
  organizationPath,
  personRecordPath,
  recordTabPath,
  routes,
  siteLaunchPath,
  sitePath,
  siteTabPath,
  siteTabs,
} from "./routes";
import { demoOfferings, demoOrganizations, networkOffering, type NetworkAttendance } from "./ecosystem-state";
import { distributedClassOperations as networkOps } from "./distributed-class-operations";
import { programClassOperations as programOps } from "./program-class-operations";
import { enrollmentOperations as enrollmentOps } from "./enrollment-operations";
import { completeGuardianChange, guardianManagedOffering, openGuardianChange } from "./guardian-change-state";
import { withdrawPersonalEnrollment } from "./enrollment-change-state";
import {
  commandAvailability,
  describeCommandResult,
  executeCommand,
  type CommandContract,
  type CommandResult,
} from "./interaction-contract";
import { institutionProfileBrand, siteProfileBrand } from "./profile-brand";
import {
  availableNetworkFacilitators,
  networkLocation,
  networkOperationallyReady,
  programRegistrationCount,
} from "./reference-offerings";
import { aggregateLearningDemand } from "./participant-intelligence";
import { ContextCalendar } from "./calendar";
import { guideFor } from "./guidance";
import { choosePeopleView, restorePeoplePreferences, savePeopleView, type PeoplePreferences } from "./people-view";
import { affiliationAt } from "./educator-state";
import {
  activeSites,
  createOrganization,
  createSite,
  findOrganization,
  findSite,
  organizationEditable,
  organizationErrors,
  organizationKinds,
  setOrganizationStatus,
  setSiteStatus,
  siteEditable,
  siteErrors,
  siteKinds,
  siteTimezones,
  updateOrganization,
  updateSite,
  type OrganizationDraft,
  type SiteDraft,
  type InstitutionAuthority,
  type SiteEdit,
} from "./institution-state";
import {
  classRoster,
  distributedClassId,
  distributedEvidence,
  distributedEvidenceContext,
  distributedSessionId,
  instructionFor,
  classEvidence,
  classEvidenceFacts,
  classFull as classAtCapacity,
  classLearners,
  classOrganizationId,
  programClass,
  registerLearnerForClass,
  substituteInstructor,
} from "./class-instruction-state";
import { createLearnerAccount, learnerAccountErrors, type LearnerAccountDraft } from "./learner-account-state";
import {
  inviteStaff,
  staffInvitationErrors,
  staffInvitationRoles,
  staffStatusLabel,
  transitionStaff,
  type StaffInvitationDraft,
} from "./staff-state";
import { licensedMaterials, licensingCourses } from "./licensing-state";
import {
  applicant,
  eligibleFaculty,
  enrolledPeople,
  instructorFor,
  launchTeamProjection,
  invitedStaffProjection,
  launchPreparationEvidence,
  siteProjection,
  siteLabel,
  siteRecordPath,
  facultyName,
  offeringCompletion,
  pilotLearnerCandidates,
  pilotRegistered,
  pilotSeatStatus,
  type PilotState,
} from "./state";

const program = pilotClass.title;
const active = { label: "Active", tone: "success" } as const;
const enrolled = { label: "Enrolled", tone: "success" } as const;
const pending = { label: "Awaiting review", tone: "attention" } as const;

function organizationLearners(state: PilotState, organizationId: string) {
  return state.learnerAccounts.filter((learner) => learner.organizationId === organizationId);
}

function registrableLearners(state: PilotState, organizationId: string, classId: string) {
  const roster = new Set(classRoster(state, classId).map((learner) => learner.id));
  return [
    ...(organizationId === "community" ? classLearners : []),
    ...organizationLearners(state, organizationId),
  ].filter((learner) => !roster.has(learner.id));
}

type NewLearnerDraft = { name: string; email: string };
const emptyLearnerDraft: NewLearnerDraft = { name: "", email: "" };
function learnerAccountDraft(draft: NewLearnerDraft): LearnerAccountDraft {
  const [firstName = "", ...rest] = draft.name.trim().split(/\s+/);
  return { firstName, lastName: rest.join(" "), email: draft.email };
}

export type AdminKind =
  | "registrar"
  | "siteHome"
  | "organizations"
  | "organization"
  | "people"
  | "site"
  | "programs"
  | "program"
  | "deployments"
  | "deployment"
  | "classes"
  | "classRecord"
  | "enrollment"
  | "registration";

export function AdminExperience({
  kind,
  recordId,
  initialCreate = false,
  siteTab,
  recordPath,
  workspace = "registrar",
  initialReview,
  state,
  update,
  go,
  showGuidanceChecklist = false,
  onDismissGuidance,
  peopleConfiguration,
  onPeopleConfigurationChange,
  authority,
}: {
  kind: AdminKind;
  recordId?: string;
  /** Opens the create-organization dialog, as when establishing a new institution from sign-in. */
  initialCreate?: boolean;
  siteTab?: string;
  recordPath?: string;
  workspace?: "registrar" | "siteHome";
  initialReview?: "applicant" | "demo-after-school";
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  showGuidanceChecklist?: boolean;
  onDismissGuidance?: () => void;
  peopleConfiguration?: string;
  onPeopleConfigurationChange?: (value: string) => void;
  /** Simulated effective authority of the acting identity, derived from grants (`institutionAuthority`). */
  authority: InstitutionAuthority;
}) {
  const [query, setQuery] = useState("");
  const emptyStaffDraft: StaffInvitationDraft = { name: "", email: "", role: "Instructor", site: "center" };
  const [staffInviteOpen, setStaffInviteOpen] = useState(false);
  const registry = state.institutions;
  const [organizationDraft, setOrganizationDraft] = useState<OrganizationDraft | null>(
    initialCreate && authority.canCreateOrganization ? { name: "", kind: organizationKinds[0] } : null,
  );
  const [siteDraft, setSiteDraft] = useState<SiteDraft | null>(null);
  const [archiveSiteId, setArchiveSiteId] = useState<string | null>(null);
  const [organizationEdit, setOrganizationEdit] = useState<{ id: string; draft: OrganizationDraft } | null>(null);
  const [archiveOrganizationId, setArchiveOrganizationId] = useState<string | null>(null);
  const [siteEdit, setSiteEdit] = useState<{ id: string; draft: SiteEdit } | null>(null);
  const [substitute, setSubstitute] = useState<{ classId: string; facultyId: string } | null>(null);
  const [assist, setAssist] = useState<{
    classId: string;
    learnerId: string;
    draft: LearnerAccountDraft;
    message: string;
  } | null>(null);
  const assistFull = assist ? classAtCapacity(state, assist.classId) : false;
  const assistOrganizationId = assist ? (classOrganizationId(state, assist.classId) ?? "community") : "community";
  const assistErrors = assist && !assist.learnerId ? learnerAccountErrors(state.learnerAccounts, assist.draft) : {};
  const assistCheck = useFormValidation([
    ...(assistErrors.firstName
      ? [{ id: "learner-first-name", label: "First name", message: assistErrors.firstName }]
      : []),
    ...(assistErrors.lastName ? [{ id: "learner-last-name", label: "Last name", message: assistErrors.lastName }] : []),
    ...(assistErrors.email ? [{ id: "learner-email", label: "Learner email", message: assistErrors.email }] : []),
  ]);
  /** Other active Instructors at the selected Class site who can take over a published Class. */
  const substituteChoices = (classId: string) => {
    const record = programClass(state, classId)?.record;
    return record
      ? eligibleFaculty(state, record.deployment.site ?? "center").filter(
          (row) => row.id !== record.deployment.facultyId,
        )
      : [];
  };
  /** The organization whose People directory or site record is open; staff commands stay within it. */
  const staffOrganizationId =
    kind === "people"
      ? (recordId ?? "community")
      : kind === "site" && recordId
        ? (findSite(registry, recordId)?.organizationId ?? "community")
        : "community";
  const staffOrganizationSites = new Set(
    registry.sites.filter((row) => row.organizationId === staffOrganizationId).map((row) => row.id),
  );
  const openStaffInvite = (siteId?: string) => {
    setStaffDraft({ ...emptyStaffDraft, site: siteId ?? activeSites(registry, staffOrganizationId)[0]?.id ?? "" });
    staffCheck.reset();
    setStaffInviteOpen(true);
  };
  const organizationFieldErrors = organizationDraft ? organizationErrors(registry, organizationDraft) : {};
  const organizationCheck = useFormValidation(
    organizationFieldErrors.name
      ? [{ id: "organization-name", label: "Organization name", message: organizationFieldErrors.name }]
      : [],
  );
  const siteFieldErrors = siteDraft ? siteErrors(registry, siteDraft) : {};
  const siteCheck = useFormValidation(
    siteFieldErrors.name ? [{ id: "site-name", label: "Site name", message: siteFieldErrors.name }] : [],
  );
  const organizationEditErrors = organizationEdit
    ? organizationErrors(registry, organizationEdit.draft, organizationEdit.id)
    : {};
  const organizationEditCheck = useFormValidation(
    organizationEditErrors.name
      ? [{ id: "organization-edit-name", label: "Organization name", message: organizationEditErrors.name }]
      : [],
  );
  const editedSite = siteEdit ? findSite(registry, siteEdit.id) : undefined;
  const siteEditErrors =
    siteEdit && editedSite ? siteErrors(registry, { ...editedSite, ...siteEdit.draft }, siteEdit.id) : {};
  const siteEditCheck = useFormValidation(
    siteEditErrors.name ? [{ id: "site-edit-name", label: "Site name", message: siteEditErrors.name }] : [],
  );
  /** A site with open staff access or a published Class keeps operating; it cannot be archived. */
  const siteInUse = (id: string) =>
    state.staffInvitations.some(
      (item) => item.site === id && ["invited", "accepted", "active"].includes(item.status),
    ) ||
    (state.networkDistribution.classVersion !== null && state.networkDistribution.siteId === id) ||
    state.programPlans.some((plan) =>
      plan.classRecords.some((record) => record.published && (record.deployment.site ?? "center") === id),
    );
  const organizationRows = (organizationId: string) =>
    registry.sites
      .filter((row) => row.organizationId === organizationId)
      .map((row) => ({
        id: row.id,
        name: row.id === "center" ? site : row.name,
        href: "#" + sitePath(row.id, row.organizationId),
        kind: row.kind,
        timezone: row.id === "center" ? state.settings.timezone : row.timezone,
        status:
          row.status === "archived"
            ? { label: "Archived", tone: "neutral" as const }
            : row.id === "center" && !state.launch.opened
              ? { label: "Launching", tone: "attention" as const }
              : row.id === "center"
                ? { label: "Open", tone: "success" as const }
                : active,
        openAllowed: true,
      }));
  const sitesCollection = (organizationId: string) => ({
    rows: organizationRows(organizationId),
    onOpen: (id: string) => go(sitePath(id, organizationId)),
    actions: findOrganization(registry, organizationId)?.status === "active" && authority.manages(organizationId) && (
      <Button
        onClick={() => {
          siteCheck.reset();
          setSiteDraft({ organizationId, name: "", kind: siteKinds[0], timezone: siteTimezones[0] });
        }}
      >
        Add site
      </Button>
    ),
  });
  const institutionDialogs = (
    <>
      <ActionDialog
        open={organizationDraft !== null}
        title="Create organization"
        description="Create an organization record, then add its sites, staff and learning. No account, payment or external registration is created."
        confirmLabel="Create organization"
        onClose={() => setOrganizationDraft(null)}
        onConfirm={() => {
          if (!organizationDraft || !organizationCheck.check()) return;
          const next = createOrganization(registry, organizationDraft, authority.actorKey);
          if (next === registry) return;
          update({ ...state, institutions: next });
          setOrganizationDraft(null);
          go(organizationPath(next.organizations.at(-1)!.id));
        }}
      >
        {organizationDraft && (
          <Stack>
            <Field
              label="Organization name"
              description="Required."
              error={organizationCheck.error("organization-name")}
            >
              <Input
                id="organization-name"
                value={organizationDraft.name}
                maxLength={120}
                autoComplete="off"
                onChange={(event) => setOrganizationDraft({ ...organizationDraft, name: event.target.value })}
              />
            </Field>
            <Field label="Organization type">
              <Select
                value={organizationDraft.kind}
                onChange={(event) => setOrganizationDraft({ ...organizationDraft, kind: event.target.value })}
              >
                {organizationKinds.map((kind) => (
                  <option key={kind}>{kind}</option>
                ))}
              </Select>
            </Field>
          </Stack>
        )}
      </ActionDialog>
      <ActionDialog
        open={siteDraft !== null}
        title="Add site"
        description={
          "Add a learning site to " +
          (findOrganization(registry, siteDraft?.organizationId ?? "")?.name ?? "this organization") +
          ". Staff, Programs and Classes can then be assigned to it."
        }
        confirmLabel="Add site"
        onClose={() => setSiteDraft(null)}
        onConfirm={() => {
          if (!siteDraft || !siteCheck.check()) return;
          const next = createSite(registry, siteDraft);
          if (next === registry) return;
          update({ ...state, institutions: next });
          setSiteDraft(null);
          go(sitePath(next.sites.at(-1)!.id, siteDraft.organizationId));
        }}
      >
        {siteDraft && (
          <Stack>
            <Field label="Site name" description="Required." error={siteCheck.error("site-name")}>
              <Input
                id="site-name"
                value={siteDraft.name}
                maxLength={120}
                autoComplete="off"
                onChange={(event) => setSiteDraft({ ...siteDraft, name: event.target.value })}
              />
            </Field>
            <Field label="Site type">
              <Select
                value={siteDraft.kind}
                onChange={(event) => setSiteDraft({ ...siteDraft, kind: event.target.value })}
              >
                {siteKinds.map((kind) => (
                  <option key={kind}>{kind}</option>
                ))}
              </Select>
            </Field>
            <Field label="Time zone">
              <Select
                value={siteDraft.timezone}
                onChange={(event) => setSiteDraft({ ...siteDraft, timezone: event.target.value })}
              >
                {siteTimezones.map((zone) => (
                  <option key={zone}>{zone}</option>
                ))}
              </Select>
            </Field>
          </Stack>
        )}
      </ActionDialog>
      <ActionDialog
        open={organizationEdit !== null}
        title="Edit organization"
        description="Correct this organization's name and type. Its sites, staff, Classes and history are unchanged."
        confirmLabel="Save organization"
        onClose={() => setOrganizationEdit(null)}
        onConfirm={() => {
          if (!organizationEdit || !organizationEditCheck.check()) return;
          update({ ...state, institutions: updateOrganization(registry, organizationEdit.id, organizationEdit.draft) });
          setOrganizationEdit(null);
        }}
      >
        {organizationEdit && (
          <Stack>
            <Field
              label="Organization name"
              description="Required."
              error={organizationEditCheck.error("organization-edit-name")}
            >
              <Input
                id="organization-edit-name"
                value={organizationEdit.draft.name}
                maxLength={120}
                autoComplete="off"
                onChange={(event) =>
                  setOrganizationEdit({
                    ...organizationEdit,
                    draft: { ...organizationEdit.draft, name: event.target.value },
                  })
                }
              />
            </Field>
            <Field label="Organization type">
              <Select
                value={organizationEdit.draft.kind}
                onChange={(event) =>
                  setOrganizationEdit({
                    ...organizationEdit,
                    draft: { ...organizationEdit.draft, kind: event.target.value },
                  })
                }
              >
                {organizationKinds.map((kind) => (
                  <option key={kind}>{kind}</option>
                ))}
              </Select>
            </Field>
          </Stack>
        )}
      </ActionDialog>
      <ActionDialog
        open={archiveOrganizationId !== null}
        destructive
        title="Archive organization"
        description={
          (findOrganization(registry, archiveOrganizationId ?? "")?.name ?? "This organization") +
          " will no longer add sites or reopen them. Its records and history are kept, and it can be reopened."
        }
        confirmLabel="Archive organization"
        onClose={() => setArchiveOrganizationId(null)}
        onConfirm={() => {
          if (archiveOrganizationId)
            update({ ...state, institutions: setOrganizationStatus(registry, archiveOrganizationId, "archived") });
          setArchiveOrganizationId(null);
        }}
      />
      <ActionDialog
        open={siteEdit !== null}
        title="Edit site"
        description="Correct this site's name and type. Its time zone, staff, Classes and history are unchanged."
        confirmLabel="Save site"
        onClose={() => setSiteEdit(null)}
        onConfirm={() => {
          if (!siteEdit || !siteEditCheck.check()) return;
          update({ ...state, institutions: updateSite(registry, siteEdit.id, siteEdit.draft) });
          setSiteEdit(null);
        }}
      >
        {siteEdit && (
          <Stack>
            <Field label="Site name" description="Required." error={siteEditCheck.error("site-edit-name")}>
              <Input
                id="site-edit-name"
                value={siteEdit.draft.name}
                maxLength={120}
                autoComplete="off"
                onChange={(event) =>
                  setSiteEdit({ ...siteEdit, draft: { ...siteEdit.draft, name: event.target.value } })
                }
              />
            </Field>
            <Field label="Site type">
              <Select
                value={siteEdit.draft.kind}
                onChange={(event) =>
                  setSiteEdit({ ...siteEdit, draft: { ...siteEdit.draft, kind: event.target.value } })
                }
              >
                {siteKinds.map((kind) => (
                  <option key={kind}>{kind}</option>
                ))}
              </Select>
            </Field>
          </Stack>
        )}
      </ActionDialog>
      <ActionDialog
        open={archiveSiteId !== null}
        destructive
        title="Archive site"
        description={
          (findSite(registry, archiveSiteId ?? "")?.name ?? "This site") +
          " will no longer accept staff or new learning. Its history is kept, and it can be reopened."
        }
        confirmLabel="Archive site"
        onClose={() => setArchiveSiteId(null)}
        onConfirm={() => {
          if (archiveSiteId)
            update({
              ...state,
              institutions: setSiteStatus(registry, archiveSiteId, "archived", siteInUse(archiveSiteId)),
            });
          setArchiveSiteId(null);
        }}
      />
    </>
  );
  const [withdrawStaffId, setWithdrawStaffId] = useState<string | null>(null);
  const [withdrawPlacementId, setWithdrawPlacementId] = useState<string | null>(null);
  const [staffDraft, setStaffDraft] = useState<StaffInvitationDraft>(emptyStaffDraft);
  const staffErrors = staffInvitationErrors(
    state.staffInvitations,
    staffDraft,
    activeSites(state.institutions).map((row) => row.id),
  );
  const staffCheck = useFormValidation([
    ...(staffErrors.name ? [{ id: "staff-invite-name", label: "Full name", message: staffErrors.name }] : []),
    ...(staffErrors.email ? [{ id: "staff-invite-email", label: "Email address", message: staffErrors.email }] : []),
  ]);
  const [learnerDraft, setLearnerDraft] = useState<NewLearnerDraft | null>(null);
  const activeLearnerDraft = learnerDraft ?? emptyLearnerDraft;
  const accountErrors = learnerAccountErrors(state.learnerAccounts, learnerAccountDraft(activeLearnerDraft));
  const learnerFieldErrors = { name: accountErrors.firstName ?? accountErrors.lastName, email: accountErrors.email };
  const learnerCheck = useFormValidation([
    ...(learnerFieldErrors.name
      ? [{ id: "learner-create-name", label: "Full name", message: learnerFieldErrors.name }]
      : []),
    ...(learnerFieldErrors.email
      ? [{ id: "learner-create-email", label: "Email address", message: learnerFieldErrors.email }]
      : []),
  ]);
  const [registrationClassId, setRegistrationClassId] = useState<string | null>(null);
  const [registrationLearnerId, setRegistrationLearnerId] = useState("");
  const configuredRegistrationTarget = programClass(state, registrationClassId ?? "");
  const registrationTarget =
    registrationClassId === pilotClass.id
      ? {
          classId: pilotClass.id,
          organizationId: "community",
          title: pilotClass.title,
          capacity: state.deploymentPlan?.capacity ?? 24,
          enrolled: enrolledPeople(state).length,
        }
      : configuredRegistrationTarget
        ? {
            classId: configuredRegistrationTarget.record.id,
            organizationId: configuredRegistrationTarget.planned.organizationId,
            title: configuredRegistrationTarget.record.title,
            capacity: configuredRegistrationTarget.record.deployment.capacity,
            enrolled: programRegistrationCount(state, configuredRegistrationTarget.record.id),
          }
        : undefined;
  const registrationOptions =
    registrationTarget?.classId === pilotClass.id
      ? pilotLearnerCandidates(state)
          .filter(
            (learner) =>
              !pilotRegistered(state, learner.id) &&
              (!learner.id.startsWith("learner-") ||
                organizationLearners(state, "community").some((account) => account.id === learner.id)),
          )
          .map((learner) => ({ id: learner.id, name: learner.label }))
      : registrationTarget
        ? registrableLearners(state, registrationTarget.organizationId, registrationTarget.classId)
        : [];
  const selectedRegistrationLearner = registrationLearnerId || registrationOptions[0]?.id || "";
  const [operationFeedback, setOperationFeedback] = useState<{
    operation: string;
    tone: "success" | "danger" | "info";
    text: string;
  } | null>(null);
  const selectedProgram = recordId ?? "digital";
  const [tab, setTab] = useState(siteTab ?? "overview");
  const [view, setView] = useState<EnrollmentQueueView["id"]>("applications");
  const [review, setReview] = useState<string | null>(initialReview ?? null);
  const [enrollmentSort, setEnrollmentSort] = useState<
    Partial<Record<EnrollmentQueueView["id"], readonly DirectorySort[]>>
  >({});
  const [peopleConfigOpen, setPeopleConfigOpen] = useState(false);
  const [localPeopleConfig, setLocalPeopleConfig] = useState<string | undefined>(undefined);
  const [nameViewOpen, setNameViewOpen] = useState(false);
  const [viewName, setViewName] = useState("");
  const peopleFields = [
    { id: "name", label: kind === "people" ? "Person" : "Name", required: true },
    ...(kind === "organizations"
      ? [{ id: "legalName", label: "Legal name" }]
      : kind === "deployments"
        ? [
            { id: "offering", label: "Offering version" },
            { id: "operation", label: "Operation" },
            { id: "classes", label: "Classes" },
          ]
        : kind === "classes"
          ? [
              { id: "delivery", label: "Delivery" },
              { id: "sessions", label: "Sessions" },
              { id: "capacity", label: "Capacity" },
              { id: "deployment", label: "Deployment" },
            ]
          : [
              { id: "role", label: "Role" },
              { id: "scope", label: "Scope" },
            ]),
    { id: "status", label: "Status" },
  ];
  const fieldIds = peopleFields.map((field) => field.id);
  const people = restorePeoplePreferences(peopleConfiguration ?? localPeopleConfig, fieldIds);
  const peopleColumns = people.columns;
  const peopleView = people.filter;
  const peopleSort = people.sort;
  const peopleWidths = people.widths;
  function setPeople(next: PeoplePreferences) {
    const serialized = JSON.stringify(next);
    if (onPeopleConfigurationChange) onPeopleConfigurationChange(serialized);
    else setLocalPeopleConfig(serialized);
  }
  function patchPeople(patch: Partial<PeoplePreferences>) {
    setPeople({ ...people, ...patch, selected: "" });
  }
  function directoryRows<T extends { name: string; status?: { label: string } }>(rows: readonly T[]) {
    const cell = (row: T, column: string) =>
      column === "status" ? (row.status?.label ?? "") : String((row as Record<string, unknown>)[column] ?? "");
    return rows
      .filter((row) => row.name.toLowerCase().includes(people.query.toLowerCase()))
      .sort((a, b) => {
        for (const criterion of peopleSort) {
          const order = cell(a, criterion.column).localeCompare(cell(b, criterion.column), undefined, {
            numeric: true,
          });
          if (order) return criterion.direction === "ascending" ? order : -order;
        }
        return 0;
      });
  }
  const directoryConfiguration = {
    visibleColumns: peopleColumns,
    pinnedColumn: people.pinned,
    columnWidths: peopleWidths,
    sortOrder: peopleSort,
    onSortOrderChange: (sort: readonly DirectorySort[]) => patchPeople({ sort }),
    configuration: (
      <Inline align="end">
        <SavedViewPicker
          views={[
            { id: "all", label: "All records" },
            ...(kind === "people"
              ? [
                  { id: "learners", label: "Learners" },
                  { id: "staff", label: "Staff" },
                ]
              : []),
            ...people.saved.map(({ id, label }) => ({ id, label })),
          ]}
          value={people.selected}
          onChange={(id) => setPeople(choosePeopleView(people, id))}
          onSave={() => {
            setViewName("");
            setNameViewOpen(true);
          }}
        />
        <Button variant="outline" onClick={() => setPeopleConfigOpen(true)}>
          Configure columns
        </Button>
      </Inline>
    ),
  };
  const directoryOverlays = (
    <>
      <Drawer title="Configure columns" open={peopleConfigOpen} onClose={() => setPeopleConfigOpen(false)}>
        <Stack>
          <ColumnConfiguration
            columns={peopleFields}
            visible={peopleColumns}
            onChange={(columns) =>
              patchPeople({
                columns,
                pinned: people.pinned && columns.includes(people.pinned) ? people.pinned : undefined,
              })
            }
          />
          {peopleFields
            .filter((column) => peopleColumns.includes(column.id))
            .map((column) => (
              <Field key={column.id} label={column.label + " column width"}>
                <Select
                  value={peopleWidths[column.id] ?? "standard"}
                  onChange={(event) => {
                    const width = event.target.value;
                    if (width === "compact" || width === "standard" || width === "wide")
                      patchPeople({ widths: { ...peopleWidths, [column.id]: width } });
                  }}
                >
                  <option value="compact">Compact</option>
                  <option value="standard">Standard</option>
                  <option value="wide">Wide</option>
                </Select>
              </Field>
            ))}
          <Field label="Pin leading column">
            <Select
              value={people.pinned ?? ""}
              onChange={(event) => patchPeople({ pinned: event.target.value || undefined })}
            >
              <option value="">None</option>
              {peopleFields
                .filter((column) => peopleColumns.includes(column.id))
                .map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.label}
                  </option>
                ))}
            </Select>
          </Field>
          <Button
            variant="outline"
            onClick={() => {
              patchPeople({ columns: fieldIds, widths: {}, pinned: undefined });
            }}
          >
            Restore columns
          </Button>
        </Stack>
      </Drawer>
      <ActionDialog
        open={nameViewOpen}
        title="Save directory view"
        description="Save the current search, filter, sort and column settings for your account."
        confirmLabel="Save view"
        confirmDisabled={!viewName.trim()}
        onClose={() => setNameViewOpen(false)}
        onConfirm={() => {
          setPeople(savePeopleView(people, "view-" + crypto.randomUUID(), viewName, fieldIds));
          setNameViewOpen(false);
        }}
      >
        <Field label="View name">
          <Input value={viewName} maxLength={60} onChange={(event) => setViewName(event.target.value)} />
        </Field>
      </ActionDialog>
    </>
  );
  const projection = siteProjection(state);
  const sessions = launchSchedule(state.launch);
  const nextSession = sessions.find((meeting) => meeting.id === "m3")!;
  const scheduleRange = sessions[0]!.label + " – " + sessions.at(-1)!.label;
  const { organization, site } = projection;
  const roster = enrolledPeople(state);
  const applicantRegistered = pilotRegistered(state, applicant.id);
  const applicantSeatStatus = pilotSeatStatus(state, applicant.id);
  const matches = (name: string) => name.toLowerCase().includes(query.toLowerCase());
  const capacity = projection.enrolled + " / " + projection.capacity;
  const delivery =
    state.deploymentPlan?.delivery === "physical"
      ? "In person"
      : state.deploymentPlan?.delivery === "digital"
        ? "Online"
        : state.deploymentPlan?.delivery === "both"
          ? "Hybrid"
          : pilotClass.delivery;
  const record = {
    facts: [
      {
        label: "Site",
        value: (
          <Link variant="entity" href={"#" + routes.site.path}>
            {site}
          </Link>
        ),
      },
    ],
  };
  const adopted =
    state.deploymentCurriculumVersion === null ? "Original pilot" : "Version " + state.deploymentCurriculumVersion;
  const pinned = state.classCurriculumVersion === null ? "Original pilot" : "Version " + state.classCurriculumVersion;
  const classRow = {
    id: pilotClass.id,
    name: pilotClass.title,
    imageSrc: exampleClassArtwork,
    delivery,
    sessions: String(pilotLessons.length),
    capacity,
    deployment: program,
    status: active,
    openAllowed: true,
    href: "#" + routes.classRecord.path,
  };
  const configuredPrograms = state.programPlans.flatMap((planned) =>
    planned.classRecords.flatMap((classRecord) => {
      const course =
        classRecord.courseId === "digital"
          ? { title: program, curriculum: state.curriculum }
          : state.authoredCourses.find((item) => item.id === classRecord.courseId);
      const version = course?.curriculum.versions.find((item) => item.id === classRecord.classCurriculumVersion);
      if (!course || !version) return [];
      return [{ planned, classRecord, courseTitle: course.title, version }];
    }),
  );
  const distribution = state.networkDistribution;
  const networkFacilitators = availableNetworkFacilitators(state);
  const networkReady = networkOperationallyReady(state);
  const networkRoster = classRoster(state, distributedClassId);
  const networkRegistered = networkRoster.length > 0;
  const [networkFacilitatorChoice, setNetworkFacilitatorChoice] = useState(distribution.facilitatorId ?? "jordan");
  const networkSites = activeSites(registry, "local-congregation");
  const [networkSiteChoice, setNetworkSiteChoice] = useState(distribution.siteId ?? networkSites[0]?.id ?? "");
  const [networkCapacityChoice, setNetworkCapacityChoice] = useState(String(distribution.capacity ?? 24));
  const networkSiteFacilitators = availableNetworkFacilitators(state, networkSiteChoice);
  const networkSiteInput = { siteId: networkSiteChoice, capacity: Number(networkCapacityChoice) };
  const networkLocationRecord = networkLocation(state);
  const networkOfferingRecord = networkOffering(
    distribution,
    state.curriculum.versions,
    networkFacilitators,
    networkLocationRecord,
  );
  const networkVersion = state.curriculum.versions.find((version) => version.id === distribution.classVersion);
  const versionLabel = (id: number | null) => (id === null ? "Not yet assigned" : "Version " + id);
  const facilitatorName = (id: string | null) => {
    if (!id) return "Not assigned";
    const activePerson = networkFacilitators.find((person) => person.id === id);
    if (activePerson) return activePerson.name;
    const historicalPerson = state.staffInvitations.find((person) => person.id === id);
    return historicalPerson
      ? historicalPerson.name + " · " + staffStatusLabel(historicalPerson.status).label
      : "Previously assigned facilitator";
  };
  const distributionContext = {
    publishedVersion: state.curriculum.published,
    versions: state.curriculum.versions,
    facilitators: networkSiteFacilitators,
    sites: registry.sites,
    registrationCount: networkRoster.length,
  };
  const evidenceContext = {
    ...distributedEvidenceContext(state),
    facilitators: networkFacilitators,
    sites: registry.sites,
  };
  const distributedRecords = instructionFor(state, distributedClassId);
  const report = (result: CommandResult<unknown>, success: string) =>
    setOperationFeedback({
      operation: result.operation,
      tone: result.status === "applied" ? "success" : result.status === "rejected" ? "danger" : "info",
      text: describeCommandResult(result, success),
    });
  const runDistribution = <Input,>(
    contract: CommandContract<typeof distribution, Input, typeof distributionContext>,
    input: Input,
    success: string,
  ) => {
    const result = executeCommand(contract, distribution, input, distributionContext);
    report(result, success);
    if (result.status === "applied") update({ ...state, networkDistribution: result.state });
  };
  const runPilot = <Input,>(contract: CommandContract<PilotState, Input, void>, input: Input, success: string) => {
    const result = executeCommand(contract, state, input, undefined);
    report(result, success);
    if (result.status === "applied") update(result.state);
    return result;
  };
  const pilotAvailable = <Input,>(contract: CommandContract<PilotState, Input, void>, input: Input) =>
    commandAvailability(contract, state, input, undefined).available;
  const enrollmentFeedback =
    operationFeedback &&
    /^(pilot-enrollment|academic-admission|after-school)\./.test(operationFeedback.operation) &&
    operationFeedback.tone !== "success" ? (
      <Notice tone={operationFeedback.tone}>{operationFeedback.text}</Notice>
    ) : null;
  const runEvidence = <Input,>(
    contract: CommandContract<typeof distributedRecords, Input, typeof evidenceContext>,
    input: Input,
    success: string,
  ) => {
    const result = executeCommand(contract, distributedRecords, input, evidenceContext);
    report(result, success);
    if (result.status === "applied")
      update({ ...state, classInstruction: { ...state.classInstruction, [distributedClassId]: result.state } });
  };
  const distributionAvailable = <Input,>(
    contract: CommandContract<typeof distribution, Input, typeof distributionContext>,
    input: Input,
  ) => commandAvailability(contract, distribution, input, distributionContext).available;
  const evidenceAvailable = <Input,>(
    contract: CommandContract<typeof distributedRecords, Input, typeof evidenceContext>,
    input: Input,
    // A select probes one representative value. Replay-satisfaction must not make the whole control read-only.
  ) => !contract.validate(distributedRecords, input, evidenceContext);
  const networkClass = {
    ...classRow,
    id: "network-local",
    href: "#/classes/network-local",
    name: networkOfferingRecord?.title ?? "AI & Digital Skills · " + networkLocationRecord.site,
    deployment: networkLocationRecord.site,
    delivery: "Facilitated",
    sessions: String(networkVersion?.items.length ?? 0),
    capacity: networkRoster.length + " / " + (distribution.capacity ?? "Not set"),
    status: networkReady ? active : { label: "Preparation required", tone: "attention" as const },
  };
  const centerOfferings = demoOfferings.filter((offering) => offering.site === "Community Learning Center");
  const queue: EnrollmentQueueRow = {
    id: applicant.id,
    name: applicant.label,
    program,
    className: pilotClass.title,
    participation: "Noncredit",
    status: applicantRegistered
      ? enrolled
      : applicantSeatStatus === "held"
        ? { label: "Seat held", tone: "info" }
        : applicantSeatStatus === "waitlisted"
          ? { label: "Waitlisted", tone: "attention" }
          : pending,
    updated: "Dec 6",
    reviewAllowed: !applicantRegistered,
  };
  const afterSchoolQueue: EnrollmentQueueRow = {
    ...queue,
    id: "demo-after-school",
    name: "Alex Morgan",
    program: "After-School Learning",
    className: "After-School Learning",
    status: state.afterSchoolAdmission === "approved" ? enrolled : pending,
    updated: "Current scenario",
    reviewAllowed: state.afterSchoolAdmission === "consented",
  };
  const register = () =>
    runPilot(
      enrollmentOps.registerPilotLearner,
      { source: "public", learnerId: applicant.id },
      "Registration confirmed for " + applicant.label + ".",
    );
  const seatRequest = () => (projection.available ? enrollmentOps.holdSeat : enrollmentOps.joinWaitlist);
  const requestSeat = (source: "public" | "registrar") =>
    runPilot(
      seatRequest(),
      { source, learnerId: applicant.id },
      projection.available ? "Seat held for " + applicant.label + "." : applicant.label + " joined the waitlist.",
    );
  const releaseApplicantSeat = () =>
    applicantSeatStatus === "held"
      ? runPilot(enrollmentOps.releaseSeat, { learnerId: applicant.id }, "Seat released.")
      : runPilot(enrollmentOps.leaveWaitlist, { learnerId: applicant.id }, applicant.label + " left the waitlist.");
  const to = (key: keyof typeof routes) => () =>
    go(key === "enrollment" ? enrollmentPath(workspace) : routes[key].path);
  const closeReview = () => {
    setReview(null);
    if (initialReview) go(enrollmentPath(workspace));
  };
  const opened = state.launch.opened === true;
  const readiness = launchPreparationEvidence(state);
  const todaySessions = sessions.filter((meeting) => meeting.label === nextSession.label);
  const centerEvidence = classEvidence(state, new Set(["center"]));
  const awaitingApplications = [
    ...(!applicantRegistered ? [queue] : []),
    ...(state.afterSchoolAdmission === "consented" ? [afterSchoolQueue] : []),
  ];
  const policyPath = validLaunchFunding(state.launch.operationsPlan ?? initialOperationsPlan)
    ? "/enrollments/settings"
    : "/enrollments/setup";
  const tabProps = {
    selectedTab: tab,
    onTabChange: (next: string) => {
      if (kind === "site" && recordId === "east-bay") {
        if (recordPath) go(recordTabPath(recordPath, next));
      } else if (kind === "site") {
        const selected = siteTabs.find((item) => item === next);
        if (selected) go(siteTabPath(selected));
      } else if (recordPath && ["organization", "program", "deployment", "classRecord"].includes(kind)) {
        go(recordTabPath(recordPath, next));
      }
      setTab(next);
    },
  };
  // Assisted registration shared by Program Classes and the distributed Class.
  const assistDialog = (
    <ActionDialog
      open={assist !== null}
      title="Register a learner"
      description="Register an existing learner or create a learner record. Capacity and registration rules apply. No email is sent."
      confirmLabel={assistFull ? "Join waitlist" : "Register learner"}
      onClose={() => setAssist(null)}
      onConfirm={() => {
        if (!assist) return;
        let next = state;
        let learnerId = assist.learnerId;
        if (!learnerId) {
          if (!assistCheck.check()) return;
          const accounts = createLearnerAccount(state.learnerAccounts, assist.draft, assistOrganizationId);
          learnerId = accounts.at(-1)!.id;
          next = { ...state, learnerAccounts: accounts };
        }
        const result = registerLearnerForClass(next, assist.classId, learnerId, assistFull);
        if (result.state === next) {
          setAssist({ ...assist, message: result.message });
          return;
        }
        update(result.state);
        if (assistFull) setAssist({ ...assist, learnerId, message: result.message });
        else setAssist(null);
      }}
    >
      {assist && (
        <Stack>
          {assist.message && <Notice tone="attention">{assist.message}</Notice>}
          <Field label="Learner">
            <Select
              value={assist.learnerId}
              onChange={(event) => setAssist({ ...assist, learnerId: event.target.value, message: "" })}
            >
              {organizationLearners(state, assistOrganizationId).map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name + (row.email ? " · " + row.email : " · No email")}
                </option>
              ))}
              <option value="">New learner</option>
            </Select>
          </Field>
          {!assist.learnerId && (
            <>
              <Field label="First name" description="Required." error={assistCheck.error("learner-first-name")}>
                <Input
                  id="learner-first-name"
                  value={assist.draft.firstName}
                  maxLength={60}
                  onChange={(event) =>
                    setAssist({ ...assist, draft: { ...assist.draft, firstName: event.target.value } })
                  }
                />
              </Field>
              <Field label="Last name" description="Required." error={assistCheck.error("learner-last-name")}>
                <Input
                  id="learner-last-name"
                  value={assist.draft.lastName}
                  maxLength={60}
                  onChange={(event) =>
                    setAssist({ ...assist, draft: { ...assist.draft, lastName: event.target.value } })
                  }
                />
              </Field>
              <Field
                label="Learner email"
                description="Optional for assisted participation. No email is sent."
                error={assistCheck.error("learner-email")}
              >
                <Input
                  id="learner-email"
                  type="email"
                  value={assist.draft.email}
                  onChange={(event) => setAssist({ ...assist, draft: { ...assist.draft, email: event.target.value } })}
                />
              </Field>
            </>
          )}
        </Stack>
      )}
    </ActionDialog>
  );
  // Staff lifecycle commands and dialogs shared by the People directory and every site record.
  const changeStaffStatus = (id: string, status: Parameters<typeof transitionStaff>[2]) => {
    const staffInvitations = transitionStaff(state.staffInvitations, id, status);
    if (staffInvitations === state.staffInvitations) return;
    const losesAssignedFacilitator = status === "inactive" && state.networkDistribution.facilitatorId === id;
    update({
      ...state,
      staffInvitations,
      networkDistribution: losesAssignedFacilitator
        ? { ...state.networkDistribution, registrationOpen: false }
        : state.networkDistribution,
    });
  };
  const staffRowActions = [
    ...(
      [
        ["accept", "Record invitation acceptance", "invited", "accepted"],
        ["activate", "Activate site access", "accepted", "active"],
        ["deactivate", "Deactivate site access", "active", "inactive"],
        ["reactivate", "Reactivate site access", "inactive", "active"],
      ] as const
    ).map(([id, label, from, to]) => ({
      id,
      label,
      allowed: (row: { id: string }) =>
        state.staffInvitations.some((item) => item.id === row.id && item.status === from),
      onClick: (row: { id: string }) => changeStaffStatus(row.id, to),
    })),
    {
      id: "withdraw",
      label: "Withdraw invitation",
      allowed: (row: { id: string }) =>
        state.staffInvitations.some((item) => item.id === row.id && item.status === "invited"),
      onClick: (row: { id: string }) => setWithdrawStaffId(row.id),
    },
  ];
  const staffDialogs = (
    <>
      <ActionDialog
        open={withdrawStaffId !== null}
        destructive
        title="Withdraw invitation?"
        description={
          (state.staffInvitations.find((item) => item.id === withdrawStaffId)?.name ?? "This person") +
          " will not be able to accept it. The record stays in the directory, and you can send a new invitation with corrected details."
        }
        confirmLabel="Withdraw invitation"
        onClose={() => setWithdrawStaffId(null)}
        onConfirm={() => {
          if (withdrawStaffId)
            update({
              ...state,
              staffInvitations: transitionStaff(state.staffInvitations, withdrawStaffId, "withdrawn"),
            });
          setWithdrawStaffId(null);
        }}
      />
      <ActionDialog
        open={staffInviteOpen}
        title="Invite staff"
        description="Invite a person to a site role. Access stays inactive until they accept and a site leader activates it. No email is sent in this reference environment."
        confirmLabel="Send invitation"
        onClose={() => setStaffInviteOpen(false)}
        onConfirm={() => {
          if (!staffCheck.check()) return;
          update({
            ...state,
            staffInvitations: inviteStaff(
              state.staffInvitations,
              staffDraft,
              activeSites(registry, staffOrganizationId).map((row) => row.id),
            ),
          });
          setStaffInviteOpen(false);
        }}
      >
        <Stack>
          <Field label="Full name" description="Required." error={staffCheck.error("staff-invite-name")}>
            <Input
              id="staff-invite-name"
              value={staffDraft.name}
              maxLength={80}
              autoComplete="off"
              onChange={(event) => setStaffDraft({ ...staffDraft, name: event.target.value })}
            />
          </Field>
          <Field
            label="Email address"
            description="Required. The invitation is recorded only; no email is sent."
            error={staffCheck.error("staff-invite-email")}
          >
            <Input
              id="staff-invite-email"
              type="email"
              value={staffDraft.email}
              autoComplete="off"
              onChange={(event) => setStaffDraft({ ...staffDraft, email: event.target.value })}
            />
          </Field>
          <Field label="Role">
            <Select
              value={staffDraft.role}
              onChange={(event) =>
                setStaffDraft({
                  ...staffDraft,
                  role: staffInvitationRoles.find((role) => role === event.target.value) ?? staffDraft.role,
                })
              }
            >
              {staffInvitationRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Site">
            <Select
              value={staffDraft.site}
              onChange={(event) => setStaffDraft({ ...staffDraft, site: event.target.value })}
            >
              {activeSites(registry, staffOrganizationId).map((row) => (
                <option key={row.id} value={row.id}>
                  {siteLabel(state, row.id)}
                  {row.organizationId === "community"
                    ? ""
                    : " · " + (findOrganization(registry, row.organizationId)?.name ?? "")}
                </option>
              ))}
            </Select>
          </Field>
        </Stack>
      </ActionDialog>
    </>
  );
  const learnerDialogs = (
    <>
      <ActionDialog
        open={learnerDraft !== null}
        title="Add learner"
        description="Create a person for assisted or digital participation. No email or external invitation is sent."
        confirmLabel="Add learner"
        onClose={() => setLearnerDraft(null)}
        onConfirm={() => {
          if (!learnerCheck.check()) return;
          const learnerAccounts = createLearnerAccount(
            state.learnerAccounts,
            learnerAccountDraft(activeLearnerDraft),
            staffOrganizationId,
          );
          if (learnerAccounts === state.learnerAccounts) return;
          update({ ...state, learnerAccounts });
          setOperationFeedback({
            operation: "organization-learner.create",
            tone: "success",
            text: "Learner added. Register them in a Class to begin a placement.",
          });
          setLearnerDraft(null);
        }}
      >
        <Stack>
          {operationFeedback?.operation === "organization-learner.create" && (
            <Notice tone={operationFeedback.tone}>{operationFeedback.text}</Notice>
          )}
          <Field label="Full name" description="Required." error={learnerCheck.error("learner-create-name")}>
            <Input
              id="learner-create-name"
              value={activeLearnerDraft.name}
              maxLength={80}
              autoComplete="off"
              onChange={(event) => setLearnerDraft({ ...activeLearnerDraft, name: event.target.value })}
            />
          </Field>
          <Field
            label="Email address"
            description="Optional for assisted participation. No email is sent."
            error={learnerCheck.error("learner-create-email")}
          >
            <Input
              id="learner-create-email"
              type="email"
              value={activeLearnerDraft.email}
              autoComplete="off"
              onChange={(event) => setLearnerDraft({ ...activeLearnerDraft, email: event.target.value })}
            />
          </Field>
        </Stack>
      </ActionDialog>
      <ActionDialog
        open={registrationTarget !== undefined}
        title="Register learner"
        description={
          registrationTarget
            ? "Confirm a seat in " +
              registrationTarget.title +
              ". Current enrollment: " +
              registrationTarget.enrolled +
              " / " +
              registrationTarget.capacity +
              "."
            : undefined
        }
        confirmLabel="Confirm registration"
        confirmDisabled={!selectedRegistrationLearner}
        onClose={() => {
          setRegistrationClassId(null);
          setRegistrationLearnerId("");
        }}
        onConfirm={() => {
          if (!registrationTarget || !selectedRegistrationLearner) return;
          const result =
            registrationTarget.classId === pilotClass.id
              ? runPilot(
                  enrollmentOps.registerPilotLearner,
                  { learnerId: selectedRegistrationLearner, source: "registrar" },
                  "Registration confirmed.",
                )
              : runPilot(
                  enrollmentOps.registerLearner,
                  { classId: registrationTarget.classId, learnerId: selectedRegistrationLearner },
                  "Registration confirmed.",
                );
          if (result.status === "applied") {
            setRegistrationClassId(null);
            setRegistrationLearnerId("");
          }
        }}
      >
        <Stack>
          {(operationFeedback?.operation === "program-class.register-learner" ||
            operationFeedback?.operation === "pilot-enrollment.register") && (
            <Notice tone={operationFeedback.tone}>{operationFeedback.text}</Notice>
          )}
          <Field label="Learner" description="Only people not already registered in this Class are listed.">
            <Select
              value={selectedRegistrationLearner}
              onChange={(event) => setRegistrationLearnerId(event.target.value)}
            >
              {registrationOptions.map((learner) => (
                <option key={learner.id} value={learner.id}>
                  {learner.name}
                </option>
              ))}
            </Select>
          </Field>
        </Stack>
      </ActionDialog>
    </>
  );
  switch (kind) {
    case "siteHome":
      return (
        <SiteLeaderDashboardPage
          snapshot={{
            name: site,
            // Every Class at the site, the pilot included, reports from the same evidence projection.
            learners: centerEvidence.enrolled,
            programs: centerEvidence.classes + centerOfferings.length,
            sessions: todaySessions.length,
            website: state.website.published
              ? { label: "Published", tone: "success" }
              : { label: "Not published", tone: "neutral" },
            attendanceCoverage: {
              value: centerEvidence.attendanceRecords,
              max: centerEvidence.expected,
              description:
                "Across " +
                centerEvidence.classes +
                (centerEvidence.classes === 1 ? " Class" : " Classes") +
                " at this site",
            },
            ...(!opened
              ? {
                  readiness: {
                    value: readiness.filter((item) => item.status === "reviewed").length,
                    max: readiness.length,
                  },
                }
              : {}),
            enrollment: projection.registrationOpen
              ? { label: "Enrollment open", tone: "success" }
              : { label: "Enrollment closed", tone: "attention" },
            schedule: todaySessions.map((meeting) => ({
              id: meeting.id,
              date: meeting.date,
              title: program + " · " + meeting.detail,
              timeLabel: meeting.label + " · " + meeting.timeLabel,
              recordHref: "#" + calendarRecordPath(meeting.id, "site"),
            })),
          }}
          tasks={
            <Panel title="Site tasks">
              <Stack gap="compact">
                {!opened ? (
                  <>
                    <Link href={"#" + routes.launch.path}>Continue launch</Link>
                    <Link href={"#" + routes.site.path}>Site profile</Link>
                  </>
                ) : (
                  <>
                    <Link href={"#" + siteTabPath()}>Open site operations</Link>
                    {!projection.registrationOpen && (
                      <Link href={"#" + routes.launch.path}>Review operating readiness</Link>
                    )}
                  </>
                )}
              </Stack>
            </Panel>
          }
          notice={
            opened && !projection.registrationOpen ? (
              <Notice tone="attention">
                The site has opened previously. Registration is currently closed; review operational readiness.
              </Notice>
            ) : undefined
          }
          related={
            <Stack gap="relaxed">
              <Panel
                title="Community learning demand"
                description="Optional, consented interests from learners with a placement at this site. Individual profiles and free-text answers are never shown."
              >
                <Stack>
                  {(() => {
                    const demand = aggregateLearningDemand(
                      state.participantIntelligence,
                      state.personalLearning,
                      centerOfferings.map((offering) => offering.id),
                    ).filter((row) => row.value !== null);
                    return demand.length ? (
                      <RecordFacts
                        items={demand.map((row) => ({ label: row.kind + " · " + row.label, value: String(row.value) }))}
                      />
                    ) : (
                      <Typography as="p" tone="muted">
                        Not enough consented responses to report topic-level demand. At least five contributors per
                        topic are required.
                      </Typography>
                    );
                  })()}
                </Stack>
              </Panel>
              {showGuidanceChecklist && !opened ? (
                <OnboardingChecklist
                  guide={guideFor("siteHome", state)}
                  onOpen={(href) => go(href.slice(1))}
                  onHide={onDismissGuidance}
                />
              ) : undefined}
            </Stack>
          }
        />
      );
    case "registrar":
      return (
        <RegistrarDashboardPage
          metricsAction={<Link href={"#" + routes.scopedReporting.path}>View reporting</Link>}
          metrics={[
            { label: "Applications awaiting review", value: awaitingApplications.length },
            { label: "Enrolled learners", value: roster.length },
            {
              label: "Additional program registrations",
              value: centerOfferings.filter((offering) => Object.hasOwn(state.ecosystem, offering.id)).length,
            },
            { label: "Available places", value: projection.available },
          ]}
          query={query}
          onQueryChange={setQuery}
          rows={awaitingApplications
            .filter((row) => matches(row.name))
            .map((row) => ({
              id: row.id,
              name: row.name,
              program: row.program,
              received: row.updated,
              status: row.status.label,
              tone: row.status.tone,
              openAllowed: row.reviewAllowed === true,
            }))}
          onClear={() => setQuery("")}
          queueActions={
            <Inline>
              <Link href={"#" + routes.enrollment.path}>Open enrollment operations</Link>
              <Link href={"#" + onboardingPaths.enrollmentReview}>Review onboarding</Link>
            </Inline>
          }
          onOpen={(id) =>
            go(enrollmentPath("registrar", id === "demo-after-school" ? "demo-after-school" : "applicant"))
          }
        />
      );
    case "organizations":
      return (
        <OrganizationDirectoryPage
          actions={
            authority.canCreateOrganization && (
              <Button
                onClick={() => {
                  organizationCheck.reset();
                  setOrganizationDraft({ name: "", kind: organizationKinds[0] });
                }}
              >
                Create organization
              </Button>
            )
          }
          query={people.query}
          onQueryChange={(query) => patchPeople({ query })}
          overlays={
            <>
              {directoryOverlays}
              {institutionDialogs}
            </>
          }
          table={{
            ...directoryConfiguration,
            label: "Organizations",
            caption: "Reference network",
            rows: directoryRows(
              registry.organizations.map((item) => ({
                id: item.id,
                name: item.id === "community" ? organization : item.name,
                legalName: item.id === "community" ? organization : item.name,
                imageSrc: institutionProfileBrand(item.id).imageSrc ?? exampleOrganizationMark,
                status: item.status === "archived" ? { label: "Archived", tone: "neutral" as const } : active,
                openAllowed: true,
              })),
            ),
          }}
          recordHref={(id) => "#" + organizationPath(id)}
          onOpen={(id) => go(organizationPath(id))}
        />
      );
    case "organization": {
      const selectedOrganization = demoOrganizations.find((item) => item.id === recordId);
      const created = recordId && !selectedOrganization ? findOrganization(registry, recordId) : undefined;
      if (recordId && !selectedOrganization && recordId !== "community") {
        return (
          <>
            <OrganizationRecordPage
              {...tabProps}
              state={
                created
                  ? {
                      kind: "ready",
                      record: {
                        name: created.name,
                        imageSrc: exampleOrganizationMark,
                        subtitle: created.kind,
                        status: created.status === "archived" ? { label: "Archived", tone: "neutral" } : active,
                        facts: [
                          { label: "Organization type", value: created.kind },
                          { label: "Active sites", value: String(activeSites(registry, created.id).length) },
                          ...(created.status === "archived"
                            ? [{ label: "Archive", value: "New sites and reopening are closed. History is kept." }]
                            : activeSites(registry, created.id).length
                              ? [
                                  {
                                    label: "Archive",
                                    value: "Archive each active site before archiving the organization.",
                                  },
                                ]
                              : []),
                          ...classEvidenceFacts(
                            state,
                            new Set(
                              registry.sites.filter((row) => row.organizationId === created.id).map((row) => row.id),
                            ),
                          ),
                        ],
                        sites: sitesCollection(created.id),
                      },
                    }
                  : { kind: "error", message: "This organization is unavailable." }
              }
              breadcrumbs={<Link href={"#" + routes.organizations.path}>Organizations</Link>}
              actions={
                created &&
                authority.manages(created.id) && (
                  <Inline>
                    {organizationEditable(created.id) && created.status === "active" && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          organizationEditCheck.reset();
                          setOrganizationEdit({ id: created.id, draft: { name: created.name, kind: created.kind } });
                        }}
                      >
                        Edit organization
                      </Button>
                    )}
                    {organizationEditable(created.id) &&
                      (created.status === "archived" ? (
                        <Button
                          variant="outline"
                          onClick={() =>
                            update({ ...state, institutions: setOrganizationStatus(registry, created.id, "active") })
                          }
                        >
                          Reopen organization
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          disabled={activeSites(registry, created.id).length > 0}
                          onClick={() => setArchiveOrganizationId(created.id)}
                        >
                          Archive organization
                        </Button>
                      ))}
                    <Button asChild variant="outline">
                      <Link href={"#" + organizationPath(created.id) + "/people"}>People directory</Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link href={"#" + curriculumLibraryPath(created.id)}>Curriculum library</Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link href={"#" + routes.programs.path}>Programs</Link>
                    </Button>
                  </Inline>
                )
              }
            />
            {institutionDialogs}
          </>
        );
      }
      if (selectedOrganization) {
        return (
          <>
            <OrganizationRecordPage
              {...tabProps}
              state={{
                kind: "ready",
                record: {
                  name: selectedOrganization.name,
                  imageSrc: exampleOrganizationMark,
                  ...institutionProfileBrand(selectedOrganization.id),
                  subtitle: selectedOrganization.kind,
                  status: active,
                  facts: [
                    ...(selectedOrganization.id === "national-denomination"
                      ? [{ label: "Published curriculum", value: versionLabel(state.curriculum.published) }]
                      : selectedOrganization.id === "regional-jurisdiction"
                        ? [{ label: "Regional release", value: versionLabel(distribution.regionalVersion) }]
                        : selectedOrganization.id === "local-congregation"
                          ? [{ label: "Local adoption", value: versionLabel(distribution.localVersion) }]
                          : []),
                  ],
                  sites: sitesCollection(selectedOrganization.id),
                },
              }}
              breadcrumbs={<Link href={"#" + routes.organizations.path}>Organizations</Link>}
              actions={
                selectedOrganization.id === "regional-jurisdiction" &&
                distributionAvailable(networkOps.releaseToRegion, undefined) ? (
                  <Button
                    onClick={() =>
                      runDistribution(networkOps.releaseToRegion, undefined, "Curriculum released to the region.")
                    }
                  >
                    Release published curriculum to region
                  </Button>
                ) : (
                  <Button asChild variant="outline">
                    <Link href={"#/workspace/reporting/" + selectedOrganization.id}>Organization reporting</Link>
                  </Button>
                )
              }
              overviewContent={
                <Panel title="Related operations">
                  <Stack>
                    {selectedOrganization.id === "national-denomination" && (
                      <>
                        <Link href="#/completion/demo-leadership">Leadership completion review</Link>
                        <Link href="#/curriculum/digital">Open national curriculum</Link>
                        <Link href="#/organizations/regional-jurisdiction">Regional distribution</Link>
                      </>
                    )}
                    {selectedOrganization.id === "regional-jurisdiction" && (
                      <>
                        <Link href="#/organizations/local-congregation">Local congregation</Link>
                        <Link href={"#/workspace/reporting/" + selectedOrganization.id}>Organization reporting</Link>
                      </>
                    )}
                    {selectedOrganization.id === "secondary-academy" && (
                      <>
                        <Link href="#/assessment-scoring/demo-secondary">Academic gradebook</Link>
                        <Link href="#/academic-records/demo-secondary">Academic records</Link>
                      </>
                    )}
                    {selectedOrganization.id === "theological-institute" && (
                      <Link href="#/completion/demo-ministry">Ministry completion review</Link>
                    )}
                    {selectedOrganization.id === "local-congregation" && (
                      <>
                        <Link href="#/organizations/local-congregation/people">People directory</Link>
                        <Link href="#/deployments/network-local">Open local deployment</Link>
                      </>
                    )}
                    {demoOfferings
                      .filter(
                        (offering) =>
                          offering.organization === selectedOrganization.name && offering.admission === "application",
                      )
                      .map((offering) => (
                        <Link key={offering.id} href={"#/enrollments/" + offering.id}>
                          Admissions
                        </Link>
                      ))}
                    {selectedOrganization.id === "community-university" && (
                      <Link href={"#" + routes.programs.path}>Programs</Link>
                    )}
                  </Stack>
                </Panel>
              }
            />
            {institutionDialogs}
          </>
        );
      }
      return (
        <>
          <OrganizationRecordPage
            {...tabProps}
            additionalTabs={[
              {
                id: "calendar",
                label: "Calendar",
                content: <ContextCalendar state={state} persona="siteHome" scope="organization" />,
              },
            ]}
            state={{
              kind: "ready",
              record: {
                ...record,
                name: organization,
                imageSrc: exampleOrganizationMark,
                subtitle: "Community education network",
                status: active,
                operations: { rows: [{ id: "learning", name: "Community education", kind: "Learning" }] },
                sites: sitesCollection("community"),
              },
            }}
            breadcrumbs={<Link href={"#" + routes.organizations.path}>Organizations</Link>}
            actions={
              authority.manages("community") && (
                <Button asChild variant="outline">
                  <Link href={"#" + routes.people.path}>People directory</Link>
                </Button>
              )
            }
            overviewContent={
              <Panel title="Organization management">
                <Stack>
                  <Link href={"#" + routes.relationships.path}>Relationships</Link>
                  <Link href={"#" + routes.classification.path}>Classification</Link>
                  <Link href={"#" + routes.settings.path}>Settings</Link>
                </Stack>
              </Panel>
            }
          />
          {institutionDialogs}
        </>
      );
    }
    case "people":
      // A People directory is private to those who administer its organization.
      if (!authority.manages(staffOrganizationId))
        return (
          <PageFrame width="dashboard">
            <PageHeader
              title="People"
              breadcrumbs={<Link href={"#" + organizationPath(staffOrganizationId)}>Organization</Link>}
            />
            <Notice tone="attention">
              Your active role grants do not include administration of this organization, so its people are not shown.
            </Notice>
          </PageFrame>
        );
      return (
        <PeopleDirectoryPage
          enableCardView
          title="People"
          actions={
            <Inline>
              <Button onClick={() => setLearnerDraft(emptyLearnerDraft)}>Add learner</Button>
              <Button variant="outline" onClick={() => openStaffInvite()}>
                Invite staff
              </Button>
              {staffOrganizationId === "community" && (
                <>
                  <Button variant="outline" onClick={to("faculty")}>
                    Manage faculty
                  </Button>
                  <Button variant="outline" onClick={() => go(onboardingPaths.staffReview)}>
                    Review staff onboarding
                  </Button>
                </>
              )}
            </Inline>
          }
          query={people.query}
          onQueryChange={(query) => patchPeople({ query })}
          table={{
            label: "People",
            caption: "People in the reference organization",
            ...directoryConfiguration,
            rows: directoryRows(
              [
                ...(staffOrganizationId === "community"
                  ? [
                      {
                        id: "teacher",
                        name: instructorFor(state).name,
                        role: "Instructor",
                        scope: site,
                        status: active,
                      },
                      ...launchTeamProjection(state).map((person) => ({ ...person, scope: site, status: active })),
                    ]
                  : []),
                ...invitedStaffProjection(state)
                  .filter((person) => staffOrganizationSites.has(person.site))
                  .map((person) => ({
                    id: person.id,
                    name: person.name,
                    role: person.role,
                    scope: siteLabel(state, person.site),
                    scopePath: siteRecordPath(state, person.site),
                    status: person.status,
                  })),
                ...organizationLearners(state, staffOrganizationId).map((person) => ({
                  id: person.id,
                  name: person.name,
                  role: "Learner",
                  scope: findOrganization(registry, staffOrganizationId)?.name ?? staffOrganizationId,
                  scopePath: organizationPath(staffOrganizationId),
                  status: Object.keys(state.personalLearning[person.id] ?? {}).length ? enrolled : active,
                })),
                ...(staffOrganizationId !== "community" || affiliationAt(state.practice, "center") === "none"
                  ? []
                  : [
                      {
                        id: "independent-educator",
                        name: state.educatorPublicProfile.displayName,
                        role: "Independent faculty",
                        scope: site,
                        status: affiliationAt(state.practice, "center") === "active" ? active : pending,
                      },
                    ]),
                ...(staffOrganizationId === "community" ? roster : []).map((person) => ({
                  id: person.id,
                  name: person.label,
                  role: "Learner",
                  scope: site,
                  status: enrolled,
                })),
              ]
                .map((person) => ({
                  ...person,
                  photoSrc: demoPortrait(person.id),
                  profileHref: person.id.startsWith("learner-") ? undefined : "#" + personRecordPath(person.id),
                  scopeHref: "#" + ("scopePath" in person && person.scopePath ? person.scopePath : routes.site.path),
                }))
                .filter(
                  (person) =>
                    person.name.toLowerCase().includes(people.query.toLowerCase()) &&
                    (peopleView === "learners"
                      ? person.role === "Learner"
                      : peopleView === "staff"
                        ? person.role !== "Learner"
                        : true),
                ),
            ),
            rowActions: [
              {
                id: "profile",
                label: "View profile",
                allowed: (row) => Boolean(row.profileHref),
                onClick: (row) => go(personRecordPath(row.id)),
              },
              ...staffRowActions,
            ],
          }}
          overlays={
            <>
              {directoryOverlays}
              {staffDialogs}
              {learnerDialogs}
            </>
          }
        />
      );
    case "site":
      // Every registry site other than the Community Learning Center shares this record.
      if (recordId && recordId !== "center") {
        const siteRecord = findSite(registry, recordId);
        const owner = findOrganization(registry, siteRecord?.organizationId ?? "");
        if (!siteRecord || !owner)
          return (
            <SiteProfilePage
              {...tabProps}
              state={{ kind: "error", message: "This site is unavailable." }}
              breadcrumbs={<Link href={"#" + routes.organizations.path}>Organizations</Link>}
            />
          );
        const affiliation = (state.practice.affiliations as Partial<Record<string, string>>)[recordId] ?? "none";
        const hosted = state.practice.offerings.filter((item) => item.site === recordId);
        const licenses = state.licensing.licenses.filter((item) => item.site === recordId);
        const archived = siteRecord.status === "archived";
        const inUse = siteInUse(recordId);
        return (
          <>
            <SiteProfilePage
              {...tabProps}
              state={{
                kind: "ready",
                record: {
                  name: siteRecord.name,
                  imageSrc: exampleSiteArtwork,
                  subtitle: owner.id === "community" ? organization : owner.name,
                  status: archived ? { label: "Archived", tone: "neutral" } : active,
                  facts: [
                    { label: "Site type", value: siteRecord.kind },
                    { label: "Time zone", value: siteRecord.timezone },
                    {
                      label: "Independent educator affiliation",
                      value: affiliation === "active" ? "Active" : affiliation === "invited" ? "Invited" : "None",
                    },
                    { label: "Curriculum licenses", value: String(licenses.length) },
                    ...classEvidenceFacts(state, new Set([recordId])),
                    ...(archived
                      ? [{ label: "Archive", value: "Staff and new learning are closed. History is kept." }]
                      : inUse
                        ? [
                            {
                              label: "Operating",
                              value: "Open staff access or published Classes keep this site active.",
                            },
                          ]
                        : []),
                  ],
                  programs: {
                    onOpen: (id) => {
                      const planned = state.programPlans.find((item) =>
                        item.classRecords.some((record) => record.id === id),
                      );
                      if (planned) go(routes.programs.path + "?program=" + planned.id + "&class=" + id);
                    },
                    rows: [
                      ...state.programPlans.flatMap((planned) =>
                        planned.classRecords
                          .filter((classRecord) => (classRecord.deployment.site ?? "center") === recordId)
                          .map((classRecord) => ({
                            id: classRecord.id,
                            name: classRecord.title,
                            href: "#" + routes.programs.path + "?program=" + planned.id + "&class=" + classRecord.id,
                            openAllowed: true,
                            audience: planned.audience,
                            enrollment:
                              programRegistrationCount(state, classRecord.id) +
                              " / " +
                              classRecord.deployment.capacity +
                              " · " +
                              (classRecord.published
                                ? classRecord.registrationOpen
                                  ? "Registration open"
                                  : "Published"
                                : "Configured"),
                          })),
                      ),
                      ...hosted.map((item) => ({
                        id: item.id,
                        name: item.title,
                        audience: "Independent educator class",
                        enrollment:
                          Number(item.registered) +
                          " / " +
                          item.capacity +
                          " · " +
                          (item.status === "published"
                            ? "Published"
                            : item.status === "approved"
                              ? "Approved"
                              : "Submitted"),
                      })),
                    ],
                  },
                  staff: {
                    rows: [
                      ...(affiliation === "active"
                        ? [
                            {
                              id: "independent-educator",
                              name: state.educatorPublicProfile.displayName,
                              role: "Independent faculty",
                              href: "#" + personRecordPath("independent-educator"),
                              openAllowed: true,
                            },
                          ]
                        : []),
                      ...invitedStaffProjection(state)
                        .filter((person) => person.site === recordId && person.active)
                        .map((person) => ({
                          id: person.id,
                          name: person.name,
                          role: person.role,
                          href: "#" + personRecordPath(person.id),
                          openAllowed: true,
                        })),
                    ],
                    onOpen: (id) => go(personRecordPath(id)),
                  },
                },
              }}
              breadcrumbs={
                <Link href={"#" + organizationPath(owner.id)}>
                  {owner.id === "community" ? organization : owner.name}
                </Link>
              }
              actions={
                authority.manages(owner.id) && (
                  <Inline>
                    {archived ? (
                      <Button
                        variant="outline"
                        disabled={owner.status !== "active"}
                        onClick={() => update({ ...state, institutions: setSiteStatus(registry, recordId, "active") })}
                      >
                        Reopen site
                      </Button>
                    ) : (
                      <Button variant="outline" disabled={inUse} onClick={() => setArchiveSiteId(recordId)}>
                        Archive site
                      </Button>
                    )}
                    {!archived && siteEditable(recordId) && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          siteEditCheck.reset();
                          setSiteEdit({ id: recordId, draft: { name: siteRecord.name, kind: siteRecord.kind } });
                        }}
                      >
                        Edit site
                      </Button>
                    )}
                    {!archived && (
                      <Button variant="outline" onClick={() => openStaffInvite(recordId)}>
                        Invite staff
                      </Button>
                    )}
                    {!archived && (
                      <Button asChild variant="outline">
                        <Link href={"#" + siteLaunchPath(recordId, owner.id)}>Launch Studio</Link>
                      </Button>
                    )}
                    <Button asChild variant="outline">
                      <Link href={"#" + routes.siteAgreements.path}>Faculty agreements</Link>
                    </Button>
                  </Inline>
                )
              }
            />
            {institutionDialogs}
            {staffDialogs}
          </>
        );
      }
      return (
        <SiteProfilePage
          {...tabProps}
          additionalTabs={[
            {
              id: "calendar",
              label: "Calendar",
              content: <ContextCalendar state={state} persona="siteHome" scope="site" />,
            },
            {
              id: "operations",
              label: "Operations",
              content: (
                <Stack gap="relaxed">
                  <Panel
                    title="Learning and participants"
                    description="Manage the learning offered at this site and the people who participate."
                  >
                    <Stack>
                      <Link href={"#" + routes.programs.path}>Programs and classes</Link>
                      <Link href={"#" + routes.schoolYears.path}>Academic year</Link>
                      <Link href={"#" + routes.catalog.path}>Program Catalog</Link>
                      <Link href={"#" + enrollmentPath("siteHome")}>Enrollment operations</Link>
                      <Link href={"#" + policyPath}>
                        {policyPath.endsWith("/setup") ? "Set up enrollment" : "Enrollment settings"}
                      </Link>
                      <Link href={"#" + routes.faculty.path}>Faculty and onboarding</Link>
                    </Stack>
                  </Panel>
                  <Panel title="Public presence" description="Manage how people discover and hear from the site.">
                    <Stack>
                      <Link href={"#" + routes.websiteBrand.path}>Website and brand</Link>
                      <Link href={"#" + routes.goLinks.path}>Managed links</Link>
                      <Link href={"#" + routes.campaigns.path}>Communications</Link>
                    </Stack>
                  </Panel>
                  <Panel
                    title="Site administration"
                    description="Maintain the organization, facility readiness and operating policies."
                  >
                    <Stack>
                      <Link href={"#" + siteTabPath("spaces")}>Learning spaces</Link>
                      <Link href={"#" + routes.safeguarding.path}>Safety and readiness</Link>
                      <Link href={"#" + routes.settings.path}>Organization settings</Link>
                    </Stack>
                  </Panel>
                  {opened && (
                    <Panel title="Launch history">
                      <RecordFacts
                        items={[
                          { label: "Opening milestone", value: "Completed" },
                          { label: "Registration", value: projection.registrationOpen ? "Open" : "Closed" },
                          { label: "Website", value: state.website.published !== null ? "Published" : "Not published" },
                        ]}
                      />
                      {!projection.registrationOpen && (
                        <Stack>
                          <Notice tone="attention">
                            Current operating readiness requires attention. The opening milestone is retained.
                          </Notice>
                          <Link href={"#" + routes.launch.path}>Review operating readiness</Link>
                        </Stack>
                      )}
                    </Panel>
                  )}
                </Stack>
              ),
            },
          ]}
          state={{
            kind: "ready",
            record: {
              name: site,
              imageSrc: siteProfileBrand("community-learning-center", state.website).imageSrc ?? exampleSiteArtwork,
              coverImageSrc: siteProfileBrand("community-learning-center", state.website).coverImageSrc,
              coverImageFit: siteProfileBrand("community-learning-center", state.website).coverImageFit,
              subtitle: organization,
              status: active,
              facts: [
                { label: "Time zone", value: state.settings.timezone },
                ...classEvidenceFacts(state, new Set(["center"])),
              ],
              programs: {
                rows: [
                  {
                    id: "digital",
                    name: program,
                    href: "#" + routes.program.path,
                    audience: "Community learners",
                    enrollment: capacity,
                    openAllowed: true,
                  },
                  ...state.programPlans.flatMap((planned) =>
                    planned.classRecords
                      .filter((classRecord) => (classRecord.deployment.site ?? "center") === "center")
                      .map((classRecord) => ({
                        id: classRecord.id,
                        name: classRecord.title,
                        href: "#" + routes.programs.path + "?program=" + planned.id + "&class=" + classRecord.id,
                        audience: planned.audience,
                        enrollment:
                          programRegistrationCount(state, classRecord.id) +
                          " / " +
                          classRecord.deployment.capacity +
                          " · " +
                          (classRecord.published
                            ? classRecord.registrationOpen
                              ? "Registration open"
                              : "Published"
                            : "Configured"),
                        openAllowed: true,
                      })),
                  ),
                ],
                onOpen: (id) => {
                  if (id === "digital") return go(routes.program.path);
                  const planned = state.programPlans.find((item) =>
                    item.classRecords.some((record) => record.id === id),
                  );
                  if (planned) go(routes.programs.path + "?program=" + planned.id + "&class=" + id);
                },
              },
              spaces: {
                rows: launchRooms(state.launch).map((room) => ({
                  id: room.id,
                  name: room.room,
                  kind: "Classroom",
                  capacity: room.occupancy,
                })),
              },
              staff: {
                rows: [
                  {
                    id: "teacher",
                    name: instructorFor(state).name,
                    role: "Instructor",
                    href: "#" + personRecordPath("teacher"),
                    openAllowed: true,
                  },
                  ...launchTeamProjection(state).map((person) => ({
                    ...person,
                    href: "#" + personRecordPath(person.id),
                    openAllowed: true,
                  })),
                  ...invitedStaffProjection(state)
                    .filter((person) => person.site === "center" && person.active)
                    .map((person) => ({
                      id: person.id,
                      name: person.name,
                      role: person.role,
                      href: "#" + personRecordPath(person.id),
                      openAllowed: true,
                    })),
                  ...(affiliationAt(state.practice, "center") === "active"
                    ? [
                        {
                          id: "independent-educator",
                          name: state.educatorPublicProfile.displayName,
                          role: "Independent faculty",
                          href: "#" + personRecordPath("independent-educator"),
                          openAllowed: true,
                        },
                      ]
                    : []),
                ],
                onOpen: (id) => go(personRecordPath(id)),
              },
            },
          }}
          breadcrumbs={<Link href={"#" + routes.organization.path}>{organization}</Link>}
          actions={
            opened ? (
              <Link href={"#" + siteTabPath()}>Site operations</Link>
            ) : (
              <Button onClick={to("launch")}>Continue launch</Button>
            )
          }
        />
      );
    case "programs": {
      // Programs belong to organizations; each actor sees only Programs it administers.
      const visiblePlans = state.programPlans.filter((item) => authority.manages(item.organizationId));
      const showPilot = authority.manages("community");
      const planned =
        visiblePlans.find((item) => item.id === selectedProgram) ?? (showPilot ? undefined : visiblePlans[0]);
      if (!showPilot && !planned)
        return (
          <PageFrame width="dashboard">
            <PageHeader
              title="Programs"
              actions={
                registry.organizations.some((row) => authority.manages(row.id)) && (
                  <Button onClick={() => go("/programs/create")}>Create program</Button>
                )
              }
            />
            <Notice>No Programs yet in the organizations you administer.</Notice>
          </PageFrame>
        );
      const requestedClassId = new URLSearchParams(recordPath?.split("?")[1]).get("class");
      const classRecord =
        planned?.classRecords.find((item) => item.id === requestedClassId) ?? planned?.classRecords[0];
      const classFull = classRecord
        ? programRegistrationCount(state, classRecord.id) >= classRecord.deployment.capacity
        : false;
      return (
        <>
          <ProgramAdministrationPage
            programs={[
              ...(showPilot ? [{ id: "digital", name: program }] : []),
              ...visiblePlans.map((item) => ({ id: item.id, name: item.title })),
            ]}
            selectedProgramId={planned?.id ?? "digital"}
            onProgramChange={(programId) => go(routes.programs.path + "?program=" + programId)}
            program={
              planned
                ? {
                    name: planned.title,
                    description: planned.description,
                    facts: [
                      {
                        label: "Status",
                        value: classRecord
                          ? classRecord.published
                            ? classRecord.registrationOpen
                              ? classFull
                                ? "Published · Class full"
                                : "Published · registration open"
                              : "Published · registration closed"
                            : "Configured · registration closed"
                          : "Planning · not configured",
                      },
                      {
                        label: "Organization",
                        value:
                          planned.organizationId === "community"
                            ? organization
                            : (findOrganization(registry, planned.organizationId)?.name ?? "Unknown organization"),
                      },
                      { label: "Experience", value: programProfiles[planned.profile].label },
                      { label: "Admission", value: planned.admission },
                      { label: "Delivery", value: planned.delivery },
                      { label: "Intended audience", value: planned.audience },
                      { label: "Planning notes", value: planned.notes || "None recorded" },
                      ...(classRecord
                        ? [
                            {
                              label: "Class curriculum",
                              value:
                                (configuredPrograms.find((item) => item.classRecord.id === classRecord.id)
                                  ?.courseTitle ?? classRecord.courseId) +
                                " · Version " +
                                classRecord.classCurriculumVersion,
                            },
                            { label: "Class capacity", value: String(classRecord.deployment.capacity) },
                            {
                              label: "Class site",
                              value: siteLabel(state, classRecord.deployment.site ?? "center"),
                            },
                            {
                              label: "Lead instructor",
                              value: facultyName(state, classRecord.deployment.facultyId),
                            },
                            ...((state.classInstruction[classRecord.id]?.instructorChanges ?? []).length
                              ? [
                                  {
                                    label: "Instructor changes",
                                    value: state.classInstruction[classRecord.id]!.instructorChanges!.map(
                                      (row) => facultyName(state, row.from) + " → " + facultyName(state, row.to),
                                    ).join("; "),
                                  },
                                ]
                              : []),
                            {
                              label: "First session",
                              value: classRecord.schedules[0]
                                ? classRecord.schedules[0].date +
                                  " · " +
                                  classRecord.schedules[0].start +
                                  "–" +
                                  classRecord.schedules[0].end
                                : "Not scheduled",
                            },
                            {
                              label: "Class delivery notes",
                              value: classRecord.deployment.notes || "None recorded",
                            },
                          ]
                        : []),
                    ],
                  }
                : { name: program, description: pilotClass.description, facts: record.facts }
            }
            offerings={
              !planned && matches(program)
                ? [
                    {
                      id: "pilot",
                      name: program,
                      site,
                      delivery: pilotClass.delivery,
                      capacity,
                      state: "Active",
                      tone: "success",
                      editAllowed: false,
                    },
                  ]
                : planned
                  ? planned.classRecords.map((offeringClass) => ({
                      id: offeringClass.id,
                      name: offeringClass.title,
                      site: siteLabel(state, offeringClass.deployment.site ?? "center"),
                      delivery: planned.delivery,
                      capacity:
                        programRegistrationCount(state, offeringClass.id) + " / " + offeringClass.deployment.capacity,
                      state: offeringClass.published ? "Published" : "Configured",
                      tone: offeringClass.published ? ("success" as const) : ("info" as const),
                      editAllowed: false,
                    }))
                  : []
            }
            query={query}
            onQueryChange={setQuery}
            onCreateProgram={() => go("/programs/create")}
            notice={
              planned ? (
                <Stack>
                  {operationFeedback?.operation.startsWith("program-class.") && (
                    <Notice tone={operationFeedback.tone}>{operationFeedback.text}</Notice>
                  )}
                  <Notice>
                    {classRecord
                      ? classRecord.published
                        ? classRecord.registrationOpen
                          ? classFull
                            ? "The published Class is full. Existing placements and instruction continue, but new registration is unavailable."
                            : "The published Class appears in discovery and accepts direct registrations. Operating authorization remains separate."
                          : "The published Class appears in discovery. Registration is closed; existing placements are retained."
                        : "The Class uses the pinned curriculum and local delivery record below. Publish it for discovery, then explicitly open registration."
                      : "This program is a planning record. Adopt curriculum and create its Class before registration or operating authorization."}
                  </Notice>
                </Stack>
              ) : undefined
            }
            related={
              <Inline>
                {planned ? (
                  <>
                    {planned.classRecords.length > 0 && (
                      <Select
                        aria-label="Class"
                        value={classRecord?.id}
                        onChange={(event) =>
                          go(routes.programs.path + "?program=" + planned.id + "&class=" + event.target.value)
                        }
                      >
                        {planned.classRecords.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.title}
                          </option>
                        ))}
                      </Select>
                    )}
                    {classRecord && !classRecord.published && (
                      <Button
                        disabled={
                          !commandAvailability(
                            programOps.publish,
                            state,
                            { programId: planned.id, classId: classRecord.id },
                            undefined,
                          ).available
                        }
                        onClick={() =>
                          runPilot(
                            programOps.publish,
                            { programId: planned.id, classId: classRecord.id },
                            "Class published.",
                          )
                        }
                      >
                        Publish class
                      </Button>
                    )}
                    {classRecord?.published && (
                      <Button
                        variant="outline"
                        onClick={() =>
                          runPilot(
                            programOps.setRegistration,
                            { programId: planned.id, classId: classRecord.id, open: !classRecord.registrationOpen },
                            classRecord!.registrationOpen ? "Registration closed." : "Registration opened.",
                          )
                        }
                      >
                        {classRecord.registrationOpen ? "Close registration" : "Open registration"}
                      </Button>
                    )}
                    {classRecord?.published && (
                      <Button
                        variant="outline"
                        disabled={!substituteChoices(classRecord.id).length}
                        onClick={() =>
                          setSubstitute({
                            classId: classRecord.id,
                            facultyId: substituteChoices(classRecord.id)[0]!.id,
                          })
                        }
                      >
                        Substitute instructor
                      </Button>
                    )}
                    <ActionDialog
                      open={Boolean(classRecord && substitute?.classId === classRecord.id)}
                      title="Substitute instructor"
                      description="The new lead instructor takes over teaching. Recorded attendance, completions and the change history are kept."
                      confirmLabel="Substitute instructor"
                      onClose={() => setSubstitute(null)}
                      onConfirm={() => {
                        if (substitute) update(substituteInstructor(state, substitute.classId, substitute.facultyId));
                        setSubstitute(null);
                      }}
                    >
                      <Field label="New lead instructor">
                        <Select
                          value={substitute?.facultyId ?? ""}
                          onChange={(event) =>
                            setSubstitute({ classId: classRecord!.id, facultyId: event.target.value })
                          }
                        >
                          {classRecord &&
                            substituteChoices(classRecord.id).map((row) => (
                              <option key={row.id} value={row.id}>
                                {row.name}
                              </option>
                            ))}
                        </Select>
                      </Field>
                    </ActionDialog>
                    {assistDialog}
                    {classRecord && planned.admission !== "Direct registration" && (
                      <Notice tone="attention">
                        This setup publishes direct-registration Classes only. Use the existing guardian or
                        institutional admission journey for this Program profile.
                      </Notice>
                    )}
                    {classRecord?.published && planned.admission === "Direct registration" && (
                      <Button
                        variant="outline"
                        disabled={!classRecord.registrationOpen}
                        onClick={() => {
                          assistCheck.reset();
                          setAssist({
                            classId: classRecord.id,
                            learnerId: organizationLearners(state, planned.organizationId)[0]?.id ?? "",
                            draft: { firstName: "", lastName: "", email: "" },
                            message: "",
                          });
                        }}
                      >
                        Register a learner
                      </Button>
                    )}
                    <Button
                      variant={classRecord && !classRecord.published ? "outline" : undefined}
                      onClick={() =>
                        go(
                          "/catalog/setup?program=" +
                            planned.id +
                            (classRecord && classRecord.id !== planned.id ? "&class=" + classRecord.id : ""),
                        )
                      }
                    >
                      {classRecord ? "Edit class setup" : "Set up program and class"}
                    </Button>
                    {planned.classRecords.length > 0 && (
                      <Button
                        variant="outline"
                        onClick={() =>
                          go(
                            "/catalog/setup?program=" + planned.id + "&class=" + nextProgramClassId(state.programPlans),
                          )
                        }
                      >
                        Add cohort
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      onClick={() =>
                        go(
                          classRecord
                            ? curriculumPath(classRecord.courseId)
                            : curriculumLibraryPath(planned.organizationId),
                        )
                      }
                    >
                      Open curriculum
                    </Button>
                  </>
                ) : (
                  <>
                    <Button onClick={to("program")}>Open program profile</Button>
                    <Button
                      variant="outline"
                      onClick={() => go(state.deploymentPlan ? routes.catalog.path : "/catalog/setup")}
                    >
                      {state.deploymentPlan ? "Program delivery settings" : "Set up local program"}
                    </Button>
                  </>
                )}
              </Inline>
            }
          />
          {learnerDialogs}
        </>
      );
    }
    case "program":
      return (
        <ProgramProfilePage
          {...tabProps}
          additionalTabs={[
            {
              id: "calendar",
              label: "Calendar",
              content: <ContextCalendar state={state} persona="siteHome" scope="program" />,
            },
          ]}
          state={{
            kind: "ready",
            record: {
              ...record,
              name: program,
              subtitle: site,
              imageSrc: exampleClassArtwork,
              description: pilotClass.description,
              faculty: {
                rows: [
                  {
                    id: "teacher",
                    name: instructorFor(state).name,
                    role: "Lead instructor",
                    href: "#" + personRecordPath("teacher"),
                    openAllowed: true,
                  },
                ],
                onOpen: () => go("/people/teacher"),
              },
              deployments: {
                rows: [
                  {
                    id: "pilot",
                    name: program,
                    operation: site,
                    version: adopted,
                    href: "#" + routes.deployment.path,
                    openAllowed: true,
                  },
                ],
                onOpen: to("deployment"),
              },
              offerings: { rows: [{ id: "digital", name: program, version: adopted, participation: "Noncredit" }] },
            },
          }}
          breadcrumbs={<Link href={"#" + routes.programs.path}>Programs</Link>}
          actions={<Button onClick={to("enrollment")}>Manage enrollment</Button>}
          overviewContent={
            <Panel title="Registration and delivery">
              <Stack>
                <Link href={"#" + routes.registration.path}>View registration</Link>
                <Link href={"#" + routes.deployment.path}>Local deployment</Link>
                <Link href={"#" + routes.classRecord.path}>Class record</Link>
                <Link href={"#" + (state.deploymentPlan ? routes.catalog.path : "/catalog/setup")}>
                  {state.deploymentPlan ? "Program delivery settings" : "Set up program and class"}
                </Link>
              </Stack>
            </Panel>
          }
        />
      );
    case "deployments":
      return (
        <DeploymentDirectoryPage
          query={people.query}
          onQueryChange={(query) => patchPeople({ query })}
          overlays={directoryOverlays}
          table={{
            ...directoryConfiguration,
            label: "Deployments",
            caption: "Site offerings",
            rows: directoryRows([
              ...(distribution.localVersion === null
                ? []
                : [
                    {
                      id: "network-local",
                      name: "Local Congregation deployment",
                      offering: versionLabel(distribution.localVersion),
                      operation: networkLocationRecord.site,
                      classes: distribution.classVersion === null ? "0" : "1",
                      status: networkReady ? active : { label: "Preparation required", tone: "attention" as const },
                      openAllowed: true,
                    },
                  ]),
              {
                id: "pilot",
                name: program,
                offering: adopted,
                operation: site,
                classes: "1",
                status: active,
                openAllowed: true,
              },
              ...configuredPrograms.map(({ classRecord, courseTitle }) => ({
                id: classRecord.id,
                name: classRecord.title + " deployment",
                offering: courseTitle + " · Version " + classRecord.curriculumVersion,
                operation: siteLabel(state, classRecord.deployment.site ?? "center"),
                classes: "1",
                status: {
                  label: classRecord.published ? "Published" : "Configured",
                  tone: classRecord.published ? "success" : "info",
                } as const,
                openAllowed: true,
              })),
            ]),
          }}
          recordHref={(id) => {
            const planned = state.programPlans.find((item) => item.classRecords.some((record) => record.id === id));
            return (
              "#" +
              (id === "network-local"
                ? "/deployments/network-local"
                : planned
                  ? routes.programs.path + "?program=" + planned.id + "&class=" + id
                  : routes.deployment.path)
            );
          }}
          onOpen={(id) =>
            go(
              id === "network-local"
                ? "/deployments/network-local"
                : id.startsWith("program-")
                  ? routes.programs.path + "?program=" + id
                  : routes.deployment.path,
            )
          }
        />
      );
    case "deployment":
      if (recordId === "network-local") {
        return (
          <DeploymentRecordPage
            {...tabProps}
            state={{
              kind: "ready",
              record: {
                name: "Local Congregation deployment",
                status: networkReady ? active : { label: "Preparation required", tone: "attention" },
                facts: [
                  { label: "Regional release", value: versionLabel(distribution.regionalVersion) },
                  { label: "Local adoption", value: versionLabel(distribution.localVersion) },
                  { label: "Class curriculum pin", value: versionLabel(distribution.classVersion) },
                  {
                    label: "Delivery site",
                    value: distribution.siteReady ? networkLocationRecord.site + " · Confirmed" : "Not confirmed",
                  },
                  {
                    label: "Facilitator",
                    value: facilitatorName(distribution.facilitatorId),
                  },
                ],
                classes: {
                  rows: distribution.classVersion === null ? [] : [networkClass],
                  onOpen: () => go("/classes/network-local"),
                },
              },
            }}
            overviewContent={
              <Panel
                title="Local Class evidence"
                description="Each registered learner has an independent facilitated-session attendance and assessment record."
              >
                <Stack>
                  {operationFeedback &&
                    operationFeedback.operation.startsWith("distributed-class.") &&
                    operationFeedback.operation !== networkOps.releaseToRegion.id && (
                      <Notice tone={operationFeedback.tone}>{operationFeedback.text}</Notice>
                    )}
                  {!networkReady && (
                    <Notice>
                      Pin the local curriculum, confirm the delivery site and assign an active facilitator before
                      opening registration or recording evidence.
                    </Notice>
                  )}
                  {networkReady && !distribution.registrationOpen && !networkRegistered && (
                    <Notice>Open registration before registering learners or recording Class evidence.</Notice>
                  )}
                  {networkReady && distribution.registrationOpen && !networkRegistered && (
                    <Notice>Register a learner before recording Class evidence.</Notice>
                  )}
                  {networkReady && !distribution.registrationOpen && networkRegistered && (
                    <Notice>Registration is closed. Existing learners retain Class access and evidence.</Notice>
                  )}
                  <Grid columns={2}>
                    <Field label="Delivery site" description="Active sites belonging to the local organization.">
                      <Select
                        value={networkSiteChoice}
                        onChange={(event) => {
                          setNetworkSiteChoice(event.target.value);
                          setNetworkFacilitatorChoice("jordan");
                        }}
                      >
                        {networkSites.map((site) => (
                          <option key={site.id} value={site.id}>
                            {site.name}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Class capacity" description="Confirmed seats for this local Class.">
                      <Input
                        type="number"
                        min={1}
                        max={10000}
                        step={1}
                        value={networkCapacityChoice}
                        onChange={(event) => setNetworkCapacityChoice(event.target.value)}
                      />
                    </Field>
                  </Grid>
                  <Field label="Facilitator" description="Active instructional staff at the selected delivery site.">
                    <Select
                      value={networkFacilitatorChoice}
                      onChange={(event) => setNetworkFacilitatorChoice(event.target.value)}
                    >
                      {networkSiteFacilitators.map((person) => (
                        <option key={person.id} value={person.id}>
                          {person.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  {/* One row per registered learner; before registration, Alex Morgan's controls stay held. */}
                  {(evidenceContext.roster.length
                    ? evidenceContext.roster
                    : [{ id: "dashboard", name: "Alex Morgan", completed: [] }]
                  ).map((learner) => (
                    <Grid key={learner.id} columns={2}>
                      <Field label={"Local session attendance · " + learner.name}>
                        <Select
                          value={distributedRecords.attendance[distributedSessionId]?.[learner.id] ?? ""}
                          disabled={
                            !evidenceAvailable(networkOps.recordAttendance, { learnerId: learner.id, value: "present" })
                          }
                          onChange={(event) =>
                            runEvidence(
                              networkOps.recordAttendance,
                              {
                                learnerId: learner.id,
                                value: event.target.value === "" ? null : (event.target.value as NetworkAttendance),
                              },
                              "Attendance recorded.",
                            )
                          }
                        >
                          <option value="">Not recorded</option>
                          <option value="present">Present</option>
                          <option value="late">Late</option>
                          <option value="absent">Absent</option>
                          <option value="excused">Excused</option>
                        </Select>
                      </Field>
                      <Field
                        label={"Local assessment points · " + learner.name}
                        description="Record 0–5 points after attendance and all pinned learning activities are complete."
                      >
                        <Select
                          value={
                            distributedRecords.scores?.[learner.id] === undefined
                              ? ""
                              : String(distributedRecords.scores[learner.id])
                          }
                          disabled={
                            !evidenceAvailable(networkOps.recordAssessment, { learnerId: learner.id, value: 0 })
                          }
                          onChange={(event) =>
                            runEvidence(
                              networkOps.recordAssessment,
                              {
                                learnerId: learner.id,
                                value: event.target.value === "" ? null : Number(event.target.value),
                              },
                              "Assessment score recorded.",
                            )
                          }
                        >
                          <option value="">Not recorded</option>
                          {[0, 1, 2, 3, 4, 5].map((score) => (
                            <option key={score} value={score}>
                              {score} of 5
                            </option>
                          ))}
                        </Select>
                      </Field>
                    </Grid>
                  ))}
                  {networkReady && distribution.registrationOpen && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        assistCheck.reset();
                        setAssist({
                          classId: distributedClassId,
                          learnerId: organizationLearners(state, "local-congregation")[0]?.id ?? "",
                          draft: { firstName: "", lastName: "", email: "" },
                          message: "",
                        });
                      }}
                    >
                      Register a learner
                    </Button>
                  )}
                  {assistDialog}
                </Stack>
              </Panel>
            }
            breadcrumbs={<Link href={"#" + routes.deployments.path}>Deployments</Link>}
            actions={
              <Inline>
                <Button
                  disabled={!distributionAvailable(networkOps.adoptLocally, undefined)}
                  onClick={() =>
                    runDistribution(networkOps.adoptLocally, undefined, "Regional curriculum adopted locally.")
                  }
                >
                  Adopt regional curriculum
                </Button>
                <Button
                  variant="outline"
                  disabled={!distributionAvailable(networkOps.pinClassCurriculum, undefined)}
                  onClick={() =>
                    runDistribution(networkOps.pinClassCurriculum, undefined, "Local version pinned to the Class.")
                  }
                >
                  Pin local version to class
                </Button>
                <Button
                  variant="outline"
                  disabled={
                    !distributionAvailable(networkOps.assignFacilitator, { facilitatorId: networkFacilitatorChoice })
                  }
                  onClick={() =>
                    runDistribution(
                      networkOps.assignFacilitator,
                      { facilitatorId: networkFacilitatorChoice },
                      facilitatorName(networkFacilitatorChoice) + " assigned as facilitator.",
                    )
                  }
                >
                  Assign facilitator
                </Button>
                <Button
                  variant="outline"
                  disabled={!distributionAvailable(networkOps.confirmSiteReadiness, networkSiteInput)}
                  onClick={() =>
                    runDistribution(
                      networkOps.confirmSiteReadiness,
                      networkSiteInput,
                      "Local delivery site and capacity confirmed.",
                    )
                  }
                >
                  Confirm local delivery readiness
                </Button>
                <Button
                  variant="outline"
                  disabled={
                    !distributionAvailable(networkOps.setRegistration, { open: !distribution.registrationOpen })
                  }
                  onClick={() =>
                    runDistribution(
                      networkOps.setRegistration,
                      { open: !distribution.registrationOpen },
                      distribution.registrationOpen ? "Local registration closed." : "Local registration opened.",
                    )
                  }
                >
                  {distribution.registrationOpen ? "Close local registration" : "Open local registration"}
                </Button>
              </Inline>
            }
          />
        );
      }
      return (
        <DeploymentRecordPage
          {...tabProps}
          state={{
            kind: "ready",
            record: {
              ...record,
              name: program + " deployment",
              subtitle: site,
              facts: [
                ...record.facts,
                { label: "Adopted curriculum", value: adopted },
                { label: "Class curriculum pin", value: pinned },
                { label: "Local delivery", value: delivery },
                { label: "Capacity", value: String(projection.capacity) },
                {
                  label: "Lead instructor",
                  value: (
                    <Link variant="entity" href="#/people/teacher">
                      {instructorFor(state).name}
                    </Link>
                  ),
                },
                { label: "Planning notes", value: state.deploymentPlan?.notes || "None recorded" },
              ],
              status: active,
              classes: { rows: [classRow], onOpen: to("classRecord") },
            },
          }}
          breadcrumbs={<Link href={"#" + routes.deployments.path}>Deployments</Link>}
          actions={
            <Button onClick={() => go(state.deploymentPlan ? routes.catalog.path : "/catalog/setup")}>
              Configure local deployment
            </Button>
          }
        />
      );
    case "classes":
      return (
        <ClassDirectoryPage
          subtitle={
            workspace === "siteHome"
              ? "Every Class belongs to a Program. Creating a Class starts Program and Class setup."
              : undefined
          }
          actions={
            workspace === "siteHome" ? <Button onClick={() => go("/programs/create")}>Create class</Button> : undefined
          }
          query={people.query}
          onQueryChange={(query) => patchPeople({ query })}
          overlays={directoryOverlays}
          table={{
            ...directoryConfiguration,
            label: "Classes",
            caption: "Native Classes",
            rows: directoryRows([
              classRow,
              ...(distribution.classVersion === null ? [] : [networkClass]),
              ...configuredPrograms.map(({ planned, classRecord, version }) => ({
                ...classRow,
                id: classRecord.id,
                name: classRecord.title,
                delivery: planned.delivery,
                sessions: String(version.items.length),
                capacity: programRegistrationCount(state, classRecord.id) + " / " + classRecord.deployment.capacity,
                deployment: planned.title + " deployment",
                status: {
                  label: classRecord.published ? "Published" : "Configured",
                  tone: classRecord.published ? "success" : "info",
                } as const,
                href: "#" + routes.programs.path + "?program=" + planned.id + "&class=" + classRecord.id,
              })),
              ...centerOfferings.map((offering) => ({
                ...classRow,
                id: offering.id,
                name: offering.title,
                delivery: offering.delivery,
                sessions: String(offering.lessons.length),
                capacity: Number(Object.hasOwn(state.ecosystem, offering.id)) + " / " + offering.capacity,
                deployment: offering.site,
              })),
              ...state.practice.offerings
                .filter((item) => item.status === "published")
                .map((item) => ({
                  ...classRow,
                  id: item.id,
                  name: item.title,
                  delivery: "In person",
                  sessions: "4",
                  capacity: Number(item.registered) + " / " + item.capacity,
                  deployment: siteLabel(state, item.site),
                })),
            ]),
          }}
          recordHref={(id) =>
            "#" +
            (id === pilotClass.id
              ? routes.classRecord.path
              : id.startsWith("program-")
                ? routes.programs.path + "?program=" + id
                : id.startsWith("demo-") || id === "network-local"
                  ? "/classes/" + id
                  : educatorClassPath(id, "record"))
          }
          onOpen={(id) =>
            go(
              id === pilotClass.id
                ? routes.classRecord.path
                : id.startsWith("program-")
                  ? routes.programs.path + "?program=" + id
                  : id.startsWith("demo-") || id === "network-local"
                    ? "/classes/" + id
                    : educatorClassPath(id, "record"),
            )
          }
        />
      );
    case "classRecord": {
      if (recordId === "network-local") {
        const version = state.curriculum.versions.find((v) => v.id === distribution.classVersion);
        const networkRoster = classRoster(state, "network-local");
        return (
          <>
            <ClassAdministrationPage
              {...tabProps}
              state={{
                kind: "ready",
                record: {
                  name: networkClass.name,
                  status: networkClass.status,
                  facts: [
                    {
                      label: "Site",
                      value: distribution.siteReady ? networkLocationRecord.site + " · Confirmed" : "Not confirmed",
                    },
                    {
                      label: "Facilitator",
                      value: facilitatorName(distribution.facilitatorId),
                    },
                    { label: "Pinned curriculum", value: versionLabel(distribution.classVersion) },
                    { label: "Capacity", value: String(distribution.capacity ?? "Not set") },
                  ],
                  summary: [
                    { id: "enrolled", label: "Enrolled", value: String(networkRoster.length) },
                    {
                      id: "completed",
                      label: "Completions confirmed",
                      value: String(distributedEvidence(state).completions),
                    },
                  ],
                  roster: {
                    rows: networkRoster.map((learner) => ({
                      id: learner.id,
                      name: learner.name,
                      mode: "Noncredit",
                      status: offeringCompletion(state, "network-local", learner.id).confirmed
                        ? { label: "Completion confirmed", tone: "success" as const }
                        : enrolled,
                    })),
                    rowActions: [
                      {
                        id: "review-completion",
                        label: (row) => "Review completion for " + row.name,
                        allowed: () => networkReady,
                        onClick: (row) =>
                          go(
                            "/completion/network-local" +
                              (row.id === "dashboard" ? "" : "?learner=" + encodeURIComponent(row.id)),
                          ),
                      },
                    ],
                  },
                  curriculum: {
                    rows: (version?.items ?? []).map((item) => ({
                      id: item.id,
                      name: item.title,
                      version: versionLabel(distribution.classVersion),
                      adoption: "Pinned",
                    })),
                  },
                },
              }}
              breadcrumbs={<Link href={"#" + routes.classes.path}>Classes</Link>}
              actions={
                <Inline>
                  <Button
                    disabled={!distribution.registrationOpen || networkRoster.length >= (distribution.capacity ?? 24)}
                    onClick={() => {
                      assistCheck.reset();
                      setAssist({
                        classId: distributedClassId,
                        learnerId: organizationLearners(state, "local-congregation")[0]?.id ?? "",
                        draft: { firstName: "", lastName: "", email: "" },
                        message: "",
                      });
                    }}
                  >
                    Register a learner
                  </Button>
                  <Button variant="outline" onClick={() => go("/deployments/network-local")}>
                    Open deployment
                  </Button>
                  {version && networkReady && (
                    <Button variant="outline" onClick={() => go("/completion/network-local")}>
                      Review local completion
                    </Button>
                  )}
                </Inline>
              }
              overviewContent={
                <Panel title="Related operations">
                  <Stack>
                    <Link href="#/deployments/network-local">Open deployment</Link>
                    {version && (distribution.registrationOpen || networkRegistered) && (
                      <Link href="#/register/network-local">View registration</Link>
                    )}
                    {!networkReady && (
                      <Notice>Registration can open after the delivery site and facilitator are confirmed.</Notice>
                    )}
                    {networkReady && !distribution.registrationOpen && !networkRegistered && (
                      <Notice>Registration is closed. Open it from the deployment.</Notice>
                    )}
                  </Stack>
                </Panel>
              }
            />
            {assistDialog}
          </>
        );
      }
      const offering = centerOfferings.find((item) => item.id === recordId);
      if (offering) {
        const registered = Object.hasOwn(state.ecosystem, offering.id);
        return (
          <ClassAdministrationPage
            {...tabProps}
            state={{
              kind: "ready",
              record: {
                name: offering.title,
                imageSrc: exampleClassArtwork,
                status: active,
                facts: [
                  { label: "Site", value: site },
                  { label: "Delivery", value: offering.delivery },
                  { label: "Capacity", value: String(offering.capacity) },
                  {
                    label: "Admission",
                    value: offering.admission === "direct" ? "Direct" : "Guardian consent required",
                  },
                ],
                summary: [{ id: "enrolled", label: "Enrolled", value: String(Number(registered)) }],
                roster: {
                  rows: registered ? [{ id: "alex", name: "Alex Morgan", mode: "Noncredit", status: enrolled }] : [],
                },
              },
            }}
            breadcrumbs={<Link href={"#" + routes.classes.path}>Classes</Link>}
            actions={<Button onClick={to("enrollment")}>Manage enrollment</Button>}
            overviewContent={
              <Panel title="Registration">
                <Link href={"#/register/" + offering.id}>View registration</Link>
              </Panel>
            }
          />
        );
      }
      return (
        <>
          <ClassAdministrationPage
            {...tabProps}
            additionalTabs={[
              {
                id: "calendar",
                label: "Calendar",
                content: <ContextCalendar state={state} persona="siteHome" scope="class" />,
              },
            ]}
            state={{
              kind: "ready",
              record: {
                ...record,
                name: pilotClass.title,
                facts: [
                  ...record.facts,
                  { label: "Pinned curriculum", value: pinned },
                  { label: "Delivery", value: delivery },
                  { label: "Capacity", value: String(projection.capacity) },
                ],
                curriculum: {
                  rows: [
                    {
                      id: "digital",
                      name: program,
                      version: pinned,
                      adoption: "Pinned",
                      href: "#/curriculum/digital",
                      openAllowed: true,
                    },
                    ...licensedMaterials(
                      state.licensing,
                      licensingCourses(state.educatorCurriculum, state.educatorAuthoredCourses),
                    ).map(({ license, listing }) => ({
                      id: license.id,
                      name: listing.title,
                      version: String(listing.version),
                      adoption: "Licensed supplemental",
                      openAllowed: true,
                    })),
                  ],
                  onOpen: (id) => go(id === "digital" ? "/curriculum/digital" : routes.siteLicensing.path),
                },
                imageSrc: exampleClassArtwork,
                status: active,
                summary: [{ id: "enrolled", label: "Enrolled", value: String(roster.length) }],
                roster: {
                  rows: roster.map((person) => ({
                    id: person.id,
                    name: person.label,
                    href: "#" + personRecordPath(person.id) + "?from=class-roster",
                    openAllowed: true,
                    mode: "Noncredit",
                    status: enrolled,
                  })),
                },
                schedule: {
                  rows: sessions.map((meeting) => ({
                    id: meeting.id,
                    name: meeting.detail,
                    href: "#" + calendarRecordPath(meeting.id, "class"),
                    openAllowed: true,
                    planned:
                      meeting.label +
                      " · " +
                      meeting.timeLabel +
                      " · " +
                      (delivery === "Online" ? "Online" : (meeting.room ?? "Room not assigned")),
                    actual: "Not recorded",
                  })),
                },
                staff: {
                  rows: [
                    {
                      id: "teacher",
                      name: instructorFor(state).name,
                      role: "Instructor",
                      interval: scheduleRange,
                      href: "#" + personRecordPath("teacher"),
                      openAllowed: true,
                    },
                  ],
                  onOpen: () => go("/people/teacher"),
                },
              },
            }}
            breadcrumbs={<Link href={"#" + routes.classes.path}>Classes</Link>}
            actions={
              <Inline>
                <Button
                  disabled={
                    projection.available === 0 ||
                    !pilotLearnerCandidates(state).some((learner) => !pilotRegistered(state, learner.id))
                  }
                  onClick={() => {
                    setRegistrationLearnerId("");
                    setRegistrationClassId(pilotClass.id);
                  }}
                >
                  Register learner
                </Button>
                <Button variant="outline" onClick={to("enrollment")}>
                  Manage enrollment
                </Button>
              </Inline>
            }
            overviewContent={
              <Panel title="Related operations">
                <Stack>
                  <Link href={"#" + routes.program.path}>Program</Link>
                  <Link href={"#" + routes.deployment.path}>Deployment</Link>
                  <Link href={"#" + (state.deploymentPlan ? routes.catalog.path : "/catalog/setup")}>
                    {state.deploymentPlan ? "Class delivery settings" : "Set up local class"}
                  </Link>
                  <Link href={"#" + routes.registration.path}>View registration</Link>
                </Stack>
              </Panel>
            }
          />
          {learnerDialogs}
        </>
      );
    }
    case "enrollment": {
      const institutional = demoOfferings.find((o) => o.id === recordId && o.admission === "application");
      if (institutional) {
        const status = state.academicAdmissions[institutional.id];
        const approved = status === "approved";
        const row: EnrollmentQueueRow = {
          id: institutional.id + "-alex",
          name: "Alex Morgan",
          program: institutional.title,
          className: institutional.title,
          participation: "Institutional admission",
          status: approved ? enrolled : pending,
          updated: "Current scenario",
          reviewAllowed: status === "submitted",
        };
        const scopedViews: EnrollmentQueueView[] = [
          {
            id: "applications",
            label: "Applications",
            state: { kind: "ready", data: status === "submitted" && matches(row.name) ? [row] : [] },
            query,
            onQueryChange: setQuery,
            onReview: setReview,
          },
          {
            id: "placements",
            label: "Placements",
            state: { kind: "ready", data: approved && matches(row.name) ? [row] : [] },
            query,
            onQueryChange: setQuery,
          },
          { id: "waitlist", label: "Waitlist", state: { kind: "ready", data: [] }, query, onQueryChange: setQuery },
          {
            id: "history",
            label: "History",
            state: { kind: "ready", data: approved ? [row] : [] },
            query,
            onQueryChange: setQuery,
          },
        ];
        return (
          <EnrollmentOperationsPage
            context={institutional.organization}
            selectedView={view}
            onViewChange={(next) => {
              setView(next);
              setQuery("");
            }}
            actions={
              <Button variant="outline" onClick={to("enrollment")}>
                Community enrollment
              </Button>
            }
            state={{
              kind: "ready",
              data: {
                metrics: [
                  { label: "Pending applications", value: Number(status === "submitted") },
                  { label: "Confirmed placements", value: Number(approved) },
                  { label: "Available places", value: institutional.capacity - Number(approved) },
                ],
                views: scopedViews,
              },
            }}
            review={
              review === row.id && status === "submitted"
                ? {
                    title: row.name,
                    subtitle: institutional.title,
                    status: row.status,
                    facts: [
                      { label: "Institution", value: institutional.organization },
                      { label: "Available places", value: String(institutional.capacity - Number(approved)) },
                      ...intakeFacts(state.intakeRecords, ("dashboard:registration:" + institutional.id) as IntakeKey),
                    ],
                    actions: (
                      <Stack>
                        {enrollmentFeedback}
                        <Button
                          disabled={!pilotAvailable(enrollmentOps.approveAdmission, { offeringId: institutional.id })}
                          onClick={() => {
                            const result = runPilot(
                              enrollmentOps.approveAdmission,
                              { offeringId: institutional.id },
                              "Institutional admission approved.",
                            );
                            if (result.status !== "rejected") setReview(null);
                          }}
                        >
                          Approve institutional admission
                        </Button>
                      </Stack>
                    ),
                    onClose: closeReview,
                  }
                : undefined
            }
          />
        );
      }
      const views: EnrollmentQueueView[] = [
        {
          id: "applications",
          label: "Applications",
          state: {
            kind: "ready",
            data: [
              ...(!applicantRegistered && matches(queue.name) ? [queue] : []),
              ...(state.afterSchoolAdmission === "consented" && matches(afterSchoolQueue.name)
                ? [afterSchoolQueue]
                : []),
            ],
          },
          query,
          onQueryChange: setQuery,
          onReview: setReview,
        },
        {
          id: "placements",
          label: "Placements",
          state: {
            kind: "ready",
            data: [
              ...roster
                .filter((row) => matches(row.label))
                .map((row) => ({ ...queue, id: row.id, name: row.label, status: enrolled, reviewAllowed: false })),
              ...centerOfferings
                .filter((offering) => Object.hasOwn(state.ecosystem, offering.id) && matches("Alex Morgan"))
                .map((offering) => {
                  const change =
                    offering.id === guardianManagedOffering
                      ? openGuardianChange(state.guardianEnrollmentChanges)
                      : undefined;
                  return {
                    ...queue,
                    id: offering.id + "-alex",
                    name: "Alex Morgan",
                    program: offering.title,
                    className: offering.title,
                    status: change
                      ? {
                          label: change.kind === "transfer" ? "Transfer requested" : "Withdrawal requested",
                          tone: "attention" as const,
                        }
                      : enrolled,
                    // Guardian-managed placements change only through a guardian request.
                    reviewAllowed: !!change || offering.id !== guardianManagedOffering,
                  };
                }),
            ],
          },
          query,
          onQueryChange: setQuery,
          onReview: setReview,
        },
        {
          id: "waitlist",
          label: "Waitlist",
          state: {
            kind: "ready",
            data: state.pilotSeatRequests.flatMap((request) => {
              const person = pilotLearnerCandidates(state).find((learner) => learner.id === request.learnerId);
              return request.status === "waitlisted" && person && matches(person.label)
                ? [
                    {
                      ...queue,
                      id: person.id,
                      name: person.label,
                      status: { label: "Waitlisted", tone: "attention" as const },
                      reviewAllowed: person.id === applicant.id,
                    },
                  ]
                : [];
            }),
          },
          query,
          onQueryChange: setQuery,
          onReview: setReview,
        },
        {
          id: "capacity",
          label: "Capacity",
          state: {
            kind: "ready",
            data: [
              {
                ...queue,
                id: "digital",
                name: program,
                occupied: String(roster.length),
                held: String(projection.held),
                availability: String(projection.available),
                waiting: String(state.pilotSeatRequests.filter((request) => request.status === "waitlisted").length),
                reviewAllowed: false,
              },
              ...centerOfferings.map((offering) => ({
                ...queue,
                id: offering.id,
                name: offering.title,
                program: offering.title,
                className: offering.title,
                occupied: String(Number(Object.hasOwn(state.ecosystem, offering.id))),
                held: "0",
                availability: String(offering.capacity - Number(Object.hasOwn(state.ecosystem, offering.id))),
                waiting: "0",
                reviewAllowed: false,
              })),
            ],
          },
          query,
          onQueryChange: setQuery,
        },
        {
          id: "history",
          label: "History",
          state: {
            kind: "ready",
            data: [
              ...(applicantRegistered ? [queue] : []),
              ...(state.afterSchoolAdmission === "approved" ? [afterSchoolQueue] : []),
              ...(state.personalEnrollmentHistory.institution ?? []).flatMap((change, index) => {
                const left = centerOfferings.find((offering) => offering.id === change.offeringId);
                return left
                  ? [
                      {
                        ...queue,
                        id: "institution-withdrawal-" + index,
                        name: "Alex Morgan",
                        program: left.title,
                        className: left.title,
                        status: { label: "Withdrawn", tone: "neutral" as const },
                        reviewAllowed: false,
                      },
                    ]
                  : [];
              }),
              ...state.guardianEnrollmentChanges.flatMap((change, index) =>
                change.status === "completed"
                  ? [
                      {
                        ...afterSchoolQueue,
                        id: "guardian-change-" + index,
                        status: {
                          label: change.kind === "transfer" ? "Transferred" : "Withdrawn",
                          tone: "neutral" as const,
                        },
                        updated: "Last day " + change.lastDay,
                        reviewAllowed: false,
                      },
                    ]
                  : [],
              ),
            ],
          },
          query,
          onQueryChange: setQuery,
        },
      ];
      const pendingGuardianChange = openGuardianChange(state.guardianEnrollmentChanges);
      const reviewedPlacement = centerOfferings.find(
        (offering) =>
          review === offering.id + "-alex" &&
          offering.id !== guardianManagedOffering &&
          Object.hasOwn(state.ecosystem, offering.id),
      );
      return (
        <EnrollmentOperationsPage
          context={site}
          actions={
            <Inline>
              <Button asChild variant="outline">
                <Link href={"#" + onboardingPaths.enrollmentReview}>Review onboarding</Link>
              </Button>
              <DropdownMenu
                label="Enrollment options"
                appearance="ghost"
                iconOnly
                items={[
                  {
                    id: policyPath,
                    label: policyPath.endsWith("/setup") ? "Set up enrollment" : "Enrollment settings",
                  },
                  ...demoOfferings
                    .filter((offering) => offering.admission === "application")
                    .map((offering) => ({
                      id: "/enrollments/" + offering.id,
                      label: offering.organization + " admissions",
                    })),
                ]}
                onSelect={go}
              />
            </Inline>
          }
          selectedView={view}
          onViewChange={(id) => {
            setView(id);
            setQuery("");
          }}
          state={{
            kind: "ready",
            data: {
              metrics: [
                {
                  label: "Enrolled",
                  value:
                    roster.length + centerOfferings.filter((item) => Object.hasOwn(state.ecosystem, item.id)).length,
                },
                {
                  label: "Pending applications",
                  value: Number(!applicantRegistered) + Number(state.afterSchoolAdmission === "consented"),
                },
              ],
              views: views.map((queueView) => {
                const sortOrder = enrollmentSort[queueView.id] ?? [];
                const cell = (row: EnrollmentQueueRow, column: string) => {
                  if (column === "identity") return row.name;
                  if (column === "status") return row.status.label;
                  if (column === "available") return row.availability ?? "";
                  if (column === "next") return queueView.id === "capacity" ? row.updated : (row.nextStep ?? "");
                  return String((row as unknown as Record<string, unknown>)[column] ?? "");
                };
                return {
                  ...queueView,
                  state:
                    queueView.state.kind === "ready"
                      ? {
                          ...queueView.state,
                          data: [...queueView.state.data].sort((a, b) => {
                            for (const criterion of sortOrder) {
                              const order = cell(a, criterion.column).localeCompare(
                                cell(b, criterion.column),
                                undefined,
                                { numeric: true },
                              );
                              if (order) return criterion.direction === "ascending" ? order : -order;
                            }
                            return 0;
                          }),
                        }
                      : queueView.state,
                  table: {
                    pinnedColumn: "identity",
                    sortOrder,
                    onSortOrderChange: (sort: readonly DirectorySort[]) =>
                      setEnrollmentSort((previous) => ({ ...previous, [queueView.id]: sort })),
                  },
                };
              }),
            },
          }}
          review={
            review === guardianManagedOffering + "-alex" && pendingGuardianChange
              ? {
                  title: "Alex Morgan",
                  subtitle: afterSchoolQueue.program,
                  status: {
                    label: pendingGuardianChange.kind === "transfer" ? "Transfer requested" : "Withdrawal requested",
                    tone: "attention",
                  },
                  facts: [
                    { label: "Requested by", value: "Guardian (family workspace)" },
                    {
                      label: "Change",
                      value:
                        pendingGuardianChange.kind === "transfer"
                          ? "Transfer to " + pendingGuardianChange.destination
                          : "Withdrawal",
                    },
                    { label: "Intended last day", value: pendingGuardianChange.lastDay },
                    { label: "Reason", value: pendingGuardianChange.reason },
                    ...(pendingGuardianChange.kind === "transfer"
                      ? [{ label: "Records release", value: "Authorized by guardian" }]
                      : []),
                    {
                      label: "Completed activities",
                      value: String(state.ecosystem[guardianManagedOffering]?.length ?? 0) + " retained in history",
                    },
                  ],
                  actions: (
                    <Button
                      onClick={() => {
                        update(completeGuardianChange(state));
                        closeReview();
                      }}
                    >
                      {pendingGuardianChange.kind === "transfer"
                        ? "Complete official transfer"
                        : "Complete official withdrawal"}
                    </Button>
                  ),
                  onClose: closeReview,
                }
              : reviewedPlacement
                ? {
                    title: "Alex Morgan",
                    subtitle: reviewedPlacement.title,
                    status: enrolled,
                    facts: [
                      { label: "Site", value: reviewedPlacement.site },
                      {
                        label: "Completed activities",
                        value:
                          String(state.ecosystem[reviewedPlacement.id]?.length ?? 0) +
                          " of " +
                          reviewedPlacement.lessons.length,
                      },
                    ],
                    actions: (
                      <>
                        <Button variant="outline" onClick={() => setWithdrawPlacementId(reviewedPlacement.id)}>
                          Withdraw placement
                        </Button>
                        <ActionDialog
                          open={withdrawPlacementId === reviewedPlacement.id}
                          destructive
                          title="Withdraw placement?"
                          description={
                            "Alex Morgan leaves " +
                            reviewedPlacement.title +
                            ". The seat is released and completed activities stay in enrollment history."
                          }
                          confirmLabel="Withdraw placement"
                          onClose={() => setWithdrawPlacementId(null)}
                          onConfirm={() => {
                            const change = withdrawPersonalEnrollment(
                              state.ecosystem,
                              state.personalEnrollmentHistory.institution ?? [],
                              reviewedPlacement.id,
                            );
                            update({
                              ...state,
                              ecosystem: change.placements,
                              personalEnrollmentHistory: {
                                ...state.personalEnrollmentHistory,
                                institution: change.history,
                              },
                            });
                            setWithdrawPlacementId(null);
                            closeReview();
                          }}
                        />
                      </>
                    ),
                    onClose: closeReview,
                  }
                : review === "demo-after-school" && state.afterSchoolAdmission === "consented"
                  ? {
                      title: afterSchoolQueue.name,
                      subtitle: afterSchoolQueue.program,
                      status: afterSchoolQueue.status,
                      facts: [
                        { label: "Guardian consent", value: "Recorded in the family workspace" },
                        { label: "Site", value: site },
                        ...intakeFacts(state.intakeRecords, "family:registration:demo-after-school"),
                      ],
                      actions: (
                        <Stack>
                          {enrollmentFeedback}
                          <Button
                            disabled={!pilotAvailable(enrollmentOps.approvePlacement, undefined)}
                            onClick={() => {
                              const result = runPilot(
                                enrollmentOps.approvePlacement,
                                undefined,
                                "After-school placement approved.",
                              );
                              if (result.status !== "rejected") closeReview();
                            }}
                          >
                            Approve after-school placement
                          </Button>
                        </Stack>
                      ),
                      onClose: closeReview,
                    }
                  : review === applicant.id && !applicantRegistered
                    ? {
                        title: applicant.label,
                        subtitle: program,
                        status: queue.status,
                        facts: [
                          { label: "Participation", value: "Noncredit" },
                          { label: "Site", value: site },
                        ],
                        actions: (
                          <Stack>
                            {enrollmentFeedback}
                            <Button
                              disabled={
                                !pilotAvailable(enrollmentOps.registerPilotLearner, {
                                  source: "registrar",
                                  learnerId: applicant.id,
                                })
                              }
                              onClick={() => {
                                const result = runPilot(
                                  enrollmentOps.registerPilotLearner,
                                  { source: "registrar", learnerId: applicant.id },
                                  "Placement confirmed for " + applicant.label + ".",
                                );
                                if (result.status === "applied") closeReview();
                              }}
                            >
                              Confirm placement
                            </Button>
                            {!applicantRegistered && applicantSeatStatus !== "held" && (
                              <Button
                                variant="outline"
                                disabled={
                                  !pilotAvailable(seatRequest(), { source: "registrar", learnerId: applicant.id })
                                }
                                onClick={() => requestSeat("registrar")}
                              >
                                {projection.available
                                  ? applicantSeatStatus === "waitlisted"
                                    ? "Promote to seat hold"
                                    : "Hold seat"
                                  : "Join waitlist"}
                              </Button>
                            )}
                            {(applicantSeatStatus === "held" || applicantSeatStatus === "waitlisted") && (
                              <Button variant="outline" onClick={releaseApplicantSeat}>
                                {applicantSeatStatus === "held" ? "Release seat" : "Leave waitlist"}
                              </Button>
                            )}
                          </Stack>
                        ),
                        onClose: () => setReview(null),
                      }
                    : undefined
          }
        />
      );
    }
    case "registration":
      return (
        <ClassRegistrationPage
          state={{
            kind: "ready",
            data: {
              title: pilotClass.title,
              imageSrc: exampleClassArtwork,
              subtitle: site,
              status: applicantRegistered
                ? enrolled
                : projection.registrationOpen
                  ? { label: "Open", tone: "info" }
                  : { label: "Registration closed", tone: "attention" },
              availability: [
                { label: "Available seats", value: String(projection.available) },
                { label: "Reserved seats", value: String(projection.held) },
                ...(state.launch.operationsPlan?.registrationRequirements
                  ? [
                      {
                        label: "Registration requirements",
                        value: state.launch.operationsPlan.registrationRequirements,
                      },
                    ]
                  : []),
              ],
              participant: applicant.label,
              registrationStatus:
                applicantRegistered ||
                applicantSeatStatus === "held" ||
                applicantSeatStatus === "waitlisted" ||
                projection.registrationOpen
                  ? queue.status.label
                  : "Registration closed",
              participation:
                state.launch.operationsPlan?.funding === "sponsored"
                  ? "Noncredit community learning · Sponsored by " + state.launch.operationsPlan.sponsor
                  : "Noncredit community learning · No fee",
              participationTitle: applicantRegistered ? "Registration confirmed" : undefined,
              commands: applicantRegistered ? (
                <Notice tone="success">Your registration is confirmed. Your place is recorded for this class.</Notice>
              ) : (
                <Stack>
                  {enrollmentFeedback}
                  <Button
                    disabled={
                      !pilotAvailable(enrollmentOps.registerPilotLearner, { source: "public", learnerId: applicant.id })
                    }
                    onClick={register}
                  >
                    Confirm registration
                  </Button>
                  {!applicantRegistered && applicantSeatStatus !== "held" && applicantSeatStatus !== "waitlisted" && (
                    <Button
                      variant="outline"
                      disabled={!pilotAvailable(seatRequest(), { source: "public", learnerId: applicant.id })}
                      onClick={() => requestSeat("public")}
                    >
                      {projection.available ? "Hold seat" : "Join waitlist"}
                    </Button>
                  )}
                  {(applicantSeatStatus === "held" || applicantSeatStatus === "waitlisted") && (
                    <Button variant="outline" onClick={releaseApplicantSeat}>
                      {applicantSeatStatus === "held" ? "Release seat" : "Leave waitlist"}
                    </Button>
                  )}
                </Stack>
              ),
            },
          }}
          actions={
            <Button asChild variant="outline">
              <Link href={"#" + routes.program.path}>View program</Link>
            </Button>
          }
        />
      );
  }
}
