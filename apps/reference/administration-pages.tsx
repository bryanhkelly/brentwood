import { useState } from "react";
import {
  Button,
  CampaignDetailPage,
  CourseProfilePage,
  CredentialAdministrationPage,
  CurriculumPage,
  InstitutionalRelationshipsPage,
  InstitutionalTagsPage,
  LaunchStudioPage,
  ProgramStudioPage,
  LaunchWorkspacePage,
  Link,
  NotFoundPage,
  Panel,
  AskSettingsPage,
  PlatformAccountsPage,
  ProgramsOverviewPage,
  SiteCreationPage,
  SiteSettingsPage,
  Typography,
  WebsiteBrandPage,
  WebsiteTemplatesPage,
  type CredentialDefinitionDraft,
  type CredentialIssueDraft,
  type CredentialResponsibilityMode,
  type CredentialRevocationDraft,
  type CredentialVersionChoiceDraft,
  type PageCommandState,
  type SelectedEntity,
  type SiteFoundingDraft,
  type SiteLearningSpace,
  type SiteLearningSpaceDraft,
  type SiteSetupDetailsDraft,
  type SiteSettingsSection,
  type SiteProfileDraft,
  type AddressValue,
  type SiteRouteIdentityDraft,
} from "@becomuna/brentwood";
import {
  completionConfirmed,
  createCredentialDraft,
  credentialEvidenceLabel,
  credentialVersions,
  issueCompletion,
  revokeCredential,
  transitionCredential,
  type CompletionSnapshot,
  type CredentialKind,
} from "../../src/reference/fixtures/completion-state";
import { useCurriculumEditorProps } from "../../src/reference/fixtures/editor-studio-example";
import { exampleClassArtwork } from "../../src/reference/fixtures/example-record-images";
import { useLaunchWorkspaceProps } from "../../src/reference/fixtures/launch-example";
import { useAskSettingsProps } from "../../src/reference/fixtures/ask-settings-example";
import { useCampaignDetailProps, usePlatformAccountsProps } from "../../src/reference/fixtures/operational-examples";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { launchRooms } from "../../src/reference/fixtures/site-launch-state";
import { useWebsiteBrandProps } from "../../src/reference/fixtures/website-brand-example";
import { siteTemplateContracts } from "../../src/reference/fixtures/website-template-catalog";
import { findOrganization, findSite, setSiteStatus, updateSite, type InstitutionAuthority } from "./institution-state";
import { useLaunchStudioProps } from "../../src/reference/fixtures/launch-studio-example";
import { ReferenceLaunchApprovals, useReferenceLaunchApproval } from "./launch-approvals";
import { prepareStudioPlan } from "./program-studio-handoff";
import { reportReferenceAction } from "./reference-activity";
import { restoreStudioDraft } from "../../src/reference/fixtures/program-studio-draft";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";
import { useProgramStudioProps } from "../../src/reference/fixtures/program-studio-example";
import { navigate } from "./reference-navigation";
import { referenceStorage } from "./reference-storage";
import { useReferenceCollectionView } from "./collection-view";
import { curriculumPath, organizationPath, routes, siteLaunchPath, type resolveRoute } from "./routes";
import { siteLabel, updateCompletion, type PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

/** Shared frame id for the product shell's main content, as the retained record pages use. */
const frameId = "main-content";

const kinds = new Set([
  "siteSettings",
  "websiteTemplates",
  "siteCreation",
  "launchStudio",
  "programStudio",
  "credentialAdministration",
  "programsOverview",
  "relationships",
  "classification",
  "course",
]);

/** Administration pages rendered from their canonical Brentwood exports with browser-local fictional data. */
export function ownsAdministrationPageRoute(route: Route) {
  return kinds.has(route.kind);
}

export function renderAdministrationPageRoute({
  route,
  state,
  update,
  path,
  epoch,
  authority,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  path: string;
  epoch: number;
  authority: InstitutionAuthority;
}) {
  const key = path + ":" + epoch;
  if (route.kind === "siteSettings")
    return (
      <SiteSettingsRoute
        // Moving between sections keeps the drafts.
        key={route.organizationId + "/" + route.siteId + ":" + epoch}
        organizationId={route.organizationId}
        siteId={route.siteId}
        section={route.section as SiteSettingsSection}
        state={state}
        update={update}
        authority={authority}
      />
    );
  if (route.kind === "websiteTemplates")
    return (
      <WebsiteTemplatesPage
        frameId={frameId}
        templates={{ kind: "ready" }}
        items={siteTemplateContracts.map((item) => ({
          id: item.code,
          name: item.name,
          code: item.code,
          versionId: "v1",
        }))}
      />
    );
  if (route.kind === "siteCreation") return <SiteCreationRoute key={key} />;
  if (route.kind === "launchStudio")
    return <LaunchStudioRoute key={key} state={state} update={update} authority={authority} />;
  if (route.kind === "programStudio")
    return (
      <ProgramStudioRoute key={key + ":" + authority.actorKey} state={state} update={update} authority={authority} />
    );
  if (route.kind === "credentialAdministration")
    return <CredentialAdministrationRoute key={key} scope={route.recordKind} state={state} update={update} />;
  if (route.kind === "programsOverview") return <ProgramsOverviewRoute key={key} state={state} />;
  if (route.kind === "relationships") return <RelationshipsRoute key={key} state={state} />;
  if (route.kind === "classification") return <ClassificationRoute key={key} state={state} />;
  if (route.kind === "course") return <CourseProfileRoute key={key} state={state} />;
  return null;
}

/* ---------- Site creation ---------- */

/** A signed-in person founds a new site. The reference only validates the name; nothing is created. */
/** The pilot program and the programs planned in this browser, as the Programs page shows them. */
function ProgramsOverviewRoute({ state }: { state: PilotState }) {
  const [view, setView] = useReferenceCollectionView("programs");
  const organizationName = (id: string) =>
    state.institutions.organizations.find((row) => row.id === id)?.name ??
    (id === "community" ? "Community Learning Network" : undefined);
  return (
    <ProgramsOverviewPage
      frameId={frameId}
      destinations={programSetup}
      createProgramHref={"#" + routes.programStudio.path}
      view={view}
      onViewChange={setView}
      programs={[
        {
          id: pilotClass.id,
          title: pilotClass.title,
          href: "#" + routes.program.path,
          provider: { name: "Community Learning Network" },
          status: { label: "Published", tone: "success" },
          kind: "Community series · Noncredit",
          offeringCount: 1,
          classCount: 1,
          description: pilotClass.description + ".",
          delivery: pilotClass.delivery,
          price: "Free",
          location: "Community Learning Center",
        },
        ...state.programPlans.map((planned) => {
          const organization = organizationName(planned.organizationId);
          return {
            id: planned.id,
            title: planned.title,
            href: "#" + routes.programs.path + "?program=" + planned.id,
            provider: organization ? { name: organization } : undefined,
            status: planned.classRecord?.published
              ? { label: "Published", tone: "success" as const }
              : { label: "Planning", tone: "neutral" as const },
            kind: planned.audience,
            offeringCount: planned.classRecord ? 1 : 0,
            classCount: planned.classRecord ? 1 : 0,
            description: planned.description,
            delivery: planned.delivery,
          };
        }),
      ]}
    />
  );
}

function SiteCreationRoute() {
  const [draft, setDraft] = useState<SiteFoundingDraft>({
    siteName: "",
    organizationName: "",
    delivery: "in-person",
    timeZone: "America/Chicago",
  });
  const [siteNameError, setSiteNameError] = useState<string>();
  return (
    <SiteCreationPage
      frameId={frameId}
      subtitle="Start with the basics. Launch Studio guides you through the rest. Fictional: nothing is created."
      draft={draft}
      onChange={(next) => {
        setDraft(next);
        setSiteNameError(undefined);
      }}
      siteNameError={siteNameError}
      ownershipNote="You will administer the new organization that holds this site. It is separate from any organization you already belong to."
      cancel={{ label: "Back to organizations", href: "#" + routes.organizations.path }}
      onSubmit={() => {
        if (draft.siteName.trim().length < 2) {
          setSiteNameError("Enter a site name of at least 2 characters.");
          return;
        }
        navigate(routes.organizations.path);
      }}
    />
  );
}

/* ---------- Browser-local page records ---------- */

const storagePrefix = "brentwood-reference:administration:";

/** Page-owned fictional records that nothing else reads; cleared with the reference simulation. */
function usePersisted<T>(name: string, initial: T, restore: (raw: unknown) => T | undefined) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = referenceStorage.local.getItem(storagePrefix + name);
      return raw ? (restore(JSON.parse(raw)) ?? initial) : initial;
    } catch {
      return initial;
    }
  });
  function save(next: T) {
    setValue(next);
    try {
      referenceStorage.local.setItem(storagePrefix + name, JSON.stringify(next));
    } catch {
      // The page keeps working for this visit when browser storage is unavailable.
    }
  }
  return [value, save] as const;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
const stringMap = (value: unknown) =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
      )
    : {};

/* ---------- Site settings ---------- */

type RouteNames = { organizations: Record<string, string>; sites: Record<string, string> };
const slug = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const slugMessage = "Use lowercase letters, numbers and single hyphens.";
const spaceKinds = [
  { value: "classroom", label: "Classroom" },
  { value: "hall", label: "Hall" },
  { value: "lab", label: "Lab" },
  { value: "office", label: "Office" },
  { value: "outdoor", label: "Outdoor" },
  { value: "virtual", label: "Virtual" },
  { value: "other", label: "Other" },
];
const spaceKindLabel = (value: string) => spaceKinds.find((item) => item.value === value)?.label ?? value;

function restoreSpaces(raw: unknown): Record<string, SiteLearningSpace[]> | undefined {
  if (!isRecord(raw)) return undefined;
  return Object.fromEntries(
    Object.entries(raw).map(([site, rows]) => [
      site,
      (Array.isArray(rows) ? rows : []).filter(
        (row): row is SiteLearningSpace =>
          isRecord(row) &&
          ["id", "name", "kind", "capacity", "status"].every((field) => typeof row[field] === "string"),
      ),
    ]),
  );
}

const emptyAddress: AddressValue = { line1: "", line2: "", locality: "", region: "", postalCode: "", country: "" };
const addressKeys = Object.keys(emptyAddress) as (keyof AddressValue)[];

function restoreAddresses(raw: unknown): Record<string, AddressValue> | undefined {
  if (!isRecord(raw)) return undefined;
  return Object.fromEntries(
    Object.entries(raw).flatMap(([site, value]) =>
      isRecord(value) && addressKeys.every((key) => typeof value[key] === "string")
        ? [
            [
              site,
              Object.fromEntries(addressKeys.map((key) => [key, String(value[key]).slice(0, 200)])) as AddressValue,
            ],
          ]
        : [],
    ),
  );
}

function SiteSettingsRoute({
  organizationId,
  siteId,
  section,
  state,
  update,
  authority,
}: {
  organizationId: string;
  siteId: string;
  section: SiteSettingsSection;
  state: PilotState;
  update: (next: PilotState) => void;
  authority: InstitutionAuthority;
}) {
  const site = findSite(state.institutions, siteId);
  const organization = findOrganization(state.institutions, organizationId);
  const name = siteLabel(state, siteId);
  const [routeNames, saveRouteNames] = usePersisted<RouteNames>(
    "route-names",
    { organizations: {}, sites: {} },
    (raw) => (isRecord(raw) ? { organizations: stringMap(raw.organizations), sites: stringMap(raw.sites) } : undefined),
  );
  const [storedSpaces, saveSpaces] = usePersisted<Record<string, SiteLearningSpace[]>>("spaces", {}, restoreSpaces);
  const [addresses, saveAddresses] = usePersisted<Record<string, AddressValue>>("site-addresses", {}, restoreAddresses);
  const savedAddress = addresses[siteId] ?? emptyAddress;
  const [profileDraft, setProfileDraft] = useState<SiteProfileDraft>({
    name,
    timezone: site?.timezone ?? "",
  });
  const [detailsDraft, setDetailsDraft] = useState<SiteSetupDetailsDraft>({
    delivery: site?.kind === "virtual" ? "online" : "in_person",
    address: savedAddress,
    mailingSameAsPhysical: site?.kind !== "virtual",
    mailingAddress: emptyAddress,
    description: "",
    communityServed: "",
    contactEmail: "",
    contactPhone: "",
    websiteUrl: "",
  });
  const [detailsCommand, setDetailsCommand] = useState<PageCommandState>({ kind: "idle" });
  const [profileCommand, setProfileCommand] = useState<PageCommandState>({ kind: "idle" });
  const [routeDraft, setRouteDraft] = useState<SiteRouteIdentityDraft>({
    organizationSlug: routeNames.organizations[organizationId] ?? organizationId,
    siteSlug: "",
  });
  const [routeCommand, setRouteCommand] = useState<PageCommandState>({ kind: "idle" });
  const [confirmed, setConfirmed] = useState(false);
  const [lifecycleCommand, setLifecycleCommand] = useState<PageCommandState>({ kind: "idle" });
  const [spaceDraft, setSpaceDraft] = useState<SiteLearningSpaceDraft>({ name: "", kind: "", capacity: "" });
  const [spaceCommand, setSpaceCommand] = useState<PageCommandState>({ kind: "idle" });
  const [created, setCreated] = useState<SiteLearningSpace>();
  const approval = useReferenceLaunchApproval({
    state,
    update,
    siteId,
    actor: authority.actorKey,
    canRequest: authority.manages(organizationId),
  });
  if (!site || !organization || site.organizationId !== organizationId)
    return <NotFoundPage message="Site unavailable." onReturn={() => navigate(routes.organizations.path)} />;

  const canManageSite = authority.can(siteId, "administer");
  const canManageOrganization = authority.manages(organizationId);
  const closed = site.status === "archived";
  const siteRoute = routeNames.sites[siteId];
  // Launch Studio's learning spaces are this site's spaces too; spaces created here are kept alongside them.
  const spaces: SiteLearningSpace[] = [
    ...(siteId === "center"
      ? launchRooms(state.launch).map((room) => ({
          id: room.id,
          name: room.room,
          kind: "Classroom",
          capacity: room.occupancy || "Not specified",
          status: "active",
        }))
      : []),
    ...(storedSpaces[siteId] ?? []),
  ];
  const activeStaff = state.staffInvitations.filter(
    (item) => item.site === siteId && ["invited", "accepted", "active"].includes(item.status),
  ).length;
  const openClasses = state.programPlans.filter(
    (plan) => plan.classRecord && (plan.classRecord.deployment.site ?? "center") === siteId,
  ).length;
  const capacity = spaceDraft.capacity.trim();
  const spaceName = spaceDraft.name.trim();
  const spaceErrors = {
    ...(!spaceName
      ? { name: "Enter a space name." }
      : spaceName.length > 120
        ? { name: "Use 120 characters or fewer." }
        : spaces.some((item) => item.name.toLowerCase() === spaceName.toLowerCase())
          ? { name: "A learning space with this name already exists." }
          : {}),
    ...(spaceKinds.some((item) => item.value === spaceDraft.kind) ? {} : { kind: "Select a space type." }),
    ...(capacity === "" || (/^\d+$/.test(capacity) && Number(capacity) <= 100000)
      ? {}
      : { capacity: "Enter a whole number from 0 to 100000." }),
  };
  const claimedSites = Object.entries(routeNames.sites)
    .filter(([id]) => findSite(state.institutions, id)?.organizationId === organizationId)
    .map(([, value]) => value);
  return (
    <SiteSettingsPage
      frameId={frameId}
      section={section}
      sectionHref={(next) =>
        "#/organizations/" + organizationId + "/sites/" + siteId + "/settings" + (next === "overview" ? "" : "/" + next)
      }
      roomsBlocked={detailsDraft.delivery === "online" ? "online" : savedAddress.line1.trim() ? undefined : "address"}
      organizationSettingsHref={
        "#" + (organizationId === "community" ? routes.settings.path : organizationPath(organizationId))
      }
      site={{ kind: "ready" }}
      details={{ name, kind: site.kind, timezone: site.timezone, status: closed ? "Closed" : "Active" }}
      canManageSite={canManageSite}
      canManageOrganization={canManageOrganization}
      approval={approval}
      profile={{ kind: "ready" }}
      profileFacts={{
        organization: organization.name,
        organizationRoute: routeNames.organizations[organizationId] ?? "Not set",
        siteRoute: siteRoute ?? "Not set",
      }}
      profileForm={
        closed
          ? undefined
          : {
              draft: profileDraft,
              onDraftChange: (draft) => {
                setProfileDraft(draft);
                setProfileCommand({ kind: "idle" });
              },
              errors: {
                ...(!profileDraft.name.trim()
                  ? { name: "Enter a site display name." }
                  : profileDraft.name.trim().length > 120
                    ? { name: "Use 120 characters or fewer." }
                    : {}),
                ...(profileDraft.timezone.trim() === site.timezone
                  ? {}
                  : {
                      timezone: "Keep " + site.timezone + ". Published class schedules use this time zone.",
                    }),
              },
              dirty: profileDraft.name.trim() !== name,
              command: profileCommand,
              onSubmit: () => {
                const next = profileDraft.name.trim();
                if (next === name) {
                  setProfileCommand({ kind: "accepted", detail: "No changes to save." });
                  return;
                }
                if (siteId === "center") {
                  // The community center's display name is the Launch Studio site profile.
                  update({ ...state, launch: { ...state.launch, savedName: next } });
                } else {
                  const registry = updateSite(state.institutions, siteId, { name: next, kind: site.kind });
                  if (registry === state.institutions) {
                    setProfileCommand({
                      kind: "failed",
                      detail: "Changes were not saved. Another site in this organization already uses that name.",
                    });
                    return;
                  }
                  update({ ...state, institutions: registry });
                }
                setProfileDraft({ ...profileDraft, name: next });
                setProfileCommand({ kind: "accepted", detail: "Site profile saved." });
              },
            }
      }
      profileLockedStatus="closed"
      setupDetailsForm={
        closed
          ? undefined
          : {
              draft: detailsDraft,
              onDraftChange: (draft) => {
                setDetailsDraft(draft);
                setDetailsCommand({ kind: "idle" });
              },
              errors: {
                ...(detailsDraft.delivery !== "online" && !detailsDraft.address.line1.trim()
                  ? { address: "Enter the physical address." }
                  : {}),
                ...((detailsDraft.delivery === "online" || !detailsDraft.mailingSameAsPhysical) &&
                !detailsDraft.mailingAddress.line1.trim()
                  ? { mailingAddress: "Enter the mailing address." }
                  : {}),
              },
              dirty: JSON.stringify(detailsDraft.address) !== JSON.stringify(savedAddress),
              command: detailsCommand,
              onSubmit: () => {
                saveAddresses({
                  ...addresses,
                  [siteId]: detailsDraft.address,
                });
                setDetailsCommand({ kind: "accepted", detail: "Site details saved." });
              },
            }
      }
      websiteHref={siteId === "center" ? "#" + routes.websiteBrand.path : undefined}
      routeIdentityForm={
        canManageOrganization && !closed
          ? {
              draft: routeDraft,
              onDraftChange: (draft) => {
                setRouteDraft(draft);
                setRouteCommand({ kind: "idle" });
              },
              errors: {
                ...(slug.test(routeDraft.organizationSlug.trim()) ? {} : { organizationSlug: slugMessage }),
                ...(!slug.test(routeDraft.siteSlug.trim())
                  ? { siteSlug: slugMessage }
                  : claimedSites.includes(routeDraft.siteSlug.trim())
                    ? { siteSlug: "Another site in this organization already uses this name." }
                    : {}),
              },
              command: routeCommand,
              onSubmit: () => {
                saveRouteNames({
                  organizations: {
                    ...routeNames.organizations,
                    [organizationId]: routeDraft.organizationSlug.trim(),
                  },
                  sites: { ...routeNames.sites, [siteId]: routeDraft.siteSlug.trim() },
                });
                setRouteCommand({ kind: "accepted", detail: "Site address saved." });
              },
            }
          : undefined
      }
      lifecycle={
        canManageOrganization
          ? {
              closed,
              form: {
                draft: { confirmed },
                onDraftChange: (draft) => {
                  setConfirmed(draft.confirmed);
                  setLifecycleCommand({ kind: "idle" });
                },
                errors: confirmed ? {} : { confirmed: "Confirm before applying." },
                command: lifecycleCommand,
                onSubmit: () => {
                  const inUse = siteId === "center" || activeStaff > 0 || openClasses > 0;
                  const registry = setSiteStatus(state.institutions, siteId, closed ? "active" : "archived", inUse);
                  if (registry === state.institutions) {
                    setLifecycleCommand({
                      kind: "failed",
                      detail: closed
                        ? "Changes were not saved. Reopen the organization before reopening this site."
                        : "Changes were not saved. " +
                          (siteId === "center"
                            ? "The AI & Digital Skills Class still runs at this site."
                            : activeStaff > 0
                              ? activeStaff + " staff members are still active at this site."
                              : openClasses + " Program Classes still run at this site."),
                    });
                    return;
                  }
                  update({ ...state, institutions: registry });
                  setConfirmed(false);
                  setLifecycleCommand({ kind: "accepted", detail: closed ? "Site reopened." : "Site closed." });
                },
              },
            }
          : undefined
      }
      spaces={{ kind: "ready" }}
      spaceItems={spaces.map((item) => ({ ...item, kind: spaceKindLabel(item.kind) }))}
      spaceForm={
        canManageOrganization && !closed
          ? {
              kinds: spaceKinds,
              created: created && { ...created, kind: spaceKindLabel(created.kind) },
              draft: spaceDraft,
              onDraftChange: (draft) => {
                setSpaceDraft(draft);
                setSpaceCommand({ kind: "idle" });
              },
              errors: spaceErrors,
              command: spaceCommand,
              onSubmit: () => {
                const own = storedSpaces[siteId] ?? [];
                const space: SiteLearningSpace = {
                  id: "space-" + (Math.max(0, ...own.map((item) => Number(item.id.slice(6)) || 0)) + 1),
                  name: spaceName,
                  kind: spaceDraft.kind,
                  capacity: capacity || "Not specified",
                  status: "active",
                };
                saveSpaces({ ...storedSpaces, [siteId]: [...own, space] });
                setCreated(space);
                setSpaceDraft({ name: "", kind: "", capacity: "" });
                setSpaceCommand({ kind: "accepted", detail: "Space created." });
              },
            }
          : undefined
      }
      launchStudioHref={"#" + siteLaunchPath(siteId, organizationId)}
      setupItems={
        siteId === "center"
          ? [
              {
                id: "website",
                title: "Website and brand",
                description: "Brand, pages and publishing for this site's public website.",
                action: { label: "Edit website", href: "#" + routes.websiteBrand.path },
              },
              {
                id: "team",
                title: "Team",
                description: "Invite staff, families and learners.",
                summary: activeStaff ? activeStaff + " invited" : undefined,
                action: { label: "Manage people", href: "#" + routes.people.path },
              },
              {
                id: "programs",
                title: "Programs and classes",
                description: "Choose programs and attach classes.",
                summary: openClasses ? openClasses + " classes" : undefined,
                action: { label: "Open programs", href: "#" + routes.programsOverview.path },
              },
              {
                id: "readiness",
                title: "Launch answers and readiness",
                description: "Review launch answers and what is still needed to go live.",
                action: { label: "Review readiness", href: "#" + routes.launchWorkspace.path },
              },
            ]
          : undefined
      }
      peopleHref={
        "#" + (organizationId === "community" ? routes.people.path : organizationPath(organizationId) + "/people")
      }
      organizationHref={"#" + organizationPath(organizationId)}
    />
  );
}

/* ---------- Credential administration ---------- */

const responsibilities: { value: CredentialResponsibilityMode; label: string }[] = [
  { value: "author", label: "Author credential definitions" },
  { value: "approve", label: "Approve and retire definitions" },
  { value: "issue", label: "Issue and replace awards" },
  { value: "revoke", label: "Revoke awards" },
];
/** Distinct reference actors keep authoring and approval independent, as on the completion review. */
const actors: Record<CredentialResponsibilityMode, string> = {
  author: "reference-author",
  approve: "reference-approver",
  issue: "reference-issuer",
  revoke: "reference-revoker",
};
const emptyDefinition: CredentialDefinitionDraft = {
  definitionId: "",
  title: "",
  kind: "",
  revision: "1",
  requiredClassIds: [],
  source: "",
  minutes: "",
  summary: "",
  criteria: "",
  skills: "",
  ends: "",
  validMonths: "",
  expiresOn: "",
  signatoryName: "",
  signatoryTitle: "",
};
const learner = { id: "dashboard", name: "Alex Morgan" };
/** Fictional length of one pilot session, the verified activity time a completed session records. */
const pilotSessionMinutes = 90;

/**
 * The AI & Digital Skills Class (and its pilot deployment) issues the credentials Alex Morgan sees in their
 * wallet; both routes administer that one completion record.
 */
function CredentialAdministrationRoute({
  scope,
  state,
  update,
}: {
  scope: "class" | "deployment";
  state: PilotState;
  update: (next: PilotState) => void;
}) {
  const program = scope === "deployment";
  const [responsibility, setResponsibility] = useState<CredentialResponsibilityMode>("author");
  const [draft, setDraft] = useState(emptyDefinition);
  const [draftCommand, setDraftCommand] = useState<PageCommandState>({ kind: "idle" });
  const [publish, setPublish] = useState<CredentialVersionChoiceDraft>({ versionId: "" });
  const [publishCommand, setPublishCommand] = useState<PageCommandState>({ kind: "idle" });
  const [retire, setRetire] = useState<CredentialVersionChoiceDraft>({ versionId: "" });
  const [retireCommand, setRetireCommand] = useState<PageCommandState>({ kind: "idle" });
  const [award, setAward] = useState("");
  const [issue, setIssue] = useState<CredentialIssueDraft>({ versionId: "", eligibleId: "", priorIssuanceId: "" });
  const [issueCommand, setIssueCommand] = useState<PageCommandState>({ kind: "idle" });
  const [revoke, setRevoke] = useState<CredentialRevocationDraft>({ issuanceId: "", reason: "" });
  const [revokeCommand, setRevokeCommand] = useState<PageCommandState>({ kind: "idle" });

  const current = state.completion;
  const required = pilotLessons.map((lesson) => lesson.id);
  const save = (next: CompletionSnapshot) => update(updateCompletion(state, next));
  const actor = actors[responsibility];
  const versions = credentialVersions(current);
  const published = versions.filter((item) => item.state === "published");
  const latest = versions.filter(
    (version) =>
      !versions.some((item) => item.definitionId === version.definitionId && item.revision > version.revision),
  );
  const option = (version: (typeof versions)[number]) => ({
    value: version.id,
    label: version.title + " · revision " + version.revision,
  });
  const heads = current.awards.filter((item) => !current.awards.some((other) => other.priorIssuanceId === item.id));
  const awardLabel = (item: (typeof current.awards)[number]) =>
    learner.name + " · " + (item.title ?? "Completion achievement");
  const minimumMinutes = draft.minutes.trim() === "" ? NaN : Number(draft.minutes);
  // Verified activity time: each completed pilot session records its full fictional session length.
  const verifiedMinutes = state.completed.filter((id) => required.includes(id)).length * pilotSessionMinutes;
  const issuing = versions.find((item) => item.id === (program ? award : issue.versionId));
  const minimum = issuing?.evidence?.minimumVerifiedMinutes ?? null;
  const eligible =
    completionConfirmed(current, required, state.completed) && (minimum === null || verifiedMinutes >= minimum);
  const prior = latest.find((item) => item.definitionId === draft.definitionId);
  const nextRevision = String((prior?.revision ?? 0) + 1);
  const issueVersion = program ? award : issue.versionId;
  return (
    <CredentialAdministrationPage
      frameId={frameId}
      kind={scope}
      backHref={"#" + (program ? routes.deployment.path : routes.classRecord.path)}
      authorized
      responsibilities={responsibilities}
      responsibility={responsibility}
      onResponsibilityChange={setResponsibility}
      definitions={{ kind: "ready" }}
      definitionItems={versions.map((version) => ({
        id: version.id,
        title: version.title,
        type: version.kind === "digital_badge" ? "Badge" : "Certificate",
        evidence: credentialEvidenceLabel(version),
        revision: String(version.revision),
        state: version.state,
      }))}
      draftForm={{
        existingDefinitions: latest.map((version) => ({
          value: version.definitionId,
          label: version.title + " · latest revision " + version.revision,
        })),
        classes: program
          ? { state: { kind: "ready" }, options: [{ value: "digital", label: "AI & Digital Skills · Pilot" }] }
          : undefined,
        draft,
        onDraftChange: (next) => {
          const revised = latest.find((item) => item.definitionId === next.definitionId);
          setDraft(
            next.definitionId !== draft.definitionId
              ? {
                  ...next,
                  revision: String((revised?.revision ?? 0) + 1),
                  ...(revised ? { kind: revised.kind, title: revised.title } : {}),
                }
              : next,
          );
          setDraftCommand({ kind: "idle" });
        },
        errors: {
          ...(draft.title.trim() ? {} : { title: "Enter a credential title." }),
          ...(draft.kind ? {} : { kind: "Select a credential type." }),
          ...(prior && draft.kind && prior.kind !== draft.kind ? { kind: "A new version keeps the same type." } : {}),
          ...(draft.revision === nextRevision
            ? {}
            : { revision: "Use version " + nextRevision + ", the next version." }),
          ...(prior?.state === "draft" ? { definitionId: "Publish or discard the open draft first." } : {}),
          ...(program && !draft.requiredClassIds.length ? { requiredClassIds: "Select at least one Class." } : {}),
          ...(program && !draft.source ? { source: "Choose what learners must do." } : {}),
          ...(program && draft.source === "verified_activity_time" && !(minimumMinutes > 0 && minimumMinutes <= 1000000)
            ? { minutes: "Enter positive verified minutes." }
            : {}),
        },
        dirty: draft.title !== "",
        command: draftCommand,
        onSubmit: () => {
          const next = createCredentialDraft(
            current,
            draft.title,
            draft.kind as CredentialKind,
            actor,
            draft.definitionId || undefined,
            program
              ? {
                  requiredClassIds: [...draft.requiredClassIds],
                  minimumVerifiedMinutes: draft.source === "verified_activity_time" ? minimumMinutes : null,
                }
              : undefined,
          );
          if (next === current) {
            setDraftCommand({ kind: "failed", detail: "Changes were not saved. Check the definition and title." });
            return;
          }
          save(next);
          setDraft(emptyDefinition);
          setDraftCommand({ kind: "accepted", detail: "Changes saved." });
        },
      }}
      publishForm={{
        options: versions.filter((item) => item.state === "draft").map(option),
        draft: publish,
        onDraftChange: (next) => {
          setPublish(next);
          setPublishCommand({ kind: "idle" });
        },
        errors: publish.versionId ? {} : { versionId: "Select a draft." },
        command: publishCommand,
        onSubmit: () => {
          const next = transitionCredential(current, publish.versionId, "published", actor);
          if (next === current) {
            setPublishCommand({
              kind: "failed",
              detail: "Changes were not saved. Authors cannot approve their drafts.",
            });
            return;
          }
          save(next);
          setPublish({ versionId: "" });
          setPublishCommand({ kind: "accepted", detail: "Changes saved." });
        },
      }}
      retireForm={{
        options: published.map(option),
        draft: retire,
        onDraftChange: (next) => {
          setRetire(next);
          setRetireCommand({ kind: "idle" });
        },
        errors: retire.versionId ? {} : { versionId: "Select a published version." },
        command: retireCommand,
        onSubmit: () => {
          const next = transitionCredential(current, retire.versionId, "retired", actor);
          if (next === current) {
            setRetireCommand({
              kind: "failed",
              detail: "Changes were not saved. Authors cannot retire their versions.",
            });
            return;
          }
          save(next);
          setRetire({ versionId: "" });
          setRetireCommand({ kind: "accepted", detail: "Changes saved." });
        },
      }}
      issuances={{
        state: { kind: "ready" },
        items: current.awards.map((item) => ({
          id: String(item.id),
          learner: learner.name,
          title: item.title ?? "Completion achievement",
          issued: "Not recorded",
          history: current.awards.some((other) => other.priorIssuanceId === item.id)
            ? "Replaced"
            : item.revocationReason
              ? "Revoked"
              : "Issued",
        })),
      }}
      awardChoice={
        program
          ? {
              options: published.map((version) => ({ value: version.id, label: version.title })),
              selected: award,
              onChange: (value) => {
                setAward(value);
                setIssueCommand({ kind: "idle" });
              },
            }
          : undefined
      }
      issueForm={
        program && !award
          ? undefined
          : {
              versionOptions: program ? undefined : published.map(option),
              eligibility: { kind: "ready" },
              eligibleOptions: eligible ? [{ value: learner.id, label: learner.name }] : [],
              priorOptions: heads
                .filter((item) => {
                  const version = versions.find((entry) => entry.id === issueVersion);
                  return !version || (item.definitionId ?? "completion") === version.definitionId;
                })
                .map((item) => ({ value: String(item.id), label: awardLabel(item) })),
              draft: issue,
              onDraftChange: (next) => {
                setIssue(next);
                setIssueCommand({ kind: "idle" });
              },
              errors: {
                ...(program || issue.versionId ? {} : { versionId: "Select a published credential." }),
                ...(issue.eligibleId ? {} : { eligibleId: "Select a learner with verified completion." }),
              },
              command: issueCommand,
              onSubmit: () => {
                const next = issueCompletion(
                  current,
                  required,
                  state.completed,
                  issueVersion,
                  issue.priorIssuanceId ? Number(issue.priorIssuanceId) : undefined,
                );
                if (next === current) {
                  setIssueCommand({
                    kind: "failed",
                    detail: "Changes were not saved. This completion already holds a current award of that credential.",
                  });
                  return;
                }
                save(next);
                setIssue({ versionId: "", eligibleId: "", priorIssuanceId: "" });
                setIssueCommand({ kind: "accepted", detail: "Changes saved." });
              },
            }
      }
      revokeForm={{
        options: heads
          .filter((item) => !item.revocationReason)
          .map((item) => ({ value: String(item.id), label: awardLabel(item) })),
        draft: revoke,
        onDraftChange: (next) => {
          setRevoke(next);
          setRevokeCommand({ kind: "idle" });
        },
        errors: {
          ...(revoke.issuanceId ? {} : { issuanceId: "Select an award." }),
          ...(revoke.reason.trim() ? {} : { reason: "Enter a revocation reason." }),
        },
        command: revokeCommand,
        onSubmit: () => {
          const next = revokeCredential(current, Number(revoke.issuanceId), revoke.reason);
          if (next === current) {
            setRevokeCommand({ kind: "failed", detail: "Changes were not saved. That award was already revoked." });
            return;
          }
          save(next);
          setRevoke({ issuanceId: "", reason: "" });
          setRevokeCommand({ kind: "accepted", detail: "Changes saved." });
        },
      }}
    />
  );
}

/* ---------- Programs overview ---------- */

const programSetup = [
  {
    title: "Program records",
    href: "#" + routes.programs.path,
    description: "Review each Program's profile, Class, registration and staffing.",
  },
  {
    title: "Program catalog",
    href: "#" + routes.catalog.path,
    description: "Browse programs and their offering versions, and publish new ones.",
  },
  {
    title: "Curriculum",
    href: "#" + routes.curriculum.path,
    description: "Author, review and publish curriculum, local supplements and class tracks.",
  },
  {
    title: "Site programs",
    href: "#" + routes.deployments.path,
    description: "Offer a program at your organization and create its classes.",
  },
  {
    title: "Classes",
    href: "#" + routes.classes.path,
    description: "Create classes, set registration and consent, and check roster readiness.",
  },
  {
    title: "Admissions and capacity",
    href: "#" + routes.enrollment.path + "?workspace=siteHome",
    description: "Review applications, enroll learners, hold seats, manage waitlists and transfers.",
  },
  {
    title: "Completion policy",
    href: "#" + routes.completion.path,
    description: "Create completion rules and use them in classes.",
  },
  {
    title: "Program credentials",
    href: "#" + routes.deploymentCredentials.path,
    description: "Author, approve, issue and revoke completion certificates and badges.",
  },
  {
    title: "School years",
    href: "#" + routes.schoolYears.path,
    description: "Set terms and calendars that Classes schedule within.",
  },
];

/* ---------- Relationships and classification ---------- */

/** People of the community organization: its seeded instructor and staff records. */
function organizationPeople(state: PilotState): SelectedEntity[] {
  return [
    { id: "teacher", label: state.publicProfile.displayName, detail: "Instructor", kind: "person", removable: true },
    ...state.staffInvitations
      .filter((item) => item.status !== "withdrawn")
      .map((item) => ({
        id: item.id,
        label: item.name,
        detail: item.role + " · " + siteLabel(state, item.site),
        kind: "person" as const,
        removable: item.status !== "inactive",
      })),
  ];
}
const matches = (query: string) => (person: SelectedEntity) =>
  person.label.toLowerCase().includes(query.trim().toLowerCase());

function RelationshipsRoute({ state }: { state: PilotState }) {
  const people = organizationPeople(state);
  const [saved, save] = usePersisted<{ typeId: string; selected: string[] }>(
    "relationship",
    { typeId: "", selected: [] },
    (raw) =>
      isRecord(raw) && typeof raw.typeId === "string" && Array.isArray(raw.selected)
        ? { typeId: raw.typeId, selected: raw.selected.filter((id): id is string => typeof id === "string") }
        : undefined,
  );
  const [query, setQuery] = useState("");
  // The picker edits a draft; nothing is recorded until the person saves it.
  const [draft, setDraft] = useState(saved);
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const edit = (next: typeof draft) => {
    setDraft(next);
    setCommand({ kind: "idle" });
  };
  const known = (selected: readonly string[]) => selected.filter((id) => people.some((person) => person.id === id));
  const dirty = draft.typeId !== saved.typeId || known(draft.selected).join() !== known(saved.selected).join();
  const organization = findOrganization(state.institutions, "community")?.name ?? "Community Learning Network";
  return (
    <InstitutionalRelationshipsPage
      organization={organization}
      picker={{
        types: [
          { id: "mentor", label: "Mentor" },
          { id: "co-instructor", label: "Co-instructor" },
          { id: "reviewer", label: "Curriculum reviewer", disabled: true },
        ],
        typeId: draft.typeId,
        onTypeChange: (typeId) => edit({ typeId, selected: [] }),
        target: {
          label: "Target person",
          options: people.filter(matches(query)).map((person) => ({ ...person, disabled: !person.removable })),
          query,
          onQueryChange: setQuery,
          selected: known(draft.selected),
          onChange: (selected) => edit({ ...draft, selected: [...selected] }),
        },
      }}
      save={{
        command,
        dirty,
        onSave: () => {
          if (!draft.typeId && draft.selected.length) {
            setCommand({ kind: "failed", detail: "Changes were not saved. Choose a relationship type first." });
            return;
          }
          save({ typeId: draft.typeId, selected: known(draft.selected) });
          setCommand({ kind: "accepted", detail: "Relationships saved." });
        },
      }}
    />
  );
}

const classificationTags = [
  { id: "digital-skills", label: "Digital skills" },
  { id: "community-learning", label: "Community learning" },
  { id: "bilingual", label: "Bilingual instruction" },
  { id: "safeguarding-trained", label: "Safeguarding trained" },
  { id: "restricted", label: "Restricted tag", disabled: true },
];

function ClassificationRoute({ state }: { state: PilotState }) {
  const people = organizationPeople(state);
  const [saved, save] = usePersisted<{ people: string[]; tags: string[] }>(
    "classification",
    { people: [], tags: [] },
    (raw) =>
      isRecord(raw) && Array.isArray(raw.people) && Array.isArray(raw.tags)
        ? {
            people: raw.people.filter((id): id is string => typeof id === "string"),
            tags: raw.tags.filter((id): id is string => typeof id === "string"),
          }
        : undefined,
  );
  const [query, setQuery] = useState("");
  const [tagQuery, setTagQuery] = useState("");
  // The pickers edit a draft; the assigned tags are the saved classification.
  const [draft, setDraft] = useState(saved);
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const edit = (next: typeof draft) => {
    setDraft(next);
    setCommand({ kind: "idle" });
  };
  const organization = findOrganization(state.institutions, "community")?.name ?? "Community Learning Network";
  const known = (ids: readonly string[]) => ids.filter((id) => people.some((person) => person.id === id));
  const selected = known(draft.people);
  const dirty = selected.join() !== known(saved.people).join() || draft.tags.join() !== saved.tags.join();
  return (
    <InstitutionalTagsPage
      organization={organization}
      people={{
        label: "People",
        options: people.filter(matches(query)).map((person) => ({ ...person, disabled: !person.removable })),
        query,
        onQueryChange: setQuery,
        selected,
        onChange: (next) => edit({ ...draft, people: [...next] }),
        multiple: true,
      }}
      selectedPeople={{
        label: "Selected people",
        items: people.filter((person) => selected.includes(person.id)),
        onRemove: (id) => edit({ ...draft, people: draft.people.filter((item) => item !== id) }),
      }}
      tags={{
        options: classificationTags.filter((tag) => tag.label.toLowerCase().includes(tagQuery.trim().toLowerCase())),
        query: tagQuery,
        onQueryChange: setTagQuery,
        selected: draft.tags,
        onChange: (tags) => edit({ ...draft, tags: [...tags] }),
      }}
      assignedTags={{
        label: "Assigned tags",
        tags: classificationTags.filter((tag) => saved.tags.includes(tag.id)),
      }}
      save={{
        command,
        dirty,
        onSave: () => {
          if (draft.tags.length && !selected.length) {
            setCommand({ kind: "failed", detail: "Changes were not saved. Choose the people these tags classify." });
            return;
          }
          save({ people: selected, tags: draft.tags });
          setCommand({ kind: "accepted", detail: "Classification saved." });
        },
      }}
    />
  );
}

/* ---------- Course profile ---------- */

/** The community's AI & Digital Skills course, read from its curriculum record and Class adoption. */
function CourseProfileRoute({ state }: { state: PilotState }) {
  const [tab, setTab] = useState("overview");
  const curriculum = state.curriculum;
  const withdrawn = new Set((curriculum.withdrawals ?? []).map((item) => item.version));
  const latest = curriculum.versions.at(-1);
  const editor = curriculumPath("digital");
  const programClasses = state.programPlans.filter((plan) => plan.classRecord?.courseId === "digital");
  return (
    <CourseProfilePage
      state={{
        kind: "ready",
        record: {
          name: "AI & Digital Skills",
          imageSrc: exampleClassArtwork,
          subtitle: "DIGITAL · Digital literacy · Community Learning Network curriculum",
          description:
            "Develop confidence with digital tools, evaluate online information and practice responsible AI use.",
          status:
            curriculum.published !== null
              ? { label: "Published", tone: "success" }
              : { label: "Draft", tone: "attention" },
          summary: [
            { id: "items", label: "Curriculum items", value: String(curriculum.draft.length) },
            {
              id: "activities",
              label: "Assessed activities",
              value: String(curriculum.draft.filter((item) => item.kind === "assessment").length),
            },
            {
              id: "published",
              label: "Published version",
              value: curriculum.published === null ? "None" : String(curriculum.published),
            },
          ],
          facts: [
            { label: "Course code", value: "DIGITAL" },
            { label: "Subject", value: "Digital literacy" },
            { label: "Publisher", value: "Community Learning Network" },
            { label: "Version", value: latest ? "Version " + latest.id : "Unpublished draft" },
          ],
          units: {
            rows: curriculum.draft.map((item) => ({
              id: item.id,
              name: item.title || "Untitled item",
              lessons: item.kind === "content" ? "1" : "0",
              activities: item.kind === "assessment" ? "1" : "0",
              openAllowed: true,
            })),
            onOpen: () => navigate(editor),
          },
          versions: {
            rows: curriculum.versions.map((version) => ({
              id: String(version.id),
              name: "Version " + version.id,
              revision: String(version.id),
              review: withdrawn.has(version.id)
                ? "Withdrawn"
                : curriculum.published === version.id
                  ? "Published"
                  : "Approved",
              openAllowed: true,
            })),
            onOpen: () => navigate(editor),
          },
          adoptions: {
            rows: [
              {
                id: "digital",
                name: "AI & Digital Skills Class",
                pinned:
                  state.classCurriculumVersion === null ? "Not chosen" : "Version " + state.classCurriculumVersion,
                adoption: state.classCurriculumVersion === null ? "Not adopted" : "Adopted",
                openAllowed: true,
              },
              ...programClasses.map((plan) => ({
                id: plan.id,
                name: plan.title,
                pinned: "Version " + plan.classRecord!.classCurriculumVersion,
                adoption: "Adopted",
                openAllowed: false,
              })),
            ],
            onOpen: (id) => id === "digital" && navigate(routes.classRecord.path),
          },
          objectives: (
            <Panel title="Objectives">
              <Typography as="p">
                Evaluate the reliability of information found online, use digital tools to organize everyday tasks and
                practice responsible AI use.
              </Typography>
            </Panel>
          ),
          assets: (
            <Panel title="Resources and rights">
              <Typography as="p">
                Community Learning Network curriculum. Licensed copies are managed in{" "}
                <Link href={"#" + routes.siteLicensing.path}>Licensed curriculum</Link>.
              </Typography>
            </Panel>
          ),
          reviews: (
            <Panel title="Reviews and publication">
              <Typography as="p">
                {curriculum.review
                  ? "The saved draft review is " + curriculum.review.decision + "."
                  : "No review is recorded for the saved draft."}{" "}
                <Link href={"#" + editor}>Open the curriculum studio</Link> to review, publish or withdraw a version.
              </Typography>
            </Panel>
          ),
        },
      }}
      selectedTab={tab}
      onTabChange={setTab}
      actions={<Button onClick={() => navigate(editor)}>Edit curriculum</Button>}
      overviewContent={
        <Panel title="Explore curriculum">
          <Button variant="outline" onClick={() => setTab("units")}>
            View curriculum
          </Button>
        </Panel>
      }
    />
  );
}

/* ---------- Canonical pages for existing reference journeys ---------- */

/** Campaign record: CampaignDetailPage over the persisted campaign record. */
export function CampaignDetailRoute(props: Parameters<typeof useCampaignDetailProps>[0]) {
  return <CampaignDetailPage {...useCampaignDetailProps(props)} />;
}

/** Launch approvals: LaunchApprovalsPage over fictional requests kept in browser-local state. */
export function LaunchApprovalsRoute(props: Parameters<typeof ReferenceLaunchApprovals>[0]) {
  return <ReferenceLaunchApprovals {...props} />;
}

/** Ask settings: AskSettingsPage over fictional providers kept only while the page is open. */
export function AskSettingsRoute({ available }: { available: boolean }) {
  const { providers, activeProvider, settings, lastChanged } = useAskSettingsProps();
  return (
    <AskSettingsPage
      frameId="main-content"
      available={available}
      providers={providers}
      activeProvider={activeProvider}
      settings={settings}
      lastChanged={lastChanged}
    />
  );
}

/** Platform accounts: PlatformAccountsPage over the persisted role-grant registry. */
export function PlatformAccountsRoute(props: Parameters<typeof usePlatformAccountsProps>[0]) {
  return <PlatformAccountsPage {...usePlatformAccountsProps(props)} />;
}

/** Curriculum studio: CurriculumPage with the application's curriculum commands. */
export function CurriculumEditorRoute(props: Parameters<typeof useCurriculumEditorProps>[0]) {
  return <CurriculumPage {...useCurriculumEditorProps(props)} />;
}

/** Launch Studio guided setup: one conversation per launch section, answered by a fictional local assistant. */
function LaunchStudioRoute({
  state,
  update,
  authority,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  authority: InstitutionAuthority;
}) {
  const approval = useReferenceLaunchApproval({
    state,
    update,
    siteId: "center",
    actor: authority.actorKey,
    canRequest: authority.manages("community"),
  });
  return (
    <LaunchStudioPage
      {...useLaunchStudioProps({
        frameId,
        overviewHref: "#" + routes.launchWorkspace.path,
        formHref: "#" + routes.launch.path,
      })}
      approval={approval}
    />
  );
}

/** Program Studio: a new program's first steps, saved by a fictional local host. */
function ProgramStudioRoute({
  state,
  update,
  authority,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  authority: InstitutionAuthority;
}) {
  const organizations = state.institutions.organizations.filter(
    (row) => row.status === "active" && authority.manages(row.id),
  );
  const draftKey =
    organizations.length === 1
      ? "siteHome:program-studio:" + organizations[0]!.id + ":" + authority.actorKey
      : undefined;
  const saved = draftKey ? state.workDrafts[draftKey]?.studio : undefined;
  return (
    <ProgramStudioPage
      {...useProgramStudioProps({
        initialDraft: restoreStudioDraft(saved),
        onDraftSnapshot: (snapshot) => {
          const encoded = JSON.stringify(snapshot);
          if (draftKey && saved !== encoded && restoreStudioDraft(encoded))
            update({ ...state, workDrafts: writeWorkDraft(state.workDrafts, draftKey, { studio: encoded }) });
        },
        frameId,
        backHref: "#" + routes.programsOverview.path,
        hostPublishActions: (input) => {
          const result = prepareStudioPlan(input, organizations, state.programPlans);
          const encoded = JSON.stringify(input.snapshot);
          const reason = !input.reviewed
            ? "Confirm the current design in Review first."
            : !restoreStudioDraft(encoded)
              ? "The design exceeds the supported draft size or contains invalid answers."
              : "reason" in result
                ? result.reason
                : undefined;
          return [
            {
              id: "publish",
              title: "Create shared program plan",
              description: "Add this to Programs. Pricing, schedule and website details are not published yet.",
              state: reason ? "blocked" : "available",
              blockedReason: reason,
              command: { kind: "idle" },
              onAction:
                !reason && "plan" in result
                  ? () => {
                      reportReferenceAction("program.studio.create-plan");
                      update({
                        ...state,
                        programPlans: [...state.programPlans, { ...result.plan, studioDesign: encoded }],
                        workDrafts: clearWorkDraft(state.workDrafts, draftKey),
                      });
                      navigate(routes.programs.path + "?program=" + result.plan.id);
                    }
                  : undefined,
            },
            {
              id: "open_registration",
              title: "Open registration",
              description: "Open registration from the class.",
              state: "blocked",
              blockedReason: "Create and configure a Class from the program record first.",
              command: { kind: "idle" },
            },
            {
              id: "go_live",
              title: "Publish website",
              description: "Website publication belongs to the site launch workspace.",
              state: "blocked",
              blockedReason: "Publish the program and its website through the corresponding operational records.",
              command: { kind: "idle" },
            },
          ];
        },
      })}
    />
  );
}

/** Launch Studio's operational workspace: LaunchWorkspacePage over the persisted launch snapshot. */
export function LaunchWorkspaceRoute(props: Parameters<typeof useLaunchWorkspaceProps>[0]) {
  return <LaunchWorkspacePage {...useLaunchWorkspaceProps(props)} />;
}

/** Website and brand editor: WebsiteBrandPage over the persisted website revisions. */
export function WebsiteBrandRoute(props: Parameters<typeof useWebsiteBrandProps>[0]) {
  return <WebsiteBrandPage {...useWebsiteBrandProps(props)} />;
}
