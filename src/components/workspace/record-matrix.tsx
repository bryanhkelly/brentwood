import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import type { ReactNode, KeyboardEvent } from "react";
import { logicalArrowKey } from "../../lib/direction";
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
import { useScopedBrentwood } from "../ui/core-context";
import { recordsStrings } from "../ui/pattern-strings";

const scopedStrings = { records: recordsStrings };

export type MatrixAxisItem = { id: string; label: string; detail?: string; href?: string };

/**
 * Semantic row/column matrix. The owning feature supplies values, editing controls,
 * validation, permissions and save behavior. Native controls retain native keyboard
 * operation; this is not an ARIA grid or spreadsheet engine.
 */
export function RecordMatrix({
  label,
  caption,
  rowLabel,
  rows,
  columns,
  renderCell,
  density = "compact",
  keyboardNavigation = false,
}: {
  label: string;
  caption: string;
  rowLabel: string;
  density?: TableDensity;
  /** Optional Alt+arrow cell navigation; ordinary native control keys are preserved. */
  keyboardNavigation?: boolean;
  rows: readonly MatrixAxisItem[];
  columns: readonly MatrixAxisItem[];
  renderCell: (row: MatrixAxisItem, column: MatrixAxisItem) => ReactNode;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  function navigate(event: KeyboardEvent<HTMLTableElement>) {
    if (
      !keyboardNavigation ||
      !event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.nativeEvent.isComposing ||
      event.defaultPrevented
    )
      return;
    const offsets: Record<string, readonly [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    const offset = offsets[logicalArrowKey(event.key, event.currentTarget)];
    if (!offset || !(event.target instanceof HTMLElement)) return;
    const cell = event.target.closest<HTMLTableCellElement>("td[data-matrix-column]");
    if (!cell || cell.closest("table") !== event.currentTarget) return;
    let r = Number(cell.dataset.matrixRow),
      c = Number(cell.dataset.matrixColumn);
    while (true) {
      r += offset[0];
      c += offset[1];
      if (r < 0 || c < 0 || r >= rows.length || c >= columns.length) return;
      const next = event.currentTarget.querySelector<HTMLTableCellElement>(
        'td[data-matrix-row="' + r + '"][data-matrix-column="' + c + '"]',
      );
      const target = Array.from(
        next?.querySelectorAll<HTMLElement>("input,select,textarea,button,a[href],[tabindex]") ?? [],
      ).find(
        (el) =>
          el.tabIndex >= 0 &&
          !el.matches(":disabled,[readonly],[aria-disabled=true]") &&
          !el.closest("[hidden],[inert]") &&
          el.getClientRects().length > 0,
      );
      if (target) {
        event.preventDefault();
        target.focus();
        return;
      }
    }
  }
  return (
    <div className="min-w-0 border border-border bg-card">
      <Table
        onKeyDown={keyboardNavigation ? navigate : undefined}
        aria-label={label}
        scrollLabel={label + " scroll area"}
        density={density}
        freezeRowHeader
        className="w-max min-w-full"
      >
        <TableCaption className="px-4 pb-3 text-start">
          {caption}
          {keyboardNavigation && <span className="block">{strings.records.matrixKeyboardHint}</span>}
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-36 min-w-36 max-w-40 px-4">{rowLabel}</TableHead>
            {columns.map((column) => (
              <TableHead key={column.id} className="min-w-32 px-4">
                <Typography weight="strong" className="block">
                  {column.href ? (
                    <Link variant="entity" href={column.href}>
                      {column.label}
                    </Link>
                  ) : (
                    column.label
                  )}
                </Typography>
                {column.detail && (
                  <Typography variant="caption" tone="inherit" className="block">
                    {column.detail}
                  </Typography>
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, r) => (
            <TableRow key={row.id}>
              <TableRowHead className="max-w-40 break-words px-4">
                <span className="block">
                  {row.href ? (
                    <Link variant="entity" href={row.href}>
                      {row.label}
                    </Link>
                  ) : (
                    row.label
                  )}
                </span>
                {row.detail && (
                  <Typography variant="caption" tone="muted" className="block">
                    {row.detail}
                  </Typography>
                )}
              </TableRowHead>
              {columns.map((column, c) => (
                <TableCell data-matrix-row={r} data-matrix-column={c} key={column.id} className="px-4 align-top">
                  {renderCell(row, column)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
