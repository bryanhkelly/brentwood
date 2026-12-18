import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Stack } from "../ui/layout";
import { SegmentedControl } from "../ui/segmented-control";
import { CardCollection, PersonCard, RecordAttribution } from "./record-layout";
import { QueryState, type QueryViewState } from "./query-state";
import { EntityIdentity } from "./record-list";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { DirectoryPage, DirectoryTable } from "./directory-table";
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
  profileHref?: string;
  scopeHref?: string;
  status?: { label: string; tone: StatusTone };
  /** Every role the person holds or was invited to, for the "assignments" role presentation. */
  roles?: readonly PeopleDirectoryRoleAssignment[];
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
  /** Organization administration around the directory: filters, export, assignments, invitations and commands. */
  administration?: PeopleAdministration;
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

/** Standard people directory. Identity, role, scope, status and permitted
 * commands are caller projections; no account or role lifecycle is inferred. */
export function PeopleDirectoryPage({
  table,
  overlays,
  enableCardView = false,
  rolePresentation = "single",
  administration,
  ...page
}: PeopleDirectoryPageProps) {
  const titleId = useId();
  const [view, setView] = useState<"list" | "cards">("list");
  const canBrowseCards = enableCardView && !table.onSelectionChange && !table.bulkActions?.length;
  const showCards = canBrowseCards && view === "cards";
  const cardState: QueryViewState =
    table.state?.kind === "ready"
      ? { ...table.state, isEmpty: !table.rows.length }
      : (table.state ?? { kind: "ready", isEmpty: !table.rows.length });
  return (
    <DirectoryPage
      {...page}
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
            {table.pagination}
          </Stack>
        </QueryState>
      ) : (
        <DirectoryTable
          stickyHeader
          {...table}
          rowKey={(row) => row.id}
          rowActionsPresentation="menu"
          rowLabel={(row) => row.name}
          columns={[
            {
              id: "name",
              title: "Person",
              sortable: true,
              render: (row) => (
                <EntityIdentity
                  name={row.name}
                  kind="person"
                  imageSrc={row.photoSrc}
                  detail={row.secondary}
                  href={row.profileHref}
                />
              ),
            },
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
