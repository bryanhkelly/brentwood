import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "./button";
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
      className={cn("flex min-w-0 items-start gap-3 border px-4 py-3 text-sm leading-6", appearance.surface)}
    >
      <Icon aria-hidden="true" className={cn("mt-1", standardIconClass, appearance.ink)} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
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
