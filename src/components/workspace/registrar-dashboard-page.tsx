import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { DirectoryTable, type DirectorySort } from "./directory-table";
import { FilterBar } from "./filter-bar";
import { EmptyState } from "./empty-state";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { EntityIdentity } from "./record-list";
import { DashboardLayout, DashboardPanel } from "./dashboard-layout";
import { OperationalMetricCard } from "./metric-card-layout";
import { StatusBadge, type StatusTone } from "./workspace-panel";

export type RegistrarApplication = {
  id: string;
  name: string;
  photoSrc?: string;
  program: string;
  received: string;
  status: string;
  tone: StatusTone;
  openAllowed: boolean;
};

export type RegistrarDashboardPageProps = {
  metrics: readonly { label: string; value: number | string }[];
  metricsAction?: ReactNode;
  rows: readonly RegistrarApplication[];
  query: string;
  onQueryChange: (query: string) => void;
  filters?: ReactNode;
  sort?: DirectorySort;
  onSort?: (sort: DirectorySort) => void;
  onOpen?: (id: string) => void;
  onClear?: () => void;
  queueActions?: ReactNode;
  related?: ReactNode;
  overlays?: ReactNode;
  notice?: ReactNode;
  pagination?: ReactNode;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
};

/** Application review, enrollment, academic placement and issuance are distinct owner facts. */
export function RegistrarDashboardPage({
  metrics,
  metricsAction,
  rows,
  query,
  onQueryChange,
  filters,
  sort,
  onSort,
  onOpen,
  onClear,
  queueActions,
  related,
  overlays,
  notice,
  pagination,
  loading,
  error,
  onRetry,
}: RegistrarDashboardPageProps) {
  const titleId = useId();
  const queueId = useId();
  return (
    <PageFrame id="registrar-overview" width="dashboard" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Registrar command center"
        subtitle="Enrollment records, document review and operational exceptions."
      />
      <QueryState loading={loading && "Loading registrar workspace…"} error={error} onRetry={onRetry}>
        <DashboardLayout
          tasks={
            queueActions && (
              <DashboardPanel title="Enrollment tasks">
                <Stack gap="standard">{queueActions}</Stack>
              </DashboardPanel>
            )
          }
          primary={
            <Stack gap="relaxed">
              {notice}
              {!!metrics.length && (
                <DashboardPanel title="Enrollment intelligence" action={metricsAction}>
                  <Grid columns={4}>
                    {metrics.map((metric) => (
                      <OperationalMetricCard key={metric.label} surface="plain" {...metric} />
                    ))}
                  </Grid>
                </DashboardPanel>
              )}
              <section id="application-queue" aria-labelledby={queueId}>
                <Stack>
                  <Inline justify="between">
                    <Typography as="h2" id={queueId} variant="section">
                      Enrollment work queue
                    </Typography>
                  </Inline>
                  <FilterBar
                    label="Applications"
                    searchLabel="Search applications"
                    query={query}
                    onQueryChange={onQueryChange}
                    filters={filters}
                  />
                  <DirectoryTable
                    density="compact"
                    label="Enrollment applications"
                    caption={rows.length + " matching applications"}
                    rows={rows}
                    rowKey={(row) => row.id}
                    rowLabel={(row) => row.name}
                    sort={sort}
                    onSort={onSort}
                    columns={[
                      {
                        id: "name",
                        title: "Applicant",
                        sortable: true,
                        render: (row) => (
                          <EntityIdentity name={row.name} kind="person" imageSrc={row.photoSrc} detail={row.id} />
                        ),
                      },
                      { id: "program", title: "Program", sortable: true, render: (row) => row.program },
                      { id: "received", title: "Received", render: (row) => row.received },
                      {
                        id: "status",
                        title: "Review status",
                        render: (row) => <StatusBadge tone={row.tone}>{row.status}</StatusBadge>,
                      },
                    ]}
                    rowActions={
                      onOpen
                        ? [
                            {
                              id: "open",
                              label: "Open",
                              allowed: (row) => row.openAllowed,
                              onClick: (row) => onOpen(row.id),
                            },
                          ]
                        : undefined
                    }
                    empty={
                      <EmptyState
                        kind="matches"
                        title="No matching applications"
                        actions={
                          onClear && (
                            <Button variant="outline" onClick={onClear}>
                              Clear filters
                            </Button>
                          )
                        }
                      />
                    }
                  />
                  {pagination}
                </Stack>
              </section>
              {related}
            </Stack>
          }
        />
        {overlays}
      </QueryState>
    </PageFrame>
  );
}
