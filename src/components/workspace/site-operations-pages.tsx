import { useId, type ReactNode } from "react";
import { Breadcrumbs } from "../ui/breadcrumbs";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack, Surface } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { DirectoryTable, type DirectoryColumn } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { OperationFormPanel, type OperationFormState } from "./operation-command-form";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordFacts } from "./record-layout";
import { StatusBadge, Panel } from "./workspace-panel";

/** Keys of the other presentation, absent from this one. */
type Absent<T> = { [K in keyof T]?: never };

function OperationsFrame({
  title,
  subtitle,
  frameId,
  children,
}: PageFrameOptions & { title: string; subtitle: string; children: ReactNode }) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title={title} subtitle={subtitle} />
      <Surface tone="panel" padding="standard">
        <Stack gap="relaxed">{children}</Stack>
      </Surface>
    </PageFrame>
  );
}

type FieldTripStubProps = {
  site: string;
  destination: string;
  approved: boolean;
  consent: string;
  onApprove: () => void;
};

/** One field trip in the operational list, with every value already formatted by the caller. */
export type FieldTripRow = {
  id: string;
  title: string;
  destination: string;
  state: string;
  /** When the trip runs, already formatted. */
  window: string;
  invited: string;
  confirmed: string;
};

/** Attendance a staff member may record for a participant. */
export type FieldTripAttendance = "present" | "absent" | "excused";

/** One participant on the selected trip. */
export type FieldTripParticipant = {
  id: string;
  name: string;
  state: string;
  /** Guardian may sign or decline this participant's permission. */
  canDecide?: boolean;
  /** Staff may record this participant's attendance. */
  canRecordAttendance?: boolean;
};

/** The selected trip, with permission text and the authorized participant list. */
export type FieldTripDetail = {
  id: string;
  title: string;
  destination: string;
  state: string;
  window: string;
  permissionText: string;
  participants: readonly FieldTripParticipant[];
  canAuthorize?: boolean;
  canComplete?: boolean;
};

/** A proposed trip as typed. Times are local `datetime-local` values. */
export type FieldTripProposalDraft = {
  title: string;
  destination: string;
  startsAt: string;
  endsAt: string;
  permissionText: string;
  permissionVersion: string;
};

/** An enrollment invited onto the selected trip. The enrollment choice is usually the application's search control. */
export type FieldTripInviteDraft = {
  enrollmentId: string;
};

/** An operation's field trips: list, selected trip, staff commands and guardian permission. */
export type FieldTripsWorkspace = {
  trips: QueryViewState;
  items: readonly FieldTripRow[];
  onRetry?: () => void;
  selectedId?: string;
  onSelect: (id: string) => void;
  selected?: FieldTripDetail;
  selectedQuery?: QueryViewState;
  onRetrySelected?: () => void;
  command: PageCommandState;
  proposeForm?: OperationFormState<FieldTripProposalDraft>;
  inviteForm?: OperationFormState<FieldTripInviteDraft>;
  /** Enrollments that may be invited, by name. Without them the field takes an enrollment identifier. */
  inviteOptions?: readonly { value: string; label: string }[];
  onAuthorize?: (id: string) => void;
  onRecordAttendance?: (participantId: string, attendance: FieldTripAttendance) => void;
  onComplete?: (id: string) => void;
  onSignPermission?: (participantId: string) => void;
  onDeclinePermission?: (participantId: string) => void;
};

export type FieldTripsPageProps = PageFrameOptions &
  ((FieldTripStubProps & { workspace?: never }) | (Absent<FieldTripStubProps> & { workspace: FieldTripsWorkspace }));

const fieldTripAttendanceLabels: Record<FieldTripAttendance, string> = {
  present: "Present",
  absent: "Absent",
  excused: "Excused",
};

function FieldTripsWorkspacePage({ workspace, frameId }: PageFrameOptions & { workspace: FieldTripsWorkspace }) {
  const pending = workspace.command.kind === "pending";
  const selected = workspace.selected;
  const columns: DirectoryColumn<FieldTripRow>[] = [
    { id: "title", title: "Trip", render: (trip) => trip.title },
    { id: "destination", title: "Destination", render: (trip) => trip.destination },
    { id: "state", title: "Status", render: (trip) => <StatusBadge>{trip.state}</StatusBadge> },
    { id: "window", title: "When", render: (trip) => trip.window },
    { id: "invited", title: "Invited", render: (trip) => trip.invited },
    { id: "confirmed", title: "Confirmed", render: (trip) => trip.confirmed },
    {
      id: "open",
      title: "Open",
      render: (trip) => (
        <Button variant="outline" onClick={() => workspace.onSelect(trip.id)} aria-label={"Open " + trip.title}>
          Open
        </Button>
      ),
    },
  ];
  const participantColumns: DirectoryColumn<FieldTripParticipant>[] = [
    { id: "name", title: "Participant", render: (participant) => participant.name },
    { id: "state", title: "Status", render: (participant) => <StatusBadge>{participant.state}</StatusBadge> },
    {
      id: "actions",
      title: "Actions",
      render: (participant) => (
        <Inline>
          {participant.canDecide && workspace.onSignPermission ? (
            <Button
              disabled={pending}
              onClick={() => workspace.onSignPermission?.(participant.id)}
              aria-label={"Sign permission for " + participant.name}
            >
              Sign permission
            </Button>
          ) : null}
          {participant.canDecide && workspace.onDeclinePermission ? (
            <Button
              variant="outline"
              disabled={pending}
              onClick={() => workspace.onDeclinePermission?.(participant.id)}
              aria-label={"Decline permission for " + participant.name}
            >
              Decline permission
            </Button>
          ) : null}
          {participant.canRecordAttendance && workspace.onRecordAttendance
            ? (["present", "absent", "excused"] as const).map((attendance) => (
                <Button
                  key={attendance}
                  variant="secondary"
                  disabled={pending}
                  onClick={() => workspace.onRecordAttendance?.(participant.id, attendance)}
                  aria-label={fieldTripAttendanceLabels[attendance] + " " + participant.name}
                >
                  {fieldTripAttendanceLabels[attendance]}
                </Button>
              ))
            : null}
        </Inline>
      ),
    },
  ];
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Field trips" subtitle="Plan trips, ask for permission and record who took part." />
      <Stack>
        <PageCommandNotice state={workspace.command} />
        <Panel title="Trips">
          <DirectoryTable
            label="Field trips"
            caption="Field trips at this site."
            rows={workspace.items}
            columns={columns}
            rowKey={(trip) => trip.id}
            state={workspace.trips}
            onRetry={workspace.onRetry}
            currentKey={workspace.selectedId}
            empty={<EmptyState title="No field trips yet" kind="records" />}
          />
        </Panel>
        {workspace.selectedId || selected || workspace.selectedQuery ? (
          <Panel title={selected?.title ?? "Selected trip"}>
            <QueryState
              state={workspace.selectedQuery ?? { kind: "ready", isEmpty: !selected }}
              onRetry={workspace.onRetrySelected}
              empty={
                <EmptyState
                  title="Select a field trip"
                  description="Open a trip to review permission and participants."
                />
              }
            >
              {selected ? (
                <Stack>
                  <RecordFacts
                    label="Selected field trip"
                    items={[
                      { label: "Destination", value: selected.destination },
                      { label: "Status", value: <StatusBadge>{selected.state}</StatusBadge> },
                      { label: "When", value: selected.window },
                      { label: "Permission", value: selected.permissionText },
                    ]}
                  />
                  <DirectoryTable
                    label="Participants"
                    caption="Invited learners and their permission."
                    rows={selected.participants}
                    columns={participantColumns}
                    rowKey={(participant) => participant.id}
                    empty={<EmptyState title="No participants yet" kind="records" />}
                  />
                  <Inline>
                    {selected.canAuthorize && workspace.onAuthorize ? (
                      <Button disabled={pending} onClick={() => workspace.onAuthorize?.(selected.id)}>
                        Authorize trip
                      </Button>
                    ) : null}
                    {selected.canComplete && workspace.onComplete ? (
                      <Button variant="outline" disabled={pending} onClick={() => workspace.onComplete?.(selected.id)}>
                        Complete trip
                      </Button>
                    ) : null}
                  </Inline>
                </Stack>
              ) : null}
            </QueryState>
          </Panel>
        ) : (
          <Notice>Select a field trip to review permission, participants and actions.</Notice>
        )}
        <OperationFormPanel
          title="Propose a field trip"
          description="A proposed trip stays planned until it is authorized. Permission text is shown to guardians."
          state={workspace.proposeForm}
          fields={[
            { key: "title", label: "Title", required: true },
            { key: "destination", label: "Destination", required: true },
            { key: "startsAt", label: "Starts at", kind: "datetime-local", required: true },
            { key: "endsAt", label: "Ends at", kind: "datetime-local", required: true },
            { key: "permissionText", label: "Permission text", kind: "textarea", required: true },
            { key: "permissionVersion", label: "Permission version", required: true },
          ]}
          submitLabel="Propose trip"
        />
        {selected ? (
          <OperationFormPanel
            title="Invite a learner"
            description="A guardian must sign permission before the learner can go."
            state={workspace.inviteForm}
            fields={[
              {
                key: "enrollmentId",
                label: "Enrollment",
                required: true,
                ...(workspace.inviteOptions ? { kind: "select" as const, options: workspace.inviteOptions } : {}),
              },
            ]}
            submitLabel="Invite a learner"
          />
        ) : null}
      </Stack>
    </PageFrame>
  );
}

/**
 * Field trips. With `workspace`, the operation's trips with proposal, authorization, invitation,
 * attendance, completion and guardian permission; otherwise one site's proposed trip.
 */
export function FieldTripsPage(props: FieldTripsPageProps) {
  if (props.workspace) return <FieldTripsWorkspacePage workspace={props.workspace} frameId={props.frameId} />;
  const { site, destination, approved, consent, onApprove, frameId } = props;
  return (
    <OperationsFrame title="Field trips" subtitle={site} frameId={frameId}>
      <RecordFacts
        label="Proposed field trip"
        items={[
          { label: "Destination", value: destination },
          { label: "Approval", value: approved ? "Approved" : "Awaiting review" },
          { label: "Guardian consent", value: consent },
        ]}
      />
      <Button disabled={approved} onClick={onApprove}>
        Approve proposed trip
      </Button>
      <Notice>Each learner still needs their own permission.</Notice>
    </OperationsFrame>
  );
}

type SchoolYearStubProps = {
  site: string;
  year: string;
  firstDay: string;
  lastDay: string;
  confirmed: boolean;
  onConfirm: () => void;
  onEdit?: () => void;
};

/** One academic year in the studio list, with every value already formatted by the caller. */
export type SchoolYearStudioRow = {
  id: string;
  name: string;
  dates: string;
  state: string;
  termCount: string;
  gradingPeriodCount: string;
  /** Activate is offered for a draft or ready year. */
  canActivate?: boolean;
};

/** Academic years for an operation: list, activate and command state. */
export type SchoolYearStudio = {
  years: QueryViewState;
  items: readonly SchoolYearStudioRow[];
  onRetry?: () => void;
  onActivate: (id: string) => void;
  command: PageCommandState;
  /** Year, term and grading-period commands supplied by the caller. */
  commands?: ReactNode;
};

export type SchoolYearSetupPageProps = PageFrameOptions &
  ((SchoolYearStubProps & { studio?: never }) | (Absent<SchoolYearStubProps> & { studio: SchoolYearStudio }));

function SchoolYearStudioPage({ studio, frameId }: PageFrameOptions & { studio: SchoolYearStudio }) {
  const pending = studio.command.kind === "pending";
  const columns: DirectoryColumn<SchoolYearStudioRow>[] = [
    { id: "name", title: "Year", render: (year) => year.name },
    { id: "dates", title: "Dates", render: (year) => year.dates },
    { id: "state", title: "Status", render: (year) => <StatusBadge>{year.state}</StatusBadge> },
    { id: "terms", title: "Terms", render: (year) => year.termCount },
    { id: "periods", title: "Grading periods", render: (year) => year.gradingPeriodCount },
    {
      id: "actions",
      title: "Actions",
      render: (year) =>
        year.canActivate ? (
          <Button disabled={pending} onClick={() => studio.onActivate(year.id)} aria-label={"Activate " + year.name}>
            Activate
          </Button>
        ) : null,
    },
  ];
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="School years" subtitle="Academic years, terms and grading periods at this site." />
      <Stack>
        <PageCommandNotice state={studio.command} />
        {studio.commands}
        <Panel title="Years">
          <DirectoryTable
            label="School years"
            caption="Academic years at this site."
            rows={studio.items}
            columns={columns}
            rowKey={(year) => year.id}
            state={studio.years}
            onRetry={studio.onRetry}
            empty={<EmptyState title="No school years yet" kind="records" />}
          />
        </Panel>
      </Stack>
    </PageFrame>
  );
}

/**
 * School-year setup. With `studio`, the operation's academic years with activation; otherwise one
 * site's calendar draft.
 */
export function SchoolYearSetupPage(props: SchoolYearSetupPageProps) {
  if (props.studio) return <SchoolYearStudioPage studio={props.studio} frameId={props.frameId} />;
  const { site, year, firstDay, lastDay, confirmed, onConfirm, onEdit, frameId } = props;
  return (
    <OperationsFrame title={onEdit ? "Academic year" : "School-year setup"} subtitle={site} frameId={frameId}>
      <RecordFacts
        label="Academic calendar draft"
        items={[
          { label: "School year", value: year },
          { label: "First day", value: firstDay },
          { label: "Last day", value: lastDay },
          { label: "Status", value: confirmed ? "Confirmed" : "Draft" },
        ]}
      />
      {confirmed && onEdit ? (
        <Button variant="outline" onClick={onEdit}>
          Edit academic year dates
        </Button>
      ) : (
        <Button disabled={confirmed} onClick={onConfirm}>
          {onEdit ? "Set up academic year" : "Confirm calendar draft"}
        </Button>
      )}
    </OperationsFrame>
  );
}

type ManagedGoLinkSiteProps = {
  site: string;
  alias: string;
  published: boolean;
  active: boolean;
  onToggle: () => void;
  onOpen: () => void;
};

/** A lifecycle change a managed Go Link currently allows. */
export type ManagedGoLinkAction = "pause" | "resume" | "revoke";

/** One managed Go Link, with every value already formatted by the caller. */
export type ManagedGoLinkRow = {
  id: string;
  title: string;
  code: string;
  /** The link's public address, such as `/go/<code>`. */
  href: string;
  /** What the link opens. `href` is present when the person may open that record. */
  target: { label: string; href?: string };
  /** The link's state label, such as Active, Paused or Revoked. */
  state: string;
  /** When the link opens, such as "Jan 4, 2027 · 9:00 AM to no end". */
  window: string;
  /** The changes the link's current state allows, in display order. */
  actions: readonly ManagedGoLinkAction[];
};

/** An organization's managed Go Links: search, lifecycle changes and the application's create form. */
export type ManagedGoLinksDirectory = {
  organizationSettingsHref: string;
  /** The workspace may manage this organization's Go Links. Otherwise only an access notice is shown. */
  canManage: boolean;
  query: string;
  onQueryChange: (query: string) => void;
  links: QueryViewState;
  items: readonly ManagedGoLinkRow[];
  onRetry?: () => void;
  /** More links exist than are shown. */
  incomplete?: boolean;
  onAction: (id: string, action: ManagedGoLinkAction) => void;
  /** The last pause, resume or revoke. Every action is disabled while it is pending. */
  command: PageCommandState;
  /** Present while the workspace may create links. Site and class choices are usually the application's search controls. */
  createForm?: OperationFormState<ManagedGoLinkDraft>;
};

/** A new Go Link as typed. `kind` is `site` or `class`; times are local `datetime-local` values. */
export type ManagedGoLinkDraft = {
  code: string;
  title: string;
  kind: string;
  siteId: string;
  classId: string;
  startsAt: string;
  expiresAt: string;
};

export type ManagedGoLinksPageProps = PageFrameOptions &
  (
    | (ManagedGoLinkSiteProps & { directory?: never })
    | (Absent<ManagedGoLinkSiteProps> & { directory: ManagedGoLinksDirectory })
  );

const goLinkActionLabels: Record<ManagedGoLinkAction, string> = {
  pause: "Pause",
  resume: "Resume",
  revoke: "Revoke",
};

function ManagedGoLinkDirectory({ directory, frameId }: PageFrameOptions & { directory: ManagedGoLinksDirectory }) {
  const searchId = useId();
  const pending = directory.command.kind === "pending";
  const columns: DirectoryColumn<ManagedGoLinkRow>[] = [
    {
      id: "code",
      title: "Link",
      render: (link) => (
        <Stack gap="none">
          <Typography>{link.title}</Typography>
          <Link href={link.href}>{link.href}</Link>
        </Stack>
      ),
    },
    {
      id: "target",
      title: "Opens",
      render: (link) =>
        link.target.href ? <Link href={link.target.href}>{link.target.label}</Link> : link.target.label,
    },
    { id: "state", title: "Status", render: (link) => <StatusBadge>{link.state}</StatusBadge> },
    { id: "window", title: "Open", render: (link) => link.window },
    {
      id: "actions",
      title: "Actions",
      render: (link) => (
        <Inline>
          {link.actions.map((action) => (
            <Button
              key={action}
              variant={action === "revoke" ? "destructive" : "secondary"}
              disabled={pending}
              onClick={() => directory.onAction(link.id, action)}
              aria-label={goLinkActionLabels[action] + " " + link.title}
            >
              {goLinkActionLabels[action]}
            </Button>
          ))}
        </Inline>
      ),
    },
  ];
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Go Links"
        subtitle="Short links that open a site or a class registration."
        breadcrumbs={
          <Breadcrumbs
            items={[
              { id: "organization", label: "Organization settings", href: directory.organizationSettingsHref },
              { id: "go-links", label: "Go Links", current: true },
            ]}
          />
        }
      />
      {directory.canManage ? (
        <Stack>
          <Panel title="Links">
            <Field label="Search by code or title">
              <Input
                id={searchId}
                type="search"
                value={directory.query}
                onChange={(event) => directory.onQueryChange(event.target.value)}
              />
            </Field>
            <PageCommandNotice state={directory.command} />
            {directory.incomplete ? (
              <Notice tone="attention">More links exist than are shown. Search to narrow the list.</Notice>
            ) : null}
            <DirectoryTable
              label="Go Links"
              caption="Managed Go Links for this organization."
              rows={directory.items}
              columns={columns}
              rowKey={(link) => link.id}
              state={directory.links}
              onRetry={directory.onRetry}
              empty={
                <EmptyState
                  title={directory.query.trim() ? "No matching Go Links" : "No Go Links yet"}
                  kind="records"
                />
              }
            />
          </Panel>
          <OperationFormPanel
            title="Create a Go Link"
            description="A Go Link opens exactly one site or one class. The code becomes part of the address and cannot be changed later."
            state={directory.createForm}
            fields={[
              { key: "code", label: "Code", required: true },
              { key: "title", label: "Title", required: true },
              {
                key: "kind",
                label: "Opens",
                kind: "select",
                required: true,
                options: [
                  { value: "site", label: "A site" },
                  { value: "class", label: "A class" },
                ],
              },
              { key: "siteId", label: "Site (when it opens a site)" },
              { key: "classId", label: "Class (when it opens a class)" },
              { key: "startsAt", label: "Opens from", kind: "datetime-local", required: true },
              { key: "expiresAt", label: "Closes at (optional)", kind: "datetime-local" },
            ]}
            submitLabel="Create Go Link"
          />
        </Stack>
      ) : (
        <Notice tone="info">
          Managing Go Links needs organization management access in this organization&apos;s workspace.
        </Notice>
      )}
    </PageFrame>
  );
}

/**
 * Managed Go Links. With `directory`, an organization's links with search, pause, resume, revoke and the
 * application's create form; otherwise one site's website link.
 */
export function ManagedGoLinksPage(props: ManagedGoLinksPageProps) {
  if (props.directory) return <ManagedGoLinkDirectory directory={props.directory} frameId={props.frameId} />;
  const { site, alias, published, active, onToggle, onOpen, frameId } = props;
  return (
    <OperationsFrame title="Managed Go Links" subtitle={site} frameId={frameId}>
      <RecordFacts
        label="Site website link"
        items={[
          { label: "Alias", value: alias },
          { label: "Destination", value: published ? "Published site website" : "Not published" },
          { label: "Status", value: published && active ? "Active" : "Inactive" },
        ]}
      />
      <Button disabled={!published} onClick={onToggle}>
        {active ? "Deactivate link" : "Activate link"}
      </Button>
      <Button variant="outline" disabled={!published || !active} onClick={onOpen}>
        Open local destination
      </Button>
    </OperationsFrame>
  );
}

type EnrichmentStubProps = {
  site: string;
  season: string;
  offering: string;
  reviewed: boolean;
  onReview: () => void;
};

/** One enrichment class in the catalog, with every value already formatted by the caller. */
export type EnrichmentCatalogRow = {
  id: string;
  programTitle: string;
  blueprint: string;
  deployment: string;
  classTitle: string;
  registrationOpen: string;
  /** Existing class registration destination, supplied by the caller when registration is available. */
  registrationHref?: string;
};

/** Enrichment seasons and classes a family or staff member may inspect. */
export type EnrichmentCatalog = {
  classes: QueryViewState;
  items: readonly EnrichmentCatalogRow[];
  onRetry?: () => void;
};

export type EnrichmentProgramsPageProps = PageFrameOptions &
  ((EnrichmentStubProps & { catalog?: never }) | (Absent<EnrichmentStubProps> & { catalog: EnrichmentCatalog }));

function EnrichmentCatalogPage({ catalog, frameId }: PageFrameOptions & { catalog: EnrichmentCatalog }) {
  const columns: DirectoryColumn<EnrichmentCatalogRow>[] = [
    { id: "program", title: "Program", render: (row) => row.programTitle },
    { id: "blueprint", title: "Program version", render: (row) => row.blueprint },
    { id: "deployment", title: "Site program", render: (row) => row.deployment },
    { id: "class", title: "Class", render: (row) => row.classTitle },
    { id: "registration", title: "Registration", render: (row) => row.registrationOpen },
    {
      id: "action",
      title: "Register",
      render: (row) =>
        row.registrationHref ? <Link href={row.registrationHref}>Register for {row.classTitle}</Link> : null,
    },
  ];
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Enrichment programs" subtitle="Seasons and classes available for family registration." />
      <Panel title="Classes">
        <DirectoryTable
          label="Enrichment classes"
          caption="Enrichment programs and class registration."
          rows={catalog.items}
          columns={columns}
          rowKey={(row) => row.id}
          state={catalog.classes}
          onRetry={catalog.onRetry}
          empty={<EmptyState title="No enrichment classes yet" kind="records" />}
        />
      </Panel>
    </PageFrame>
  );
}

/**
 * Enrichment programs. With `catalog`, seasons and classes with family registration links; otherwise
 * one site's evidence review.
 */
export function EnrichmentProgramsPage(props: EnrichmentProgramsPageProps) {
  if (props.catalog) return <EnrichmentCatalogPage catalog={props.catalog} frameId={props.frameId} />;
  const { site, season, offering, reviewed, onReview, frameId } = props;
  return (
    <OperationsFrame title="Enrichment review" subtitle={site} frameId={frameId}>
      <RecordFacts
        label="Extra learning"
        items={[
          { label: "Season", value: season },
          { label: "Offering", value: offering },
          { label: "Review", value: reviewed ? "Reviewed" : "Waiting for a second reviewer" },
        ]}
      />
      <Button disabled={reviewed} onClick={onReview}>
        Record review
      </Button>
      <Notice>Enrollment starts separately.</Notice>
    </OperationsFrame>
  );
}

export type ConnectedWorkflowsPageProps = PageFrameOptions & {
  site: string;
  published: boolean;
  enrollmentOpen: boolean;
  careStatus: string;
  completionConfirmed: boolean;
  onLaunch: () => void;
  onSupport: () => void;
  onCompletion: () => void;
};
export function ConnectedWorkflowsPage({
  site,
  published,
  enrollmentOpen,
  careStatus,
  completionConfirmed,
  onLaunch,
  onSupport,
  onCompletion,
  frameId,
}: ConnectedWorkflowsPageProps) {
  return (
    <OperationsFrame title="Connected workflows" subtitle={site} frameId={frameId}>
      <RecordFacts
        label="Related records"
        items={[
          { label: "Website", value: published ? "Published" : "Pending" },
          { label: "Enrollment", value: enrollmentOpen ? "Open" : "Closed" },
          { label: "Support request", value: careStatus },
          { label: "Completion", value: completionConfirmed ? "Confirmed" : "Not confirmed" },
        ]}
      />
      <Button onClick={onLaunch}>Review launch workflow</Button>
      <Button variant="outline" onClick={onSupport}>
        Review support workflow
      </Button>
      <Button variant="outline" onClick={onCompletion}>
        Review completion workflow
      </Button>
    </OperationsFrame>
  );
}
