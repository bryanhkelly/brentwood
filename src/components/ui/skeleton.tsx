import { cn } from "../../lib/utils";
import { useBrentwood } from "./provider";

/** Non-interactive placeholder while the caller is loading. It does not imply data or success. */
export function Skeleton({ label: labelProp, className }: { label?: string; className?: string }) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.loading;
  return (
    <div role="status" aria-busy="true" aria-label={label} className={cn("space-y-[var(--space-compact)]", className)}>
      <span className="sr-only">{label}</span>
      <span className="block h-4 w-full animate-pulse bg-muted" />
      <span className="block h-4 w-4/5 animate-pulse bg-muted" />
      <span className="block h-4 w-2/3 animate-pulse bg-muted" />
    </div>
  );
}
