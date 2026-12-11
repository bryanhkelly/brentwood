import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Inline, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { Typography } from "../ui/typography";
import { DirectoryTable } from "./directory-table";
import { EmptyState } from "./empty-state";
import { FilterBar } from "./filter-bar";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { EntityIdentity } from "./record-list";
import { RecordFacts, type RecordFact } from "./record-layout";
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";

export type ProgramOfferingRow = {
  id: string;
  name: string;
  site: string;
  delivery: string;
  capacity: string;
  state: string;
  tone: StatusTone;
  editAllowed: boolean;
};

export type ProgramAdministrationPageProps = {
  programs: readonly { id: string; name: string }[];
  selectedProgramId: string;
  program?: { name: string; description: string; facts: readonly RecordFact[] };
  onProgramChange: (id: string) => void;
  offerings: readonly ProgramOfferingRow[];
  query: string;
  onQueryChange: (query: string) => void;
  filters?: ReactNode;
  onClear?: () => void;
  onCreateProgram?: () => void;
  onAdd?: () => void;
  onEdit?: (id: string) => void;
  overlays?: ReactNode;
  notice?: ReactNode;
  related?: ReactNode;
  pagination?: ReactNode;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
};

/** Published versions and local operating authorization are supplied independently. */
export function ProgramAdministrationPage({
  programs,
  selectedProgramId,
  program,
  onProgramChange,
  offerings,
  query,
  onQueryChange,
  filters,
  onClear,
  onCreateProgram,
  onAdd,
  onEdit,
  overlays,
  notice,
  related,
  pagination,
  loading,
  error,
  onRetry,
}: ProgramAdministrationPageProps) {
  const titleId = useId();
  const offeringsId = useId();
  return (
    <PageFrame id="portfolio" width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Program administration"
        subtitle="Manage the program portfolio and its site-specific offerings."
        actions={onCreateProgram && <Button onClick={onCreateProgram}>Create program</Button>}
      />
      <QueryState loading={loading && "Loading programs…"} error={error} onRetry={onRetry}>
        <Stack gap="relaxed">
          <div className="max-w-lg">
            <Field label="Program">
              <Select value={selectedProgramId} onChange={(event) => onProgramChange(event.target.value)}>
                {programs.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          {program && (
            <Panel title={program.name}>
              <Stack>
                <Typography as="p">{program.description}</Typography>
                <RecordFacts items={program.facts} />
              </Stack>
            </Panel>
          )}
          {notice}
          <section id="offerings" aria-labelledby={offeringsId}>
            <Stack>
              <Inline justify="between">
                <Typography as="h2" id={offeringsId} variant="section">
                  Offerings
                </Typography>
                {onAdd && <Button onClick={onAdd}>Add offering</Button>}
              </Inline>
              <FilterBar
                label="Offerings"
                searchLabel="Search offerings"
                query={query}
                onQueryChange={onQueryChange}
                filters={filters}
              />
              <DirectoryTable
                label="Program offerings"
                caption={offerings.length + " matching offerings"}
                density="compact"
                rows={offerings}
                rowKey={(row) => row.id}
                rowLabel={(row) => row.name}
                rowActions={
                  onEdit && [
                    {
                      id: "edit",
                      label: "Edit",
                      allowed: (row) => !!row.editAllowed,
                      onClick: (row) => onEdit(row.id),
                    },
                  ]
                }
                columns={[
                  {
                    id: "name",
                    title: "Offering",
                    render: (row) => <EntityIdentity name={row.name} detail={row.site} />,
                  },
                  { id: "delivery", title: "Delivery", render: (row) => row.delivery },
                  {
                    id: "seats",
                    title: "Enrolled / capacity",
                    align: "end",
                    render: (row) => row.capacity,
                  },
                  {
                    id: "state",
                    title: "State",
                    render: (row) => <StatusBadge tone={row.tone}>{row.state}</StatusBadge>,
                  },
                ]}
                empty={
                  <EmptyState
                    title="No matching offerings"
                    kind="matches"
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
          {overlays}
        </Stack>
      </QueryState>
    </PageFrame>
  );
}
