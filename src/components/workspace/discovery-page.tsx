import { Children, useId, useState, type ReactNode } from "react";
import { LayoutGrid, List } from "lucide-react";
import { Button } from "../ui/button";
import { SegmentedControl } from "../ui/segmented-control";
import { Field } from "../ui/field";
import { Inline, Stack } from "../ui/layout";
import { Modal } from "../ui/modal";
import { Select } from "../ui/select";
import { Typography } from "../ui/typography";
import { ActionFooter } from "./action-footer";
import { FilterBar } from "./filter-bar";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { PageSection } from "./page-section";
import { QueryState, type QueryViewState } from "./query-state";
import { CardCollection } from "./record-layout";

export type DiscoveryFilterOption = {
  value: string;
  label: string;
};

export type DiscoveryFilter = {
  id: string;
  label: string;
  value: string;
  allLabel: string;
  options: readonly DiscoveryFilterOption[];
};

export type DiscoverySort = {
  label: string;
  value: string;
  options: readonly DiscoveryFilterOption[];
  onValueChange: (value: string) => void;
};

/** Controlled search inputs. The application owns matching, relevance, ranking and the visible result window. */
export type DiscoverySearchControls = {
  query: string;
  onQueryChange: (query: string) => void;
  searchLabel: string;
  searchPlaceholder?: string;
  filters?: readonly DiscoveryFilter[];
  onFilterChange: (id: string, value: string) => void;
  sort?: DiscoverySort;
  resultCount: number;
  resultCountLabel: (count: number) => string;
  clearLabel: string;
  onClear: () => void;
  filtersLabel: string;
  filtersDialogLabel: string;
  showResultsLabel: (count: number) => string;
};

/** Card or list presentation of one collection. */
export type CollectionView = "cards" | "list";

export type DiscoveryCollectionProps = {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  search?: DiscoverySearchControls;
  /** Editorial content appears only in unfiltered browsing, never above focused results. */
  feature?: ReactNode;
  empty?: ReactNode;
  loading?: ReactNode;
  error?: ReactNode;
  onRetry?: () => void;
  arrangement?: "bounded" | "fill" | "shelf" | "featured" | "list" | "ranked";
  /**
   * Card or list presentation of the same results. The caller owns the choice and supplies the list
   * rendering (normally a DirectoryTable of the same records); the toggle ends the filter row.
   */
  view?: { value: CollectionView; onValueChange: (value: CollectionView) => void; list: ReactNode };
};

function discoverySelect(
  label: string,
  value: string,
  options: readonly DiscoveryFilterOption[],
  onChange: (value: string) => void,
  allLabel?: string,
  key?: string,
) {
  return (
    <Field label={label} key={key}>
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        {allLabel !== undefined && <option value="">{allLabel}</option>}
        {options.map((option) => (
          <option value={option.value} key={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </Field>
  );
}

/**
 * Canonical embedded discovery section. Cards come from EntityCard/PersonCard and arrangement from CardCollection.
 * Search, filters and sorting are controlled; no query execution, recommendation or enrollment rules live here.
 */
export function DiscoveryCollection({
  title,
  description,
  children,
  search,
  feature,
  empty,
  loading,
  error,
  onRetry,
  arrangement,
  view,
}: DiscoveryCollectionProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtered = !!search && !!(search.query.trim() || search.filters?.some((filter) => filter.value));
  const itemCount = Children.count(children);
  const filterFields = search?.filters?.map((filter) =>
    discoverySelect(
      filter.label,
      filter.value,
      filter.options,
      (value) => search.onFilterChange(filter.id, value),
      filter.allLabel,
      filter.id,
    ),
  );
  const sort = search?.sort;
  const sortField = sort && discoverySelect(sort.label, sort.value, sort.options, sort.onValueChange);
  const appliedFilters = search?.filters?.flatMap((filter) => {
    if (!filter.value) return [];
    const option = filter.options.find((item) => item.value === filter.value);
    return [`${filter.label}: ${option?.label ?? filter.value}`];
  });
  const viewToggle = view && (
    <SegmentedControl
      label="View"
      hideLabel
      display="icon"
      options={[
        { value: "cards", label: "Card view", icon: <LayoutGrid className="size-5" aria-hidden="true" /> },
        { value: "list", label: "List view", icon: <List className="size-5" aria-hidden="true" /> },
      ]}
      value={view.value}
      onValueChange={(value) => view.onValueChange(value === "list" ? "list" : "cards")}
    />
  );
  const content = (
    <>
      {!filtered && !loading && !error && feature}
      {itemCount > 0 && view?.value === "list" && view.list}
      {itemCount > 0 && view?.value !== "list" && (
        <CardCollection arrangement={arrangement} label={arrangement === "shelf" ? `${title} (${itemCount})` : title}>
          {children}
        </CardCollection>
      )}
    </>
  );
  return (
    <PageSection title={title} description={description}>
      <Stack>
        {search && (
          <>
            <FilterBar
              query={search.query}
              onQueryChange={search.onQueryChange}
              searchLabel={search.searchLabel}
              searchPlaceholder={search.searchPlaceholder}
              label={title}
              filters={
                <>
                  <div className="hidden sm:contents">
                    {filterFields}
                    {sortField}
                  </div>
                  {viewToggle && <div className="self-end">{viewToggle}</div>}
                  {(search.filters?.length || search.sort) && (
                    <Button className="sm:hidden" variant="outline" onClick={() => setFiltersOpen(true)}>
                      {search.filtersLabel}
                    </Button>
                  )}
                </>
              }
            />
            {(search.filters?.length || search.sort) && (
              <Modal
                open={filtersOpen}
                onClose={() => setFiltersOpen(false)}
                title={search.filtersDialogLabel}
                presentation="sheet"
                footer={
                  <ActionFooter layout="dialog">
                    <Button variant="ghost" onClick={search.onClear}>
                      {search.clearLabel}
                    </Button>
                    <Button onClick={() => setFiltersOpen(false)}>{search.showResultsLabel(search.resultCount)}</Button>
                  </ActionFooter>
                }
              >
                <Stack>
                  {filterFields}
                  {sortField}
                </Stack>
              </Modal>
            )}
            <Inline justify="between" align="start">
              <Stack gap="compact" className="min-w-0">
                <Typography as="p" variant="caption" tone="muted" role="status">
                  {search.resultCountLabel(search.resultCount)}
                </Typography>
                {!!appliedFilters?.length && (
                  <Typography as="p" variant="caption" tone="muted">
                    {appliedFilters.join(" · ")}
                  </Typography>
                )}
              </Stack>
              {filtered && (
                <Button variant="ghost" size="sm" onClick={search.onClear}>
                  {search.clearLabel}
                </Button>
              )}
            </Inline>
          </>
        )}
        {!search && viewToggle && <Inline justify="end">{viewToggle}</Inline>}
        <QueryState
          state={
            loading
              ? { kind: "loading", message: loading === true ? undefined : loading, skeleton: "list" }
              : error
                ? { kind: "error", message: error }
                : { kind: "ready", isEmpty: itemCount === 0 }
          }
          empty={empty}
          onRetry={onRetry}
        >
          {content}
        </QueryState>
      </Stack>
    </PageSection>
  );
}

export type DiscoveryPageProps = PageFrameOptions & {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  breadcrumbs?: ReactNode;
  /** Editorial browsing is hidden while focused is true, keeping search results free of unrelated promotion. */
  browse?: ReactNode;
  focused?: boolean;
  children: ReactNode;
  /**
   * One read behind every section, as the caller observes it. While it is not ready the sections are replaced by
   * its loading, error or restricted presentation; a ready, empty read shows `empty`; a partial read keeps the
   * sections and says more may exist.
   */
  state?: QueryViewState;
  onRetry?: () => void;
  empty?: ReactNode;
};

/** Full discovery page; compose editorial, focused search and contextual sections with DiscoveryCollection. */
export function DiscoveryPage({
  title,
  subtitle,
  actions,
  breadcrumbs,
  browse,
  focused,
  children,
  state,
  onRetry,
  empty,
  frameId,
}: DiscoveryPageProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title={title}
        subtitle={subtitle}
        presentation="collection"
        actions={actions}
        breadcrumbs={breadcrumbs}
      />
      {state ? (
        <QueryState state={state} onRetry={onRetry} empty={empty}>
          <Stack gap="section">
            {!focused && browse}
            {children}
          </Stack>
        </QueryState>
      ) : (
        <Stack gap="section">
          {!focused && browse}
          {children}
        </Stack>
      )}
    </PageFrame>
  );
}
