import { useId, type ReactNode } from "react";
import { Typography } from "../ui/typography";
import { Button } from "../ui/button";
import { Modal } from "../ui/modal";
import { useCoreBrentwood } from "../ui/core-context";
import { cn } from "../../lib/utils";

/**
 * Side drawer: a full-height modal panel for related work without leaving the page
 * (record details, filters on small screens, quick edits). This is the design system's one
 * drawer; it inherits Modal's focus containment, Escape, nesting and focus return.
 * Use Popover for small anchored content and Modal for short blocking decisions.
 */
export function Drawer({
  title,
  open,
  onClose,
  children,
  keepMounted = false,
  pending = false,
  description,
  footer,
  side = "end",
  size = "standard",
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  keepMounted?: boolean;
  /** Owner controls asynchronous saving and prevents dismissal while it is pending. */
  pending?: boolean;
  /** Short supporting text under the title, linked as the dialog description. */
  description?: string;
  /** Actions pinned to the bottom edge, normally an ActionFooter. */
  footer?: ReactNode;
  /** Inline edge the drawer opens from. "end" is right in left-to-right layouts. */
  side?: "start" | "end";
  size?: "standard" | "wide";
}) {
  const { strings } = useCoreBrentwood();
  const titleId = useId();
  const descriptionId = useId();
  return (
    <Modal
      open={open}
      onClose={onClose}
      label={title}
      labelledBy={titleId}
      describedBy={description ? descriptionId : undefined}
      keepMounted={keepMounted}
      busy={pending}
      dismissible={!pending}
      dismissOnBackdrop={false}
      className={cn(
        "fixed inset-y-0 m-0 h-dvh max-h-dvh w-full bg-background",
        side === "end" ? "end-0 start-auto border-s" : "start-0 end-auto border-e",
        size === "wide" ? "max-w-3xl" : "max-w-lg",
      )}
    >
      <div className="flex h-full flex-col">
        <header className="flex items-start justify-between gap-3 border-b bg-card px-5 py-4">
          <div className="min-w-0">
            <Typography as="h2" id={titleId} variant="section">
              {title}
            </Typography>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={onClose}
            aria-label={`${strings.close} ${title}`}
          >
            {strings.close}
          </Button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{(open || keepMounted) && children}</div>
        {footer && (open || keepMounted) && <footer className="border-t bg-card px-5 py-4">{footer}</footer>}
      </div>
    </Modal>
  );
}

/** @deprecated Use Drawer. Same canonical implementation; retained for V1 migration. */
export const ContextTray = Drawer;
