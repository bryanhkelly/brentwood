import type { ReactNode } from "react";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { AsyncOperationStatus, type OperationState } from "./action-state";
import { useBrentwood } from "../ui/full-context";
import { RecordCommand } from "./record-command";
import { RecordList } from "./record-list";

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
  label: labelProp,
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
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.operations.background;
  return (
    <Stack>
      <RecordList label={label} headingLevel="h2" empty={strings.operations.noBackground}>
        {items.map((item) => {
          const active = item.state.kind === "running" || item.state.kind === "queued" || item.state.kind === "paused";
          const progress =
            item.progress !== undefined && Number.isFinite(item.progress) && item.progress >= 0 && item.progress <= 100
              ? item.progress
              : undefined;
          return (
            <li key={item.id} className="min-w-0 py-[var(--space-standard)]">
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
                      aria-label={strings.operations.progressOf(item.title)}
                      value={progress}
                      max={100}
                      className="v7-native-progress block h-2 w-full"
                    />
                    <Typography as="p" variant="caption" tone="muted">
                      {progress === undefined ? strings.workflow.progressNotReported : progress + "%"}
                    </Typography>
                  </div>
                )}
                {item.updatedLabel && (
                  <Typography as="p" variant="caption" tone="muted">
                    {strings.common.updatedAt(item.updatedLabel)}
                  </Typography>
                )}
                <Inline>
                  {active && item.actions?.cancel && onCancel && (
                    <RecordCommand
                      label={strings.common.cancel}
                      disabled={disabled}
                      name={strings.common.cancelItem(item.title)}
                      onClick={() => onCancel(item.id)}
                    />
                  )}
                  {item.state.kind === "failed" && item.actions?.retry && onRetry && (
                    <RecordCommand
                      label={strings.common.retry}
                      disabled={disabled}
                      name={strings.common.retryItem(item.title)}
                      onClick={() => onRetry(item.id)}
                    />
                  )}
                  {item.actions?.review && onReview && (
                    <RecordCommand
                      label={strings.common.review}
                      disabled={disabled}
                      name={strings.common.reviewItem(item.title)}
                      onClick={() => onReview(item.id)}
                    />
                  )}
                </Inline>
              </Stack>
            </li>
          );
        })}
      </RecordList>
      {pagination}
    </Stack>
  );
}
