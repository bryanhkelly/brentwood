import * as React from "react";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { Button } from "../ui/button";
import { Inline } from "../ui/layout";
import { Spinner } from "../ui/progress";
import { useBrentwood } from "../ui/provider";

export interface QueryStateProps {
  /** Permission denial takes precedence over loading, retained content and all retry actions. */
  restricted?: React.ReactNode;
  loading?: React.ReactNode;
  error?: React.ReactNode;
  isEmpty?: boolean;
  empty?: React.ReactNode;
  children?: React.ReactNode;
  onRetry?: () => void;
  retrying?: boolean;
  retryLabel?: string;
  retryingLabel?: string;
  /** Retain previously loaded content only when the owner explicitly permits it. */
  retained?: { kind: "refreshing" | "stale" | "offline" | "partial"; detail: string; lastUpdatedLabel?: string };
}

function QueryState({
  restricted,
  loading,
  error,
  isEmpty,
  empty,
  children,
  onRetry,
  retrying,
  retryLabel: retryLabelProp,
  retryingLabel = "Retrying…",
  retained,
}: QueryStateProps) {
  const { strings } = useBrentwood();
  const retryLabel = retryLabelProp ?? strings.common.retry;
  const labels = strings.status.query;
  if (restricted) return <Notice tone="attention">{restricted}</Notice>;
  if (!retained && loading) {
    return (
      <div
        className="mt-8 min-w-0 border border-border bg-card p-4 text-sm leading-6 text-muted-foreground [overflow-wrap:anywhere]"
        role="status"
        aria-live="polite"
      >
        <Inline align="start" wrap={false}>
          <Spinner className="mt-1" />
          <div className="min-w-0 flex-1">{loading === true ? "Loading…" : loading}</div>
        </Inline>
      </div>
    );
  }
  if (!retained && error) {
    return (
      <Notice tone="danger" className="mt-8">
        <Inline gap="compact">
          <div className="min-w-0 flex-1 basis-full [overflow-wrap:anywhere] sm:basis-auto">
            {error === true ? strings.common.loadFailed : error}
          </div>
          {onRetry && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onRetry}
              loading={retrying}
              loadingLabel={retryingLabel}
              disabled={retrying}
            >
              {retryLabel}
            </Button>
          )}
        </Inline>
      </Notice>
    );
  }
  if (!retained && isEmpty) return <>{empty ?? <EmptyState />}</>;
  return (
    <>
      {retained && (
        <Notice className="mb-3" tone={retained.kind === "refreshing" ? "info" : "attention"}>
          <p className="font-semibold">{labels[retained.kind]}</p>
          <p>{retained.detail}</p>
          {retained.lastUpdatedLabel && <p>{strings.common.lastUpdated(retained.lastUpdatedLabel)}</p>}
          {onRetry && retained.kind !== "refreshing" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRetry}
              disabled={retrying}
              loading={retrying}
              loadingLabel={retryingLabel}
            >
              {retryLabel}
            </Button>
          )}
        </Notice>
      )}
      <React.Fragment key="query-content">{children}</React.Fragment>
    </>
  );
}
export { QueryState };
