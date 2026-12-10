import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "./button";
import { Typography } from "./typography";
import { statusAppearance, standardIconClass, type StatusTone } from "./status-appearance";
import { cn } from "../../lib/utils";
import { useCoreBrentwood } from "./core-context";

/** Page-level announcement. Static information is not an alert unless the tone is danger. */
export function AnnouncementBanner({
  title,
  children,
  tone = "info",
  onDismiss,
  action,
}: {
  title: string;
  children?: ReactNode;
  tone?: Exclude<StatusTone, "neutral">;
  onDismiss?: () => void;
  action?: ReactNode;
}) {
  const { strings } = useCoreBrentwood();
  const appearance = statusAppearance[tone];
  const Icon = appearance.icon;
  return (
    <section
      aria-label={title}
      role={tone === "danger" ? "alert" : "region"}
      data-type="body"
      className={cn(
        "v7-type flex min-w-0 items-start gap-[var(--space-standard)] border p-[var(--space-standard)]",
        appearance.surface,
      )}
    >
      <Icon aria-hidden="true" className={cn("mt-1", standardIconClass, appearance.ink)} />
      <div className="min-w-0 flex-1">
        <Typography as="p" weight="strong" tone="inherit">
          {title}
        </Typography>
        {children && <div className="mt-1">{children}</div>}
      </div>
      {action}
      {onDismiss && (
        <Button type="button" variant="ghost" size="icon" aria-label={strings.dismiss(title)} onClick={onDismiss}>
          <X aria-hidden="true" />
        </Button>
      )}
    </section>
  );
}
