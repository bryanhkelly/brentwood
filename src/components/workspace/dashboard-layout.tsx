import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { Button } from "../ui/button";
import { Typography } from "../ui/typography";
import { cn } from "../../lib/utils";
import { PanelFrame, type PanelFrameProps } from "./panel-frame";
import { useScopedBrentwood } from "../ui/core-context";
import { dashboardStrings } from "../ui/pattern-strings";
import { HomePresentationContext } from "./home-presentation-context";

const scopedStrings = { dashboard: dashboardStrings };

/**
 * CAN V6.1 dashboard composition. Presentation only.
 * Data, permissions, and actions remain in the owning route and services.
 */
export function DashboardLayout({
  wallpaper,
  quickActions,
  primary,
  featured,
  next,
  agenda,
  tasks,
  rail,
  composition = "primary",
  footer,
  className,
}: {
  wallpaper?: React.ReactNode;
  quickActions?: React.ReactNode;
  primary: React.ReactNode;
  /** Functional hero stays in the primary column, unlike full-width editorial content. */
  featured?: React.ReactNode;
  /** Compact companion to the current activity. With a rail, wide layouts allocate 50/25/25. */
  next?: React.ReactNode;
  /** Scheduled commitments aligned with the current and next activity in the focus row. */
  agenda?: React.ReactNode;
  /** Role-authorized, ordered task preview at the top of the contextual rail. */
  tasks?: React.ReactNode;
  rail?: React.ReactNode;
  /** Primary = 75/25; contextual = 66/33; both stack when space is constrained. */
  composition?: "primary" | "contextual";
  footer?: React.ReactNode;
  className?: string;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const home = React.useContext(HomePresentationContext);
  const taskRef = React.useRef<HTMLDivElement>(null);
  const taskId = React.useId();
  const hasFocus = !!(featured && next);
  const hasRail = !!(tasks || rail || home?.calendar || (!hasFocus && agenda));
  return (
    <div className={cn("can-dashboard", className)}>
      {wallpaper}
      {quickActions && (
        <nav aria-label={strings.dashboard.shortcuts} className="can-dashboard-shortcuts gap-3">
          {quickActions}
        </nav>
      )}
      <div className="can-dashboard-grid grid min-w-0 items-start" data-rail={hasRail} data-composition={composition}>
        {hasFocus && (
          <div data-dashboard-focus="" data-has-agenda={!!agenda}>
            {featured}
            {next}
            {agenda}
          </div>
        )}
        <div className="min-w-0" data-dashboard-primary="">
          {!hasFocus && (featured ?? next)}
          {tasks && (
            <div className="can-dashboard-task-jump">
              <Button
                variant="ghost"
                size="sm"
                aria-controls={taskId}
                onClick={() => {
                  taskRef.current?.focus({ preventScroll: true });
                  taskRef.current?.scrollIntoView({ block: "start" });
                }}
              >
                {strings.dashboard.tasks} <span aria-hidden="true">↓</span>
              </Button>
            </div>
          )}
          {home?.intelligence}
          {primary}
        </div>
        {hasRail && (
          <aside aria-label={strings.dashboard.calendarAndUpdates} className="min-w-0" data-dashboard-rail="">
            {tasks && (
              <div ref={taskRef} id={taskId} tabIndex={-1} data-dashboard-tasks="">
                {tasks}
              </div>
            )}
            {home?.calendar}
            {!hasFocus && agenda}
            {rail}
          </aside>
        )}
      </div>
      {footer && <div className="min-w-0">{footer}</div>}
    </div>
  );
}

export function DashboardPanel({ action, ...props }: Omit<PanelFrameProps, "actions"> & { action?: React.ReactNode }) {
  return <PanelFrame {...props} actions={action} variant="dashboard" />;
}

/** Must receive a real Link or button as child, not an inert clickable container. */
export function DashboardShortcut({
  title,
  description,
  icon,
  children,
  className,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  children: React.ReactElement;
  className?: string;
}) {
  return (
    <Slot
      className={cn(
        "group flex min-h-16 min-w-0 items-center gap-3 border border-border bg-card p-3 text-start text-foreground no-underline transition-colors hover:border-primary/60 v7-focus-boundary",
        className,
      )}
    >
      {React.cloneElement(
        children,
        {},
        <>
          {icon && (
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center border border-border bg-muted text-foreground"
            >
              {icon}
            </span>
          )}
          <span className="min-w-0 flex-1 wrap-break-word">
            <Typography weight="strong" className="block">
              {title}
            </Typography>
            {description && (
              <Typography variant="caption" tone="muted" className="mt-0.5 block">
                {description}
              </Typography>
            )}
          </span>
          <span
            className="shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
            aria-hidden="true"
          >
            →
          </span>
        </>,
      )}
    </Slot>
  );
}
