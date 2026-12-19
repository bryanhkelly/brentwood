import { useId, type ReactNode } from "react";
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
export type { SiteSetupDetailsDraft } from "./site-setup-details-form";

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
  /** "Unclaimed" when the route name has not been claimed. */
  organizationRoute: string;
  siteRoute: string;
  /** "Not specified" when no address is recorded. */
  address: string;
};

/** The site profile command changes the name and time zone; the address is part of `setupDetailsForm`. */
export type SiteProfileDraft = { name: string; timezone: string };
export type SiteRouteIdentityDraft = { organizationSlug: string; siteSlug: string };
export type SiteLifecycleDraft = { confirmed: boolean };
/** `capacity` is the typed text; the caller parses and validates it. */
export type SiteLearningSpaceDraft = { name: string; kind: string; capacity: string };

export type SiteSettingsPageProps = {
  frameId?: string;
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
   * Every other part of setting up and launching the site, in Launch Studio's order, each with a link to
   * where it is changed. Without it the page links to Launch Studio only.
   */
  setupItems?: readonly SiteSetupItem[] | undefined;
  /** Present when the site belongs to an operation with a website. */
  websiteHref?: string;
  /** Present while the site's route names can be claimed. */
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
  { id: "status", title: "Status", render: (space) => space.status },
];

/** A site's settings: general details, profile, route identity, lifecycle, spaces and related tools. */
export function SiteSettingsPage({
  frameId,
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
  setupItems,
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
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Site settings"
        subtitle={details?.name || "Manage your learning site"}
        breadcrumbs={
          <Breadcrumbs
            items={[
              { id: "organization", label: "Organization settings", href: organizationSettingsHref },
              { id: "site", label: "Site settings", current: true },
            ]}
          />
        }
      />
      <QueryState state={site} onRetry={onRetrySite}>
        {details ? (
          <Stack>
            <Panel title="General">
              <RecordFacts
                label="Site details"
                columns={2}
                items={[
                  { id: "name", label: "Site name", value: details.name },
                  { id: "kind", label: "Site type", value: details.kind },
                  { id: "timezone", label: "Time zone", value: details.timezone },
                  { id: "status", label: "Status", value: details.status },
                ]}
              />
              {canManageSite ? (
                <QueryState state={profile} onRetry={onRetryProfile}>
                  {profileFacts ? (
                    <Stack>
                      <RecordFacts
                        label="Institution and routes"
                        columns={2}
                        items={[
                          { id: "organization", label: "Organization", value: profileFacts.organization },
                          {
                            id: "organizationSlug",
                            label: "Organization route",
                            value: profileFacts.organizationRoute,
                          },
                          { id: "siteSlug", label: "Site route", value: profileFacts.siteRoute },
                          { id: "address", label: "Address", value: profileFacts.address },
                        ]}
                      />
                      {profileForm ? (
                        <ProfileForm state={profileForm} />
                      ) : (
                        <Notice tone="info">
                          Profile editing is unavailable while this site is {profileLockedStatus}.
                        </Notice>
                      )}
                    </Stack>
                  ) : null}
                </QueryState>
              ) : null}
            </Panel>
            {canManageSite ? (
              <>
                {setupDetailsForm ? (
                  <Panel
                    title="Site details"
                    description="Shared with Launch Studio: saving here updates the same details there."
                  >
                    <SiteSetupDetailsForm state={setupDetailsForm} onlineBlocked={setupDetailsOnlineBlocked} />
                  </Panel>
                ) : null}
                {websiteHref ? (
                  <Panel title="Brand and website">
                    <Button asChild variant="secondary">
                      <a href={websiteHref}>Manage website and brand</a>
                    </Button>
                  </Panel>
                ) : null}
                {routeIdentityForm ? (
                  <Panel
                    title="Site URL identity"
                    description="Claim stable route names, not DNS domains. Existing route names cannot be renamed here."
                  >
                    <RouteIdentityForm state={routeIdentityForm} />
                  </Panel>
                ) : null}
                {lifecycle ? (
                  <Panel
                    title="Site lifecycle"
                    description="Closing requires no active staff or open learning. Existing records are retained."
                  >
                    <LifecycleForm closed={lifecycle.closed} state={lifecycle.form} />
                  </Panel>
                ) : null}
                <Panel title="Learning spaces">
                  <Stack>
                    {spacesIncomplete ? (
                      <Notice tone="attention">Additional spaces may exist outside the loaded directory.</Notice>
                    ) : null}
                    <DirectoryTable
                      label="Learning spaces"
                      caption="Persisted spaces at this site."
                      rows={spaceItems}
                      columns={spaceColumns}
                      rowKey={(space) => space.id}
                      state={spaces}
                      onRetry={onRetrySpaces}
                      empty={
                        <EmptyState
                          title={spacesIncomplete ? "No spaces in the loaded portion" : "No learning spaces"}
                          kind="records"
                        />
                      }
                    />
                  </Stack>
                </Panel>
                {deviceAdministration}
                {spaceForm ? (
                  <Panel title="Create learning space">
                    <SpaceForm state={spaceForm} />
                  </Panel>
                ) : null}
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
                {canManageOrganization ? (
                  <Panel title="People and access">
                    <Button asChild variant="secondary">
                      <a href={peopleHref}>Manage staff and permissions</a>
                    </Button>
                    <Button asChild variant="secondary">
                      <a href={organizationHref}>Manage organization and operations</a>
                    </Button>
                  </Panel>
                ) : (
                  <Notice tone="attention">
                    Organization-level route identity, facilities, lifecycle and staff commands require an organization
                    administrator.
                  </Notice>
                )}
              </>
            ) : (
              <Notice tone="attention">Your current workspace does not authorize site changes.</Notice>
            )}
          </Stack>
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
      label="Site URL identity"
      state={state}
      submitLabel="Claim route identity"
      fields={[
        { key: "organizationSlug", label: "Organization route name", id: id + "organization" },
        { key: "siteSlug", label: "Site route name", id: id + "site" },
      ]}
    >
      {(error) => (
        <>
          <Field label="Organization route name" required error={error("organizationSlug")}>
            <Input
              id={id + "organization"}
              required
              disabled={pending}
              value={draft.organizationSlug}
              onChange={(event) => onDraftChange({ ...draft, organizationSlug: event.target.value })}
            />
          </Field>
          <Field label="Site route name" required error={error("siteSlug")}>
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
      label="Site lifecycle"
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
