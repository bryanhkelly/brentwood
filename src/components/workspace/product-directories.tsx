import { useId, type ComponentProps, type ReactNode } from "react";
import { DirectoryPage, DirectoryTable, type DirectoryColumn } from "./directory-table";
import { EntityIdentity } from "./record-list";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { recordTarget } from "./record-command";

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
  "children" | "titleId" | "title"
> & {
  table: Omit<ComponentProps<typeof DirectoryTable<T>>, "columns" | "rowKey" | "rowActionsPresentation" | "rowLabel">;
  onOpen?: (id: string) => void;
  /** Caller-authorized record destination. */
  recordHref?: (id: string) => string | undefined;
  overlays?: ReactNode;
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
  ...page
}: ProductDirectoryProps<T> & {
  title: string;
  identity: string;
  kind: "class" | "organization" | "deployment";
  columns: readonly DirectoryColumn<T>[];
}) {
  const titleId = useId();
  return (
    <DirectoryPage {...page} width="wide" title={title} titleId={titleId}>
      <DirectoryTable
        stickyHeader
        {...table}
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
      kind="class"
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
      kind="organization"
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
      kind="deployment"
      columns={[
        { id: "offering", title: "Offering version", sortable: true, render: (row) => row.offering },
        { id: "operation", title: "Operation", sortable: true, render: (row) => row.operation },
        { id: "classes", title: "Classes", sortable: true, render: (row) => row.classes },
      ]}
    />
  );
}
