import { Circle, CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";

export type StatusTone = "neutral" | "info" | "attention" | "success" | "danger";

/** A single visual vocabulary for status indicators and notices. Text always carries meaning. */
export const statusAppearance = {
  neutral: {
    icon: Circle,
    surface: "border-status-neutral-border bg-status-neutral-background text-status-neutral-foreground",
    ink: "text-status-neutral-accent",
  },
  info: {
    icon: Info,
    surface: "border-status-info-border bg-status-info-background text-status-info-foreground",
    ink: "text-status-info-accent",
  },
  attention: {
    icon: TriangleAlert,
    surface: "border-status-warning-border bg-status-warning-background text-status-warning-foreground",
    ink: "text-status-warning-accent",
  },
  success: {
    icon: CircleCheck,
    surface: "border-status-success-border bg-status-success-background text-status-success-foreground",
    ink: "text-status-success-accent",
  },
  danger: {
    icon: CircleAlert,
    surface: "border-status-danger-border bg-status-danger-background text-status-danger-foreground",
    ink: "text-status-danger-accent",
  },
} as const;

export const compactIconClass = "size-[var(--icon-size-compact)] shrink-0";
export const standardIconClass = "size-[var(--icon-size-standard)] shrink-0";
