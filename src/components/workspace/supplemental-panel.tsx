import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline } from "../ui/layout";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";

/**
 * Nonmodal content for ProductShell's supplemental dock. The shell owns placement;
 * this component owns the shared accessible name, header, actions, Escape and initial focus.
 */
export function SupplementalPanel({
  id,
  titleId,
  title,
  description,
  actions,
  onClose,
  closeLabel,
  children,
  as = "section",
}: {
  id?: string;
  /** Complementary help uses aside; application tools use a labelled section. */
  as?: "aside" | "section";
  /** Optional external heading id for coordinated workspace focus management. */
  titleId?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  onClose?: () => void;
  /** Accessible close name; defaults to "Close {title}". */
  closeLabel?: string;
  children: ReactNode;
}) {
  const generatedTitleId = useId();
  const headingId = titleId ?? generatedTitleId;
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const element = panel.current;
    if (!element || !onClose) return;
    const escape = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !(event.target instanceof Element && event.target.closest("[popover]:popover-open"))
      ) {
        event.preventDefault();
        onClose();
      }
    };
    element.addEventListener("keydown", escape);
    return () => element.removeEventListener("keydown", escape);
  }, [onClose]);
  const Region = as;
  return (
    <Region
      ref={panel}
      tabIndex={-1}
      id={id}
      aria-labelledby={headingId}
      className="flex h-full min-h-0 min-w-0 flex-col bg-card text-foreground outline-none"
    >
      <header className="shrink-0 border-b border-border px-[var(--space-standard)] py-[var(--space-compact)]">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <Typography as="h2" variant="subheading" id={headingId} tabIndex={-1} className="min-w-0 flex-1">
            {title}
          </Typography>
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0"
              aria-label={closeLabel ?? `Close ${title}`}
              onClick={onClose}
            >
              <ProductIcon name="close" />
            </Button>
          )}
        </div>
        {description && (
          <Typography as="div" variant="caption" tone="muted" className="break-words">
            {description}
          </Typography>
        )}
        {actions && (
          <Inline gap="compact" align="center" className="mt-[var(--space-compact)]">
            {actions}
          </Inline>
        )}
      </header>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">{children}</div>
    </Region>
  );
}
