import { Button } from "../ui/button";
import { Inline } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { EmptyState } from "./empty-state";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordList, RecordRow } from "./record-list";
import { StatusBadge } from "./workspace-panel";

/** One linked community event registration. Times are formatted in the event's time zone by the caller. */
export type PersonalEventRegistration = {
  id: string;
  title: string;
  organizationName: string;
  organizationHref: string;
  /** Registration state label (registered, waitlisted...). */
  registrationLabel: string;
  /** Event state label (scheduled, cancelled...). */
  eventLabel: string;
  startsAt: string;
  startsLabel: string;
  endsAt: string;
  endsLabel: string;
  timezone: string;
};

export type PersonalEventHistoryProps = {
  history: QueryViewState;
  items: readonly PersonalEventRegistration[];
  onRetry?: () => void;
  /** One-based page number. */
  page: number;
  canGoPrevious: boolean;
  canGoNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

/**
 * The paged list of a person's linked community event registrations, without a page frame, for the person's
 * activity page. Registered events also appear on the calendar as a source.
 */
export function PersonalEventHistory({
  history,
  items,
  onRetry,
  page,
  canGoPrevious,
  canGoNext,
  onPrevious,
  onNext,
}: PersonalEventHistoryProps) {
  const loading = history.kind === "loading";
  return (
    <>
      <QueryState
        state={history.kind === "ready" ? { ...history, isEmpty: items.length === 0 } : history}
        empty={<EmptyState title="No linked event registrations on this page" />}
        onRetry={onRetry}
      >
        <RecordList label="Event registrations" presentation="plain">
          {items.map((item) => (
            <RecordRow
              key={item.id}
              title={item.title}
              context={<Link href={item.organizationHref}>{item.organizationName}</Link>}
              status={<StatusBadge>Registration: {item.registrationLabel}</StatusBadge>}
              detail={
                <>
                  Event: {item.eventLabel} · <time dateTime={item.startsAt}>{item.startsLabel}</time> · Ends{" "}
                  <time dateTime={item.endsAt}>{item.endsLabel}</time> · {item.timezone}
                </>
              }
            />
          ))}
        </RecordList>
      </QueryState>
      <Inline>
        <Button type="button" variant="outline" disabled={loading || !canGoPrevious} onClick={onPrevious}>
          Previous events
        </Button>
        <Typography as="span">Page {page}</Typography>
        <Button type="button" variant="outline" disabled={loading || !canGoNext} onClick={onNext}>
          Next events
        </Button>
      </Inline>
    </>
  );
}
