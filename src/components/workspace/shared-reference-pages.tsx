import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack, Surface } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader, type PageFrameOptions, type PageFrameWidthOptions } from "./page-frame";
import { PageSection } from "./page-section";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordList, RecordRow } from "./record-list";
import { RecordFacts } from "./record-layout";
import { StatusBadge } from "./workspace-panel";

export type NotFoundPageProps = PageFrameWidthOptions & {
  title?: string;
  /** Short explanation under the title. */
  subtitle?: ReactNode;
  message: string;
  onReturn: () => void;
  /** Return action label. Defaults to "Return to workspace home". */
  returnLabel?: string;
};

/** Recovery for an address the host cannot show. Width defaults to `standard`. */
export function NotFoundPage({
  title = "Experience unavailable",
  subtitle,
  message,
  onReturn,
  returnLabel = "Return to workspace home",
  width,
  frameId,
}: NotFoundPageProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width={width} aria-labelledby={titleId}>
      <PageHeader titleId={titleId} title={title} subtitle={subtitle} />
      <Notice tone="attention">{message}</Notice>
      <Button onClick={onReturn}>{returnLabel}</Button>
    </PageFrame>
  );
}

/** A caller-formatted point in time: the machine-readable value and the label to show. */
export type PersonalActivityTime = { dateTime: string; label: string };

/** Cursor paging for one history section. The caller owns the cursors. */
export type PersonalActivityPaging = {
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  /** Current page, such as "Page 2". */
  pageLabel?: string;
  busy?: boolean;
};

export type PersonalClassPlacement = {
  id: string;
  title: string;
  /** The class record the person may open. */
  href?: string;
  stateLabel: string;
  /** Formatted credit and delivery modes, such as "Credit · Online". */
  modeLabel?: string;
  startsAt?: PersonalActivityTime;
  endsAt?: PersonalActivityTime;
};

/** Class placements across organizations, from the person's own context. */
export type PersonalClassHistory = {
  state: QueryViewState;
  items: readonly PersonalClassPlacement[];
  paging?: PersonalActivityPaging;
  onRetry?: () => void;
  /** Support and safety reporting for the person's classes. */
  supportHref?: string;
};

export type PersonalRecordedActivity = { id: string; label: string; recordedAt: PersonalActivityTime };

/** Pages and actions recorded for the person in their personal area. */
export type PersonalSessionActivity = {
  state: QueryViewState;
  items: readonly PersonalRecordedActivity[];
  onRetry?: () => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  onDownload?: () => void;
  downloading?: boolean;
  /** Download failure. Downloads have no accepted notice: the file is the result. */
  downloadError?: string;
  /** Clearing is permanent; the page confirms before calling `onConfirm`. */
  clear?: {
    command: PageCommandState;
    confirming: boolean;
    onRequest: () => void;
    onConfirm: () => void;
    onCancel: () => void;
  };
  /** Host identity re-confirmation shown when clearing needs a recent sign-in. */
  identityConfirmation?: ReactNode;
};

export type PersonalActivityPageProps = PageFrameOptions & {
  /** Offering whose completion evidence is shown. Also the default subtitle. */
  offering?: string;
  /** Completion evidence for `offering`; the evidence panel shows when supplied. */
  items?: readonly { id: string; title: string; complete: boolean }[];
  completionConfirmed?: boolean;
  onReturn?: () => void;
  /** Defaults to "My activity". */
  title?: string;
  subtitle?: ReactNode;
  /** Shown instead of the history sections when the person is not in their own context. */
  restriction?: ReactNode;
  classHistory?: PersonalClassHistory;
  /** Event participation, owned by the calendar and events contract. */
  eventHistory?: ReactNode;
  sessionActivity?: PersonalSessionActivity;
};

function HistoryPaging({ paging, prefix }: { paging: PersonalActivityPaging; prefix: string }) {
  return (
    <Inline>
      <Button
        type="button"
        variant="outline"
        actionId={prefix + ".previous"}
        disabled={paging.busy || !paging.hasPrevious}
        onClick={paging.onPrevious}
      >
        Previous
      </Button>
      {paging.pageLabel && <Typography as="span">{paging.pageLabel}</Typography>}
      <Button
        type="button"
        variant="outline"
        actionId={prefix + ".next"}
        disabled={paging.busy || !paging.hasNext}
        onClick={paging.onNext}
      >
        Next
      </Button>
    </Inline>
  );
}

function ClassHistorySection({ history }: { history: PersonalClassHistory }) {
  return (
    <Stack>
      {history.supportHref && (
        <Inline>
          <Link href={history.supportHref}>Support and safety reporting</Link>
        </Inline>
      )}
      <Notice tone="info">
        Class placements and linked community event registrations are shown across organizations. Credentials and other
        experience sources are not included yet.
      </Notice>
      <QueryState
        state={history.state}
        onRetry={history.onRetry}
        empty={<EmptyState title="No Class placements on this page" />}
      >
        <RecordList label="Class placements" presentation="plain">
          {history.items.map((item) => (
            <RecordRow
              key={item.id}
              title={item.title}
              href={item.href}
              status={<StatusBadge>{item.stateLabel}</StatusBadge>}
              detail={item.modeLabel}
            >
              {(item.startsAt || item.endsAt) && (
                <Typography as="div" variant="caption" tone="muted">
                  {item.startsAt && <time dateTime={item.startsAt.dateTime}>{item.startsAt.label}</time>}
                  {item.startsAt && item.endsAt && " · "}
                  {item.endsAt && (
                    <>
                      Ends <time dateTime={item.endsAt.dateTime}>{item.endsAt.label}</time>
                    </>
                  )}
                </Typography>
              )}
            </RecordRow>
          ))}
        </RecordList>
      </QueryState>
      {history.paging && <HistoryPaging paging={history.paging} prefix="me.activity" />}
    </Stack>
  );
}

function SessionActivitySection({ activity }: { activity: PersonalSessionActivity }) {
  const clear = activity.clear;
  const clearing = clear?.command.kind === "pending";
  return (
    <Stack>
      <Typography as="p">
        Pages you opened and actions you took in your personal area during this sign-in. Only you can see this. It is
        not an attendance or learning record, and it is deleted automatically after 90 days.
      </Typography>
      {clear && <PageCommandNotice state={clear.command} />}
      {activity.downloadError && <Notice tone="danger">{activity.downloadError}</Notice>}
      <QueryState
        state={activity.state}
        onRetry={activity.onRetry}
        empty={<EmptyState title="Nothing recorded in this session yet" />}
      >
        <RecordList label="Recorded activity" presentation="plain">
          {activity.items.map((item) => (
            <RecordRow
              key={item.id}
              title={item.label}
              detail={<time dateTime={item.recordedAt.dateTime}>{item.recordedAt.label}</time>}
            />
          ))}
        </RecordList>
      </QueryState>
      <Inline>
        {activity.onRefresh && (
          <Button
            type="button"
            variant="outline"
            actionId="me.activity.refresh"
            disabled={activity.refreshing}
            onClick={activity.onRefresh}
          >
            Refresh
          </Button>
        )}
        {activity.onDownload && (
          <Button
            type="button"
            variant="outline"
            actionId="me.activity.export"
            disabled={activity.downloading}
            onClick={activity.onDownload}
          >
            Download my activity
          </Button>
        )}
        {clear && (
          <Button
            type="button"
            variant="outline"
            actionId="me.activity.clear"
            disabled={clearing}
            onClick={clear.onRequest}
          >
            Clear my activity
          </Button>
        )}
      </Inline>
      {clear && (
        <ActionDialog
          open={clear.confirming}
          title="Clear your recorded activity?"
          description="This permanently deletes the pages and actions recorded for you in every sign-in session. Your classes, events and other records are not affected."
          confirmLabel="Clear activity"
          destructive
          pending={clearing}
          pendingLabel="Clearing"
          onConfirm={clear.onConfirm}
          onClose={() => {
            if (!clearing) clear.onCancel();
          }}
        />
      )}
      {activity.identityConfirmation}
    </Stack>
  );
}

export type PersonalActivityContentProps = Pick<
  PersonalActivityPageProps,
  "restriction" | "classHistory" | "eventHistory" | "sessionActivity"
>;

/**
 * The person's participation history without a page frame, for hosting inside another page such as
 * account settings. Shows `restriction` in place of the history when supplied.
 */
export function PersonalActivityContent({
  restriction,
  classHistory,
  eventHistory,
  sessionActivity,
}: PersonalActivityContentProps) {
  if (restriction) return <Notice tone="info">{restriction}</Notice>;
  return (
    <Stack gap="relaxed">
      {classHistory && (
        <PageSection title="Classes">
          <ClassHistorySection history={classHistory} />
        </PageSection>
      )}
      {eventHistory && <PageSection title="Events">{eventHistory}</PageSection>}
      {sessionActivity && (
        <PageSection title="This session">
          <SessionActivitySection activity={sessionActivity} />
        </PageSection>
      )}
    </Stack>
  );
}

/**
 * The person's own activity: completion evidence for one offering, and their participation history
 * (classes, events and pages recorded this sign-in). Each region shows only when supplied; the caller
 * decides from the person's own context and passes `restriction` otherwise.
 */
export function PersonalActivityPage({
  offering,
  items,
  completionConfirmed = false,
  onReturn,
  title = "My activity",
  subtitle,
  restriction,
  classHistory,
  eventHistory,
  sessionActivity,
  frameId,
}: PersonalActivityPageProps) {
  const hasHistory = !!(classHistory || eventHistory || sessionActivity);
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title={title} subtitle={subtitle ?? offering} />
      <Stack gap="relaxed">
        {items && (
          <Surface tone="panel" padding="standard">
            <Stack gap="relaxed">
              <RecordFacts
                label="Recorded activity evidence"
                items={items.map((item) => ({
                  label: item.title,
                  value: item.complete ? "Completed" : "Not completed",
                }))}
              />
              <Notice>
                {completionConfirmed ? "Staff confirmed workshop completion." : "No confirmed completion decision."}
              </Notice>
              {onReturn && <Button onClick={onReturn}>Return to my classes</Button>}
            </Stack>
          </Surface>
        )}
        {(restriction || hasHistory) && (
          <PersonalActivityContent
            restriction={restriction}
            classHistory={classHistory}
            eventHistory={eventHistory}
            sessionActivity={sessionActivity}
          />
        )}
      </Stack>
    </PageFrame>
  );
}
