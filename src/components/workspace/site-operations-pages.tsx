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
import { type QueryViewState } from "./query-state";
import { RecordFacts } from "./record-layout";
import { Panel } from "./workspace-panel";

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

export type FieldTripsPageProps = PageFrameOptions & {
  site: string;
  destination: string;
  approved: boolean;
  consent: string;
  onApprove: () => void;
};
export function FieldTripsPage({ site, destination, approved, consent, onApprove, frameId }: FieldTripsPageProps) {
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
      <Notice>Trip approval does not establish individual permission to participate.</Notice>
    </OperationsFrame>
  );
}

export type SchoolYearSetupPageProps = PageFrameOptions & {
  site: string;
  year: string;
  firstDay: string;
  lastDay: string;
  confirmed: boolean;
  onConfirm: () => void;
  onEdit?: () => void;
};
export function SchoolYearSetupPage({
  site,
  year,
  firstDay,
  lastDay,
  confirmed,
  onConfirm,
  onEdit,
  frameId,
}: SchoolYearSetupPageProps) {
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
  /** When the link opens, such as "Jan 4, 2027, 9:00 AM to no end". */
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

/** Keys of the other presentation, absent from this one. */
type Absent<T> = { [K in keyof T]?: never };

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
    { id: "state", title: "State", render: (link) => link.state },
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

export type EnrichmentProgramsPageProps = PageFrameOptions & {
  site: string;
  season: string;
  offering: string;
  reviewed: boolean;
  onReview: () => void;
};
export function EnrichmentProgramsPage({
  site,
  season,
  offering,
  reviewed,
  onReview,
  frameId,
}: EnrichmentProgramsPageProps) {
  return (
    <OperationsFrame title="Enrichment review" subtitle={site} frameId={frameId}>
      <RecordFacts
        label="Extended learning evidence"
        items={[
          { label: "Season", value: season },
          { label: "Offering", value: offering },
          { label: "Review", value: reviewed ? "Reviewed" : "Awaiting independent review" },
        ]}
      />
      <Button disabled={reviewed} onClick={onReview}>
        Record evidence review
      </Button>
      <Notice>Review alone does not activate enrollment.</Notice>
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
        label="Connected operational evidence"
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
