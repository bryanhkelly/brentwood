import { Button } from "./button";
import { useCoreBrentwood } from "./core-context";
import { Typography } from "./typography";

function pages(page: number, pageCount: number): (number | "gap")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  const window = new Set([1, pageCount, page - 1, page, page + 1].filter((item) => item >= 1 && item <= pageCount));
  const ordered = [...window].sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  for (const [index, item] of ordered.entries()) {
    const previous = ordered[index - 1];
    if (previous && item - previous > 1) result.push("gap");
    result.push(item);
  }
  return result;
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
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-11"
          disabled={disabled || !props.hasPrevious}
          onClick={props.onPrevious}
        >
          {strings.previous}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-11"
          disabled={disabled || !props.hasNext}
          onClick={props.onNext}
        >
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
        size="sm"
        className="min-h-11 min-w-11"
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
            size="sm"
            className="min-h-11 min-w-11"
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
        size="sm"
        className="min-h-11 min-w-11"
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
