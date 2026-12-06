import { useState, type ReactNode } from "react";
import { statusAppearance, compactIconClass, type StatusTone } from "../ui/status-appearance";
export type { StatusTone } from "../ui/status-appearance";
import { cn } from "../../lib/utils";
import { Inline } from "../ui/layout";
import { Typography } from "../ui/typography";

export function Panel({
  title,
  description,
  actions,
  children,
  className,
  id,
  headingLevel: Heading = "h2",
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
  headingLevel?: "h2" | "h3" | "h4" | "h5" | "h6";
}) {
  return (
    <section
      id={id}
      aria-label={title}
      className={cn("min-w-0 overflow-hidden border border-border/70 bg-card", className)}
    >
      <header className="flex min-w-0 flex-wrap items-start justify-between gap-3 border-b border-border/70 px-4 py-4 sm:px-5 sm:py-5">
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <Typography as={Heading} variant="subheading">
            {title}
          </Typography>
          {description && (
            <Typography as="p" variant="body" tone="muted" className="mt-1">
              {description}
            </Typography>
          )}
        </div>
        {actions && <Inline className="max-w-full">{actions}</Inline>}
      </header>
      <div className="min-w-0 p-4 sm:p-6">{children}</div>
    </section>
  );
}

export function DetailNavigation({
  label,
  children,
  variant = "default",
}: {
  label: string;
  children: ReactNode;
  variant?: "default" | "record";
}) {
  return (
    <nav
      aria-label={label}
      className={cn(
        variant === "record"
          ? "flex min-w-0 flex-wrap gap-1 border-b border-border text-sm [&_a]:inline-flex [&_a]:min-h-11 [&_a]:min-w-0 [&_a]:items-center [&_a]:wrap-break-word [&_a]:border-b-2 [&_a]:border-transparent [&_a]:px-3 [&_a]:py-2 [&_a]:text-muted-foreground [&_a:hover]:text-foreground [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-ring [&_a[aria-current=page]]:border-primary [&_a[aria-current=page]]:font-semibold [&_a[aria-current=page]]:text-primary"
          : "my-6 flex flex-wrap gap-2 border bg-card p-2 text-sm [&_a]:px-4 [&_a]:py-2 [&_a:hover]:bg-muted [&_a[aria-current=page]]:bg-foreground [&_a[aria-current=page]]:text-background",
      )}
    >
      {children}
    </nav>
  );
}

export function StatusBadge({ children, tone = "neutral" }: { children: ReactNode; tone?: StatusTone }) {
  const { icon: Icon, surface, ink } = statusAppearance[tone];
  return (
    <span
      className={cn(
        "inline-flex w-max max-w-full items-center gap-1.5 border px-2.5 py-1 text-xs font-medium",
        surface,
      )}
    >
      <Icon aria-hidden="true" className={cn(compactIconClass, ink)} strokeWidth={2} />
      <span className="whitespace-nowrap">{children}</span>
    </span>
  );
}

function PersonPhoto({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? null : (
    <img src={src} alt="" className="absolute inset-0 size-full object-cover" onError={() => setFailed(true)} />
  );
}
/** Decorative identity mark next to the caller-provided visible name. */
export function Avatar({ name, photoSrc }: { name: string; photoSrc?: string }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-sm font-semibold"
    >
      {initials}
      {photoSrc && <PersonPhoto key={photoSrc} src={photoSrc} />}
    </span>
  );
}

/** @deprecated Use Panel. Same canonical implementation; retained for V1 migration. */
export const WorkspacePanel = Panel;

/** @deprecated Use Avatar. Same canonical implementation; retained for V1 migration. */
export const PersonMark = Avatar;
