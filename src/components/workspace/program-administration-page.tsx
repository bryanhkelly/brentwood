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
                columns={[
                  {
                    id: "name",
                    title: "Offering",
                    render: (row) => (
                      <Stack gap="none">
                        {row.editAllowed && onEdit ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="max-w-[14rem] justify-start px-0 py-1 text-left text-sm text-primary underline underline-offset-4"
                            onClick={() => onEdit(row.id)}
                          >
                            <span className="sr-only">Edit </span>
                            <span className="min-w-0 [overflow-wrap:anywhere]">{row.name}</span>
                          </Button>
                        ) : (
                          <Typography className="font-semibold">{row.name}</Typography>
                        )}
                        <Typography variant="caption" tone="muted">
                          {row.site}
                        </Typography>
                      </Stack>
                    ),
                  },
                  { id: "delivery", title: "Delivery", render: (row) => row.delivery },
                  {
                    id: "seats",
                    title: "Enrolled / capacity",
                    render: (row) => <span className="tabular-nums">{row.capacity}</span>,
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
