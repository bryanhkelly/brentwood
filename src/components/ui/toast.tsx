import { X } from "lucide-react";
import { Button } from "./button";
import { Typography } from "./typography";
import { useCoreBrentwood } from "./core-context";
import { statusAppearance, standardIconClass, type StatusTone } from "./status-appearance";
import { cn } from "../../lib/utils";

export type ToastMessage = { id: string; title: string; description?: string; tone?: StatusTone };

/**
 * Transient confirmation region. Mounting a toast is the caller's signal that the outcome happened.
 *
 * The polite and assertive live regions stay mounted for the life of the component, and new
 * toasts are inserted into them: screen readers only reliably announce content added to a live
 * region that already existed. Danger toasts go to the assertive region. Toasts never
 * auto-dismiss, so people have time to read them (WCAG 2.2.1); the caller removes them.
 */
export function ToastRegion({
  toasts,
  onDismiss,
  label,
}: {
  toasts: readonly ToastMessage[];
  onDismiss: (id: string) => void;
  label?: string;
}) {
  const { strings } = useCoreBrentwood();
  const card = (toast: ToastMessage) => {
    const appearance = statusAppearance[toast.tone ?? "info"];
    const Icon = appearance.icon;
    return (
      <div
        key={toast.id}
        className={cn(
          "pointer-events-auto flex items-start gap-[var(--space-standard)] border p-[var(--space-standard)] shadow-md",
          appearance.surface,
        )}
      >
        <Icon aria-hidden="true" className={cn("mt-0.5", standardIconClass, appearance.ink)} />
        <div className="min-w-0 flex-1">
          <Typography as="p" weight="strong" tone="inherit">
            {toast.title}
          </Typography>
          {toast.description && (
            <Typography as="p" tone="inherit" className="mt-1">
              {toast.description}
            </Typography>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={strings.dismiss(toast.title)}
          onClick={() => onDismiss(toast.id)}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
    );
  };
  const urgent = toasts.filter((toast) => toast.tone === "danger");
  const routine = toasts.filter((toast) => toast.tone !== "danger");
  // The group is named only while it holds toasts; the live regions inside never unmount.
  return (
    <div
      role={toasts.length ? "group" : undefined}
      aria-label={toasts.length ? (label ?? strings.notifications) : undefined}
      className="pointer-events-none fixed bottom-4 end-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-[var(--space-compact)]"
    >
      <div
        aria-live="assertive"
        aria-relevant="additions"
        className="flex flex-col gap-[var(--space-compact)] empty:hidden"
      >
        {urgent.map(card)}
      </div>
      <div
        aria-live="polite"
        aria-relevant="additions"
        className="flex flex-col gap-[var(--space-compact)] empty:hidden"
      >
        {routine.map(card)}
      </div>
    </div>
  );
}
