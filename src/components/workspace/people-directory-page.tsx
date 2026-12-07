import { Link } from "../ui/link";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Inline, Stack } from "../ui/layout";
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
};

/** Standard people directory. Identity, role, scope, status and permitted
 * commands are caller projections; no account or role lifecycle is inferred. */
export function PeopleDirectoryPage({ table, overlays, ...page }: PeopleDirectoryPageProps) {
  const titleId = useId();
  return (
    <DirectoryPage {...page} titleId={titleId}>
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
      {overlays}
    </DirectoryPage>
  );
}
