import { Link } from "../ui/link";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { SegmentedControl } from "../ui/segmented-control";
import { CardCollection, PersonCard, RecordAttribution } from "./record-layout";
import { QueryState, type QueryViewState } from "./query-state";
import { EntityIdentity } from "./record-list";
import { TagCollection, type TagOption } from "./entity-relationships";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { DirectoryPage, DirectoryTable } from "./directory-table";
import { CursorPageControls } from "./cursor-page-controls";
import {
  PeopleAdministrationSections,
  PeopleDirectoryControls,
  PeopleDirectoryLead,
  type PeopleAdministration,
} from "./people-administration";

export type {
  PeopleAdministration,
  PeopleDirectoryFilter,
  PeopleInvitationDraft,
  PeopleRecordReference,
  PeopleRoleAssignmentDraft,
  PeopleRoleAssignmentRow,
  PeopleStaffInvitationRow,
} from "./people-administration";

/** One of a person's roles and where it applies, already formatted by the caller. */
export type PeopleDirectoryRoleAssignment = {
  id: string;
  role: string;
  /** Where the role applies, such as "Site: North campus". */
  scope: string;
  scopeHref?: string;
  /** Shown after the scope when the role is not active, such as "invited". */
  state?: string;
};

export type PeopleDirectoryRow = {
  id: string;
  name: string;
  photoSrc?: string;
  secondary?: string;
  role: string;
  scope: string;
  /**
   * The person's link, rendered as a native anchor in the list and card views. The caller owns it and may
   * carry its own state in it, such as the applied directory search in a query string.
   */
  profileHref?: string;
  scopeHref?: string;
  status?: { label: string; tone: StatusTone };
  /** Every role the person holds or was invited to, for the "assignments" role presentation. */
  roles?: readonly PeopleDirectoryRoleAssignment[];
  /**
   * What the viewer may use to reach the person, for the "contact" detail column. `note` stands in
   * when the person is reached through someone else, such as "Contact through their guardian".
   */
  contact?: { email?: string; phone?: string; note?: string };
  /** Plain labels, for the "tags" detail column. */
  tags?: readonly TagOption[];
};

export type PeopleDirectoryPageProps = Omit<ComponentProps<typeof DirectoryPage>, "children" | "titleId"> & {
  table: Omit<
    ComponentProps<typeof DirectoryTable<PeopleDirectoryRow>>,
    "columns" | "rowKey" | "rowLabel" | "rowActionsPresentation"
  >;
  overlays?: ReactNode;
  /** Browse-only alternative. Keep operational selection and commands in the table. */
  enableCardView?: boolean;
  /**
   * "single" (default) shows the row's role and scope in their own columns. "assignments" lists each
   * row's `roles` in one "Roles and where they apply" column and omits the status column.
   */
  rolePresentation?: "single" | "assignments";
  /** Extra columns after the person: how to reach them and their tags. */
  detailColumns?: readonly ("contact" | "tags")[];
  /** Present when the person came from Launch Studio; the header links back to it unless `breadcrumbs` is given. */
  returnToLaunchHref?: string | undefined;
  /**
   * Opens a person beside the directory, such as in a drawer with a PersonInspector. The person's
   * name becomes a button; without it the name follows `profileHref`.
   */
  onOpenPerson?: (row: PeopleDirectoryRow) => void;
  /** The person open beside the directory; their row is marked as current. */
  currentPersonId?: string;
  /** Organization administration around the directory: filters, export, assignments, invitations and commands. */
  administration?: PeopleAdministration;
  /** Cursor pages of the directory, in the list and card views. Ignored when `table.pagination` is given. */
  paging?: {
    /** Omit when there is no previous page. */
    onPreviousPage?: () => void;
    /** Omit when there is no next page. */
    onNextPage?: () => void;
    /** Disables both while a page loads. */
    loading?: boolean;
    /** Defaults to "Previous". */
    previousLabel?: string;
    /** Defaults to "Next". */
    nextLabel?: string;
  };
};

function RoleAssignments({ roles }: { roles: readonly PeopleDirectoryRoleAssignment[] }) {
  return (
    <Stack gap="compact">
      {roles.map((role) => (
        <span key={role.id}>
          {role.role} · <RecordAttribution name={role.scope} href={role.scopeHref} />
          {role.state ? ` (${role.state})` : null}
        </span>
      ))}
    </Stack>
  );
}

function ContactCell({ row }: { row: PeopleDirectoryRow }) {
  const contact = row.contact;
  if (!contact) return null;
  return (
    <Stack gap="compact" className="min-w-0 [overflow-wrap:anywhere]">
      {contact.email && <a href={"mailto:" + contact.email}>{contact.email}</a>}
      {contact.phone && <a href={"tel:" + contact.phone.replace(/[^+\d]/g, "")}>{contact.phone}</a>}
      {contact.note && (
        <Typography variant="caption" tone="muted">
          {contact.note}
        </Typography>
      )}
    </Stack>
  );
}

/** Standard people directory. Identity, role, scope, status and permitted
 * commands are caller projections; no account or role lifecycle is inferred. */
export function PeopleDirectoryPage({
  table,
  overlays,
  enableCardView = false,
  rolePresentation = "single",
  administration,
  paging,
  detailColumns = [],
  onOpenPerson,
  currentPersonId,
  returnToLaunchHref,
  ...page
}: PeopleDirectoryPageProps) {
  const titleId = useId();
  const [view, setView] = useState<"list" | "cards">("list");
  const canBrowseCards = enableCardView && !table.onSelectionChange && !table.bulkActions?.length;
  const showCards = canBrowseCards && view === "cards";
  const pagination =
    table.pagination ??
    (paging && (
      <CursorPageControls paging={paging} previousLabel={paging.previousLabel} nextLabel={paging.nextLabel} />
    ));
  const cardState: QueryViewState =
    table.state?.kind === "ready"
      ? { ...table.state, isEmpty: !table.rows.length }
      : (table.state ?? { kind: "ready", isEmpty: !table.rows.length });
  return (
    <DirectoryPage
      {...page}
      breadcrumbs={
        page.breadcrumbs ??
        (returnToLaunchHref ? <Link href={returnToLaunchHref}>Return to Launch Studio</Link> : undefined)
      }
      titleId={titleId}
      filters={
        administration ? (
          <>
            <PeopleDirectoryControls administration={administration} />
            {page.filters}
          </>
        ) : (
          page.filters
        )
      }
    >
      {administration && <PeopleDirectoryLead administration={administration} />}
      {canBrowseCards && (
        <SegmentedControl
          label="People view"
          hideLabel
          size="compact"
          options={[
            { value: "list", label: "List view" },
            { value: "cards", label: "Card view" },
          ]}
          value={showCards ? "cards" : "list"}
          onValueChange={(value) => setView(value === "cards" ? "cards" : "list")}
        />
      )}
      {showCards ? (
        <QueryState state={cardState} onRetry={table.onRetry} empty={table.empty}>
          <Stack>
            <CardCollection arrangement="fill" label="People profiles">
              {table.rows.map((row) => (
                <PersonCard
                  key={row.id}
                  name={row.name}
                  headingLevel="h2"
                  href={row.profileHref}
                  photoSrc={row.photoSrc}
                  roles={[row.role]}
                  status={row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>}
                  facts={[{ label: "Scope", value: <RecordAttribution name={row.scope} href={row.scopeHref} /> }]}
                >
                  {row.secondary}
                </PersonCard>
              ))}
            </CardCollection>
            {pagination}
          </Stack>
        </QueryState>
      ) : (
        <DirectoryTable
          stickyHeader
          {...table}
          pagination={pagination}
          rowKey={(row) => row.id}
          rowActionsPresentation="menu"
          rowLabel={(row) => row.name}
          currentKey={currentPersonId}
          columns={[
            {
              id: "name",
              title: "Person",
              sortable: true,
              render: (row) =>
                onOpenPerson ? (
                  <EntityIdentity
                    name={row.name}
                    kind="person"
                    imageSrc={row.photoSrc}
                    detail={row.secondary}
                    onOpen={() => onOpenPerson(row)}
                  />
                ) : (
                  <EntityIdentity
                    name={row.name}
                    kind="person"
                    imageSrc={row.photoSrc}
                    detail={row.secondary}
                    href={row.profileHref}
                  />
                ),
            },
            ...(detailColumns.includes("contact")
              ? [{ id: "contact", title: "Contact", render: (row: PeopleDirectoryRow) => <ContactCell row={row} /> }]
              : []),
            ...(detailColumns.includes("tags")
              ? [
                  {
                    id: "tags",
                    title: "Tags",
                    render: (row: PeopleDirectoryRow) =>
                      row.tags?.length ? <TagCollection tags={row.tags} label={"Tags for " + row.name} /> : null,
                  },
                ]
              : []),
            ...(rolePresentation === "assignments"
              ? [
                  {
                    id: "roles",
                    title: "Roles and where they apply",
                    render: (row: PeopleDirectoryRow) => <RoleAssignments roles={row.roles ?? []} />,
                  },
                ]
              : [
                  { id: "role", title: "Role", sortable: true, render: (row: PeopleDirectoryRow) => row.role },
                  {
                    id: "scope",
                    title: "Scope",
                    sortable: true,
                    render: (row: PeopleDirectoryRow) => <RecordAttribution name={row.scope} href={row.scopeHref} />,
                  },
                  {
                    id: "status",
                    title: "Status",
                    sortable: true,
                    render: (row: PeopleDirectoryRow) =>
                      row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
                  },
                ]),
          ]}
        />
      )}
      {administration && <PeopleAdministrationSections administration={administration} />}
      {overlays}
    </DirectoryPage>
  );
}
