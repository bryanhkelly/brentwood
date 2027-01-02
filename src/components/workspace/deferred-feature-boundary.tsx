import { Component, lazy, Suspense, useState, type ComponentType, type ContextType, type ReactNode } from "react";
import { BrentwoodContext } from "../ui/core-context";
import { useScopedBrentwood } from "../ui/core-context";
import { commonStrings } from "../ui/pattern-strings";
import { Stack } from "../ui/layout";
import { QueryState, type QueryViewState } from "./query-state";

const scopedStrings = { common: commonStrings };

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
  static contextType = BrentwoodContext;
  declare context: ContextType<typeof BrentwoodContext>;
  private retryCount = 0;
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }
  componentDidCatch(error: unknown) {
    if (isChunkLoadError(error)) console.error("Brentwood: a deferred feature failed to load.", error);
  }
  retry = () => {
    // A new React.lazy wrapper can recover a transient failure, but the
    // browser may have cached a failed module URL from an obsolete build.
    // Only an explicit retry may invoke the host's draft-safe recovery policy.
    if (this.retryCount > 0 && this.state.error && this.context.onDeferredFeatureRecovery) {
      this.context.onDeferredFeatureRecovery(this.state.error);
      return;
    }
    this.retryCount++;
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

// Content already downloaded in this session. A later mount renders it at once, with no second loading message.
const loaded = new WeakMap<object, unknown>();

/**
 * A lazily loaded component that can be loaded again. React.lazy caches a rejected import, so a
 * retry needs a new lazy component. `load` must be stable (declared at module level).
 */
export function useRetryableLazy<Props extends object>(load: () => Promise<{ default: ComponentType<Props> }>) {
  const create = () =>
    lazy(async () => {
      const module = await load();
      loaded.set(load, module.default);
      return module;
    });
  const [Deferred, setDeferred] = useState(() => (loaded.get(load) as ReturnType<typeof create>) ?? create());
  return [Deferred, () => setDeferred(create)] as const;
}

/** Internal boundary for optional workflow panels. The owning page retains controlled draft state. */
export function DeferredContent<Props extends object>({
  load,
  props,
  skeleton,
  preview,
}: {
  load: () => Promise<{ default: ComponentType<Props> }>;
  props: Props;
  /** The loading placeholder's shape. */
  skeleton?: "list";
  /** Shown under the loading or failure message, so content stays readable meanwhile. */
  preview?: ReactNode;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const [Content, retry] = useRetryableLazy(load);
  const status = (state: QueryViewState, onRetry?: () => void) => {
    const message = <QueryState state={state} onRetry={onRetry} />;
    return preview ? (
      <Stack>
        {message}
        {preview}
      </Stack>
    ) : (
      message
    );
  };
  return (
    <DeferredFeatureBoundary
      onRetry={retry}
      fallback={(reload) => status({ kind: "error", message: strings.common.loadFailed }, reload)}
    >
      <Suspense fallback={status({ kind: "loading", message: strings.loading, skeleton })}>
        <Content {...props} />
      </Suspense>
    </DeferredFeatureBoundary>
  );
}
