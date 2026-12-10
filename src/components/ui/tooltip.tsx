import {
  cloneElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { Info, X } from "lucide-react";
import { Button } from "./button";
import { floatingStyle, placeBelow, placeBeside, trackFloating } from "./floating";
import { usePopoverLayer } from "./popover";
import { useCoreBrentwood } from "./core-context";
import { cn } from "../../lib/utils";
import { Typography } from "./typography";

// Native popovers use the top layer so help is not clipped by navigation, tables or dialogs.
function trackPosition(anchor: HTMLElement, popup: HTMLElement, placement: "bottom" | "right") {
  return trackFloating(anchor, popup, () =>
    placement === "right"
      ? placeBeside(anchor, popup, { maxWidth: 256 })
      : placeBelow(anchor, popup, { maxWidth: 256, fitHeight: true, gap: 8 }),
  );
}
type DescribedTrigger = ReactElement<{ "aria-describedby"?: string }>;
/** Brief, noninteractive supplementary text. The child retains its own accessible name and action.
 * Use HelpPopover for optional information that must be discoverable on touch devices. */
export function Tooltip({
  children,
  content,
  describe = true,
  className,
  placement = "bottom",
}: {
  children: DescribedTrigger;
  content: string;
  describe?: boolean;
  className?: string;
  placement?: "bottom" | "right";
}) {
  const id = useId(),
    anchor = useRef<HTMLSpanElement>(null),
    popup = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const hovered = useRef(false),
    focused = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = () => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };
  const show = () => {
    clear();
    setOpen(true);
  };
  const close = () => {
    clear();
    setOpen(false);
  };
  const scheduleClose = () => {
    clear();
    timer.current = setTimeout(() => {
      if (!hovered.current && !focused.current) setOpen(false);
    }, 180);
  };
  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    const a = anchor.current,
      p = popup.current;
    if (!a || !p || !open || typeof p.showPopover !== "function") return;
    p.showPopover();
    const stop = trackPosition(a, p, placement);
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      }
    };
    a.ownerDocument.addEventListener("keydown", escape, true);
    return () => {
      stop();
      a.ownerDocument.removeEventListener("keydown", escape, true);
      if (p.matches(":popover-open")) p.hidePopover();
    };
  }, [open, placement]);
  const description =
    [children.props["aria-describedby"], describe ? id : undefined].filter(Boolean).join(" ") || undefined;
  return (
    <span
      ref={anchor}
      className={cn("inline-flex min-w-0 max-w-full", className)}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") {
          hovered.current = true;
          show();
        }
      }}
      onPointerLeave={() => {
        hovered.current = false;
        scheduleClose();
      }}
      onPointerDown={() => {
        hovered.current = false;
        focused.current = false;
        close();
      }}
      onFocusCapture={(event) => {
        if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) {
          focused.current = true;
          show();
        }
      }}
      onBlurCapture={(event) => {
        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
          focused.current = false;
          scheduleClose();
        }
      }}
    >
      {cloneElement(children, { "aria-describedby": description })}
      <span
        ref={popup}
        id={id}
        role="tooltip"
        popover="manual"
        style={floatingStyle}
        className="w-max max-w-64 break-words [overflow-wrap:anywhere] v7-role-caption border border-foreground bg-foreground px-3 py-[var(--space-compact)] text-background shadow-md"
      >
        {content}
      </span>
    </span>
  );
}

/** Explicit optional contextual help, including touch and keyboard access.
 * Essential instructions, validation and restrictions must remain visible outside the popover. */
export function HelpPopover({
  title,
  children,
  className,
  avoid,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  avoid?: RefObject<HTMLElement | null>;
}) {
  const { strings } = useCoreBrentwood();
  const headingId = useId();
  const closeButton = useRef<HTMLButtonElement>(null);
  const layer = usePopoverLayer({ placement: "bottom", avoid, initialFocus: closeButton });
  return (
    <div className={cn("inline-flex shrink-0 align-middle", className)}>
      <Button
        {...layer.triggerProps}
        variant="ghost"
        size="icon-comfortable"
        className="text-muted-foreground hover:text-foreground"
        aria-label={strings.help(title)}
      >
        <Info aria-hidden="true" />
      </Button>
      <div
        {...layer.layerProps}
        aria-labelledby={headingId}
        className="w-80 max-w-[calc(100vw-1rem)] v7-role-body overflow-auto border border-input bg-popover p-4 text-popover-foreground shadow-md focus-visible:outline-none"
      >
        <div className="mb-[var(--space-compact)] flex items-start justify-between gap-[var(--space-compact)]">
          <Typography as="p" id={headingId} weight="strong" tone="inherit" className="min-w-0 break-words">
            {title}
          </Typography>
          <Button
            ref={closeButton}
            size="icon"
            variant="ghost"
            className="-my-2 -me-2"
            aria-label={strings.closeHelp}
            onClick={layer.close}
          >
            <X aria-hidden="true" />
          </Button>
        </div>
        <div className="space-y-[var(--space-compact)] break-words [overflow-wrap:anywhere]">{children}</div>
      </div>
    </div>
  );
}
