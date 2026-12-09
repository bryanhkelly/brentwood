import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { cn } from "../../lib/utils";

// Native dialog top-layer order is not DOM order. Track the visible modal per document.
const modalStacks = new WeakMap<Document, HTMLDialogElement[]>();
function syncModalStack(stack: HTMLDialogElement[]) {
  for (const [index, dialog] of stack.entries()) {
    const active = index === stack.length - 1;
    dialog.toggleAttribute("data-v7-modal-active", active);
    dialog.toggleAttribute("data-v7-modal-covered", !active);
  }
}

export function Modal({
  open,
  onClose,
  label,
  children,
  className,
  initialFocus,
  dismissOnBackdrop = true,
  dismissible = true,
  keepMounted = false,
  labelledBy,
  describedBy,
  busy,
  id,
  presentation = "dialog",
}: {
  open: boolean;
  presentation?: "dialog" | "sheet";
  onClose: () => void;
  label: string;
  children: ReactNode;
  className?: string;
  initialFocus?: RefObject<HTMLElement | null>;
  dismissOnBackdrop?: boolean;
  dismissible?: boolean;
  keepMounted?: boolean;
  labelledBy?: string;
  describedBy?: string;
  busy?: boolean;
  id?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const startedOutside = useRef(false);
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
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-busy={busy}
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
        "m-auto w-[calc(100%_-_2rem)] max-w-xl max-h-[85dvh] overflow-y-auto border border-border bg-card p-0 text-foreground outline-none focus-visible:outline-none v7-elevation-overlay backdrop:bg-foreground/40",
        presentation === "sheet" &&
          "max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:m-0 max-sm:w-full max-sm:max-w-none",
        className,
      )}
    >
      {(open || keepMounted) && children}
    </dialog>
  );
}
