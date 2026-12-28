import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/choice";
import { OverflowMenu } from "../ui/menu";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHead,
  type TableDensity,
} from "../ui/table";
import { QueryState, type QueryViewState } from "./query-state";
import { EmptyState } from "./empty-state";
import { FilterBar } from "./filter-bar";
import { DirectoryBulkActions, type DirectoryBulkAction } from "./directory-bulk-actions";
import { WorkspaceShell, type WorkspaceShellProps } from "./workspace-shell";
import { useScopedBrentwood } from "../ui/core-context";
import { collectionStrings } from "../ui/pattern-strings";
import { RailLayout } from "./rail-layout";

const scopedStrings = { collection: collectionStrings };

export function DirectoryPage({
  query,
  onQueryChange,
  searchLabel: searchLabelProp,
  searchPlaceholder,
  filters,
  views,
  view,
  onViewChange,
  navigation,
  navigationSummary,
  children,
  ...shell
}: Omit<WorkspaceShellProps, "children"> & {
  query: string;
  onQueryChange: (query: string) => void;
  searchLabel?: string;
  searchPlaceholder?: string;
  filters?: ReactNode;
  views?: readonly { value: string; label: string; icon: ReactNode }[];
  view?: string;
  onViewChange?: (view: string) => void;
  /**
   * Views of the directory in a start rail, usually a RailNavigation of everyday views, circles,
   * lists and tags. On narrow screens it folds behind a "Views" disclosure above the records.
   */
  navigation?: ReactNode;
  /** The current view's name, shown on the folded disclosure. */
  navigationSummary?: string;
  children: ReactNode;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const searchLabel = searchLabelProp ?? strings.collection.search;
  const records = (
    <>
      <FilterBar
        label={typeof shell.title === "string" ? shell.title : strings.collection.directory}
        query={query}
        onQueryChange={onQueryChange}
        searchLabel={searchLabel}
        searchPlaceholder={searchPlaceholder}
        filters={filters}
        views={views}
        view={view}
        onViewChange={onViewChange}
      />
      {children}
    </>
  );
  return (
    <WorkspaceShell width="wide" {...shell} headerPresentation="collection">
      {navigation ? (
        <RailLayout
          placement="start"
          rail={navigation}
          collapsible={{ label: strings.collection.views, summary: navigationSummary }}
        >
          <div className="flex min-w-0 flex-col gap-[var(--space-standard)]">{records}</div>
        </RailLayout>
      ) : (
        records
      )}
    </WorkspaceShell>
  );
}

export type DirectoryColumn<T> = {
  id: string;
  title: string;
  render: (row: T) => ReactNode;
  sortable?: boolean;
  /** `end` aligns numbers so magnitudes can be compared down the column. */
  align?: "start" | "end";
};
export type DirectorySort = { column: string; direction: "ascending" | "descending" };
export type DirectoryRowAction<T> = {
  id: string;
  label: string | ((row: T) => string);
  allowed: (row: T) => boolean;
  disabled?: (row: T) => boolean;
  destructive?: boolean;
  onClick: (row: T) => void;
};

/** Selection for one row or the page. The label gives the small native control a comfortable target. */
function SelectionCheckbox({
  label,
  checked,
  mixed = false,
  disabled,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  mixed?: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <label data-type="label" className="v7-type flex size-10 items-center justify-center">
      <Checkbox
        ref={(input) => {
          if (input) input.indeterminate = mixed;
        }}
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onCheckedChange(event.target.checked)}
      />
    </label>
  );
}

/**
 * The table for record collections. The first displayed column identifies the row and is its header.
 * Where the container is too narrow for columns, each record becomes a labeled stack; keep columns
 * with `narrow="scroll"` only when people compare values across rows.
 */
export function DirectoryTable<T>({
  label,
  caption,
  rows,
  columns,
  rowKey,
  sort,
  onSort,
  sortOrder,
  onSortOrderChange,
  visibleColumns,
  columnWidths,
  pinnedColumn,
  configuration,
  state,
  loading,
  error,
  onRetry,
  empty,
  pagination,
  selectedKeys,
  onSelectionChange,
  rowActions,
  rowActionsPresentation = "inline",
  rowLabel,
  currentKey,
  bulkActions,
  bulkPending,
  density = "standard",
  stickyHeader = false,
  narrow = "stack",
}: {
  label: string;
  caption: string;
  rows: readonly T[];
  columns: readonly DirectoryColumn<T>[];
  rowKey: (row: T) => string;
  sort?: DirectorySort;
  onSort?: (sort: DirectorySort) => void;
  /** Ordered sort criteria; caller applies them before pagination. */
  sortOrder?: readonly DirectorySort[];
  onSortOrderChange?: (sort: readonly DirectorySort[]) => void;
  /** Caller-selected column order and visibility. */
  visibleColumns?: readonly string[];
  columnWidths?: Readonly<Record<string, "compact" | "standard" | "wide">>;
  /** One leading column that stays in view while the others scroll. */
  pinnedColumn?: string;
  configuration?: ReactNode;
  /** Caller-observed lifecycle; denial and failure replace records and commands. */
  state?: QueryViewState;
  /** Earlier callers pass a loading message instead of `state`. */
  loading?: ReactNode | false;
  /** Earlier callers pass an error message instead of `state`. */
  error?: ReactNode;
  onRetry?: () => void;
  empty?: ReactNode;
  pagination?: ReactNode;
  selectedKeys?: ReadonlySet<string>;
  onSelectionChange?: (keys: ReadonlySet<string>) => void;
  rowActions?: readonly DirectoryRowAction<T>[];
  rowActionsPresentation?: "inline" | "menu";
  /** Names the record in selection and row menus. Defaults to its key. */
  rowLabel?: (row: T) => string;
  /** The record open beside the table, such as in an inspector drawer; its row is marked as current. */
  currentKey?: string;
  bulkActions?: readonly DirectoryBulkAction[];
  bulkPending?: boolean;
  density?: TableDensity;
  /** Scrolls long pages of records inside the table, with the column headings in view. */
  stickyHeader?: boolean;
  narrow?: "stack" | "scroll";
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const identityColumn = columns[0];
  const visible = visibleColumns
    ? Array.from(new Set(visibleColumns)).flatMap((id) => columns.filter((column) => column.id === id))
    : [...columns];
  // The first declared column identifies the record regardless of display
  // order. Older persisted column preferences may omit it.
  if (identityColumn && !visible.some((column) => column.id === identityColumn.id)) visible.unshift(identityColumn);
  const criteria = sortOrder ?? (sort ? [sort] : []);
  const [additiveSort, setAdditiveSort] = useState(false);
  const selectable = !!selectedKeys && !!onSelectionChange;
  const pinned = visible.find((column) => column.id === pinnedColumn);
  const displayed = pinned ? [pinned, ...visible.filter((column) => column !== pinned)] : visible;
  function sortBy(column: string, additive: boolean) {
    const previous = criteria.find((item) => item.column === column);
    const next: DirectorySort = { column, direction: previous?.direction === "ascending" ? "descending" : "ascending" };
    if (onSortOrderChange) {
      onSortOrderChange(
        additive
          ? previous
            ? criteria.map((item) => (item.column === column ? next : item))
            : [...criteria, next]
          : [next],
      );
    } else onSort?.(next);
  }
  const nameOf = rowLabel ?? rowKey;
  const keysOnPage = rows.map(rowKey);
  const allSelected = keysOnPage.length > 0 && keysOnPage.every((key) => selectedKeys?.has(key));
  const someSelected = !allSelected && keysOnPage.some((key) => selectedKeys?.has(key));
  function toggle(keys: readonly string[], selected: boolean) {
    if (bulkPending || !selectedKeys || !onSelectionChange) return;
    const next = new Set(selectedKeys);
    for (const key of keys) {
      if (selected) next.add(key);
      else next.delete(key);
    }
    onSelectionChange(next);
  }
  const isEmpty = rows.length === 0 && !pagination && !configuration && !onSortOrderChange;
  const observed: QueryViewState | undefined =
    state ?? (error ? { kind: "error", message: error } : loading ? { kind: "loading", message: loading } : undefined);
  const queryState: QueryViewState =
    observed?.kind === "ready" ? { ...observed, isEmpty } : (observed ?? { kind: "ready", isEmpty });
  return (
    <QueryState state={queryState} onRetry={onRetry} empty={empty}>
      <div
        data-narrow={narrow}
        data-selectable={selectable || undefined}
        data-sticky-header={stickyHeader || undefined}
        className="v7-directory mt-[var(--space-standard)] min-w-0 border border-border bg-card sm:mt-[var(--space-relaxed)]"
      >
        {configuration && <div className="border-b border-border p-[var(--space-standard)]">{configuration}</div>}
        {onSortOrderChange && (
          <div className="flex justify-end border-b border-border px-[var(--space-standard)] py-[var(--space-compact)]">
            <Button
              variant="outline"
              size="sm"
              aria-pressed={additiveSort}
              onClick={() => setAdditiveSort(!additiveSort)}
            >
              {strings.collection.sortByMultiple}
            </Button>
          </div>
        )}
        {selectable && bulkActions && bulkActions.length > 0 && (
          <DirectoryBulkActions
            label={label}
            selectedKeys={selectedKeys!}
            selectedOnPage={keysOnPage.filter((key) => selectedKeys!.has(key)).length}
            actions={bulkActions}
            pending={bulkPending}
            onClear={() => onSelectionChange!(new Set())}
          />
        )}
        {rows.length === 0 ? (
          <div className="p-[var(--space-standard)]">
            {empty ?? <EmptyState title={strings.collection.noRecordsOnPage} />}
          </div>
        ) : (
          <Table
            aria-label={label}
            scrollLabel={strings.collection.scrollArea(label)}
            density={density}
            className="w-max min-w-full"
          >
            <TableCaption className="px-[var(--space-standard)] pb-[var(--space-standard)] text-start">
              {caption}
            </TableCaption>
            <TableHeader>
              <TableRow>
                {selectable && (
                  <TableHead data-directory-cell="select" className="w-12 px-1">
                    <SelectionCheckbox
                      label={strings.collection.selectPage}
                      checked={allSelected}
                      mixed={someSelected}
                      disabled={bulkPending}
                      onCheckedChange={(checked) => toggle(keysOnPage, checked)}
                    />
                  </TableHead>
                )}
                {displayed.map((column) => {
                  const sortable = column.sortable && (onSort || onSortOrderChange);
                  const rank = criteria.findIndex((item) => item.column === column.id);
                  const direction = criteria[rank]?.direction;
                  const Icon =
                    direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ArrowUpDown;
                  return (
                    <TableHead
                      key={column.id}
                      data-align={column.align}
                      data-directory-cell={sortable ? "sort" : undefined}
                      aria-sort={rank === 0 ? direction : undefined}
                      data-directory-width={columnWidths?.[column.id]}
                      data-directory-pinned={pinned && column.id === pinned.id ? "" : undefined}
                      className="px-[var(--space-standard)]"
                    >
                      {sortable ? (
                        <button
                          type="button"
                          className={cn(
                            "inline-flex min-h-6 items-center gap-1 text-start hover:text-foreground v7-focus-unbordered [&_svg]:size-[var(--icon-size-standard)] [&_svg]:shrink-0",
                            direction && "text-foreground",
                          )}
                          onClick={(event) => sortBy(column.id, additiveSort || event.shiftKey)}
                          title={onSortOrderChange ? strings.collection.sortAdditiveHint : undefined}
                        >
                          {column.title}
                          <Icon aria-hidden="true" />
                          {criteria.length > 1 && rank >= 0 && <span>({rank + 1})</span>}
                        </button>
                      ) : (
                        column.title
                      )}
                    </TableHead>
                  );
                })}
                {!!rowActions?.length && (
                  <TableHead
                    className="px-[var(--space-standard)]"
                    data-align={rowActionsPresentation === "menu" ? "end" : undefined}
                  >
                    {strings.collection.actions}
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                const key = rowKey(row);
                const selected = selectedKeys?.has(key) ?? false;
                const permittedActions = rowActions?.filter((action) => action.allowed(row)) ?? [];
                return (
                  <TableRow
                    key={key}
                    data-state={selected ? "selected" : undefined}
                    aria-current={currentKey === key ? "true" : undefined}
                    className="aria-[current=true]:bg-selection-surface aria-[current=true]:shadow-[inset_3px_0_0_var(--selection)] rtl:aria-[current=true]:shadow-[inset_-3px_0_0_var(--selection)]"
                  >
                    {selectable && (
                      <TableCell data-directory-cell="select" className="px-1">
                        <SelectionCheckbox
                          label={strings.collection.selectRow(nameOf(row))}
                          checked={selected}
                          disabled={bulkPending}
                          onCheckedChange={(checked) => toggle([key], checked)}
                        />
                      </TableCell>
                    )}
                    {displayed.map((column) => {
                      const isIdentity = column.id === identityColumn?.id;
                      const Cell = isIdentity ? TableRowHead : TableCell;
                      return (
                        <Cell
                          key={column.id}
                          data-align={column.align}
                          data-label={isIdentity ? undefined : column.title}
                          data-directory-width={columnWidths?.[column.id]}
                          data-directory-pinned={pinned && column.id === pinned.id ? "" : undefined}
                          className="px-[var(--space-standard)]"
                        >
                          {column.render(row)}
                        </Cell>
                      );
                    })}
                    {!!rowActions?.length && (
                      <TableCell
                        data-directory-cell="actions"
                        data-align={rowActionsPresentation === "menu" ? "end" : undefined}
                        className="px-[var(--space-standard)]"
                      >
                        {rowActionsPresentation === "menu" ? (
                          permittedActions.length > 0 && (
                            <OverflowMenu
                              label={strings.collection.rowActions(nameOf(row))}
                              appearance="ghost"
                              items={permittedActions.map((action) => ({
                                id: action.id,
                                label: typeof action.label === "function" ? action.label(row) : action.label,
                                disabled: action.disabled?.(row),
                                destructive: action.destructive,
                              }))}
                              onSelect={(id) => {
                                const action = permittedActions.find((item) => item.id === id);
                                if (action?.allowed(row) && !action.disabled?.(row)) action.onClick(row);
                              }}
                            />
                          )
                        ) : (
                          <div className="flex flex-wrap gap-[var(--space-compact)]">
                            {permittedActions.map((action) => {
                              const label = typeof action.label === "function" ? action.label(row) : action.label;
                              return (
                                <Button
                                  key={action.id}
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  // A shared label such as "Edit" also needs the record it applies to.
                                  aria-label={
                                    label === action.label && rowLabel ? label + " " + rowLabel(row) : undefined
                                  }
                                  disabled={action.disabled?.(row) ?? false}
                                  onClick={() => action.onClick(row)}
                                >
                                  {label}
                                </Button>
                              );
                            })}
                          </div>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
        {pagination && <div className="border-t border-border p-[var(--space-standard)]">{pagination}</div>}
      </div>
    </QueryState>
  );
}
