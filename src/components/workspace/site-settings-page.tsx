import { useId, type ReactNode } from "react";
import {
  BadgeCheck,
  DoorOpen,
  FileCheck,
  Globe,
  History,
  IdCard,
  Layers,
  LayoutDashboard,
  Link2,
  MapPin,
  Power,
  Users,
} from "lucide-react";
import { AccountSettingsDirectory, type AccountSettingsGroup } from "./account-settings";
import { Breadcrumbs } from "../ui/breadcrumbs";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { AdministrationCommandForm, type AdministrationFormState } from "./administration-command-form";
import { CheckboxField } from "./checkbox-field";
import { DirectoryTable, type DirectoryColumn } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordFacts } from "./record-layout";
import { Link } from "../ui/link";
import { RecordList, RecordRow } from "./record-list";
import { LaunchApprovalSection, type LaunchApprovalPanelProps } from "./launch-approval";
import { DocumentRegister, type DocumentRegisterProps } from "./document-register";
import { SiteSetupDetailsForm, type SiteSetupDetailsDraft, type SiteSetupOnlineBlock } from "./site-setup-details-form";
import { StatusBadge } from "./workspace-panel";
import { Panel } from "./workspace-panel";

export type { SiteSetupOnlineBlock };

/**
 * One part of setting up and launching the site, edited where it lives. Site settings lists every part Launch
 * Studio covers, so each can be changed from here.
 */
export type SiteSetupItem = {
  id: string;
  title: string;
  description: string;
  /** What is set up so far, such as "Published" or "3 invitations sent". */
  summary?: string | undefined;
  action: { label: string; href: string };
};

export type { AdministrationFormState } from "./administration-command-form";
export type { SiteDelivery, SiteSetupDetailsDraft } from "./site-setup-details-form";
/**
 * A site's documents and compliance: the register's records and commands. Site settings supplies the wording.
 */
export type SiteDocumentsProps = Omit<
  DocumentRegisterProps,
  "title" | "description" | "listLabel" | "missingNote" | "emptyDescription" | "formDescription" | "formUnavailable"
>;

/** A learning space at the site, with every value already formatted by the caller. */
export type SiteLearningSpace = {
  id: string;
  name: string;
  kind: string;
  /** "Not specified" when the space has no recorded capacity. */
  capacity: string;
  status: string;
};

export type SiteSettingsDetails = { name: string; kind: string; timezone: string; status: string };

export type SiteSettingsProfile = {
  organization: string;
  /** "Not set" until the address name is chosen. */
  organizationRoute: string;
  siteRoute: string;
  /** No longer shown: the addresses are edited in Location and delivery. */
  address?: string | undefined;
};

/** The sections of site settings, each a page of its own like personal settings. */
export type SiteSettingsSection =
  | "overview"
  | "profile"
  | "location"
  | "rooms"
  | "documents"
  | "approval"
  | "website"
  | "routes"
  | "people"
  | "related"
  | "history"
  | "close";

/** The site profile command changes the name and time zone; the address is part of `setupDetailsForm`. */
export type SiteProfileDraft = { name: string; timezone: string };
export type SiteRouteIdentityDraft = { organizationSlug: string; siteSlug: string };
export type SiteLifecycleDraft = { confirmed: boolean };
/** `capacity` is the typed text; the caller parses and validates it. */
export type SiteLearningSpaceDraft = { name: string; kind: string; capacity: string };

export type SiteSettingsPageProps = {
  frameId?: string;
  /** The section shown; the overview when absent. */
  section?: SiteSettingsSection | undefined;
  /** Where each section lives. Every section is a real link. */
  sectionHref: (section: SiteSettingsSection) => string;
  organizationSettingsHref: string;
  /** The site read. Its loaded details are `details`. */
  site: QueryViewState;
  onRetrySite?: () => void;
  details?: SiteSettingsDetails;
  /** The current workspace may change this site. Otherwise only the general details are shown. */
  canManageSite: boolean;
  /** Route identity, lifecycle, space creation and staff commands need organization-level authority. */
  canManageOrganization: boolean;
  profile: QueryViewState;
  onRetryProfile?: () => void;
  profileFacts?: SiteSettingsProfile;
  /** Present while the profile can be edited (active or draft sites). */
  profileForm?: AdministrationFormState<SiteProfileDraft>;
  /** The profile status that prevents editing, shown when `profileForm` is absent. */
  profileLockedStatus?: string;
  /**
   * The site's setup details: in person or online, address, description and public contact. Launch Studio's
   * form sections render the same form and save through the same command. Present while they can be edited.
   */
  setupDetailsForm?: AdministrationFormState<SiteSetupDetailsDraft>;
  /** Present while the site must stay in person. */
  setupDetailsOnlineBlocked?: SiteSetupOnlineBlock | undefined;
  /**
   * Why rooms can't be added yet: the site teaches only online, or it has no physical address. Rooms are
   * physical; online classes get meeting links when they are scheduled.
   */
  roomsBlocked?: "online" | "address" | undefined;
  /** The site's compliance documents: permits, inspections, insurance and policies. Shown to site managers. */
  compliance?: SiteDocumentsProps | undefined;
  /**
   * Every other part of setting up and launching the site, in Launch Studio's order, each with a link to
   * where it is changed. Without it the page links to Launch Studio only.
   */
  setupItems?: readonly SiteSetupItem[] | undefined;
  /**
   * The site's launch approval. Present when the workspace may see it; the Launch approval section appears
   * only then.
   */
  approval?: LaunchApprovalPanelProps | undefined;
  /** Classes, people and other records connected to the site that the reader may open. Adds a section. */
  related?: ReactNode;
  /** What changed at the site, when and by whom, for people who may read it. Adds a section. */
  history?: ReactNode;
  /** Present when the site belongs to an operation with a website. */
  websiteHref?: string;
  /** Present while the site's address names can be chosen or changed. */
  routeIdentityForm?: AdministrationFormState<SiteRouteIdentityDraft>;
  /** Present for organization administrators. `closed` chooses between closing and reopening. */
  lifecycle?: { closed: boolean; form: AdministrationFormState<SiteLifecycleDraft> };
  spaces: QueryViewState;
  spaceItems: readonly SiteLearningSpace[];
  /** More spaces may exist outside the loaded directory. */
  spacesIncomplete?: boolean;
  onRetrySpaces?: () => void;
  /** The application's classroom device administration, when the workspace may manage devices. */
  deviceAdministration?: ReactNode;
  /** Present while the organization administrator can create spaces here. */
  spaceForm?: AdministrationFormState<SiteLearningSpaceDraft> & {
    kinds: readonly { value: string; label: string }[];
    /** The space the accepted command created. */
    created?: SiteLearningSpace;
  };
  launchStudioHref: string;
  peopleHref: string;
  organizationHref: string;
};

const spaceColumns: DirectoryColumn<SiteLearningSpace>[] = [
  { id: "name", title: "Space", render: (space) => space.name },
  { id: "kind", title: "Type", render: (space) => space.kind },
  { id: "capacity", title: "Capacity", render: (space) => space.capacity },
  { id: "status", title: "Status", render: (space) => <StatusBadge>{space.status}</StatusBadge> },
];

const sectionIcon = "size-5";

function sectionGroups(
  sectionHref: SiteSettingsPageProps["sectionHref"],
  options: {
    manage: boolean;
    organization: boolean;
    website: boolean;
    routes: boolean;
    lifecycle: boolean;
    documents: boolean;
    approval: boolean;
    related: boolean;
    history: boolean;
  },
): AccountSettingsGroup[] {
  const item = (id: SiteSettingsSection, label: string, description: string, icon: ReactNode) => ({
    id,
    label,
    description,
    href: sectionHref(id),
    icon,
  });
  return [
    {
      title: "Site",
      description: "The site and where it teaches.",
      items: [
        item(
          "overview",
          "Overview",
          "The site at a glance and what is left to set up.",
          <LayoutDashboard className={sectionIcon} />,
        ),
        ...(options.manage
          ? [
              item(
                "profile",
                "Profile",
                "Name, time zone, description and public contact.",
                <IdCard className={sectionIcon} />,
              ),
              item(
                "location",
                "Location and delivery",
                "In person, hybrid or online, and the site's addresses.",
                <MapPin className={sectionIcon} />,
              ),
              item("rooms", "Rooms and spaces", "The rooms learning happens in.", <DoorOpen className={sectionIcon} />),
            ]
          : []),
        ...(options.manage && options.documents
          ? [
              item(
                "documents",
                "Documents and compliance",
                "Certificates, inspections, insurance and their expiry.",
                <FileCheck className={sectionIcon} />,
              ),
            ]
          : []),
        ...(options.approval
          ? [
              item(
                "approval",
                "Launch approval",
                "Whether a Becomuna administrator has approved the site to place Classes.",
                <BadgeCheck className={sectionIcon} />,
              ),
            ]
          : []),
      ],
    },
    {
      title: "Presence",
      description: "How people find the site.",
      items: [
        ...(options.manage && options.website
          ? [item("website", "Website and brand", "The site's public website.", <Globe className={sectionIcon} />)]
          : []),
        ...(options.manage && options.routes
          ? [
              item(
                "routes",
                "Site address (URL)",
                "The names in the site's web address.",
                <Link2 className={sectionIcon} />,
              ),
            ]
          : []),
      ],
    },
    {
      title: "Administration",
      description: "People, and opening or closing the site.",
      items: [
        ...(options.manage && options.organization
          ? [item("people", "People and access", "Staff, roles and permissions.", <Users className={sectionIcon} />)]
          : []),
        ...(options.related
          ? [item("related", "Related records", "What is connected to this site.", <Layers className={sectionIcon} />)]
          : []),
        ...(options.history
          ? [item("history", "History", "What changed here, and when.", <History className={sectionIcon} />)]
          : []),
        ...(options.manage && options.lifecycle
          ? [item("close", "Close site", "Close or reopen the site.", <Power className={sectionIcon} />)]
          : []),
      ],
    },
  ];
}

/**
 * A site's settings, arranged like personal settings: a menu of sections beside the section shown. The
 * overview, profile, location and delivery, rooms, documents and compliance, launch approval, website, site
 * address, people and closing the site.
 */
export function SiteSettingsPage({
  frameId,
  section = "overview",
  sectionHref,
  organizationSettingsHref,
  site,
  onRetrySite,
  details,
  canManageSite,
  canManageOrganization,
  profile,
  onRetryProfile,
  profileFacts,
  profileForm,
  profileLockedStatus,
  setupDetailsForm,
  setupDetailsOnlineBlocked,
  roomsBlocked,
  compliance,
  setupItems,
  approval,
  related,
  history,
  websiteHref,
  routeIdentityForm,
  lifecycle,
  spaces,
  spaceItems,
  spacesIncomplete,
  onRetrySpaces,
  deviceAdministration,
  spaceForm,
  launchStudioHref,
  peopleHref,
  organizationHref,
}: SiteSettingsPageProps) {
  const groups = sectionGroups(sectionHref, {
    manage: canManageSite,
    organization: canManageOrganization,
    website: Boolean(websiteHref),
    routes: canManageOrganization,
    lifecycle: Boolean(lifecycle),
    documents: Boolean(compliance),
    approval: Boolean(approval),
    related: Boolean(related),
    history: Boolean(history),
  });
  const available = groups.flatMap((group) => group.items.map((item) => item.id));
  const current: SiteSettingsSection = available.includes(section) ? section : "overview";
  const title = groups.flatMap((group) => group.items).find((item) => item.id === current)?.label ?? "Overview";
  const locationLink = <Link href={sectionHref("location")}>Location and delivery</Link>;
  const profileState = (content: (facts: SiteSettingsProfile) => ReactNode) => (
    <QueryState state={profile} onRetry={onRetryProfile}>
      {profileFacts ? content(profileFacts) : null}
    </QueryState>
  );
  const setupLocked = (
    <Notice tone="info">These details can't be changed while this site is {profileLockedStatus ?? "closed"}.</Notice>
  );

  let content: ReactNode = null;
  if (details) {
    switch (current) {
      case "overview":
        content = (
          <Stack>
            <Panel title="Overview">
              <RecordFacts
                label="Site details"
                columns={2}
                items={[
                  { id: "name", label: "Site name", value: details.name },
                  { id: "kind", label: "Delivery", value: details.kind },
                  { id: "timezone", label: "Time zone", value: details.timezone },
                  { id: "status", label: "Status", value: details.status },
                ]}
              />
            </Panel>
            {canManageSite ? (
              <Panel
                title="Set up and launch"
                description="Everything Launch Studio covers. Change any part here, or work through it in Launch Studio."
              >
                <Stack>
                  {setupItems?.length ? (
                    <RecordList label="Setup">
                      {setupItems.map((item) => (
                        <RecordRow
                          key={item.id}
                          title={item.title}
                          detail={item.description}
                          status={item.summary ? <StatusBadge tone="info">{item.summary}</StatusBadge> : undefined}
                          actions={<Link href={item.action.href}>{item.action.label}</Link>}
                        />
                      ))}
                    </RecordList>
                  ) : null}
                  <Inline>
                    <Button asChild variant="secondary">
                      <a href={launchStudioHref}>Open Launch Studio</a>
                    </Button>
                  </Inline>
                </Stack>
              </Panel>
            ) : (
              <Notice tone="attention">You cannot change this site from your current workspace.</Notice>
            )}
          </Stack>
        );
        break;
      case "related":
        content = <Panel title="Related records">{related}</Panel>;
        break;
      case "history":
        content = <Panel title="History">{history}</Panel>;
        break;
      case "profile":
        content = (
          <Stack>
            <Panel title="Name and time zone">
              {profileState((facts) => (
                <Stack>
                  <RecordFacts
                    label="Organization"
                    columns={2}
                    items={[{ id: "organization", label: "Organization", value: facts.organization }]}
                  />
                  {profileForm ? (
                    <ProfileForm state={profileForm} />
                  ) : (
                    <Notice tone="info">
                      Profile editing is unavailable while this site is {profileLockedStatus}.
                    </Notice>
                  )}
                </Stack>
              ))}
            </Panel>
            <Panel
              title="Description and public contact"
              description="Shared with Launch Studio: saving here updates the same details there."
            >
              {setupDetailsForm ? (
                <SiteSetupDetailsForm
                  state={setupDetailsForm}
                  part="profile"
                  submitLabel="Save profile"
                  locationHref={sectionHref("location")}
                />
              ) : (
                setupLocked
              )}
            </Panel>
          </Stack>
        );
        break;
      case "location":
        content = (
          <Panel title="Location and delivery" description="How the site teaches and where. Shared with Launch Studio.">
            {setupDetailsForm ? (
              <SiteSetupDetailsForm
                state={setupDetailsForm}
                part="location"
                submitLabel="Save location and delivery"
                onlineBlocked={setupDetailsOnlineBlocked}
              />
            ) : (
              setupLocked
            )}
          </Panel>
        );
        break;
      case "rooms":
        content = (
          <Stack>
            <Panel
              title="Rooms and spaces"
              description="The rooms learning happens in. Classes and sessions are assigned to them when they are scheduled."
            >
              <Stack>
                {roomsBlocked === "online" ? (
                  <Notice tone="info">
                    This site teaches online, so it has no rooms. Online classes get a meeting link when they are
                    scheduled. To add rooms, make the site in person or hybrid in {locationLink}.
                  </Notice>
                ) : roomsBlocked === "address" ? (
                  <Notice tone="attention">
                    Add the site's physical address in {locationLink} before adding rooms.
                  </Notice>
                ) : null}
                {spacesIncomplete ? (
                  <Notice tone="attention">Additional spaces may exist outside the loaded directory.</Notice>
                ) : null}
                <DirectoryTable
                  label="Rooms and spaces"
                  caption="Rooms and spaces at this site."
                  rows={spaceItems}
                  columns={spaceColumns}
                  rowKey={(space) => space.id}
                  state={spaces}
                  onRetry={onRetrySpaces}
                  empty={
                    <EmptyState
                      title={spacesIncomplete ? "No spaces in the loaded portion" : "No rooms yet"}
                      kind="records"
                    />
                  }
                />
              </Stack>
            </Panel>
            {deviceAdministration}
            {spaceForm && !roomsBlocked ? (
              <Panel title="Add a room">
                <SpaceForm state={spaceForm} />
              </Panel>
            ) : null}
            {!canManageOrganization ? (
              <Notice tone="attention">Adding rooms requires an organization administrator.</Notice>
            ) : null}
          </Stack>
        );
        break;
      case "documents":
        content = compliance ? (
          <DocumentRegister
            title="Documents and compliance"
            description="Certificates, inspections, insurance and policies the site keeps. You are reminded before each one expires."
            listLabel="Site documents"
            missingNote="Sites like this one usually keep these. Requirements vary by city, state and program, so check with your local authorities."
            emptyDescription="Record the site's certificate of occupancy, inspections and insurance to track their expiry."
            formUnavailable="Recording documents requires permission to manage this site."
            state={compliance.state}
            onRetry={compliance.onRetry}
            summary={compliance.summary}
            documents={compliance.documents}
            missing={compliance.missing}
            form={compliance.form}
            accept={compliance.accept}
            fileDescription={compliance.fileDescription}
            onOpenFile={compliance.onOpenFile}
            openingFileId={compliance.openingFileId}
            onEdit={compliance.onEdit}
            onRecordMissing={compliance.onRecordMissing}
            onArchive={compliance.onArchive}
            archivingId={compliance.archivingId}
          />
        ) : null;
        break;
      case "approval":
        content = approval ? <LaunchApprovalSection title="Launch approval" approval={approval} /> : null;
        break;
      case "website":
        content = (
          <Panel title="Website and brand" description="The site's public website, its pages and its brand.">
            {websiteHref ? (
              <Inline>
                <Button asChild variant="secondary">
                  <a href={websiteHref}>Manage website and brand</a>
                </Button>
              </Inline>
            ) : null}
          </Panel>
        );
        break;
      case "routes":
        content = (
          <Panel
            title="Site address (URL)"
            description="The names in the address of this site's Becomuna pages. This is not your website domain. After a change, links with the old names still work. The organization name is part of the address of every site in the organization."
          >
            {profileState((facts) => (
              <Stack>
                <RecordFacts
                  label="Current address"
                  columns={2}
                  items={[
                    { id: "organizationSlug", label: "Organization name", value: facts.organizationRoute },
                    { id: "siteSlug", label: "Site name", value: facts.siteRoute },
                  ]}
                />
                {routeIdentityForm ? <RouteIdentityForm state={routeIdentityForm} /> : null}
              </Stack>
            ))}
          </Panel>
        );
        break;
      case "people":
        content = (
          <Panel title="People and access" description="Staff, their roles and what they may do here.">
            <Inline>
              <Button asChild variant="secondary">
                <a href={peopleHref}>Manage staff and permissions</a>
              </Button>
              <Button asChild variant="secondary">
                <a href={organizationHref}>Manage organization and operations</a>
              </Button>
            </Inline>
          </Panel>
        );
        break;
      case "close":
        content = lifecycle ? (
          <Panel
            title={lifecycle.closed ? "Reopen site" : "Close site"}
            description="Closing requires no active staff or open learning. Existing records are retained."
          >
            <LifecycleForm closed={lifecycle.closed} state={lifecycle.form} />
          </Panel>
        ) : null;
        break;
    }
  }

  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Site settings"
        subtitle={details?.name || "Manage your learning site"}
        breadcrumbs={
          <Breadcrumbs
            items={[
              { id: "organization", label: "Organization settings", href: organizationSettingsHref },
              { id: "site", label: "Site settings", href: sectionHref("overview") },
              ...(current === "overview" ? [] : [{ id: current, label: title, current: true }]),
            ]}
          />
        }
      />
      <QueryState state={site} onRetry={onRetrySite}>
        {details ? (
          <AccountSettingsDirectory groups={groups} currentId={current} emptyMessage="No settings available.">
            {content}
          </AccountSettingsDirectory>
        ) : null}
      </QueryState>
    </PageFrame>
  );
}

function ProfileForm({ state }: { state: AdministrationFormState<SiteProfileDraft> }) {
  const id = useId();
  const pending = state.command.kind === "pending";
  const { draft, onDraftChange } = state;
  return (
    <AdministrationCommandForm
      label="Site profile"
      state={state}
      submitLabel="Save site profile"
      fields={[
        { key: "name", label: "Site display name", id: id + "name" },
        { key: "timezone", label: "IANA time zone", id: id + "timezone" },
      ]}
    >
      {(error) => (
        <>
          <Field label="Site display name" required error={error("name")}>
            <Input
              id={id + "name"}
              required
              disabled={pending}
              value={draft.name}
              onChange={(event) => onDraftChange({ ...draft, name: event.target.value })}
            />
          </Field>
          <Field label="IANA time zone" required error={error("timezone")}>
            <Input
              id={id + "timezone"}
              required
              disabled={pending}
              value={draft.timezone}
              onChange={(event) => onDraftChange({ ...draft, timezone: event.target.value })}
            />
          </Field>
        </>
      )}
    </AdministrationCommandForm>
  );
}

function RouteIdentityForm({ state }: { state: AdministrationFormState<SiteRouteIdentityDraft> }) {
  const id = useId();
  const pending = state.command.kind === "pending";
  const { draft, onDraftChange } = state;
  return (
    <AdministrationCommandForm
      label="Site address"
      state={state}
      submitLabel="Save site address"
      fields={[
        { key: "organizationSlug", label: "Organization name in the address", id: id + "organization" },
        { key: "siteSlug", label: "Site name in the address", id: id + "site" },
      ]}
    >
      {(error) => (
        <>
          <Field label="Organization name in the address" required error={error("organizationSlug")}>
            <Input
              id={id + "organization"}
              required
              disabled={pending}
              value={draft.organizationSlug}
              onChange={(event) => onDraftChange({ ...draft, organizationSlug: event.target.value })}
            />
          </Field>
          <Field label="Site name in the address" required error={error("siteSlug")}>
            <Input
              id={id + "site"}
              required
              disabled={pending}
              value={draft.siteSlug}
              onChange={(event) => onDraftChange({ ...draft, siteSlug: event.target.value })}
            />
          </Field>
        </>
      )}
    </AdministrationCommandForm>
  );
}

function LifecycleForm({ closed, state }: { closed: boolean; state: AdministrationFormState<SiteLifecycleDraft> }) {
  const id = useId();
  const label = closed ? "Confirm reopening this site" : "Confirm closing this site";
  return (
    <AdministrationCommandForm
      label="Open or close this site"
      state={state}
      submitLabel={closed ? "Reopen site" : "Close site"}
      destructive={!closed}
      fields={[{ key: "confirmed", label, id: id + "confirm" }]}
    >
      {(error) => (
        <CheckboxField
          id={id + "confirm"}
          label={label}
          error={error("confirmed")}
          checked={state.draft.confirmed}
          disabled={state.command.kind === "pending"}
          onChange={(event) => state.onDraftChange({ confirmed: event.target.checked })}
        />
      )}
    </AdministrationCommandForm>
  );
}

function SpaceForm({ state }: { state: NonNullable<SiteSettingsPageProps["spaceForm"]> }) {
  const id = useId();
  const pending = state.command.kind === "pending";
  const { draft, onDraftChange, created } = state;
  return (
    <AdministrationCommandForm
      label="Create learning space"
      state={state}
      submitLabel="Create space"
      fields={[
        { key: "name", label: "Space name", id: id + "name" },
        { key: "kind", label: "Space type", id: id + "kind" },
        { key: "capacity", label: "Capacity", id: id + "capacity" },
      ]}
      result={
        created ? (
          <RecordFacts
            label="Created learning space"
            columns={2}
            items={[
              { id: "name", label: "Name", value: created.name },
              { id: "kind", label: "Type", value: created.kind },
              { id: "status", label: "Status", value: created.status },
              { id: "capacity", label: "Capacity", value: created.capacity },
            ]}
          />
        ) : undefined
      }
    >
      {(error) => (
        <>
          <Field label="Space name" required error={error("name")}>
            <Input
              id={id + "name"}
              required
              disabled={pending}
              value={draft.name}
              onChange={(event) => onDraftChange({ ...draft, name: event.target.value })}
            />
          </Field>
          <Field label="Space type" required error={error("kind")}>
            <Select
              id={id + "kind"}
              required
              disabled={pending}
              value={draft.kind}
              onChange={(event) => onDraftChange({ ...draft, kind: event.target.value })}
            >
              <option value="">Select an option</option>
              {state.kinds.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Capacity" error={error("capacity")}>
            <Input
              id={id + "capacity"}
              type="number"
              disabled={pending}
              value={draft.capacity}
              onChange={(event) => onDraftChange({ ...draft, capacity: event.target.value })}
            />
          </Field>
        </>
      )}
    </AdministrationCommandForm>
  );
}
