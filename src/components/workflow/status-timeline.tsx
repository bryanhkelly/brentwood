import type { ReactNode } from "react";
import { StatusBadge, type StatusTone } from "../workspace/workspace-panel";
import { Timestamp } from "./recorded-time";
import { useBrentwood } from "../ui/full-context";
import { RecordList, RecordRow } from "../workspace/record-list";
import { Typography } from "../ui/typography";

/** Presentation-only history of events from an authoritative, authorized reader.
 * No lifecycle inference, ordering, permission checks, or data fetching happens here.
 */
export interface StatusTimelineEntry {
  id: string;
  title: string;
  occurredAt: string;
  description?: ReactNode;
  status?: string;
  tone?: StatusTone;
}

export function StatusTimeline({
  entries,
  label: labelProp,
  emptyMessage: emptyMessageProp,
  timeZone = "UTC",
  className,
}: {
  entries: readonly StatusTimelineEntry[];
  label?: string;
  emptyMessage?: string;
  /** Display time zone; defaults to explicit UTC for deterministic SSR and hydration. */
  timeZone?: string;
  className?: string;
}) {
  const { strings } = useBrentwood();
  const emptyMessage = emptyMessageProp ?? strings.workflow.noHistory;
  const label = labelProp ?? strings.workflow.statusHistory;
  if (!entries.length)
    return (
      <Typography as="p" variant="caption" tone="muted" role="status" className={className}>
        {emptyMessage}
      </Typography>
    );
  return (
    <div className={className}>
      <RecordList ordered label={label}>
        {entries.map((entry) => (
          <RecordRow
            key={entry.id}
            title={entry.title}
            detail={
              <>
                <Timestamp value={entry.occurredAt} timeZone={timeZone} />
                {entry.description && <div>{entry.description}</div>}
              </>
            }
            status={entry.status && <StatusBadge tone={entry.tone ?? "neutral"}>{entry.status}</StatusBadge>}
          />
        ))}
      </RecordList>
    </div>
  );
}
