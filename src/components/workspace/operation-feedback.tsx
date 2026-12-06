import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { AsyncOperationStatus, type OperationState } from "./action-state";
import { EmptyState } from "./empty-state";

export type BackgroundOperation = {
  id: string;
  title: string;
  state: OperationState;
  progress?: number;
  detail?: string;
  updatedLabel?: string;
  actions?: { cancel?: boolean; retry?: boolean; review?: boolean };
};
/** Owner-reported jobs. No polling, inferred completion, or automatic retry of commands. */
export function BackgroundOperationList({
  items,
  label = "Background operations",
  onCancel,
  onRetry,
  onReview,
  disabled = false,
  pagination,
}: {
  items: readonly BackgroundOperation[];
  label?: string;
  onCancel?: (id: string) => void;
  onRetry?: (id: string) => void;
  onReview?: (id: string) => void;
  disabled?: boolean;
  pagination?: ReactNode;
}) {
  return (
    <section aria-label={label} className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          {label}
        </Typography>
        {!items.length ? (
          <EmptyState title="No background operations" />
        ) : (
          <ul className="min-w-0 space-y-3">
            {items.map((item) => {
              const active =
                item.state.kind === "running" || item.state.kind === "queued" || item.state.kind === "paused";
              const progress =
                item.progress !== undefined &&
                Number.isFinite(item.progress) &&
                item.progress >= 0 &&
                item.progress <= 100
                  ? item.progress
                  : undefined;
              return (
                <li key={item.id} className="min-w-0 border border-border p-3">
                  <Stack gap="compact">
                    <AsyncOperationStatus title={item.title} state={item.state} />
                    {item.detail && (
                      <Typography as="p" className="[overflow-wrap:anywhere]">
                        {item.detail}
                      </Typography>
                    )}
                    {active && (
                      <div>
                        <progress
                          aria-label={item.title + " progress"}
                          value={progress}
                          max={100}
                          className="v7-native-progress block h-2 w-full"
                        />
                        <Typography as="p" variant="caption" tone="muted">
                          {progress === undefined ? "Progress not reported" : progress + "%"}
                        </Typography>
                      </div>
                    )}
                    {item.updatedLabel && (
                      <Typography as="p" variant="caption" tone="muted">
                        Updated: {item.updatedLabel}
                      </Typography>
                    )}
                    <Inline>
                      {active && item.actions?.cancel && onCancel && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={disabled}
                          aria-label={"Cancel " + item.title}
                          onClick={() => onCancel(item.id)}
                        >
                          Cancel
                        </Button>
                      )}
                      {item.state.kind === "failed" && item.actions?.retry && onRetry && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={disabled}
                          aria-label={"Retry " + item.title}
                          onClick={() => onRetry(item.id)}
                        >
                          Retry
                        </Button>
                      )}
                      {item.actions?.review && onReview && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={disabled}
                          aria-label={"Review " + item.title}
                          onClick={() => onReview(item.id)}
                        >
                          Review
                        </Button>
                      )}
                    </Inline>
                  </Stack>
                </li>
              );
            })}
          </ul>
        )}
        {pagination}
      </Stack>
    </section>
  );
}
