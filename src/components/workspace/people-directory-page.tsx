import { Link } from "../ui/link";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Grid, Inline, Stack } from "../ui/layout";
import { Button } from "../ui/button";
import { EntityCard, RecordAttribution } from "./record-layout";
import { QueryState } from "./query-state";
import { Typography } from "../ui/typography";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";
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
    "columns" | "rowKey" | "rowActionLabel" | "rowActionsPresentation"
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
  return (
    <DirectoryPage {...page} titleId={titleId}>
      {canBrowseCards && (
        <Inline>
          <Button size="sm" variant="outline" aria-pressed={!showCards} onClick={() => setView("list")}>
            List view
          </Button>
          <Button size="sm" variant="outline" aria-pressed={showCards} onClick={() => setView("cards")}>
            Card view
          </Button>
        </Inline>
      )}
      {showCards ? (
        <QueryState
          loading={table.loading}
          error={table.error}
          onRetry={table.onRetry}
          isEmpty={!table.rows.length}
          empty={table.empty}
        >
          <Stack>
            <Grid columns={3} aria-label="People profiles">
              {table.rows.map((row) => (
                <EntityCard
                  key={row.id}
                  presentation="rich"
                  title={row.name}
                  headingLevel="h2"
                  href={row.profileHref}
                  leading={<Avatar name={row.name} photoSrc={row.photoSrc} />}
                  subtitle={row.role}
                  status={row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>}
                  facts={[{ label: "Scope", value: <RecordAttribution name={row.scope} href={row.scopeHref} /> }]}
                >
                  {row.secondary}
                </EntityCard>
              ))}
            </Grid>
            {table.pagination}
          </Stack>
        </QueryState>
      ) : (
        <DirectoryTable
          {...table}
          rowKey={(row) => row.id}
          rowActionsPresentation="menu"
          rowActionLabel={(row) => "Actions for " + row.name}
          columns={[
            {
              id: "name",
              title: "Person",
              sortable: true,
              render: (row) => (
                <Inline wrap={false} gap="standard">
                  {row.profileHref ? (
                    <Link variant="entity" href={row.profileHref} aria-label={"View profile for " + row.name}>
                      <Avatar name={row.name} photoSrc={row.photoSrc} />
                    </Link>
                  ) : (
                    <Avatar name={row.name} photoSrc={row.photoSrc} />
                  )}
                  <Stack gap="none" className="min-w-0">
                    {row.profileHref ? (
                      <Link variant="entity" href={row.profileHref}>
                        {row.name}
                      </Link>
                    ) : (
                      <Typography as="span" className="font-semibold">
                        {row.name}
                      </Typography>
                    )}
                    {row.secondary && (
                      <Typography as="span" variant="caption" tone="muted">
                        {row.secondary}
                      </Typography>
                    )}
                  </Stack>
                </Inline>
              ),
            },
            { id: "role", title: "Role", sortable: true, render: (row) => row.role },
            {
              id: "scope",
              title: "Scope",
              sortable: true,
              render: (row) =>
                row.scopeHref ? (
                  <Link variant="entity" href={row.scopeHref}>
                    {row.scope}
                  </Link>
                ) : (
                  row.scope
                ),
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
