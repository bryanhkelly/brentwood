import type { ReactNode } from "react";
import { Inline } from "../ui/layout";
import { useBrentwood } from "../ui/provider";

/** Internal anatomy shared by page and record headers; not a public component contract. */
export function HeaderNavigation({ children }: { children?: ReactNode }) {
  const { strings } = useBrentwood();
  if (!children) return null;
  return (
    <nav
      aria-label={strings.shell.breadcrumb}
      data-type="caption"
      data-tone="muted"
      className="v7-type mb-[var(--space-compact)] flex min-w-0 flex-wrap items-center gap-[var(--space-compact)]"
    >
      {children}
    </nav>
  );
}

export function HeaderActions({ children, label }: { children?: ReactNode; label?: string }) {
  if (!children) return null;
  return (
    <Inline
      data-header-actions=""
      role={label ? "group" : undefined}
      aria-label={label}
      justify="end"
      className="ms-auto w-full min-w-0 max-w-full @2xl/page-header:w-auto @2xl/page-header:max-w-[40%]"
    >
      {children}
    </Inline>
  );
}
