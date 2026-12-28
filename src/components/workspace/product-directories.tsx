import { useId, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Typography } from "../ui/typography";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { ActionDialog } from "./action-dialog";
import type { AdministrationFormState } from "./administration-command-form";
import { AdministrationFieldForm } from "./administration-field-form";
import { CursorPageControls } from "./cursor-page-controls";
import { EmptyState } from "./empty-state";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { QueryState, type QueryViewState } from "./query-state";
import { DirectoryPage, DirectoryTable, type DirectoryColumn } from "./directory-table";
import { EntityIdentity } from "./record-list";
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";
import { recordTarget } from "./record-command";
import { WorkspaceShell } from "./workspace-shell";
import { Drawer } from "./drawer";
import { TagCollection, type TagOption } from "./entity-relationships";
import type { ClassEnrollmentSummary } from "./class-inspector";
import { ClassEnrollmentMeter } from "./class-enrollment-meter";

type EntityRow = {
  id: string;
  name: string;
  detail?: string;
  imageSrc?: string;
  status?: { label: string; tone: StatusTone };
  openAllowed?: boolean;
};

export type ProductDirectoryProps<T extends EntityRow> = Omit<
  ComponentProps<typeof DirectoryPage>,
  "children" | "titleId" | "title" | "query" | "onQueryChange"
> & {
  /** The search text. Omit both `query` and `onQueryChange` when the directory has no search. */
  query?: string;
  onQueryChange?: (query: string) => void;
  /** Replaces the page's default title. */
  title?: string;
  table: Omit<ComponentProps<typeof DirectoryTable<T>>, "columns" | "rowKey" | "rowActionsPresentation" | "rowLabel">;
  onOpen?: (id: string) => void;
  /** Caller-authorized record destination. */
  recordHref?: (id: string) => string | undefined;
  overlays?: ReactNode;
  /** Cursor pages of the table. Ignored when `table.pagination` is given. */
  paging?: {
    onPreviousPage?: () => void;
    onNextPage?: () => void;
    loading?: boolean;
    /** Defaults to "Previous". */
    previousLabel?: string;
    /** Defaults to "Next". */
    nextLabel?: string;
  };
};

function EntityDirectory<T extends EntityRow>({
  title,
  identity,
  kind,
  columns,
  table,
  onOpen,
  recordHref,
  overlays,
  query,
  onQueryChange,
  after,
  before,
  paging,
  ...page
}: ProductDirectoryProps<T> & {
  /** Page-specific content before the table, such as command feedback. */
  before?: ReactNode;
  /** Page-specific sections after the table. */
  after?: ReactNode;
  title: string;
  identity: string;
  kind: "class" | "organization" | "deployment";
  columns: readonly DirectoryColumn<T>[];
}) {
  const titleId = useId();
  const content = (
    <>
      {before}
      <DirectoryTable
        stickyHeader
        {...table}
        pagination={
          table.pagination ??
          (paging && (
            <CursorPageControls paging={paging} previousLabel={paging.previousLabel} nextLabel={paging.nextLabel} />
          ))
        }
        rowKey={(row) => row.id}
        rowActionsPresentation="menu"
        rowLabel={(row) => row.name}
        columns={[
          {
            id: "name",
            title: identity,
            sortable: true,
            render: (row) => {
              const href = row.openAllowed ? recordHref?.(row.id) : undefined;
              const identity = { name: row.name, kind, imageSrc: row.imageSrc, detail: row.detail };
              return (
                <EntityIdentity
                  {...identity}
                  {...recordTarget(href, row.openAllowed && onOpen ? () => onOpen(row.id) : undefined)}
                />
              );
            },
          },
          ...columns,
          {
            id: "status",
            title: "Status",
            sortable: true,
            render: (row) => row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
          },
        ]}
      />
      {after}
      {overlays}
    </>
  );
  if (query !== undefined && onQueryChange)
    return (
      <DirectoryPage {...page} title={title} titleId={titleId} query={query} onQueryChange={onQueryChange}>
        {content}
      </DirectoryPage>
    );
  const {
    searchLabel: _label,
    searchPlaceholder: _placeholder,
    filters,
    views: _views,
    view: _view,
    onViewChange: _change,
    ...shell
  } = page;
  return (
    <WorkspaceShell width="wide" {...shell} title={title} titleId={titleId} headerPresentation="collection">
      {filters}
      {content}
    </WorkspaceShell>
  );
}

export type ClassDirectoryRow = EntityRow & {
  delivery: string;
  sessions: string;
  capacity: string;
  deployment: string;
  /** Credit policy, such as "Credit eligible"; adds a Policy column when any row supplies it. */
  policy?: string;
  /** When present, the deployment cell links to the deployment record. */
  deploymentHref?: string;
  /** When present, a Messages link follows the class name. */
  messagesHref?: string;
  /** When the class meets, already formatted, such as "Tue and Thu, 6–8 pm". For the "schedule" column. */
  schedule?: string;
  /** Where the class meets, such as "Room 104". Shown under the schedule. */
  location?: string;
  /** The lead instructor's display name, for the "instructor" column. */
  instructor?: string;
  instructorHref?: string;
  /** Seats from the registration projection, for the "enrollment" column. */
  enrollment?: ClassEnrollmentSummary;
  /** Plain labels, for the "tags" column. */
  tags?: readonly TagOption[];
};

/**
 * Columns after the class name. Without `detailColumns` the directory shows delivery, sessions,
 * capacity and deployment, plus messages and policy when rows supply them.
 */
export type ClassDirectoryColumn =
  | "messages"
  | "schedule"
  | "instructor"
  | "enrollment"
  | "tags"
  | "delivery"
  | "sessions"
  | "capacity"
  | "policy"
  | "deployment";

type ClassDraft = {
  deploymentId: string;
  title: string;
  deliveryMode: string;
  /** Whole number; empty or zero means no capacity limit. */
  capacity: string;
  sessionCount: string;
  /** `datetime-local` values. */
  startsAt: string;
  endsAt: string;
};

/** Creates a class on a deployment. One class serves credit and noncredit learners. */
type ClassCreation = AdministrationFormState<ClassDraft> & {
  /** Deployments the class can be created on. Ignored when `deploymentControl` is given. */
  deploymentOptions?: readonly { value: string; label: string }[];
  /** A caller record search in place of the deployment select; it reports changes through the draft. */
  deploymentControl?: ReactElement<{ id?: string; disabled?: boolean }>;
  deliveryOptions: readonly { value: string; label: string }[];
  /** Destinations offered once the class is created, such as the new class and enrollment. */
  nextActions?: readonly { label: string; href: string }[];
  /**
   * "panel" (default) places the form after the directory. "drawer" adds a primary "New class"
   * command to the page header that opens the form in a drawer; the caller owns `open`.
   */
  presentation?: "panel" | "drawer";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

type ClassDirectoryPageProps = ProductDirectoryProps<ClassDirectoryRow> & {
  /** Collection description, such as the number of authorized classes. */
  summary?: string;
  /** Adds the class creation form, after the directory or in a drawer. */
  create?: ClassCreation;
  /** Columns after the class name, in order. See ClassDirectoryColumn for the default. */
  detailColumns?: readonly ClassDirectoryColumn[];
};

const classColumns: Record<ClassDirectoryColumn, DirectoryColumn<ClassDirectoryRow>> = {
  messages: {
    id: "messages",
    title: "Messages",
    render: (row) =>
      row.messagesHref && (
        <Link href={row.messagesHref}>
          Messages<span className="sr-only"> for {row.name}</span>
        </Link>
      ),
  },
  schedule: {
    id: "schedule",
    title: "Schedule",
    render: (row) =>
      (row.schedule || row.location) && (
        <Stack gap="compact" className="max-w-44 min-w-0">
          {row.schedule && <span>{row.schedule}</span>}
          {row.location && (
            <Typography variant="caption" tone="muted">
              {row.location}
            </Typography>
          )}
        </Stack>
      ),
  },
  instructor: {
    id: "instructor",
    title: "Instructor",
    sortable: true,
    render: (row) =>
      row.instructor && (row.instructorHref ? <Link href={row.instructorHref}>{row.instructor}</Link> : row.instructor),
  },
  enrollment: {
    id: "enrollment",
    title: "Enrollment",
    sortable: true,
    render: (row) => row.enrollment && <ClassEnrollmentMeter name={row.name} enrollment={row.enrollment} />,
  },
  tags: {
    id: "tags",
    title: "Tags",
    render: (row) =>
      row.tags?.length ? (
        <div className="max-w-40">
          <TagCollection tags={row.tags} label={"Tags for " + row.name} />
        </div>
      ) : null,
  },
  delivery: { id: "delivery", title: "Delivery", sortable: true, render: (row) => row.delivery },
  sessions: { id: "sessions", title: "Sessions", sortable: true, render: (row) => row.sessions },
  capacity: { id: "capacity", title: "Capacity", sortable: true, render: (row) => row.capacity },
  policy: { id: "policy", title: "Policy", sortable: true, render: (row) => row.policy },
  deployment: {
    id: "deployment",
    title: "Deployment",
    sortable: true,
    render: (row) => (row.deploymentHref ? <Link href={row.deploymentHref}>{row.deployment}</Link> : row.deployment),
  },
};

/** Caller supplies authorized classes and their independently verified state. */
export function ClassDirectoryPage({ summary, create, detailColumns, ...props }: ClassDirectoryPageProps) {
  const rows = props.table.rows;
  const columns: readonly ClassDirectoryColumn[] = detailColumns ?? [
    ...(rows.some((row) => row.messagesHref) ? (["messages"] as const) : []),
    "delivery",
    "sessions",
    "capacity",
    ...(rows.some((row) => row.policy !== undefined) ? (["policy"] as const) : []),
    "deployment",
  ];
  const inDrawer = create?.presentation === "drawer";
  return (
    <EntityDirectory<ClassDirectoryRow>
      {...props}
      title={props.title ?? "Classes"}
      identity="Class"
      kind="class"
      actions={
        inDrawer || props.actions ? (
          <>
            {props.actions}
            {inDrawer && (
              <Button type="button" onClick={() => create.onOpenChange?.(true)}>
                New class
              </Button>
            )}
          </>
        ) : undefined
      }
      before={summary && <Typography as="p">{summary}</Typography>}
      columns={Array.from(new Set(columns)).map((column) => classColumns[column])}
      after={
        create &&
        (inDrawer ? (
          <Drawer
            title="New class"
            description="One class serves credit and noncredit learners."
            open={!!create.open}
            onClose={() => create.onOpenChange?.(false)}
            pending={create.command.kind === "pending"}
          >
            <ClassCreationForm create={create} />
          </Drawer>
        ) : (
          <ClassCreationPanel create={create} />
        ))
      }
    />
  );
}

function ClassCreationPanel({ create }: { create: ClassCreation }) {
  return (
    <Panel title="Create class" description="One class serves credit and noncredit learners.">
      <ClassCreationForm create={create} />
    </Panel>
  );
}

function ClassCreationForm({ create }: { create: ClassCreation }) {
  return (
    <AdministrationFieldForm
      label="Create class"
      state={create}
      submitLabel="Create class"
      result={
        !!create.nextActions?.length && (
          <Stack gap="compact">
            {create.nextActions.map((action) => (
              <Link key={action.href} href={action.href} variant="standalone">
                {action.label}
              </Link>
            ))}
          </Stack>
        )
      }
      fields={[
        {
          key: "deploymentId",
          label: "Program offering",
          required: true,
          kind: "select",
          options: create.deploymentOptions ?? [],
          placeholder: "Choose a program offering",
          control: create.deploymentControl,
        },
        { key: "title", label: "Class title", required: true },
        {
          key: "deliveryMode",
          label: "Delivery mode",
          required: true,
          kind: "select",
          options: create.deliveryOptions,
        },
        { key: "capacity", label: "Capacity", description: "Leave empty or zero for no capacity limit." },
        { key: "sessionCount", label: "Session count", required: true },
        { key: "startsAt", label: "Starts at", kind: "datetime-local" },
        { key: "endsAt", label: "Ends at", kind: "datetime-local" },
      ]}
    />
  );
}

export type OrganizationDirectoryRow = EntityRow & {
  /** Shown in the "legalName" column. */
  legalName?: string;
  /** Canonical entity reference, shown in the "reference" column. */
  reference?: string;
};

/** Optional organization columns between the identity and status. */
export type OrganizationDirectoryColumn = "legalName" | "reference";

export type OrganizationCreationDraft = { name: string; legalName: string };

/**
 * Establishes an organization from a dialog. The caller owns the draft, the request and its retry identity,
 * and where the person goes once the command is accepted.
 */
export type OrganizationCreation = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  draft: OrganizationCreationDraft;
  onDraftChange: (draft: OrganizationCreationDraft) => void;
  command: PageCommandState;
  onSubmit: () => void;
};

export type OrganizationDirectoryPageProps = ProductDirectoryProps<OrganizationDirectoryRow> & {
  /** Defaults to `["legalName"]`. */
  detailColumns?: readonly OrganizationDirectoryColumn[];
  /** Adds "Create organization" to the page actions. */
  create?: OrganizationCreation;
};

const organizationColumns: Record<OrganizationDirectoryColumn, DirectoryColumn<OrganizationDirectoryRow>> = {
  legalName: { id: "legalName", title: "Legal name", sortable: true, render: (row) => row.legalName },
  reference: { id: "reference", title: "Reference", sortable: true, render: (row) => row.reference },
};

/** Caller supplies authorized organizations and their independently verified state. */
export function OrganizationDirectoryPage({
  detailColumns = ["legalName"],
  create,
  ...props
}: OrganizationDirectoryPageProps) {
  const pending = create?.command.kind === "pending";
  return (
    <EntityDirectory<OrganizationDirectoryRow>
      {...props}
      title={props.title ?? "Organizations"}
      identity="Organization"
      kind="organization"
      columns={detailColumns.map((column) => organizationColumns[column])}
      actions={
        create || props.actions ? (
          <>
            {create && (
              <Button type="button" onClick={() => create.onOpenChange(true)}>
                Create organization
              </Button>
            )}
            {props.actions}
          </>
        ) : undefined
      }
      before={create && !create.open && <PageCommandNotice state={create.command} />}
      after={
        create && (
          <ActionDialog
            open={create.open}
            title="Create organization"
            description="The server will validate authorization and persist the record before this workflow continues."
            confirmLabel="Create organization"
            pending={pending}
            pendingLabel="Creating organization"
            confirmDisabled={!create.draft.name.trim()}
            onClose={() => create.onOpenChange(false)}
            onConfirm={create.onSubmit}
          >
            <Stack>
              <Field label="Name" required>
                <Input
                  value={create.draft.name}
                  required
                  onChange={(event) => create.onDraftChange({ ...create.draft, name: event.target.value })}
                />
              </Field>
              <Field label="Legal name">
                <Input
                  value={create.draft.legalName}
                  onChange={(event) => create.onDraftChange({ ...create.draft, legalName: event.target.value })}
                />
              </Field>
              {create.command.kind === "failed" && <PageCommandNotice state={create.command} />}
            </Stack>
          </ActionDialog>
        )
      }
    />
  );
}

export type DeploymentDirectoryRow = EntityRow & {
  offering: string;
  operation: string;
  classes: string;
  /** When present, the classes cell links to this deployment's classes. */
  classesHref?: string;
};

export type DeploymentDraft = {
  offeringVersionId: string;
  /** Optional when the operation can derive an existing authorization. */
  authorizationId: string;
  name: string;
  /** `datetime-local` values. */
  startsAt: string;
  endsAt: string;
};

/** Deploys a published offering version for the selected operation. */
export type DeploymentLaunch = AdministrationFormState<DeploymentDraft> & {
  /** The read of offering versions the form chooses from. */
  offerings: QueryViewState;
  onRetryOfferings?: () => void;
  /** Published offering versions on the current page of the read. */
  offeringOptions: readonly { value: string; label: string }[];
  /** False when no authorized operation is selected; the form is not offered. */
  operationSelected: boolean;
  /** Cursor pages of the offering read. */
  offeringPaging?: { onFirstPage?: () => void; onNextPage?: () => void; loading?: boolean };
};

export type DeploymentDirectoryPageProps = ProductDirectoryProps<DeploymentDirectoryRow> & {
  deploy?: DeploymentLaunch;
};

/** Caller supplies authorized deployments and their independently verified state. */
export function DeploymentDirectoryPage({ deploy, ...props }: DeploymentDirectoryPageProps) {
  return (
    <EntityDirectory<DeploymentDirectoryRow>
      {...props}
      title={props.title ?? "Deployments"}
      identity="Deployment"
      kind="deployment"
      columns={[
        { id: "offering", title: "Offering version", sortable: true, render: (row) => row.offering },
        { id: "operation", title: "Operation", sortable: true, render: (row) => row.operation },
        {
          id: "classes",
          title: "Classes",
          sortable: true,
          render: (row) => (row.classesHref ? <Link href={row.classesHref}>{row.classes}</Link> : row.classes),
        },
      ]}
      after={deploy && <DeploymentLaunchPanel deploy={deploy} />}
    />
  );
}

function DeploymentLaunchPanel({ deploy }: { deploy: DeploymentLaunch }) {
  const ready = deploy.offerings.kind === "ready";
  return (
    <Panel
      title="Deploy an offering"
      description="Only a verified offering version and approved institutional authorization may be deployed."
    >
      <Stack>
        <QueryState state={deploy.offerings} onRetry={deploy.onRetryOfferings}>
          {!deploy.operationSelected ? (
            <EmptyState title="Select an authorized operation" />
          ) : deploy.offeringOptions.length ? (
            <AdministrationFieldForm
              label="Deploy an offering"
              state={deploy}
              submitLabel="Deploy offering"
              fields={[
                {
                  key: "offeringVersionId",
                  label: "Published offering version",
                  kind: "select",
                  options: deploy.offeringOptions,
                  required: true,
                },
                {
                  key: "authorizationId",
                  label: "Authorization ID",
                  description: "Required when the operation cannot derive an existing authorization.",
                },
                { key: "name", label: "Deployment name", required: true },
                { key: "startsAt", label: "Starts at", kind: "datetime-local", required: true },
                { key: "endsAt", label: "Ends at", kind: "datetime-local", required: true },
              ]}
            />
          ) : (
            ready && <EmptyState title="No published offering versions on this page" />
          )}
        </QueryState>
        {deploy.offeringPaging && (
          <CursorPageControls
            paging={{
              onPreviousPage: deploy.offeringPaging.onFirstPage,
              onNextPage: deploy.offeringPaging.onNextPage,
              loading: deploy.offeringPaging.loading,
            }}
            previousLabel="First offerings page"
            nextLabel="Next offerings page"
            label="Offering pages"
          />
        )}
      </Stack>
    </Panel>
  );
}
