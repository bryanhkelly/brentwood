import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline } from "../ui/layout";
import { Typography } from "../ui/typography";

/** Month stepping for evidence summaries. Not a public export; the caller owns the period. */
export function EvidencePeriodControls({
  label,
  periodLabel,
  onPrevious,
  onNext,
  nextDisabled,
  compare,
  onCompareChange,
  children,
  onRefresh,
}: {
  label: string;
  periodLabel: string;
  onPrevious: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  compare?: boolean;
  onCompareChange?: (compare: boolean) => void;
  /** Additional period options, such as currency choices, between stepping and refresh. */
  children?: ReactNode;
  onRefresh: () => void;
}) {
  return (
    <Inline role="group" aria-label={label}>
      <Button type="button" variant="outline" onClick={onPrevious}>
        Previous month
      </Button>
      <Typography as="span" weight="strong">
        {periodLabel}
      </Typography>
      <Button type="button" variant="outline" disabled={nextDisabled} onClick={onNext}>
        Next month
      </Button>
      {onCompareChange && (
        <Button
          type="button"
          variant={compare ? "secondary" : "outline"}
          aria-pressed={Boolean(compare)}
          onClick={() => onCompareChange(!compare)}
        >
          Compare previous month
        </Button>
      )}
      {children}
      <Button type="button" variant="ghost" onClick={onRefresh}>
        Refresh
      </Button>
    </Inline>
  );
}
