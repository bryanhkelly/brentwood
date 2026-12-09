import { cn } from "../../lib/utils";

/** Internal shared surface and action geometry; semantic cards own their native interaction. */
export function cardSurfaceClass(
  state: "static" | "interactive" | "selected" | "disabled" = "static",
) {
  return cn(
    "min-w-0 border border-border bg-card transition-colors",
    state === "interactive" && "hover:border-primary focus-within:border-primary",
    state === "selected" && "border-primary bg-accent",
    state === "disabled" && "cursor-not-allowed bg-muted text-muted-foreground",
  );
}

export const cardFooterClass = "mt-auto flex min-w-0 flex-wrap items-end justify-end gap-2";
