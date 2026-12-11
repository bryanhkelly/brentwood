import { Button } from "./button";
import { useCoreBrentwood } from "./core-context";
import { Typography } from "./typography";

function pages(page: number, pageCount: number): (number | "gap")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  const shown = new Set([1, page - 1, page, page + 1, pageCount].filter((item) => item >= 1 && item <= pageCount));
  return [...shown].flatMap((item, index, all) =>
    index && item - all[index - 1]! > 1 ? ["gap" as const, item] : [item],
  );
}

/** Page navigation for a caller-owned record window. Page numbers are 1-based. */
export type PaginationProps = { label?: string; disabled?: boolean } & (
  | { page: number; pageCount: number; onPageChange: (page: number) => void; mode?: "numbered" }
  | {
      mode: "cursor";
      hasPrevious: boolean;
      hasNext: boolean;
      onPrevious: () => void;
      onNext: () => void;
      windowLabel?: string;
    }
);
export function Pagination(props: PaginationProps) {
  const { strings } = useCoreBrentwood();
  const { label = strings.pagination, disabled = false } = props;
  if (props.mode === "cursor")
    return (
      <nav aria-label={label} className="flex flex-wrap items-center gap-[var(--space-compact)]">
        <Button type="button" variant="outline" disabled={disabled || !props.hasPrevious} onClick={props.onPrevious}>
          {strings.previous}
        </Button>
        <Button type="button" variant="outline" disabled={disabled || !props.hasNext} onClick={props.onNext}>
          {strings.next}
        </Button>
        <Typography as="p" role="status" tone="muted">
          {props.windowLabel ?? strings.recordWindow}
        </Typography>
      </nav>
    );
  const { page, pageCount, onPageChange } = props;
  const safeCount = Math.max(1, pageCount);
  const safePage = Math.min(Math.max(1, page), safeCount);
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-[var(--space-compact)]">
      <Button
        type="button"
        variant="outline"
        disabled={disabled || safePage <= 1}
        onClick={() => onPageChange(safePage - 1)}
      >
        {strings.previous}
      </Button>
      {pages(safePage, safeCount).map((item, index) =>
        item === "gap" ? (
          <span key={"gap-" + index} aria-hidden="true" className="px-1 text-muted-foreground">
            …
          </span>
        ) : (
          <Button
            key={item}
            type="button"
            variant={item === safePage ? "outline-selected" : "outline"}
            disabled={disabled}
            aria-current={item === safePage ? "page" : undefined}
            onClick={() => onPageChange(item)}
          >
            {item}
          </Button>
        ),
      )}
      <Button
        type="button"
        variant="outline"
        disabled={disabled || safePage >= safeCount}
        onClick={() => onPageChange(safePage + 1)}
      >
        {strings.next}
      </Button>
      <Typography as="p" role="status" tone="muted">
        {strings.pageOf(safePage, safeCount)}
      </Typography>
    </nav>
  );
}
