import { type ReactNode } from "react";
import { statusAppearance, compactIconClass, type StatusTone } from "../ui/status-appearance";
export type { StatusTone } from "../ui/status-appearance";
import { statusText, statusTone } from "../../lib/status-vocabulary";
import { cn } from "../../lib/utils";
import { ProductIcon, type ProductIconName } from "../ui/product-icon";
import { PanelFrame, type PanelFrameProps } from "./panel-frame";
import { MediaImage } from "./media-image";

export function Panel(props: PanelFrameProps) {
  return <PanelFrame {...props} variant="standard" />;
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
          ? "flex min-w-0 flex-wrap gap-1 border-b border-border text-sm [&_a]:inline-flex [&_a]:min-h-11 [&_a]:min-w-0 [&_a]:items-center [&_a]:wrap-break-word [&_a]:border-b-2 [&_a]:border-transparent [&_a]:px-3 [&_a]:py-[var(--space-compact)] [&_a]:text-muted-foreground [&_a:hover]:text-foreground [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-ring [&_a:focus-visible]:-outline-offset-2 [&_a[aria-current=page]]:border-primary [&_a[aria-current=page]]:font-semibold [&_a[aria-current=page]]:text-primary"
          : "my-6 flex flex-wrap gap-[var(--space-compact)] border bg-card p-[var(--space-compact)] text-sm [&_a]:px-4 [&_a]:py-[var(--space-compact)] [&_a:hover]:bg-muted [&_a[aria-current=page]]:bg-foreground [&_a[aria-current=page]]:text-background",
      )}
    >
      {children}
    </nav>
  );
}

/**
 * A short status with its colour and icon. Common words, such as "Draft" or "Scheduled", always use their agreed
 * tone; `tone` applies to any other text.
 */
export function StatusBadge({ children, tone = "neutral" }: { children: ReactNode; tone?: StatusTone }) {
  const word = typeof children === "string" ? children : undefined;
  const { icon: Icon, surface, ink } = statusAppearance[(word !== undefined ? statusTone(word) : undefined) ?? tone];
  return (
    <span
      className={cn(
        "inline-flex w-max max-w-full items-center gap-1.5 border px-2.5 py-1 text-xs font-medium",
        surface,
      )}
    >
      <Icon aria-hidden="true" className={cn(compactIconClass, ink)} strokeWidth={2} />
      <span className="whitespace-nowrap">{word === undefined ? children : statusText(word)}</span>
    </span>
  );
}

/** Decorative identity mark next to the caller-provided visible name. */
export function Avatar({
  name,
  photoSrc,
  size = "standard",
  shape = "circle",
  fallbackIcon,
  photoFit = "cover",
}: {
  name: string;
  photoSrc?: string;
  size?: "compact" | "standard" | "profile" | "record";
  shape?: "circle" | "square";
  fallbackIcon?: ProductIconName;
  photoFit?: "cover" | "contain";
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-border bg-muted font-semibold",
        shape === "circle" && "rounded-full",
        size === "record"
          ? "size-20 text-2xl sm:size-28"
          : size === "profile"
            ? "size-20 text-xl"
            : size === "compact"
              ? "size-8 text-sm"
              : "size-11 text-sm",
      )}
    >
      {fallbackIcon ? (
        <ProductIcon
          name={fallbackIcon}
          size={size === "record" ? "display" : size === "compact" ? "standard" : "prominent"}
        />
      ) : (
        initials
      )}
      {photoSrc && (
        <MediaImage
          src={photoSrc}
          alt=""
          fit={photoFit}
          fallback={null}
          className={cn("absolute inset-0 size-full", photoFit === "contain" && "bg-card")}
        />
      )}
    </span>
  );
}

/** @deprecated Use Panel. Same canonical implementation; retained for V1 migration. */
export const WorkspacePanel = Panel;

/** @deprecated Use Avatar. Same canonical implementation; retained for V1 migration. */
export const PersonMark = Avatar;
