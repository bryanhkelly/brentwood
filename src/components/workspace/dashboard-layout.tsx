import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../../lib/utils";
import { PanelFrame, type PanelFrameProps } from "./panel-frame";
import { useBrentwood } from "../ui/provider";

/**
 * CAN V6.1 dashboard composition. Presentation only.
 * Data, permissions, and actions remain in the owning route and services.
 */
export function DashboardLayout({
  wallpaper,
  quickActions,
  primary,
  rail,
  footer,
  className,
}: {
  wallpaper?: React.ReactNode;
  quickActions?: React.ReactNode;
  primary: React.ReactNode;
  rail?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}) {
  const { strings } = useBrentwood();
  return (
    <div className={cn("can-dashboard space-y-5", className)}>
      {wallpaper}
      {quickActions && (
        <nav aria-label={strings.dashboard.shortcuts} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions}
        </nav>
      )}
      <div
        className={cn(
          "grid min-w-0 items-start gap-5",
          rail && "xl:grid-cols-[minmax(0,1fr)_17rem] 2xl:grid-cols-[minmax(0,1fr)_19rem]",
        )}
      >
        <div className="min-w-0 space-y-5">{primary}</div>
        {rail && (
          <aside aria-label={strings.dashboard.calendarAndUpdates} className="min-w-0 space-y-4">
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
        "group flex min-h-16 min-w-0 items-center gap-3 border border-border bg-card p-3 text-start text-foreground transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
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
              className="flex size-10 shrink-0 items-center justify-center border bg-muted text-foreground"
            >
              {icon}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold">{title}</span>
            {description && <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span>}
          </span>
          <span className="text-muted-foreground transition-colors group-hover:text-primary" aria-hidden="true">
            →
          </span>
        </>,
      )}
    </Slot>
  );
}
