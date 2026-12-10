import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Stack, Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import { DashboardPanel } from "./dashboard-layout";
import { DashboardProgress } from "./dashboard-widgets";
import { QueryState } from "./query-state";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { useBrentwood } from "../ui/provider";

export type DashboardTask = {
  id: string;
  title: string;
  description?: string;
  dueLabel?: string;
  status?: string;
  tone?: StatusTone;
  actionLabel?: string;
  actionAllowed?: boolean;
  actionDisabled?: boolean;
  category?: string;
  priority?: "critical" | "high" | "normal";
  responsibility?: string;
  actions?: readonly { id: string; label: string; allowed: boolean; disabled?: boolean }[];
};
/** Ordered, authorized task preview. No priority inference or task mutation. */
export function DashboardTaskQueue({
  title: titleProp,
  items,
  onOpen,
  action,
  loading,
  error,
  onRetry,
  emptyMessage: emptyMessageProp,
  limited = false,
  onAction,
}: {
  title?: string;
  items: readonly DashboardTask[];
  onOpen?: (id: string) => void;
  action?: ReactNode;
  loading?: string;
  error?: string;
  onRetry?: () => void;
  emptyMessage?: string;
  limited?: boolean;
  onAction?: (taskId: string, actionId: string) => void;
}) {
  const { strings } = useBrentwood();
  const emptyMessage = emptyMessageProp ?? strings.dashboard.noTasks;
  const title = titleProp ?? strings.dashboard.tasks;
  return (
    <DashboardPanel title={title} action={action}>
      <QueryState
        loading={loading}
        error={error}
        onRetry={onRetry}
        isEmpty={!items.length}
        empty={
          <Typography as="p" role="status" variant="caption" tone="muted">
            {emptyMessage}
          </Typography>
        }
      >
        {limited && <p className="mb-3 text-sm text-muted-foreground">{strings.dashboard.tasksShown(items.length)}</p>}
        <ul className="divide-y divide-border">
          {items.map((item) => {
            const commands = onAction ? (item.actions ?? []).filter((action) => action.allowed) : [];
            const openAllowed = item.actionAllowed && onOpen;
            return (
              <li key={item.id} className="min-w-0 py-3 first:pt-0">
                <Stack gap="compact">
                  <Inline justify="between" align="start">
                    <div className="min-w-0">
                      {item.category && (
                        <Typography as="p" variant="caption" tone="muted">
                          {item.category}
                        </Typography>
                      )}
                      <Typography as="h3" variant="subheading" className="min-w-0 [overflow-wrap:anywhere]">
                        {item.title}
                      </Typography>
                    </div>
                    {item.status && <StatusBadge tone={item.tone ?? "neutral"}>{item.status}</StatusBadge>}
                  </Inline>
                  {item.priority && item.priority !== "normal" && (
                    <div>
                      <StatusBadge tone={item.priority === "critical" ? "danger" : "attention"}>
                        {item.priority === "critical"
                          ? strings.dashboard.criticalPriority
                          : strings.dashboard.highPriority}
                      </StatusBadge>
                    </div>
                  )}
                  {item.responsibility && (
                    <Typography as="p" variant="caption">
                      {strings.dashboard.responsible(item.responsibility)}
                    </Typography>
                  )}
                  {item.description && (
                    <Typography as="p" variant="body">
                      {item.description}
                    </Typography>
                  )}
                  {item.dueLabel && (
                    <Typography as="p" variant="caption" tone="muted">
                      {item.dueLabel}
                    </Typography>
                  )}
                  {(openAllowed || commands.length > 0) && (
                    <Inline justify="end" data-task-actions="">
                      {commands.map((action) => (
                        <Button
                          key={action.id}
                          variant="outline"
                          size="sm"
                          disabled={action.disabled}
                          aria-label={action.label + ": " + item.title}
                          onClick={() => onAction?.(item.id, action.id)}
                        >
                          {action.label}
                        </Button>
                      ))}
                      {openAllowed && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={item.actionDisabled}
                          aria-label={(item.actionLabel ?? strings.dashboard.openTask) + ": " + item.title}
                          onClick={() => onOpen?.(item.id)}
                        >
                          {item.actionLabel ?? strings.dashboard.openTask}
                        </Button>
                      )}
                    </Inline>
                  )}
                </Stack>
              </li>
            );
          })}
        </ul>
      </QueryState>
    </DashboardPanel>
  );
}
export type DashboardResumeActivityItem = {
  id: string;
  title: string;
  description?: string;
  progress?: { label: string; value: number; max: number; description?: string };
  actionLabel: string;
  actionAllowed: boolean;
};
/** Resume card for any learning or operational activity, using confirmed supplied progress. */
export function DashboardResumeActivity({
  title: titleProp,
  item,
  onOpen,
  emptyMessage: emptyMessageProp,
}: {
  title?: string;
  item?: DashboardResumeActivityItem;
  onOpen?: (id: string) => void;
  emptyMessage?: string;
}) {
  const { strings } = useBrentwood();
  const emptyMessage = emptyMessageProp ?? strings.dashboard.noActivity;
  const title = titleProp ?? strings.dashboard.continueActivity;
  return (
    <DashboardPanel title={title}>
      <Stack>
        {item ? (
          <>
            <Typography as="h3" variant="subheading">
              {item.title}
            </Typography>
            {item.description && (
              <Typography as="p" variant="body">
                {item.description}
              </Typography>
            )}
            {item.progress && <DashboardProgress {...item.progress} />}
            {item.actionAllowed && onOpen && (
              <Inline justify="end">
                <Button onClick={() => onOpen(item.id)}>{item.actionLabel}</Button>
              </Inline>
            )}
          </>
        ) : (
          <Typography as="p" role="status" variant="caption" tone="muted">
            {emptyMessage}
          </Typography>
        )}
      </Stack>
    </DashboardPanel>
  );
}

/** @deprecated Use DashboardResumeActivity. Same canonical implementation; retained for V1 migration. */
export const DashboardResume = DashboardResumeActivity;

/** @deprecated Use DashboardResumeActivityItem. Same canonical type; retained for V1 migration. */
export type DashboardResumeItem = DashboardResumeActivityItem;
