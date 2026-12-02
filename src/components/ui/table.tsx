import * as React from "react";

import { cn } from "../../lib/utils";

export type TableDensity = "compact" | "standard" | "comfortable";

function revealTableFocus(event:React.FocusEvent<HTMLDivElement>){
  const region=event.currentTarget,target=event.target;
  if(!(target instanceof HTMLElement)||target===region)return;
  requestAnimationFrame(()=>{
    if(target.ownerDocument.activeElement!==target||!region.contains(target))return;
    const row=target.closest("tr"),identity=row?.querySelector<HTMLElement>("th:first-child");
    const sticky=identity&&!identity.contains(target)&&getComputedStyle(identity).position==="sticky";
    const bounds=target.getBoundingClientRect(),frozen=sticky?identity!.getBoundingClientRect():null,viewport=region.getBoundingClientRect();
    const rtl=getComputedStyle(region).direction==="rtl";
    const left=!rtl&&frozen?Math.max(viewport.left,frozen.right)+4:viewport.left+4;
    const right=rtl&&frozen?Math.min(viewport.right,frozen.left)-4:viewport.right-4;
    if(right<=left)return;
    if(bounds.left<left)region.scrollBy({left:bounds.left-left,behavior:"instant"});
    else if(bounds.right>right)region.scrollBy({left:bounds.right-right,behavior:"instant"});
  });
}

const Table = React.forwardRef<HTMLTableElement, React.HTMLAttributes<HTMLTableElement> & { scrollLabel?: string; density?: TableDensity; freezeRowHeader?: boolean }>(
  ({ className, scrollLabel, density = "standard", freezeRowHeader = false, ...props }, ref) => (
    <div role={scrollLabel ? "region" : undefined} aria-label={scrollLabel}
      tabIndex={scrollLabel ? 0 : undefined}
      onFocusCapture={freezeRowHeader?revealTableFocus:undefined}
      data-freeze-row-header={freezeRowHeader}
      className="v7-table-scroll relative min-w-0 w-full max-w-full overflow-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
      <table ref={ref} className={cn("v7-table w-full caption-bottom text-sm", className)} {...props} data-density={density} data-freeze-row-header={freezeRowHeader} />
    </div>
  ),
);
Table.displayName = "Table";

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead ref={ref} className={cn("[&_tr]:border-b [&_tr]:border-border", className)} {...props} />
));
TableHeader.displayName = "TableHeader";

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody ref={ref} className={cn("[&_tr:last-child]:border-0", className)} {...props} />
));
TableBody.displayName = "TableBody";

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn("border-t border-border bg-muted/50 font-medium [&>tr]:last:border-b-0", className)}
    {...props}
  />
));
TableFooter.displayName = "TableFooter";

const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn(
        "border-b border-border transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
        className,
      )}
      {...props}
    />
  ),
);
TableRow.displayName = "TableRow";

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    scope="col"
    className={cn(
      "h-10 px-2 py-[var(--table-cell-y)] text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
      className,
    )}
    {...props}
  />
));
TableHead.displayName = "TableHead";

/**
 * Accessible row heading for read-only metric and evidence tables. Column
 * headings and row headings are distinct semantics, but share table geometry.
 */
const TableRowHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th ref={ref} {...props} scope="row"
    className={cn("px-2 py-[var(--table-cell-y)] text-left align-middle font-medium text-foreground", className)} />
));
TableRowHead.displayName = "TableRowHead";

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(
      "px-2 py-[var(--table-cell-y)] align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
      className,
    )}
    {...props}
  />
));
TableCell.displayName = "TableCell";

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption ref={ref} className={cn("mt-4 text-sm text-muted-foreground", className)} {...props} />
));
TableCaption.displayName = "TableCaption";

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRowHead, TableRow, TableCell, TableCaption };
