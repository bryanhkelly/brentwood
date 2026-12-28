import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { useCoreBrentwood } from "../ui/core-context";
import { Spinner } from "../ui/progress";
import { Skeleton, type SkeletonKind } from "../ui/skeleton";
import { Typography } from "../ui/typography";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";

export type RetainedQueryState = {
  kind: "refreshing" | "stale" | "offline" | "partial" | "error";
  detail: string;
  lastUpdatedLabel?: string;
};

/** Caller-observed content lifecycle. No request, authorization or connectivity inference. */
export type QueryViewState =
  | { kind: "not-loaded"; message: ReactNode }
  | { kind: "loading"; message?: ReactNode; skeleton?: SkeletonKind }
  | { kind: "error"; message: ReactNode }
  | { kind: "restricted"; message: ReactNode }
  | { kind: "offline"; message: ReactNode }
  | { kind: "unavailable"; message: ReactNode; temporary?: boolean }
  | { kind: "ready"; isEmpty?: boolean; retained?: RetainedQueryState };

export interface QueryStateProps {
  state?: QueryViewState;
  /**
   * Earlier callers pass a loading message instead of `state`. A message loads;
   * `false` or omission means the caller is not loading.
   */
  loading?: ReactNode | false;
  /** Earlier callers pass an error message instead of `state`. */
  error?: ReactNode;
  /** Earlier callers mark a successfully loaded empty result here. */
  isEmpty?: boolean;
  /** Used only for a ready, successfully loaded empty result. */
  empty?: ReactNode;
  /** Optional caller-owned activation for content that has not been requested yet. */
  actions?: ReactNode;
  children?: ReactNode;
  onRetry?: () => void;
  retrying?: boolean;
  retryLabel?: string;
  retryingLabel?: string;
}

function QueryState({
  state: stateProp,
  loading,
  error,
  isEmpty,
  empty,
  actions,
  children,
  onRetry,
  retrying = false,
  retryLabel: retryLabelProp,
  retryingLabel: retryingLabelProp,
}: QueryStateProps) {
  const state: QueryViewState =
    stateProp ??
    (error
      ? { kind: "error", message: error }
      : loading
        ? { kind: "loading", message: loading }
        : { kind: "ready", ...(isEmpty === undefined ? {} : { isEmpty }) });
  const { strings } = useCoreBrentwood();
  const labels = strings.status.query;
  const retryLabel = retryLabelProp ?? strings.common.retry;
  const retryingLabel = retryingLabelProp ?? labels.retrying;
  const retry = onRetry ? (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onRetry}
      loading={retrying}
      loadingLabel={retryingLabel}
      disabled={retrying}
    >
      {retryLabel}
    </Button>
  ) : null;

  if (state.kind === "not-loaded") {
    return (
      <Stack data-query-state="not-loaded" gap="compact">
        <Typography weight="strong" tone="inherit">
          {labels.notLoaded}
        </Typography>
        <Typography tone="inherit">{state.message}</Typography>
        {actions && <Inline>{actions}</Inline>}
      </Stack>
    );
  }
  if (state.kind === "loading") {
    const label = state.message ?? labels.loading;
    if (state.skeleton) {
      return (
        <div data-query-state="loading" aria-busy="true" className="min-w-0">
          <Skeleton kind={state.skeleton} label={typeof label === "string" ? label : labels.loading} />
          {typeof label !== "string" && <span className="sr-only">{label}</span>}
        </div>
      );
    }
    return (
      <div
        data-query-state="loading"
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="min-w-0 py-[var(--space-relaxed)] text-muted-foreground [overflow-wrap:anywhere]"
      >
        <Inline align="start" wrap={false}>
          <Spinner className="mt-[var(--space-compact)]" />
          <Typography tone="muted" className="min-w-0 flex-1">
            {label}
          </Typography>
        </Inline>
      </div>
    );
  }
  if (state.kind !== "ready") {
    const title =
      state.kind === "error"
        ? undefined
        : state.kind === "unavailable" && !state.temporary
          ? labels.permanentlyUnavailable
          : labels[state.kind];
    return (
      <Notice
        tone={state.kind === "error" ? "danger" : "attention"}
        announcement={state.kind === "restricted" || state.kind === "unavailable" ? "off" : undefined}
      >
        <Stack gap="compact">
          {title && <Typography weight="strong">{title}</Typography>}
          <Typography>{state.message}</Typography>
          {(state.kind === "error" ||
            state.kind === "offline" ||
            (state.kind === "unavailable" && !!state.temporary)) &&
            retry}
        </Stack>
      </Notice>
    );
  }
  if (state.isEmpty && !state.retained) return empty ?? <EmptyState />;

  const retained = state.retained;
  return (
    <>
      {retained && (
        <Notice
          className="mb-[var(--space-standard)]"
          tone={retained.kind === "error" ? "danger" : retained.kind === "refreshing" ? "info" : "attention"}
        >
          <Stack gap="compact">
            <Typography weight="strong">{labels[retained.kind]}</Typography>
            <Typography>{retained.detail}</Typography>
            {retained.lastUpdatedLabel && (
              <Typography variant="caption">{strings.common.lastUpdated(retained.lastUpdatedLabel)}</Typography>
            )}
            {retained.kind !== "refreshing" && retry}
          </Stack>
        </Notice>
      )}
      {state.isEmpty ? (empty ?? <EmptyState />) : children}
    </>
  );
}
export { QueryState };
