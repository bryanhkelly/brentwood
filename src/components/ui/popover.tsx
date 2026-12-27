import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type Ref, type RefObject } from "react";
import { X } from "lucide-react";
import { Button } from "./button";
import { Typography } from "./typography";
import {
  floatingStyle,
  hideLayer,
  hideUntilPlaced,
  onOutsideInteraction,
  placeAvoiding,
  placeBelow,
  placeBeside,
  showLayer,
  trackFloating,
} from "./floating";
import { useCoreBrentwood } from "./core-context";
import { cn } from "../../lib/utils";

/** Props to spread on the element that opens the popover (normally a Button). */
export type PopoverTriggerProps = {
  ref: Ref<HTMLButtonElement>;
  popoverTarget: string;
  "aria-haspopup": "dialog";
  "aria-expanded": boolean;
  "aria-controls": string;
};

type LayerOptions = {
  placement: "bottom" | "right";
  avoid?: RefObject<HTMLElement | null>;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  initialFocus?: RefObject<HTMLElement | null>;
  anchorId?: string;
  highlightAnchor?: boolean;
  wide?: boolean;
};

/**
 * Internal: an anchored, light-dismiss layer opened by a trigger button. Shared by Popover
 * and HelpPopover. Native popover="auto" provides top-layer rendering and Escape; this adds
 * positioning, outside dismissal, focus entry and focus return.
 */
export function usePopoverLayer({
  placement,
  avoid,
  open: controlled,
  onOpenChange,
  initialFocus,
  anchorId,
  highlightAnchor,
  wide,
}: LayerOptions) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const changeRef = useRef(onOpenChange);
  const controlledRef = useRef(controlled);
  const anchorRef = useRef(anchorId);
  const highlighted = useRef<HTMLElement | null>(null);
  const reposition = useRef<(() => void) | undefined>(undefined);
  useLayoutEffect(() => {
    changeRef.current = onOpenChange;
    controlledRef.current = controlled;
    anchorRef.current = anchorId;
    reposition.current?.();
  });
  useEffect(() => {
    const a = trigger.current,
      p = popup.current;
    if (!a || !p) return;
    let stop: (() => void) | undefined;
    const toggle = () => {
      const visible = p.matches(":popover-open");
      setOpen(visible);
      if (controlledRef.current !== visible) changeRef.current?.(visible);
      stop?.();
      stop = undefined;
      if (!visible) return;
      const place = () => {
        const candidates = anchorRef.current
          ? Array.from(a.ownerDocument.querySelectorAll<HTMLElement>("[data-guidance-id]")).filter(
              (element) =>
                element.dataset.guidanceId === anchorRef.current &&
                element.getClientRects().length > 0 &&
                !element.closest("[inert], [hidden], [aria-hidden=true]") &&
                getComputedStyle(element).visibility === "visible",
            )
          : [];
        const candidate = candidates.length === 1 ? candidates[0] : undefined;
        const bounds = candidate?.getBoundingClientRect();
        const target =
          bounds &&
          bounds.bottom > 0 &&
          bounds.right > 0 &&
          bounds.top < a.ownerDocument.documentElement.clientHeight &&
          bounds.left < a.ownerDocument.documentElement.clientWidth
            ? candidate
            : undefined;
        if (highlighted.current !== (highlightAnchor ? (target ?? null) : null)) {
          highlighted.current?.removeAttribute("data-guidance-highlight");
          highlighted.current = highlightAnchor ? (target ?? null) : null;
          highlighted.current?.setAttribute("data-guidance-highlight", "");
        }
        if (target) placeAvoiding(target, p, target);
        else if (avoid) placeAvoiding(a, p, avoid.current ?? null);
        else if (placement === "right") placeBeside(a, p);
        else placeBelow(a, p, { fitHeight: true, ...(wide ? { maxWidth: 448, align: "end" as const } : {}) });
      };
      reposition.current = place;
      const stopTracking = trackFloating(a, p, place);
      const stopOutside = onOutsideInteraction(
        a.ownerDocument,
        () => [a, p],
        () => hideLayer(p),
      );
      stop = () => {
        reposition.current = undefined;
        highlighted.current?.removeAttribute("data-guidance-highlight");
        highlighted.current = null;
        stopTracking();
        stopOutside();
      };
      const target =
        initialFocus?.current ??
        p.querySelector<HTMLElement>(
          "button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex='-1'])",
        ) ??
        p;
      target.focus();
    };
    const stopHiding = hideUntilPlaced(p);
    p.addEventListener("toggle", toggle);
    return () => {
      stop?.();
      stopHiding();
      p.removeEventListener("toggle", toggle);
      hideLayer(p);
    };
  }, [placement, avoid, initialFocus, wide, highlightAnchor]);
  useEffect(() => {
    if (controlled === undefined) return;
    if (controlled) showLayer(popup.current);
    else hideLayer(popup.current);
  }, [controlled, open]);
  function close() {
    hideLayer(popup.current);
    trigger.current?.focus();
  }
  const triggerProps: PopoverTriggerProps = {
    ref: trigger,
    popoverTarget: id,
    "aria-haspopup": "dialog",
    "aria-expanded": controlled ?? open,
    "aria-controls": id,
  };
  const layerProps = {
    ref: popup,
    id,
    popover: "auto" as const,
    role: "dialog" as const,
    tabIndex: -1,
    style: floatingStyle,
    onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => {
      // Handle Escape here so focus always returns to the trigger and outer dialogs stay open.
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    },
  };
  return { open, close, triggerProps, layerProps };
}

/**
 * Anchored, non-modal panel for supplementary interactive content (filters, quick settings,
 * details). Opens from a button, moves focus inside, closes on Escape, outside press or
 * `close()`, and returns focus to the trigger. Use Modal when the task must block the page,
 * Drawer for a side panel, Tooltip for short non-interactive text, and DropdownMenu for actions.
 */
export function Popover({
  label,
  trigger,
  children,
  placement = "bottom",
  open,
  onOpenChange,
  initialFocus,
  anchorId,
  highlightAnchor = false,
  className,
  showClose = true,
  wide = false,
  footer,
}: {
  /** Accessible name of the panel, also shown as its heading. */
  label: string;
  /** Renders the opening control. Spread the props onto a Button. */
  trigger: (props: PopoverTriggerProps) => ReactNode;
  children: ReactNode | ((close: () => void) => ReactNode);
  placement?: "bottom" | "right";
  /** Controlled open state. Omit for an uncontrolled popover. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  initialFocus?: RefObject<HTMLElement | null>;
  /** Optional semantic target; falls back to the opening control if missing or ambiguous. */
  anchorId?: string;
  /** Recessive, nonblocking emphasis while a visible semantic target is being explained. */
  highlightAnchor?: boolean;
  className?: string;
  showClose?: boolean;
  wide?: boolean;
  footer?: ReactNode | ((close: () => void) => ReactNode);
}) {
  const { strings } = useCoreBrentwood();
  const headingId = useId();
  const layer = usePopoverLayer({ placement, open, onOpenChange, initialFocus, anchorId, wide, highlightAnchor });
  return (
    <>
      {trigger(layer.triggerProps)}
      <div
        {...layer.layerProps}
        aria-labelledby={headingId}
        data-type="body"
        className={cn(
          "v7-type w-80 max-w-[calc(100vw-1rem)] overflow-auto border border-input bg-popover p-[var(--space-standard)] text-popover-foreground shadow-md focus-visible:outline-none",
          wide && "w-[28rem]",
          footer && "p-0 overflow-hidden [&:popover-open]:flex flex-col",
          className,
        )}
      >
        <div
          className={cn(
            "mb-[var(--space-standard)] flex items-start justify-between gap-[var(--space-compact)]",
            footer && "mb-0 shrink-0 border-b border-border p-[var(--space-standard)]",
          )}
        >
          <Typography as="p" id={headingId} variant={footer ? "subheading" : "body"} weight="strong" tone="inherit">
            {label}
          </Typography>
          {showClose && (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="-my-2 -me-2"
              aria-label={strings.close}
              onClick={layer.close}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </div>
        <div
          className={cn(
            "min-w-0 break-words [overflow-wrap:anywhere]",
            footer && "min-h-0 max-h-[min(60dvh,32rem)] flex-1 overflow-y-auto",
          )}
        >
          {typeof children === "function" ? children(layer.close) : children}
        </div>
        {footer && (
          <div className="shrink-0 border-t border-border bg-popover p-[var(--space-standard)]">
            {typeof footer === "function" ? footer(layer.close) : footer}
          </div>
        )}
      </div>
    </>
  );
}
