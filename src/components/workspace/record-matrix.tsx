import type { ReactNode } from "react";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableRowHead, type TableDensity } from "../ui/table";

export type MatrixAxisItem = { id: string; label: string; detail?: string };

/**
 * Semantic row/column matrix. The owning feature supplies values, editing controls,
 * validation, permissions and save behavior. Native controls retain native keyboard
 * operation; this is not an ARIA grid or spreadsheet engine.
 */
export function RecordMatrix({label,caption,rowLabel,rows,columns,renderCell,density="compact"}:{
  label: string;
  caption: string;
  rowLabel: string;
  density?: TableDensity;
  rows: readonly MatrixAxisItem[];
  columns: readonly MatrixAxisItem[];
  renderCell: (row: MatrixAxisItem, column: MatrixAxisItem) => ReactNode;
}){
  return <div className="min-w-0 border border-border bg-card">
    <Table aria-label={label} scrollLabel={label+" scroll area"} density={density} freezeRowHeader className="w-max min-w-full">
      <TableCaption className="px-4 pb-3 text-left">{caption}</TableCaption>
      <TableHeader><TableRow>
        <TableHead className="w-36 min-w-36 max-w-40 px-4">{rowLabel}</TableHead>
        {columns.map(column=><TableHead key={column.id} className="min-w-32 px-4">
          <span className="block font-semibold text-foreground">{column.label}</span>
          {column.detail&&<span className="block text-xs">{column.detail}</span>}
        </TableHead>)}
      </TableRow></TableHeader>
      <TableBody>{rows.map(row=><TableRow key={row.id}>
        <TableRowHead className="max-w-40 break-words px-4">
          <span className="block">{row.label}</span>
          {row.detail&&<span className="block text-xs font-normal text-muted-foreground">{row.detail}</span>}
        </TableRowHead>
        {columns.map(column=><TableCell key={column.id} className="px-4 align-top">{renderCell(row,column)}</TableCell>)}
      </TableRow>)}</TableBody>
    </Table>
  </div>;
}
