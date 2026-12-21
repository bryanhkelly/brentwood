import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import type { ContentTab } from "./content-tabs";
import { headerTabs } from "./tab-list";
import { DirectoryTable, type DirectoryColumn, type DirectoryRowAction } from "./directory-table";
import { EmptyState } from "./empty-state";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState } from "./query-state";
import { EntityIdentity } from "./record-list";
import {
  CardCollection,
  EntityCard,
  PersonCard,
  RecordFacts,
  RecordHeader,
  RecordLayout,
  type RecordFact,
} from "./record-layout";
import { Avatar, Panel, StatusBadge, type StatusTone } from "./workspace-panel";
import { queryProps } from "./window-state";
import { recordTarget } from "./record-command";
import type { AdministrationFormState } from "./administration-command-form";
import { AdministrationFieldForm, type AdministrationFieldOption } from "./administration-field-form";
import { Notice } from "./notice";
import { ReadinessRequirements, type ReadinessRequirement } from "./operational-records";
import { RelatedNavigation } from "./workspace-link-navigation";
import { Link } from "../ui/link";

type RecordIdentity = {
  name: string;
  subtitle?: string;
  imageSrc?: string;
  /** Localized month and day shown in place of artwork on a scheduled event. */
  date?: { month: string; day: string };
  coverImageSrc?: string;
  coverImageFit?: "cover" | "contain";
  coverFocalPoint?: { x: number; y: number };
  coverEditorial?: string;
  brandAccent?: string;
  headerMetadata?: readonly RecordFact[];
  summary?: readonly { id: string; label: string; value: string; detail?: string }[];
  status?: { label: string; tone: StatusTone };
  facts: readonly RecordFact[];
  description?: string;
};

type RecordState<T> =
  | { kind: "ready"; record: T }
  | {
      kind: "loading";
      /** Replaces the default loading message. */
      message?: string;
    }
  | { kind: "restricted" | "error"; message: string };

type RecordControls<T> = PageFrameOptions & {
  state: RecordState<T>;
  selectedTab: string;
  onTabChange: (id: string) => void;
  actions?: ReactNode;
  breadcrumbs?: ReactNode;
  rail?: ReactNode;
  additionalTabs?: readonly ContentTab[];
  overviewContent?: ReactNode;
  onRetry?: () => void;
};

type RelatedRow = {
  id: string;
  name: string;
  detail?: string;
  photoSrc?: string;
  description?: string;
  status?: { label: string; tone: StatusTone };
  openAllowed?: boolean;
  href?: string;
  /** Caller-authorized related record destinations, shown under the name. */
  recordLinks?: readonly { label: string; href: string }[];
};

type RelatedCollection<T extends RelatedRow> = {
  rows: readonly T[];
  loading?: string | false;
  error?: string;
  onRetry?: () => void;
  onOpen?: (id: string) => void;
  rowActions?: readonly DirectoryRowAction<T>[];
  pagination?: ReactNode;
  actions?: ReactNode;
  /** Short explanation of what the collection contains. */
  description?: string;
  /** Caller-owned filter controls for the loaded rows. */
  filters?: ReactNode;
  /** The read was bounded: more authorized rows may exist. */
  partial?: string;
  /** The viewer's access excludes this collection; replaces the table. */
  restricted?: string;
  /** Replaces the default "N records shown" table caption. */
  caption?: string;
  /** Replaces the default empty state of an authorized, empty collection. */
  empty?: { title: string; description?: string; action?: { label: string; href: string } };
};

function RelatedRecords<T extends RelatedRow>({
  title,
  identity,
  collection,
  columns,
  people = false,
}: {
  title: string;
  identity: string;
  collection: RelatedCollection<T>;
  columns: readonly DirectoryColumn<T>[];
  people?: boolean;
}) {
  const { rows, onOpen, rowActions, actions, description, filters, partial, restricted, caption, empty, ...table } =
    collection;
  return (
    <Panel title={title} description={description} actions={actions}>
      {restricted ? (
        <Notice tone="info">{restricted}</Notice>
      ) : (
        <Stack>
          {filters}
          {partial && <Notice tone="attention">{partial}</Notice>}
          <DirectoryTable
            {...table}
            label={title}
            caption={caption ?? rows.length + " records shown"}
            rows={rows}
            rowKey={(row) => row.id}
            rowActions={rowActions}
            rowActionsPresentation="menu"
            rowLabel={(row) => row.name}
            columns={[
              {
                id: "name",
                title: identity,
                render: (row) => {
                  const identity = {
                    name: row.name,
                    kind: people ? ("person" as const) : undefined,
                    imageSrc: row.photoSrc,
                    detail: row.detail,
                  };
                  const entity = (
                    <EntityIdentity
                      {...identity}
                      {...recordTarget(
                        row.openAllowed ? row.href : undefined,
                        row.openAllowed && onOpen ? () => onOpen(row.id) : undefined,
                      )}
                    />
                  );
                  return row.recordLinks?.length ? (
                    <Stack gap="compact">
                      {entity}
                      <RelatedNavigation surface="plain" label={"Records for " + row.name}>
                        {row.recordLinks.map((link) => (
                          <Link key={link.href} variant="standalone" href={link.href}>
                            {link.label}
                          </Link>
                        ))}
                      </RelatedNavigation>
                    </Stack>
                  ) : (
                    entity
                  );
                },
              },
              ...columns,
              {
                id: "status",
                title: "Status",
                render: (row) => row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
              },
            ]}
            empty={
              <EmptyState
                title={empty?.title ?? "No " + title.toLowerCase() + " found"}
                description={empty?.description}
                actions={
                  empty?.action && (
                    <Button asChild variant="outline">
                      <a href={empty.action.href}>{empty.action.label}</a>
                    </Button>
                  )
                }
              />
            }
          />
        </Stack>
      )}
    </Panel>
  );
}

/** Bounded overview of the supplied page of an authorized collection.
 * Mutations, loading/errors and pagination remain in the owning detailed tab. */
function RelatedPreview<T extends RelatedRow>({
  title,
  collection,
  facts,
  people = false,
  onViewAll,
}: {
  title: string;
  collection?: RelatedCollection<T>;
  facts: (row: T) => readonly RecordFact[];
  people?: boolean;
  onViewAll: () => void;
}) {
  if (!collection || collection.loading || collection.error || collection.restricted || !collection.rows.length)
    return null;
  return (
    <Panel
      title={title}
      actions={
        <Button variant="outline" size="sm" onClick={onViewAll}>
          View details<span className="sr-only">: {title}</span>
        </Button>
      }
    >
      <CardCollection mobilePaging={title + " cards"}>
        {collection.rows.slice(0, 4).map((row) => {
          const shared = {
            href: row.openAllowed ? row.href : undefined,
            facts: facts(row),
            status: row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
            actions:
              row.openAllowed && !row.href && collection.onOpen ? (
                <Button variant="outline" size="sm" onClick={() => collection.onOpen?.(row.id)}>
                  Open<span className="sr-only"> {row.name}</span>
                </Button>
              ) : undefined,
            children: row.description,
          };
          return people ? (
            <PersonCard key={row.id} name={row.name} photoSrc={row.photoSrc} detail={row.detail} {...shared} />
          ) : (
            <EntityCard
              key={row.id}
              title={row.name}
              subtitle={row.detail}
              leading={row.photoSrc && <Avatar name={row.name} photoSrc={row.photoSrc} shape="square" />}
              {...shared}
            />
          );
        })}
      </CardCollection>
      {collection.rows.length > 4 && (
        <Typography as="p" variant="caption" tone="muted" className="mt-[var(--space-standard)]">
          Showing 4 of {collection.rows.length} records on the current page.
        </Typography>
      )}
    </Panel>
  );
}

/** Shared record anatomy; the named product pages below own their domain sections.
 * Missing collections are not equivalent to authorized, empty collections. */
/** Record conditions that need someone's action, shown first on the overview. The caller decides what qualifies. */
type RecordAttentionItem = {
  id: string;
  title: string;
  detail?: string;
  /** Caller-authorized command that resolves the condition. */
  action?: { label: string; onSelect: () => void };
};

/** Independently observed requirements for publishing a draft record. Publication itself stays a caller action. */
type RecordReadiness = {
  title?: string;
  description?: string;
  items: readonly ReadinessRequirement[];
  onReview?: (id: string) => void;
};

function RecordOverviewLead({
  attention,
  readiness,
  label,
}: {
  attention?: readonly RecordAttentionItem[];
  readiness?: RecordReadiness;
  label: string;
}) {
  if (!attention?.length && !readiness) return null;
  return (
    <Stack gap="standard">
      {attention && attention.length > 0 && (
        <section aria-label={label + " needs attention"}>
          <Stack gap="compact">
            {attention.map((item) => (
              <Notice key={item.id} tone="attention" announcement="off">
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-[var(--space-standard)]">
                  <div className="min-w-0">
                    <Typography as="p" weight="strong">
                      {item.title}
                    </Typography>
                    {item.detail && <Typography as="p">{item.detail}</Typography>}
                  </div>
                  {item.action && (
                    <Button type="button" variant="outline" size="sm" onClick={item.action.onSelect}>
                      {item.action.label}
                    </Button>
                  )}
                </div>
              </Notice>
            ))}
          </Stack>
        </section>
      )}
      {readiness && (
        <ReadinessRequirements
          title={readiness.title}
          description={readiness.description}
          items={readiness.items}
          onReview={readiness.onReview}
        />
      )}
    </Stack>
  );
}

function AdministrativeRecord<T extends RecordIdentity>({
  label,
  identityKind,
  state,
  sections,
  selectedTab,
  onTabChange,
  actions,
  breadcrumbs,
  rail,
  additionalTabs = [],
  overviewContent,
  overviewPreview,
  overviewLead,
  lead,
  onRetry,
  frameId = "main-content",
}: RecordControls<T> & {
  overviewPreview?: ReactNode;
  /** Record conditions shown at the top of the overview tab only. */
  overviewLead?: ReactNode;
  /** Record-level context shown above the sections in every tab. */
  lead?: ReactNode;
  label: string;
  identityKind: "organization" | "deployment" | "class" | "site" | "program" | "event" | "study-group" | "course";
  sections: readonly ContentTab[];
}) {
  const titleId = useId();
  const record = state.kind === "ready" ? state.record : undefined;
  const { navigation, panels } = headerTabs({
    prefix: titleId,
    label: label + " sections",
    selected: selectedTab,
    onChange: onTabChange,
    tabs: record
      ? [
          {
            id: "overview",
            label: "Overview",
            content: (
              <Stack gap="relaxed">
                {overviewLead}
                {(record.description || record.facts.length > 0) && (
                  <Panel title={label + " details"}>
                    <Stack>
                      {record.description && (
                        <Typography as="p" variant="reading" className="max-w-prose whitespace-pre-wrap">
                          {record.description}
                        </Typography>
                      )}
                      {record.facts.length > 0 && <RecordFacts items={record.facts} />}
                    </Stack>
                  </Panel>
                )}
                {overviewContent}
                {overviewPreview}
              </Stack>
            ),
          },
          ...sections,
          ...additionalTabs,
        ]
      : [],
  });
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      {state.kind === "ready" ? (
        <RecordLayout
          header={
            <RecordHeader
              titleId={titleId}
              title={state.record.name}
              subtitle={state.record.subtitle}
              identity={{ kind: identityKind, imageSrc: state.record.imageSrc, date: state.record.date }}
              presentation="profile"
              navigation={navigation}
              coverImageSrc={state.record.coverImageSrc}
              coverImageFit={state.record.coverImageFit}
              coverFocalPoint={state.record.coverFocalPoint}
              coverEditorial={state.record.coverEditorial}
              brandAccent={state.record.brandAccent}
              metadata={state.record.headerMetadata}
              summary={state.record.summary}
              status={
                state.record.status && (
                  <StatusBadge tone={state.record.status.tone}>{state.record.status.label}</StatusBadge>
                )
              }
              actions={actions}
              breadcrumbs={breadcrumbs}
            />
          }
          main={
            lead ? (
              <Stack gap="relaxed">
                {lead}
                {panels}
              </Stack>
            ) : (
              panels
            )
          }
          rail={rail}
        />
      ) : (
        <>
          <PageHeader title={label} titleId={titleId} breadcrumbs={breadcrumbs} />
          <QueryState
            {...queryProps(state, (state.kind === "loading" && state.message) || "Loading record…", false, onRetry)}
          />
        </>
      )}
    </PageFrame>
  );
}

export type OrganizationOperationDraft = { name: string; kind: string };
export type OrganizationSiteDraft = { operationId: string; name: string; kind: string; timezone: string };

/** Commands that establish the organization's operations and sites, shown in the side rail. */
export type OrganizationRecordCommands = {
  establishOperation?: AdministrationFormState<OrganizationOperationDraft> & {
    kindOptions: readonly AdministrationFieldOption[];
  };
  createSite?: AdministrationFormState<OrganizationSiteDraft> & {
    operationOptions: readonly AdministrationFieldOption[];
    kindOptions: readonly AdministrationFieldOption[];
  };
};

export type OrganizationRecordPageProps = RecordControls<
  RecordIdentity & {
    operations?: RelatedCollection<
      RelatedRow & {
        kind: string;
        /** Operation reference, shown in a "Reference" column when any row has one. */
        reference?: string;
      }
    >;
    sites?: RelatedCollection<RelatedRow & { kind: string; timezone: string }>;
  }
> & {
  /** The organization's administration destinations, shown above the sections in every tab. */
  administrationLinks?: readonly { label: string; href: string }[];
  commands?: OrganizationRecordCommands;
};

export function OrganizationRecordPage({ administrationLinks, commands, ...props }: OrganizationRecordPageProps) {
  const record = props.state.kind === "ready" ? props.state.record : undefined;
  const sections: ContentTab[] = [];
  if (record?.operations) {
    sections.push({
      id: "operations",
      label: "Operations",
      content: (
        <RelatedRecords
          title="Operations"
          identity="Operation"
          collection={record.operations}
          columns={[
            { id: "kind", title: "Kind", render: (row) => row.kind },
            ...(record.operations.rows.some((row) => row.reference !== undefined)
              ? [
                  {
                    id: "reference",
                    title: "Reference",
                    render: (row: (typeof record.operations.rows)[number]) => <code>{row.reference}</code>,
                  },
                ]
              : []),
          ]}
        />
      ),
    });
  }
  if (record?.sites) {
    sections.push({
      id: "sites",
      label: "Sites",
      content: (
        <RelatedRecords
          title="Sites"
          identity="Site"
          collection={record.sites}
          columns={[
            { id: "kind", title: "Kind", render: (row) => row.kind },
            { id: "timezone", title: "Timezone", render: (row) => row.timezone },
          ]}
        />
      ),
    });
  }
  return (
    <AdministrativeRecord
      {...props}
      label="Organization"
      identityKind="organization"
      sections={sections}
      lead={
        administrationLinks?.length ? (
          <DestinationLinks label="Institutional administration" links={administrationLinks} />
        ) : undefined
      }
      rail={
        commands?.establishOperation || commands?.createSite ? (
          <Stack>
            {props.rail}
            {commands.establishOperation && (
              <Panel title="Establish operation">
                <AdministrationFieldForm
                  label="Establish operation"
                  state={commands.establishOperation}
                  submitLabel="Create operation"
                  fields={[
                    { key: "name", label: "Operation name", required: true },
                    {
                      key: "kind",
                      label: "Kind",
                      kind: "select",
                      options: commands.establishOperation.kindOptions,
                      required: true,
                    },
                  ]}
                />
              </Panel>
            )}
            {commands.createSite && (
              <Panel title="Create site">
                <AdministrationFieldForm
                  label="Create site"
                  state={commands.createSite}
                  submitLabel="Create site"
                  fields={[
                    {
                      key: "operationId",
                      label: "Operation",
                      kind: "select",
                      options: commands.createSite.operationOptions,
                      required: true,
                    },
                    { key: "name", label: "Site name", required: true },
                    {
                      key: "kind",
                      label: "Kind",
                      kind: "select",
                      options: commands.createSite.kindOptions,
                      required: true,
                    },
                    { key: "timezone", label: "Timezone", required: true },
                  ]}
                />
              </Panel>
            )}
          </Stack>
        ) : (
          props.rail
        )
      }
      overviewPreview={
        <>
          <RelatedPreview
            title="Learning sites"
            collection={record?.sites}
            facts={(row) => [
              { label: "Type", value: row.kind },
              { label: "Time zone", value: row.timezone },
            ]}
            onViewAll={() => props.onTabChange("sites")}
          />
          <RelatedPreview
            title="Operations overview"
            collection={record?.operations}
            facts={(row) => [{ label: "Type", value: row.kind }]}
            onViewAll={() => props.onTabChange("operations")}
          />
        </>
      }
    />
  );
}

export type DeploymentRecordPageProps = RecordControls<
  RecordIdentity & {
    classes?: RelatedCollection<RelatedRow & { delivery: string; capacity: string; sessions: string }>;
  }
>;

export function DeploymentRecordPage(props: DeploymentRecordPageProps) {
  const record = props.state.kind === "ready" ? props.state.record : undefined;
  const sections: ContentTab[] = [];
  if (record?.classes) {
    sections.push({
      id: "classes",
      label: "Classes",
      content: (
        <RelatedRecords
          title="Classes"
          identity="Class"
          collection={record.classes}
          columns={[
            { id: "delivery", title: "Delivery mode", render: (row) => row.delivery },
            { id: "capacity", title: "Capacity", render: (row) => row.capacity },
            { id: "sessions", title: "Sessions", render: (row) => row.sessions },
          ]}
        />
      ),
    });
  }
  return (
    <AdministrativeRecord
      {...props}
      label="Deployment"
      identityKind="deployment"
      sections={sections}
      overviewPreview={
        <RelatedPreview
          title="Learning classes"
          collection={record?.classes}
          facts={(row) => [
            { label: "Delivery", value: row.delivery },
            { label: "Sessions", value: row.sessions },
          ]}
          onViewAll={() => props.onTabChange("classes")}
        />
      }
    />
  );
}

type ClassManagementPanel = {
  /** The caller-owned command form. */
  form: ReactNode;
  /** Conditions the caller reports about the form's inputs, such as a partially loaded option list. */
  notices?: readonly string[];
};

const classManagementPanels = [
  { id: "registrationWindow", title: "Registration window" },
  {
    id: "staffAssignment",
    title: "Assign instructional staff",
    description: "Choose a staff member who already has a program staff placement.",
  },
  {
    id: "sessionScheduling",
    title: "Schedule a Class occurrence",
    description:
      "Schedule an authorized Class Session. A meeting link can be attached without creating a separate Class.",
  },
  { id: "roomReservation", title: "Reserve instruction room" },
  { id: "reschedule", title: "Reschedule occurrence" },
  { id: "cancellation", title: "Cancel occurrence" },
  { id: "consentPolicy", title: "Versioned consent policy" },
  { id: "trackPublishing", title: "Publish instructional track" },
] as const;

export type ClassAdministrationPageProps = RecordControls<
  RecordIdentity & {
    curriculum?: RelatedCollection<RelatedRow & { version: string; adoption: string }>;
    roster?: RelatedCollection<RelatedRow & { mode: string; person?: string }>;
    schedule?: RelatedCollection<
      RelatedRow & {
        planned: string;
        actual: string;
        /** Occurrence reference used by scheduling commands. */
        occurrence?: string;
        /** Caller-owned meeting launch for this session. */
        launch?: ReactNode;
      }
    >;
    tracks?: RelatedCollection<RelatedRow & { version: string; choice: string; switching: string }>;
    staff?: RelatedCollection<RelatedRow & { role: string; interval: string }>;
    /** Facts of the exactly pinned curriculum version, shown on the overview. */
    pinnedCurriculum?: readonly RecordFact[];
  }
> & {
  /** Related class destinations, such as announcements or the teaching workspace. */
  connections?: readonly { label: string; href: string }[];
  /** Contextual reports for this class. */
  relatedReports?: readonly { label: string; href: string }[];
  /** Caller-owned registration link sharing, shown on the overview. */
  registrationLink?: ReactNode;
  /** Caller-owned age and departure policy, shown first in the side rail. */
  agePolicy?: ReactNode;
  /** Caller-owned class commands, each framed by the page in the side rail in a fixed order. */
  management?: Partial<Record<(typeof classManagementPanels)[number]["id"], ClassManagementPanel>>;
};

/** Related destinations as a compact labelled link group. */
function DestinationLinks({ label, links }: { label: string; links?: readonly { label: string; href: string }[] }) {
  if (!links?.length) return null;
  return (
    <RelatedNavigation surface="plain" label={label}>
      {links.map((link) => (
        <Link key={link.href} variant="standalone" href={link.href}>
          {link.label}
        </Link>
      ))}
    </RelatedNavigation>
  );
}

export function ClassAdministrationPage({
  connections,
  relatedReports,
  registrationLink,
  agePolicy,
  management,
  ...props
}: ClassAdministrationPageProps) {
  const record = props.state.kind === "ready" ? props.state.record : undefined;
  const sections: ContentTab[] = [];
  if (record?.curriculum) {
    sections.push({
      id: "curriculum",
      label: "Curriculum",
      content: (
        <RelatedRecords
          title="Curriculum"
          identity="Course"
          collection={record.curriculum}
          columns={[
            { id: "version", title: "Pinned version", render: (row) => row.version },
            { id: "adoption", title: "Adoption", render: (row) => row.adoption },
          ]}
        />
      ),
    });
  }
  if (record?.roster) {
    sections.push({
      id: "roster",
      label: "Roster",
      content: (
        <RelatedRecords
          title="Roster"
          identity="Learner"
          collection={record.roster}
          people
          columns={[
            ...(record.roster.rows.some((row) => row.person !== undefined)
              ? [{ id: "person", title: "Person ID", render: (row: (typeof record.roster.rows)[number]) => row.person }]
              : []),
            { id: "mode", title: "Participation", render: (row) => row.mode },
          ]}
        />
      ),
    });
  }
  if (record?.schedule) {
    sections.push({
      id: "schedule",
      label: "Schedule",
      content: (
        <RelatedRecords
          title="Schedule"
          identity="Session"
          collection={record.schedule}
          columns={[
            { id: "planned", title: "Scheduled", render: (row) => row.planned },
            { id: "actual", title: "Actual", render: (row) => row.actual },
            ...(record.schedule.rows.some((row) => row.occurrence !== undefined)
              ? [
                  {
                    id: "occurrence",
                    title: "Occurrence",
                    render: (row: (typeof record.schedule.rows)[number]) => row.occurrence,
                  },
                ]
              : []),
            ...(record.schedule.rows.some((row) => row.launch !== undefined)
              ? [
                  {
                    id: "launch",
                    title: "Meeting",
                    render: (row: (typeof record.schedule.rows)[number]) => row.launch,
                  },
                ]
              : []),
          ]}
        />
      ),
    });
  }
  if (record?.tracks) {
    sections.push({
      id: "tracks",
      label: "Tracks",
      content: (
        <RelatedRecords
          title="Tracks"
          identity="Track"
          collection={record.tracks}
          columns={[
            { id: "version", title: "Version", render: (row) => row.version },
            { id: "choice", title: "Learner choice", render: (row) => row.choice },
            { id: "switching", title: "Switching", render: (row) => row.switching },
          ]}
        />
      ),
    });
  }
  if (record?.staff) {
    sections.push({
      id: "staff",
      label: "Staff",
      content: (
        <RelatedRecords
          title="Staff"
          identity="Person"
          collection={record.staff}
          people
          columns={[
            { id: "role", title: "Assignment", render: (row) => row.role },
            { id: "interval", title: "Validity", render: (row) => row.interval },
          ]}
        />
      ),
    });
  }
  const managementPanels = classManagementPanels.flatMap((panel) => {
    const entry = management?.[panel.id];
    if (!entry) return [];
    return [
      <Panel
        key={panel.id}
        id={panel.id === "staffAssignment" ? "assign-staff" : undefined}
        title={panel.title}
        description={"description" in panel ? panel.description : undefined}
      >
        <Stack>
          {entry.notices?.map((notice) => (
            <Notice key={notice} tone="attention">
              {notice}
            </Notice>
          ))}
          {entry.form}
        </Stack>
      </Panel>,
    ];
  });
  const rail =
    agePolicy || managementPanels.length ? (
      <Stack gap="relaxed">
        {agePolicy}
        {managementPanels}
        {props.rail}
      </Stack>
    ) : (
      props.rail
    );
  const lead =
    connections?.length || relatedReports?.length ? (
      <Stack gap="compact">
        <DestinationLinks label="Related class records" links={connections} />
        <DestinationLinks label="Related reports" links={relatedReports} />
      </Stack>
    ) : undefined;
  return (
    <AdministrativeRecord
      {...props}
      rail={rail}
      lead={lead}
      label="Class"
      identityKind="class"
      sections={sections}
      overviewContent={
        record?.pinnedCurriculum || registrationLink ? (
          <>
            {record?.pinnedCurriculum && (
              <Panel
                title="Pinned curriculum"
                description="This version does not change silently when a newer curriculum is published."
              >
                <RecordFacts items={record.pinnedCurriculum} />
              </Panel>
            )}
            {registrationLink}
            {props.overviewContent}
          </>
        ) : (
          props.overviewContent
        )
      }
      overviewPreview={
        <>
          <RelatedPreview
            title="Teaching team"
            collection={record?.staff}
            people
            facts={(row) => [{ label: "Role", value: row.role }]}
            onViewAll={() => props.onTabChange("staff")}
          />
          <RelatedPreview
            title="Session schedule"
            collection={record?.schedule}
            facts={(row) => [{ label: "Scheduled", value: row.planned }]}
            onViewAll={() => props.onTabChange("schedule")}
          />
          <RelatedPreview
            title="Curriculum overview"
            collection={record?.curriculum}
            facts={(row) => [{ label: "Pinned version", value: row.version }]}
            onViewAll={() => props.onTabChange("curriculum")}
          />
        </>
      }
    />
  );
}

export type EventProfilePageProps = RecordControls<
  RecordIdentity & {
    agenda?: ReactNode;
    hosts?: RelatedCollection<RelatedRow & { role: string }>;
    registrations?: RelatedCollection<RelatedRow & { response: string; attendance: string }>;
    resources?: ReactNode;
    updates?: ReactNode;
  }
>;

/** Calendar/interest event presentation. RSVP and observed attendance are distinct,
 * and a public attendee view never receives private registration details. */
export function EventProfilePage(props: EventProfilePageProps) {
  const record = props.state.kind === "ready" ? props.state.record : undefined;
  const sections: ContentTab[] = [];
  if (record?.agenda) sections.push({ id: "agenda", label: "Agenda", content: record.agenda });
  if (record?.hosts) {
    sections.push({
      id: "hosts",
      label: "Hosts",
      content: (
        <RelatedRecords
          title="Hosts and speakers"
          identity="Person"
          collection={record.hosts}
          people
          columns={[{ id: "role", title: "Role", render: (row) => row.role }]}
        />
      ),
    });
  }
  if (record?.registrations) {
    sections.push({
      id: "registrations",
      label: "RSVPs and check-in",
      content: (
        <RelatedRecords
          title="Registrations"
          identity="Participant"
          collection={record.registrations}
          people
          columns={[
            { id: "response", title: "RSVP", render: (row) => row.response },
            { id: "attendance", title: "Attendance", render: (row) => row.attendance },
          ]}
        />
      ),
    });
  }
  if (record?.resources) sections.push({ id: "resources", label: "Resources", content: record.resources });
  if (record?.updates) sections.push({ id: "updates", label: "Updates", content: record.updates });
  return (
    <AdministrativeRecord
      {...props}
      label="Event"
      identityKind="event"
      sections={sections}
      overviewPreview={
        <RelatedPreview
          title="Meet the hosts"
          collection={record?.hosts}
          people
          facts={(row) => [{ label: "Role", value: row.role }]}
          onViewAll={() => props.onTabChange("hosts")}
        />
      }
    />
  );
}

export type StudyGroupProfilePageProps = RecordControls<
  RecordIdentity & {
    members?: RelatedCollection<RelatedRow & { role: string; membership: string }>;
    sessions?: RelatedCollection<RelatedRow & { starts: string; location: string }>;
    discussion?: ReactNode;
    resources?: ReactNode;
    moderation?: ReactNode;
  }
>;

/** Membership, guardian consent and moderation commands belong to the owning
 * Class-scoped adapter. Private content must be omitted, not merely hidden. */
export function StudyGroupProfilePage(props: StudyGroupProfilePageProps) {
  const record = props.state.kind === "ready" ? props.state.record : undefined;
  const sections: ContentTab[] = [];
  if (record?.discussion) sections.push({ id: "discussion", label: "Discussion", content: record.discussion });
  if (record?.resources) sections.push({ id: "resources", label: "Resources", content: record.resources });
  if (record?.sessions) {
    sections.push({
      id: "sessions",
      label: "Sessions",
      content: (
        <RelatedRecords
          title="Sessions"
          identity="Session"
          collection={record.sessions}
          columns={[
            { id: "starts", title: "Starts", render: (row) => row.starts },
            { id: "location", title: "Location", render: (row) => row.location },
          ]}
        />
      ),
    });
  }
  if (record?.members) {
    sections.push({
      id: "members",
      label: "Members",
      content: (
        <RelatedRecords
          title="Members"
          identity="Person"
          collection={record.members}
          people
          columns={[
            { id: "role", title: "Role", render: (row) => row.role },
            { id: "membership", title: "Membership", render: (row) => row.membership },
          ]}
        />
      ),
    });
  }
  if (record?.moderation) sections.push({ id: "moderation", label: "Moderation", content: record.moderation });
  return (
    <AdministrativeRecord
      {...props}
      label="Study group"
      identityKind="study-group"
      sections={sections}
      overviewPreview={
        <RelatedPreview
          title="Study sessions"
          collection={record?.sessions}
          facts={(row) => [
            { label: "Starts", value: row.starts },
            { label: "Location", value: row.location },
          ]}
          onViewAll={() => props.onTabChange("sessions")}
        />
      }
    />
  );
}

export type SiteProfilePageProps = RecordControls<
  RecordIdentity & {
    programs?: RelatedCollection<RelatedRow & { audience: string; enrollment: string }>;
    spaces?: RelatedCollection<RelatedRow & { kind: string; capacity: string }>;
    staff?: RelatedCollection<RelatedRow & { role: string }>;
    calendar?: ReactNode;
    announcements?: ReactNode;
    conferences?: ReactNode;
    management?: ReactNode;
  }
>;

export function SiteProfilePage(props: SiteProfilePageProps) {
  const record = props.state.kind === "ready" ? props.state.record : undefined;
  const sections: ContentTab[] = [];
  if (record?.programs) {
    sections.push({
      id: "programs",
      label: "Programs",
      content: (
        <RelatedRecords
          title="Programs"
          identity="Program"
          collection={record.programs}
          columns={[
            { id: "audience", title: "Audience", render: (row) => row.audience },
            { id: "enrollment", title: "Enrollment", render: (row) => row.enrollment },
          ]}
        />
      ),
    });
  }
  if (record?.spaces) {
    sections.push({
      id: "spaces",
      label: "Spaces",
      content: (
        <RelatedRecords
          title="Spaces"
          identity="Space"
          collection={record.spaces}
          columns={[
            { id: "kind", title: "Type", render: (row) => row.kind },
            { id: "capacity", title: "Capacity", render: (row) => row.capacity },
          ]}
        />
      ),
    });
  }
  if (record?.staff) {
    sections.push({
      id: "staff",
      label: "Staff",
      content: (
        <RelatedRecords
          title="Staff"
          identity="Person"
          collection={record.staff}
          people
          columns={[{ id: "role", title: "Assignment", render: (row) => row.role }]}
        />
      ),
    });
  }
  if (record?.calendar) sections.push({ id: "calendar", label: "Calendar", content: record.calendar });
  if (record?.announcements)
    sections.push({ id: "announcements", label: "Announcements", content: record.announcements });
  if (record?.conferences)
    sections.push({ id: "conferences", label: "Teacher conferences", content: record.conferences });
  if (record?.management) sections.push({ id: "management", label: "Site management", content: record.management });
  return (
    <AdministrativeRecord
      {...props}
      label="Site"
      identityKind="site"
      sections={sections}
      overviewPreview={
        <>
          <RelatedPreview
            title="Learning programs"
            collection={record?.programs}
            facts={(row) => [
              { label: "Audience", value: row.audience },
              { label: "Enrollment", value: row.enrollment },
            ]}
            onViewAll={() => props.onTabChange("programs")}
          />
          <RelatedPreview
            title="Learning spaces"
            collection={record?.spaces}
            facts={(row) => [
              { label: "Type", value: row.kind },
              { label: "Capacity", value: row.capacity },
            ]}
            onViewAll={() => props.onTabChange("spaces")}
          />
          <RelatedPreview
            title="Site team"
            collection={record?.staff}
            people
            facts={(row) => [{ label: "Assignment", value: row.role }]}
            onViewAll={() => props.onTabChange("staff")}
          />
        </>
      }
    />
  );
}

export type ProgramProfilePageProps = RecordControls<
  RecordIdentity & {
    /** Conditions that need action, first on the overview. */
    attention?: readonly RecordAttentionItem[];
    /** Publication requirements of a draft program, on the overview. */
    readiness?: RecordReadiness;
    offerings?: RelatedCollection<RelatedRow & { version: string; participation: string }>;
    /** The program's Classes: when, where, and how full each one is. */
    classes?: RelatedCollection<RelatedRow & { schedule: string; location: string; enrollment: string }>;
    /** Authorized learners enrolled in the program's Classes. Omit when the roster is not permitted. */
    learners?: RelatedCollection<RelatedRow & { className: string; enrollment: string }>;
    /** Caller-composed performance analysis (for example StatCard and ReportChart), in its own tab. */
    intelligence?: ReactNode;
    deployments?: RelatedCollection<RelatedRow & { operation: string; version: string }>;
    faculty?: RelatedCollection<RelatedRow & { role: string }>;
    outcomes?: ReactNode;
    versionImpact?: ReactNode;
  }
>;

export function ProgramProfilePage(props: ProgramProfilePageProps) {
  const record = props.state.kind === "ready" ? props.state.record : undefined;
  const sections: ContentTab[] = [];
  if (record?.offerings) {
    sections.push({
      id: "offerings",
      label: "Offerings",
      content: (
        <RelatedRecords
          title="Offerings"
          identity="Offering"
          collection={record.offerings}
          columns={[
            { id: "version", title: "Published version", render: (row) => row.version },
            { id: "participation", title: "Participation", render: (row) => row.participation },
          ]}
        />
      ),
    });
  }
  if (record?.classes) {
    sections.push({
      id: "classes",
      label: "Classes",
      content: (
        <RelatedRecords
          title="Classes"
          identity="Class"
          collection={record.classes}
          columns={[
            { id: "schedule", title: "Schedule", render: (row) => row.schedule },
            { id: "location", title: "Location", render: (row) => row.location },
            { id: "enrollment", title: "Enrollment", render: (row) => row.enrollment },
          ]}
        />
      ),
    });
  }
  if (record?.learners) {
    sections.push({
      id: "learners",
      label: "Learners",
      content: (
        <RelatedRecords
          title="Learners"
          identity="Person"
          collection={record.learners}
          people
          columns={[
            { id: "className", title: "Class", render: (row) => row.className },
            { id: "enrollment", title: "Enrollment", render: (row) => row.enrollment },
          ]}
        />
      ),
    });
  }
  if (record?.deployments) {
    sections.push({
      id: "deployments",
      label: "Deployments",
      content: (
        <RelatedRecords
          title="Deployments"
          identity="Deployment"
          collection={record.deployments}
          columns={[
            { id: "operation", title: "Operation", render: (row) => row.operation },
            { id: "version", title: "Offering version", render: (row) => row.version },
          ]}
        />
      ),
    });
  }
  if (record?.faculty) {
    sections.push({
      id: "faculty",
      label: "Faculty",
      content: (
        <RelatedRecords
          title="Faculty"
          identity="Person"
          collection={record.faculty}
          people
          columns={[{ id: "role", title: "Role", render: (row) => row.role }]}
        />
      ),
    });
  }
  if (record?.outcomes) sections.push({ id: "outcomes", label: "Outcomes", content: record.outcomes });
  if (record?.versionImpact)
    sections.push({ id: "versionImpact", label: "Version impact", content: record.versionImpact });
  if (record?.intelligence) sections.push({ id: "intelligence", label: "Intelligence", content: record.intelligence });
  return (
    <AdministrativeRecord
      {...props}
      label="Program"
      identityKind="program"
      sections={sections}
      overviewLead={<RecordOverviewLead label="Program" attention={record?.attention} readiness={record?.readiness} />}
      overviewPreview={
        <>
          <RelatedPreview
            title="Explore the learning pathway"
            collection={record?.offerings}
            facts={(row) => [
              { label: "Version", value: row.version },
              { label: "Participation", value: row.participation },
            ]}
            onViewAll={() => props.onTabChange("offerings")}
          />
          <RelatedPreview
            title="Meet the faculty"
            collection={record?.faculty}
            people
            facts={(row) => [{ label: "Role", value: row.role }]}
            onViewAll={() => props.onTabChange("faculty")}
          />
          <RelatedPreview
            title="Program deployments"
            collection={record?.deployments}
            facts={(row) => [
              { label: "Operation", value: row.operation },
              { label: "Offering version", value: row.version },
            ]}
            onViewAll={() => props.onTabChange("deployments")}
          />
        </>
      }
    />
  );
}

export type CourseProfilePageProps = RecordControls<
  RecordIdentity & {
    /** Conditions that need action, first on the overview. */
    attention?: readonly RecordAttentionItem[];
    /** Publication requirements of a draft version, on the overview. */
    readiness?: RecordReadiness;
    /** Shown above every tab while the viewer reads a version other than the current one. */
    versionNotice?: { message: string; action?: { label: string; onSelect: () => void } };
    /** Caller-composed performance analysis (for example StatCard and ReportChart), in its own tab. */
    intelligence?: ReactNode;
    units?: RelatedCollection<RelatedRow & { lessons: string; activities: string }>;
    versions?: RelatedCollection<RelatedRow & { revision: string; review: string }>;
    adoptions?: RelatedCollection<RelatedRow & { pinned: string; adoption: string }>;
    objectives?: ReactNode;
    assets?: ReactNode;
    reviews?: ReactNode;
  }
>;

export function CourseProfilePage(props: CourseProfilePageProps) {
  const record = props.state.kind === "ready" ? props.state.record : undefined;
  const sections: ContentTab[] = [];
  if (record?.units) {
    sections.push({
      id: "units",
      label: "Curriculum",
      content: (
        <RelatedRecords
          title="Curriculum"
          identity="Unit"
          collection={record.units}
          columns={[
            { id: "lessons", title: "Lessons", render: (row) => row.lessons },
            { id: "activities", title: "Activities", render: (row) => row.activities },
          ]}
        />
      ),
    });
  }
  if (record?.versions) {
    sections.push({
      id: "versions",
      label: "Versions",
      content: (
        <RelatedRecords
          title="Versions"
          identity="Version"
          collection={record.versions}
          columns={[
            { id: "revision", title: "Revision", render: (row) => row.revision },
            { id: "review", title: "Review", render: (row) => row.review },
          ]}
        />
      ),
    });
  }
  if (record?.adoptions) {
    sections.push({
      id: "adoptions",
      label: "Class adoptions",
      content: (
        <RelatedRecords
          title="Class adoptions"
          identity="Class"
          collection={record.adoptions}
          columns={[
            { id: "pinned", title: "Pinned version", render: (row) => row.pinned },
            { id: "adoption", title: "Adoption", render: (row) => row.adoption },
          ]}
        />
      ),
    });
  }
  if (record?.objectives) sections.push({ id: "objectives", label: "Objectives", content: record.objectives });
  if (record?.assets) sections.push({ id: "assets", label: "Resources and rights", content: record.assets });
  if (record?.reviews) sections.push({ id: "reviews", label: "Reviews and publication", content: record.reviews });
  if (record?.intelligence) sections.push({ id: "intelligence", label: "Intelligence", content: record.intelligence });
  const versionNotice = record?.versionNotice;
  return (
    <AdministrativeRecord
      {...props}
      label="Course"
      identityKind="course"
      sections={sections}
      overviewLead={<RecordOverviewLead label="Course" attention={record?.attention} readiness={record?.readiness} />}
      lead={
        versionNotice && (
          <Notice tone="info" announcement="off">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-[var(--space-standard)]">
              <Typography as="p">{versionNotice.message}</Typography>
              {versionNotice.action && (
                <Button type="button" variant="outline" size="sm" onClick={versionNotice.action.onSelect}>
                  {versionNotice.action.label}
                </Button>
              )}
            </div>
          </Notice>
        )
      }
      overviewPreview={
        <RelatedPreview
          title="Curriculum at a glance"
          collection={record?.units}
          facts={(row) => [
            { label: "Lessons", value: row.lessons },
            { label: "Activities", value: row.activities },
          ]}
          onViewAll={() => props.onTabChange("units")}
        />
      }
    />
  );
}
