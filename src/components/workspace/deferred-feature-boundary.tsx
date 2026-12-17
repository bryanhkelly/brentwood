import { Component, lazy, Suspense, useState, type ComponentType, type ReactNode } from "react";
import { useBrentwood } from "../ui/full-context";
import { QueryState } from "./query-state";

/** Network or deployment failures while fetching a lazily loaded module (Vite, webpack, Safari, Firefox). */
export function isChunkLoadError(error: unknown) {
  if (!(error instanceof Error)) return false;
  return (
    error.name === "ChunkLoadError" ||
    /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading (CSS )?chunk [\w-]+ failed/i.test(
      error.message,
    )
  );
}

/**
 * Catches only a failed download of a deferred feature and offers a retry. Any other error is a
 * defect in the feature: it is rethrown to the application's own error boundary, not hidden.
 */
export class DeferredFeatureBoundary extends Component<
  { children: ReactNode; fallback: (retry: () => void) => ReactNode; onRetry: () => void },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }
  componentDidCatch(error: unknown) {
    if (isChunkLoadError(error)) console.error("Brentwood: a deferred feature failed to load.", error);
  }
  retry = () => {
    this.props.onRetry();
    this.setState({ error: null });
  };
  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (!isChunkLoadError(error)) throw error;
    return this.props.fallback(this.retry);
  }
}

/**
 * A lazily loaded component that can be loaded again. React.lazy caches a rejected import, so a
 * retry needs a new lazy component. `load` must be stable (declared at module level).
 */
export function useRetryableLazy<Props extends object>(load: () => Promise<{ default: ComponentType<Props> }>) {
  const [Deferred, setDeferred] = useState(() => lazy(load));
  return [Deferred, () => setDeferred(() => lazy(load))] as const;
}

/** Internal boundary for optional workflow panels. The owning page retains controlled draft state. */
export function DeferredContent<Props extends object>({
  load,
  props,
}: {
  load: () => Promise<{ default: ComponentType<Props> }>;
  props: Props;
}) {
  const { strings } = useBrentwood();
  const [Content, retry] = useRetryableLazy(load);
  return (
    <DeferredFeatureBoundary
      onRetry={retry}
      fallback={(reload) => (
        <QueryState state={{ kind: "error", message: strings.common.loadFailed }} onRetry={reload} />
      )}
    >
      <Suspense fallback={<QueryState state={{ kind: "loading", message: strings.loading }} />}>
        <Content {...props} />
      </Suspense>
    </DeferredFeatureBoundary>
  );
}
