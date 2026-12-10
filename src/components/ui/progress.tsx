import { LoaderCircle } from "lucide-react";
import { Typography } from "./typography";
import { useCoreBrentwood } from "./core-context";
import { cn } from "../../lib/utils";

/** Percentage (0–100) for a value within [0, max], or null when the value cannot be shown. */
export function progressPercent(value: number | undefined, max = 100): number | null {
  if (value === undefined || !Number.isFinite(value) || !Number.isFinite(max) || max <= 0 || value < 0 || value > max)
    return null;
  return (value / max) * 100;
}

/**
 * Determinate or indeterminate progress, using the native <progress> element.
 * Omit `value` while the amount of work is unknown. An invalid value is reported as
 * unavailable rather than drawn as zero or complete.
 */
export function ProgressBar({
  label,
  value,
  max = 100,
  valueText,
  description,
  showValue = true,
  unavailableText: unavailableTextProp,
  className,
}: {
  label: string;
  value?: number;
  max?: number;
  /** Replaces the computed percentage, for example "12 of 30 lessons". */
  valueText?: string;
  description?: string;
  showValue?: boolean;
  unavailableText?: string;
  className?: string;
}) {
  const { locale, strings } = useCoreBrentwood();
  const unavailableText = unavailableTextProp ?? strings.common.unavailable;
  const indeterminate = value === undefined;
  const percent = progressPercent(value, max);
  const formatted =
    percent === null
      ? null
      : new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(percent / 100);
  const shown = indeterminate ? null : (valueText ?? formatted ?? unavailableText);
  return (
    <div className={cn("min-w-0 space-y-[var(--space-compact)]", className)}>
      <div className="flex items-baseline justify-between gap-[var(--space-standard)]">
        <Typography variant="label" className="min-w-0">
          {label}
        </Typography>
        {showValue && shown !== null && (
          <Typography data-progress-value="" tone="muted" className="shrink-0 whitespace-nowrap tabular-nums">
            {shown}
          </Typography>
        )}
      </div>
      {indeterminate || percent !== null ? (
        <progress
          aria-label={label}
          aria-valuetext={valueText}
          value={indeterminate ? undefined : value}
          max={max}
          className="v7-native-progress block h-2 w-full"
        />
      ) : null}
      {description && (
        <Typography as="p" variant="caption" tone="muted">
          {description}
        </Typography>
      )}
    </div>
  );
}

/**
 * Compact indicator that work is in progress, for regions without a known amount of work.
 * Prefer Skeleton when the shape of the coming content is known, and Button's `loading`
 * for a pending action. With `label`, it announces as a status; without, it is decorative.
 */
export function Spinner({
  label,
  size = "standard",
  className,
}: {
  label?: string;
  size?: "compact" | "standard" | "emphasis";
  className?: string;
}) {
  const { strings } = useCoreBrentwood();
  const icon = (
    <LoaderCircle
      aria-hidden="true"
      strokeWidth={2}
      className={cn(
        "shrink-0 animate-spin text-primary motion-reduce:animate-none",
        size === "compact"
          ? "size-[var(--icon-size-compact)]"
          : size === "emphasis"
            ? "size-[var(--icon-size-emphasis)]"
            : "size-[var(--icon-size-standard)]",
        className,
      )}
    />
  );
  if (label === undefined) return icon;
  return (
    <span role="status" className="inline-flex items-center gap-[var(--space-compact)]">
      {icon}
      <span className="sr-only">{label || strings.loading}</span>
    </span>
  );
}
