import * as React from "react";
import { X } from "lucide-react";
import { statusAppearance, standardIconClass, type StatusTone } from "../ui/status-appearance";
import { Button } from "../ui/button";
import { focusRingClasses } from "../ui/control-styles";
import { cn } from "../../lib/utils";
import { useCoreBrentwood } from "../ui/core-context";

export const Notice = React.forwardRef<
  HTMLDivElement,
  {
    children: React.ReactNode;
    tone?: Exclude<StatusTone, "neutral">;
    /** Announce urgent new errors, not static warning content. */
    announcement?: "polite" | "assertive" | "off";
    className?: string;
    onDismiss?: () => void;
    dismissLabel?: string;
  }
>(({ children, tone = "info", className, onDismiss, dismissLabel: dismissLabelProp, announcement }, ref) => {
  const { strings } = useCoreBrentwood();
  const dismissLabel = dismissLabelProp ?? strings.common.dismissNotice;
  const { icon: Icon, surface, ink } = statusAppearance[tone];
  const live = announcement ?? (tone === "danger" ? "assertive" : "polite");
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role={live === "assertive" ? "alert" : live === "polite" ? "status" : undefined}
      aria-live={live}
      data-type="body"
      className={cn(
        "v7-type flex min-w-0 items-start gap-[var(--space-standard)] border p-[var(--space-standard)]",
        focusRingClasses,
        surface,
        className,
      )}
    >
      <Icon aria-hidden="true" className={cn("mt-1", standardIconClass, ink)} strokeWidth={2} />
      <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">{children}</div>
      {onDismiss && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={dismissLabel}
          onClick={onDismiss}
          className="-my-1 shrink-0"
        >
          <X aria-hidden="true" />
        </Button>
      )}
    </div>
  );
});
Notice.displayName = "Notice";

/** @deprecated Use Notice. Same canonical implementation; retained for V1 migration. */
export const WorkspaceNotice = Notice;
