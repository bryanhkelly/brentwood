import { useEffect, useId, useRef, type ReactNode, type RefObject } from "react";
import { cn } from "../../lib/utils";
import { Button } from "./button";
import { useCoreBrentwood } from "./core-context";
import { Typography } from "./typography";

// Native dialog top-layer order is not DOM order. Track the visible modal per document.
const modalStacks = new WeakMap<Document, HTMLDialogElement[]>();
function syncModalStack(stack: HTMLDialogElement[]) {
  for (const [index, dialog] of stack.entries()) {
    const active = index === stack.length - 1;
    dialog.toggleAttribute("data-v7-modal-active", active);
    dialog.toggleAttribute("data-v7-modal-covered", !active);
  }
}

type ModalProps = {
  open: boolean;
  onClose: () => void;
  /** Visible heading; also provides the accessible dialog name. */
  title: string;
  /** Supporting content below the heading, linked as the dialog description. */
  description?: ReactNode;
  children?: ReactNode;
  /** Actions pinned below the scrollable body, normally an ActionFooter. */
  footer?: ReactNode;
  initialFocus?: RefObject<HTMLElement | null>;
  dismissOnBackdrop?: boolean;
  dismissible?: boolean;
  keepMounted?: boolean;
  busy?: boolean;
  id?: string;
  /** A dialog becomes a bottom sheet on narrow screens when requested by the composition. */
  presentation?: "dialog" | "sheet";
};

export type ModalFrameProps = Omit<ModalProps, "presentation"> & {
  frame?: "dialog" | "sheet" | "drawer";
  side?: "start" | "end";
  size?: "standard" | "wide";
};

/** Internal geometry adapter. Modal and Drawer are the only public entry points. */
export function ModalFrame({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  initialFocus,
  dismissOnBackdrop = true,
  dismissible = true,
  keepMounted = false,
  busy,
  id,
  frame = "dialog",
  side = "end",
  size = "standard",
}: ModalFrameProps) {
  const { strings } = useCoreBrentwood();
  const ref = useRef<HTMLDialogElement>(null);
  const startedOutside = useRef(false);
  const titleId = useId();
  const descriptionId = useId();
  function isOutside(event: { clientX: number; clientY: number }, dialog: HTMLDialogElement) {
    const bounds = dialog.getBoundingClientRect();
    return (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    );
  }
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const owner = dialog.ownerDocument;
    const previous = owner.activeElement;
    const stack = modalStacks.get(owner) ?? [];
    modalStacks.set(owner, stack);
    dialog.showModal();
    stack.push(dialog);
    syncModalStack(stack);
    initialFocus?.current?.focus();
    return () => {
      const index = stack.indexOf(dialog);
      const wasActive = index === stack.length - 1;
      if (index >= 0) stack.splice(index, 1);
      dialog.removeAttribute("data-v7-modal-active");
      dialog.removeAttribute("data-v7-modal-covered");
      syncModalStack(stack);
      dialog.close();
      if (wasActive && previous instanceof HTMLElement && previous.isConnected) previous.focus();
      if (!stack.length) modalStacks.delete(owner);
    };
  }, [open, initialFocus]);
  // Native <dialog> is interactive; the rule does not model it.
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <dialog
      id={id}
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      aria-busy={busy}
      data-overlay-presentation={frame}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onKeyDown={(event) => {
        // A nested native dialog owns its keyboard events; the outer dialog must not trap its focus.
        if (event.target instanceof Element && event.target.closest("dialog") !== event.currentTarget) return;
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          if (dismissible) onClose();
          return;
        }
        if (event.key !== "Tab") return;
        const focusable = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(
            "button, a[href], input, select, textarea, summary, [contenteditable], [tabindex]",
          ),
        ).filter(
          (element) =>
            element.tabIndex >= 0 &&
            element.closest("dialog") === event.currentTarget &&
            !element.matches(":disabled") &&
            !element.closest("[inert], [hidden]") &&
            getComputedStyle(element).visibility === "visible" &&
            element.getClientRects().length > 0,
        );
        const first = focusable[0];
        const last = focusable.at(-1);
        if (!first) {
          event.preventDefault();
          event.currentTarget.focus();
          return;
        }
        const active = event.currentTarget.ownerDocument.activeElement;
        if (event.shiftKey && (active === first || !focusable.includes(active as HTMLElement))) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && (active === last || !focusable.includes(active as HTMLElement))) {
          event.preventDefault();
          first.focus();
        }
      }}
      onPointerCancel={() => {
        startedOutside.current = false;
      }}
      onPointerDown={(event) => {
        startedOutside.current = event.target === event.currentTarget && isOutside(event, event.currentTarget);
      }}
      onClick={(event) => {
        if (
          dismissible &&
          dismissOnBackdrop &&
          startedOutside.current &&
          event.target === event.currentTarget &&
          isOutside(event, event.currentTarget)
        )
          onClose();
        startedOutside.current = false;
      }}
      className={cn(
        // The dialog box takes focus when nothing inside is focused first. It is a container,
        // not a control, so it gets no focus ring; its contents keep theirs.
        "m-auto w-[calc(100%_-_2rem)] max-w-xl max-h-[85dvh] overflow-hidden border border-border bg-card p-0 text-foreground outline-none focus-visible:outline-none v7-elevation-overlay backdrop:bg-foreground/40",
        frame === "sheet" &&
          "max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:m-0 max-sm:w-full max-sm:max-w-none",
        frame === "drawer" && [
          "fixed inset-y-0 m-0 h-dvh max-h-dvh w-full bg-background",
          side === "end" ? "end-0 start-auto border-s" : "start-0 end-auto border-e",
          size === "wide" ? "max-w-3xl" : "max-w-lg",
        ],
      )}
    >
      <div className={cn("flex min-h-0 flex-col", frame === "drawer" ? "h-full" : "max-h-[85dvh]")}>
        <header className="flex shrink-0 items-start justify-between gap-3 border-b bg-card px-5 py-4">
          <div className="min-w-0">
            <Typography as="h2" id={titleId} variant="section">
              {title}
            </Typography>
            {description && (
              <Typography as="div" id={descriptionId} tone="muted" className="mt-1">
                {description}
              </Typography>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!dismissible}
            onClick={onClose}
            aria-label={`${strings.close} ${title}`}
          >
            {strings.close}
          </Button>
        </header>
        <div
          role="document"
          // Keyboard focus makes the scrollable reading region accessible without a pointer.
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          aria-labelledby={titleId}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 v7-focus-boundary"
        >
          {(open || keepMounted) && children}
        </div>
        {footer && (open || keepMounted) && <footer className="shrink-0 border-t bg-card px-5 py-4">{footer}</footer>}
      </div>
    </dialog>
  );
}
