import { Link } from "../ui/link";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { type ProductIconName } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { DirectoryPage, DirectoryTable, type DirectoryColumn } from "./directory-table";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";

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
  "children" | "titleId" | "title" | "eyebrow"
> & {
  table: Omit<
    ComponentProps<typeof DirectoryTable<T>>,
    "columns" | "rowKey" | "rowActionsPresentation" | "rowActionLabel"
  >;
  onOpen?: (id: string) => void;
  /** Caller-authorized record destination. */
  recordHref?: (id: string) => string | undefined;
  overlays?: ReactNode;
};

function EntityDirectory<T extends EntityRow>({
  title,
  identity,
  icon,
  columns,
  table,
  onOpen,
  recordHref,
  overlays,
  ...page
}: ProductDirectoryProps<T> & {
  title: string;
  identity: string;
  icon: ProductIconName;
  columns: readonly DirectoryColumn<T>[];
}) {
  const titleId = useId();
  return (
    <DirectoryPage {...page} width="wide" title={title} titleId={titleId} eyebrow="Administration">
      <DirectoryTable
        {...table}
        rowKey={(row) => row.id}
        rowActionsPresentation="menu"
        rowActionLabel={(row) => "Actions for " + row.name}
        columns={[
          {
            id: "name",
            title: identity,
            sortable: true,
            render: (row) => (
              <Inline wrap={false} gap="standard">
                {row.openAllowed && recordHref?.(row.id) ? (
                  <Link variant="entity" href={recordHref(row.id)} aria-label={"View details for " + row.name}>
                    <Avatar name={row.name} photoSrc={row.imageSrc} shape="square" fallbackIcon={icon} />
                  </Link>
                ) : (
                  <Avatar name={row.name} photoSrc={row.imageSrc} shape="square" fallbackIcon={icon} />
                )}
                <Stack gap="none">
                  {row.openAllowed && recordHref?.(row.id) ? (
                    <Link variant="entity" href={recordHref(row.id)}>
                      {row.name}
                    </Link>
                  ) : row.openAllowed && onOpen ? (
                    <Button variant="ghost" className="justify-start px-0 text-primary" onClick={() => onOpen(row.id)}>
                      {row.name}
                    </Button>
                  ) : (
                    <Typography className="font-semibold">{row.name}</Typography>
                  )}
                  {row.detail && (
                    <Typography variant="caption" tone="muted">
                      {row.detail}
                    </Typography>
                  )}
                </Stack>
              </Inline>
            ),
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
      {overlays}
    </DirectoryPage>
  );
}

export type ClassDirectoryRow = EntityRow & {
  delivery: string;
  sessions: string;
  capacity: string;
  deployment: string;
};

/** Caller supplies authorized classes and their independently verified state. */
export function ClassDirectoryPage(props: ProductDirectoryProps<ClassDirectoryRow>) {
  return (
    <EntityDirectory<ClassDirectoryRow>
      {...props}
      title="Classes"
      identity="Class"
      icon="class"
      columns={[
        { id: "delivery", title: "Delivery", sortable: true, render: (row) => row.delivery },
        { id: "sessions", title: "Sessions", sortable: true, render: (row) => row.sessions },
        { id: "capacity", title: "Capacity", sortable: true, render: (row) => row.capacity },
        { id: "deployment", title: "Deployment", sortable: true, render: (row) => row.deployment },
      ]}
    />
  );
}

export type OrganizationDirectoryRow = EntityRow & {
  legalName: string;
};

/** Caller supplies authorized organizations and their independently verified state. */
export function OrganizationDirectoryPage(props: ProductDirectoryProps<OrganizationDirectoryRow>) {
  return (
    <EntityDirectory<OrganizationDirectoryRow>
      {...props}
      title="Organizations"
      identity="Organization"
      icon="organization"
      columns={[{ id: "legalName", title: "Legal name", sortable: true, render: (row) => row.legalName }]}
    />
  );
}

export type DeploymentDirectoryRow = EntityRow & {
  offering: string;
  operation: string;
  classes: string;
};

/** Caller supplies authorized deployments and their independently verified state. */
export function DeploymentDirectoryPage(props: ProductDirectoryProps<DeploymentDirectoryRow>) {
  return (
    <EntityDirectory<DeploymentDirectoryRow>
      {...props}
      title="Deployments"
      identity="Deployment"
      icon="program"
      columns={[
        { id: "offering", title: "Offering version", sortable: true, render: (row) => row.offering },
        { id: "operation", title: "Operation", sortable: true, render: (row) => row.operation },
        { id: "classes", title: "Classes", sortable: true, render: (row) => row.classes },
      ]}
    />
  );
}
