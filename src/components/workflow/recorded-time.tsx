import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import { useCoreBrentwood } from "../ui/core-context";

/**
 * Display only. A timestamp is source-owned evidence, not proof that a
 * notification or delivery was received. UTC prevents SSR hydration drift.
 */
export function formatTimestamp(value: string, timeZone = "UTC", locale = "en-US"): string | null {
  // A local timestamp without an offset is ambiguous between SSR and browser.
  if (!/(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone,
      timeZoneName: "short",
    }).format(date);
  } catch {
    return null;
  }
}

/**
 * A source timestamp shown in the reader's time zone. Without a timeZone prop it uses
 * BrentwoodProvider's timeZone (UTC when there is no provider), so an app sets the
 * signed-in person's zone once instead of on every timestamp.
 */
export function Timestamp({
  value,
  timeZone,
  fallback,
  className,
  children,
}: {
  value: string;
  timeZone?: string;
  fallback?: string;
  className?: string;
  children?: ReactNode;
}) {
  const settings = useCoreBrentwood();
  return (
    <time dateTime={value} className={cn("tabular-nums", className)}>
      {children}
      {formatTimestamp(value, timeZone ?? settings.timeZone, settings.locale) ??
        fallback ??
        settings.strings.recordedTimeUnavailable}
    </time>
  );
}

/** @deprecated Use Timestamp. Same canonical implementation; retained for V1 migration. */
export const RecordedTime = Timestamp;

/** @deprecated Use formatTimestamp. Same canonical implementation; retained for V1 migration. */
export const formatRecordedTime = formatTimestamp;
