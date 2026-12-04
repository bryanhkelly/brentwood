import * as React from "react";
import { EmptyState } from "./empty-state";
import { WorkspaceNotice } from "./notice";
import { Button } from "../ui/button";
import { Inline } from "../ui/layout";
import { LoaderCircle } from "lucide-react";
import { standardIconClass } from "../ui/status-appearance";
import { cn } from "../../lib/utils";

export interface QueryStateProps {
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
  retained?: {kind:"refreshing"|"stale"|"offline"|"partial";detail:string;lastUpdatedLabel?:string};
}

function QueryState({ loading, error, isEmpty, empty, children, onRetry, retrying, retryLabel = "Retry", retryingLabel = "Retrying…", retained }: QueryStateProps) {
  if (retained) {
    const labels={refreshing:"Refreshing",stale:"Previously loaded information",offline:"Offline",partial:"Some information unavailable"};
    return <div className="min-w-0 space-y-3" aria-busy={retained.kind==="refreshing"||undefined}>
      <WorkspaceNotice tone={retained.kind==="refreshing"?"info":"attention"}>
        <p className="font-semibold">{labels[retained.kind]}</p><p>{retained.detail}</p>
        {retained.lastUpdatedLabel&&<p>Last updated: {retained.lastUpdatedLabel}</p>}
        {onRetry&&retained.kind!=="refreshing"&&<Button type="button" variant="outline" size="sm" onClick={onRetry} disabled={retrying} loading={retrying} loadingLabel={retryingLabel}>{retryLabel}</Button>}
      </WorkspaceNotice>
      {children}
    </div>;
  }
  if (loading) {
    return <div className="mt-8 min-w-0 border border-border bg-card p-4 text-sm leading-6 text-muted-foreground [overflow-wrap:anywhere]" role="status" aria-live="polite">
      <Inline align="start" wrap={false}>
        <LoaderCircle aria-hidden="true" strokeWidth={2} className={cn(standardIconClass,"mt-1 animate-spin motion-reduce:animate-none text-primary")}/>
        <div className="min-w-0 flex-1">{loading === true ? "Loading…" : loading}</div>
      </Inline>
    </div>;
  }
  if (error) {
    return <WorkspaceNotice tone="danger" className="mt-8">
      <Inline gap="compact">
        <div className="min-w-0 flex-1 basis-full [overflow-wrap:anywhere] sm:basis-auto">{error === true ? "Unable to load content." : error}</div>
        {onRetry && <Button type="button" variant="ghost" size="sm" onClick={onRetry} loading={retrying} loadingLabel={retryingLabel} disabled={retrying}>{retryLabel}</Button>}
      </Inline>
    </WorkspaceNotice>;
  }
  if (isEmpty) return <>{empty ?? <EmptyState />}</>;
  return <>{children}</>;
}
export { QueryState };
