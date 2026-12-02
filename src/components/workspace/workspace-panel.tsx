import type { ReactNode } from "react";
import { Circle, CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { cn } from "../../lib/utils";
import { Inline } from "../ui/layout";
import { Typography } from "../ui/typography";

export function WorkspacePanel({ title, description, actions, children, className, id, headingLevel: Heading = "h2" }: {
  title: string; description?: string; actions?: ReactNode; children: ReactNode; className?: string; id?: string;
  headingLevel?: "h2" | "h3" | "h4" | "h5" | "h6";
}) {
  return <section id={id} aria-label={title} className={cn("min-w-0 overflow-hidden border border-border/70 bg-card", className)}>
    <header className="flex min-w-0 flex-wrap items-start justify-between gap-3 border-b border-border/70 px-4 py-4 sm:px-5 sm:py-5">
      <div className="min-w-0 [overflow-wrap:anywhere]"><Typography as={Heading} variant="subheading">{title}</Typography>
        {description && <Typography as="p" variant="body" tone="muted" className="mt-1">{description}</Typography>}</div>
      {actions && <Inline className="max-w-full">{actions}</Inline>}
    </header>
    <div className="min-w-0 p-4 sm:p-6">{children}</div>
  </section>;
}

export function DetailNavigation({ label, children, variant = "default" }: { label: string; children: ReactNode; variant?: "default" | "record" }) {
  return <nav aria-label={label} className={cn(
    variant === "record"
      ? "flex min-w-0 flex-wrap gap-1 border-b border-border text-sm [&_a]:inline-flex [&_a]:min-h-11 [&_a]:min-w-0 [&_a]:items-center [&_a]:wrap-break-word [&_a]:border-b-2 [&_a]:border-transparent [&_a]:px-3 [&_a]:py-2 [&_a]:text-muted-foreground [&_a:hover]:text-foreground [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-ring [&_a[aria-current=page]]:border-primary [&_a[aria-current=page]]:font-semibold [&_a[aria-current=page]]:text-primary"
      : "my-6 flex flex-wrap gap-2 border bg-card p-2 text-sm [&_a]:px-4 [&_a]:py-2 [&_a:hover]:bg-muted [&_a[aria-current=page]]:bg-foreground [&_a[aria-current=page]]:text-background",
  )}>{children}</nav>;
}

export type StatusTone = "neutral" | "info" | "attention" | "success" | "danger";

const statusIcons = {
  neutral: Circle,
  info: Info,
  attention: TriangleAlert,
  success: CircleCheck,
  danger: CircleAlert,
};

export function StatusBadge({ children, tone = "neutral" }: {
  children: ReactNode; tone?: StatusTone;
}) {
  const Icon = statusIcons[tone];
  return <span className={cn("inline-flex min-w-0 max-w-full items-center gap-1.5 border px-2.5 py-1 text-xs font-medium",
    tone === "info" && "border-info/40 bg-info/10 text-foreground",
    tone === "attention" && "border-warning/50 bg-warning/10 text-foreground",
    tone === "success" && "border-success/50 bg-success/10 text-foreground",
    tone === "danger" && "border-danger/50 bg-danger/10 text-foreground",
    tone === "neutral" && "bg-muted text-muted-foreground")}>
    <Icon aria-hidden="true" className="size-3.5 shrink-0" />
    <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
  </span>;
}

export function PersonMark({ name }: { name: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("");
  return <span aria-hidden="true" className="inline-flex size-11 shrink-0 items-center justify-center border bg-muted text-sm font-semibold">{initials}</span>;
}
