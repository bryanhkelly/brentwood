import type { ReactNode } from "react";
import { Inline } from "../ui/layout";
import { useScopedBrentwood } from "../ui/core-context";
import { shellStrings } from "../ui/pattern-strings";

const scopedStrings = { shell: shellStrings };

export type RecordIdentityKind =
  "person" | "organization" | "site" | "program" | "class" | "deployment" | "event" | "study-group" | "course";

/** The icon that stands in for a missing entity image. People show initials instead. */
export function identityFallbackIcon(kind: RecordIdentityKind) {
  switch (kind) {
    case "person":
      return undefined;
    case "deployment":
      return "program";
    case "event":
      return "calendar";
    case "study-group":
      return "people";
    case "course":
      return "class";
    default:
      return kind;
  }
}

/** Internal anatomy shared by page and record headers; not a public component contract. */
export function HeaderNavigation({ children }: { children?: ReactNode }) {
  const { strings } = useScopedBrentwood(scopedStrings);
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
      className="ms-auto w-full min-w-0 max-w-full @2xl/page-header:w-auto @2xl/page-header:max-w-1/2"
    >
      {children}
    </Inline>
  );
}

/** One wrapping row for all page heading anatomy, including optional entity identity. */
export function HeaderRow({
  children,
  identity,
  actions,
}: {
  children: ReactNode;
  identity?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-start gap-[var(--space-standard)]">
      {identity}
      <div className="min-w-0 flex-1 basis-40 [overflow-wrap:anywhere]">{children}</div>
      {actions}
    </div>
  );
}
