import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Stack } from "../ui/layout";
import { SegmentedControl } from "../ui/segmented-control";
import { CardCollection, PersonCard, RecordAttribution } from "./record-layout";
import { QueryState, type QueryViewState } from "./query-state";
import { EntityIdentity } from "./record-list";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { DirectoryPage, DirectoryTable } from "./directory-table";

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
};

export type PeopleDirectoryPageProps = Omit<ComponentProps<typeof DirectoryPage>, "children" | "titleId"> & {
  table: Omit<
    ComponentProps<typeof DirectoryTable<PeopleDirectoryRow>>,
    "columns" | "rowKey" | "rowLabel" | "rowActionsPresentation"
  >;
  overlays?: ReactNode;
  /** Browse-only alternative. Keep operational selection and commands in the table. */
  enableCardView?: boolean;
};

/** Standard people directory. Identity, role, scope, status and permitted
 * commands are caller projections; no account or role lifecycle is inferred. */
export function PeopleDirectoryPage({ table, overlays, enableCardView = false, ...page }: PeopleDirectoryPageProps) {
  const titleId = useId();
  const [view, setView] = useState<"list" | "cards">("list");
  const canBrowseCards = enableCardView && !table.onSelectionChange && !table.bulkActions?.length;
  const showCards = canBrowseCards && view === "cards";
  const cardState: QueryViewState =
    table.state?.kind === "ready"
      ? { ...table.state, isEmpty: !table.rows.length }
      : (table.state ?? { kind: "ready", isEmpty: !table.rows.length });
  return (
    <DirectoryPage {...page} titleId={titleId}>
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
            { id: "role", title: "Role", sortable: true, render: (row) => row.role },
            {
              id: "scope",
              title: "Scope",
              sortable: true,
              render: (row) => <RecordAttribution name={row.scope} href={row.scopeHref} />,
            },
            {
              id: "status",
              title: "Status",
              sortable: true,
              render: (row) => row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
            },
          ]}
        />
      )}
      {overlays}
    </DirectoryPage>
  );
}
