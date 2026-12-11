import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, CheckSquare, MinusSquare, Square } from "lucide-react";
import { Button } from "../ui/button";
import { OverflowMenu } from "../ui/menu";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type TableDensity,
} from "../ui/table";
import { QueryState } from "./query-state";
import { EmptyState } from "./empty-state";
import { FilterBar } from "./filter-bar";
import { DirectoryBulkActions, type DirectoryBulkAction } from "./directory-bulk-actions";
import { WorkspaceShell, type WorkspaceShellProps } from "./workspace-shell";
import { useBrentwood } from "../ui/provider";

export function DirectoryPage({
  query,
  onQueryChange,
  searchLabel: searchLabelProp,
  searchPlaceholder,
  filters,
  views,
  view,
  onViewChange,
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
  children: ReactNode;
}) {
  const { strings } = useBrentwood();
  const searchLabel = searchLabelProp ?? strings.collection.search;
  return (
    <WorkspaceShell {...shell} headerPresentation="collection">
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
    </WorkspaceShell>
  );
}

export type DirectoryColumn<T> = {
  id: string;
  title: string;
  render: (row: T) => ReactNode;
  sortable?: boolean;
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
  loading,
  error,
  onRetry,
  empty,
  pagination,
  selectedKeys,
  onSelectionChange,
  rowActions,
  rowActionsPresentation = "inline",
  rowActionLabel,
  bulkActions,
  bulkPending,
  density = "standard",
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
  /** One leading pinned column; ignored for tables with bulk selection. */
  pinnedColumn?: string;
  configuration?: ReactNode;
  loading?: string | false;
  error?: string;
  onRetry?: () => void;
  empty?: ReactNode;
  pagination?: ReactNode;
  selectedKeys?: ReadonlySet<string>;
  onSelectionChange?: (keys: ReadonlySet<string>) => void;
  rowActions?: readonly DirectoryRowAction<T>[];
  rowActionsPresentation?: "inline" | "menu";
  rowActionLabel?: (row: T) => string;
  bulkActions?: readonly DirectoryBulkAction[];
  bulkPending?: boolean;
  density?: TableDensity;
}) {
  const { strings } = useBrentwood();
  const visible = visibleColumns
    ? Array.from(new Set(visibleColumns)).flatMap((id) => columns.filter((column) => column.id === id))
    : columns;
  const criteria = sortOrder ?? (sort ? [sort] : []);
  const [additiveSort, setAdditiveSort] = useState(false);
  const selectable = !!selectedKeys && !!onSelectionChange;
  const pinned = !selectable && visible.find((column) => column.id === pinnedColumn);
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
  return (
    <QueryState
      loading={loading}
      error={error}
      onRetry={onRetry}
      isEmpty={rows.length === 0 && !pagination && !configuration && !onSortOrderChange}
      empty={empty}
    >
      <div className="mt-[var(--space-standard)] min-w-0 border border-border bg-card sm:mt-[var(--space-relaxed)]">
        {configuration && <div className="border-b border-border p-[var(--space-standard)]">{configuration}</div>}
        {onSortOrderChange && (
          <div className="flex justify-end border-b border-border px-[var(--space-standard)] py-[var(--space-compact)]">
            <Button
              variant="outline"
              size="sm"
              aria-pressed={additiveSort}
              onClick={() => setAdditiveSort(!additiveSort)}
            >
              Multi-column sort
            </Button>
          </div>
        )}
        {selectable && bulkActions && bulkActions.length > 0 && (
          <DirectoryBulkActions
            label={label}
            selectedKeys={selectedKeys!}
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
          <Table aria-label={label} scrollLabel={`${label} scroll area`} density={density} className="w-max min-w-full">
            <TableCaption className="px-[var(--space-standard)] pb-[var(--space-standard)] text-start">
              {caption}
            </TableCaption>
            <TableHeader>
              <TableRow>
                {selectable && (
                  <TableHead scope="col" className="w-12 px-[var(--space-standard)]">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={allSelected ? strings.collection.deselectPage : strings.collection.selectPage}
                      aria-pressed={allSelected ? true : someSelected ? "mixed" : false}
                      disabled={bulkPending}
                      onClick={() => toggle(keysOnPage, !allSelected)}
                    >
                      {allSelected ? (
                        <CheckSquare aria-hidden="true" />
                      ) : someSelected ? (
                        <MinusSquare aria-hidden="true" />
                      ) : (
                        <Square aria-hidden="true" />
                      )}
                    </Button>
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
                      scope="col"
                      aria-sort={rank === 0 ? direction : undefined}
                      data-directory-width={columnWidths?.[column.id]}
                      data-directory-pinned={pinned && column.id === pinned.id ? "" : undefined}
                      className="px-[var(--space-standard)]"
                    >
                      {sortable ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(event) => sortBy(column.id, additiveSort || event.shiftKey)}
                          title={onSortOrderChange ? "Hold Shift to add this sort criterion" : undefined}
                        >
                          {column.title}
                          <Icon aria-hidden="true" />
                          {criteria.length > 1 && rank >= 0 && <span>({rank + 1})</span>}
                        </Button>
                      ) : (
                        column.title
                      )}
                    </TableHead>
                  );
                })}
                {!!rowActions?.length && (
                  <TableHead scope="col" className="px-[var(--space-standard)]">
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
                  <TableRow key={key} data-state={selected ? "selected" : undefined}>
                    {selectable && (
                      <TableCell className="px-[var(--space-standard)]">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={
                            selected
                              ? strings.collection.deselectRow(String(key))
                              : strings.collection.selectRow(String(key))
                          }
                          aria-pressed={selected}
                          disabled={bulkPending}
                          onClick={() => toggle([key], !selected)}
                        >
                          {selected ? <CheckSquare aria-hidden="true" /> : <Square aria-hidden="true" />}
                        </Button>
                      </TableCell>
                    )}
                    {displayed.map((column) => (
                      <TableCell
                        key={column.id}
                        data-directory-width={columnWidths?.[column.id]}
                        data-directory-pinned={pinned && column.id === pinned.id ? "" : undefined}
                        className="px-[var(--space-standard)] align-top"
                      >
                        {column.render(row)}
                      </TableCell>
                    ))}
                    {!!rowActions?.length && (
                      <TableCell className="px-[var(--space-standard)]">
                        {rowActionsPresentation === "menu" ? (
                          permittedActions.length > 0 && (
                            <OverflowMenu
                              label={rowActionLabel?.(row) ?? `${strings.collection.actions}: ${key}`}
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
                            {permittedActions.map((action) => (
                              <Button
                                key={action.id}
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={action.disabled?.(row) ?? false}
                                onClick={() => action.onClick(row)}
                              >
                                {typeof action.label === "function" ? action.label(row) : action.label}
                              </Button>
                            ))}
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
