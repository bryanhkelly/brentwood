import { Circle, CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";

export type StatusTone = "neutral" | "info" | "attention" | "success" | "danger";

/** A single visual vocabulary for status indicators and notices. Text always carries meaning. */
export const statusAppearance = {
  neutral: {icon:Circle, surface:"border-border bg-muted text-muted-foreground", ink:"text-muted-foreground"},
  info: {icon:Info, surface:"border-info/40 bg-info/10 text-foreground", ink:"text-info"},
  attention: {icon:TriangleAlert, surface:"border-warning/50 bg-warning/10 text-foreground", ink:"text-warning"},
  success: {icon:CircleCheck, surface:"border-success/50 bg-success/10 text-foreground", ink:"text-success"},
  danger: {icon:CircleAlert, surface:"border-danger/50 bg-danger/10 text-foreground", ink:"text-danger"},
} as const;

export const compactIconClass = "size-[var(--icon-size-compact)] shrink-0";
export const standardIconClass = "size-[var(--icon-size-standard)] shrink-0";
