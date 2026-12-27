import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";
import { Button } from "./button";
import {
  floatingStyle,
  hideLayer,
  hideUntilPlaced,
  onOutsideInteraction,
  placeBelow,
  showLayer,
  trackFloating,
} from "./floating";
import { useCoreBrentwood } from "./core-context";
import { cn } from "../../lib/utils";

export type MenuItem = {
  id: string;
  label: string;
  disabled?: boolean;
  destructive?: boolean;
  icon?: ReactNode;
  separatorBefore?: boolean;
};

/** Next enabled item after `from` whose label starts with the typed text (wraps around). */
export function typeaheadMatch(items: readonly MenuItem[], from: number, text: string) {
  const needle = text.toLocaleLowerCase();
  for (let offset = 1; offset <= items.length; offset++) {
    const index = (from + offset + items.length) % items.length;
    const item = items[index];
    if (item && !item.disabled && item.label.toLocaleLowerCase().startsWith(needle)) return index;
  }
  return -1;
}

/**
 * Action menu. Choosing an item reports the id; it does not perform application work.
 * Keyboard: arrows move (wrapping), Home/End jump, typing a letter moves to the next
 * item starting with it. Escape closes and restores focus; Tab closes and continues traversal.
 */
export function DropdownMenu({
  label,
  items,
  onSelect,
  disabled = false,
  iconOnly = false,
  appearance = "outline",
  triggerContent,
  triggerLabel,
  header,
}: {
  label: string;
  items: readonly MenuItem[];
  onSelect: (id: string) => void;
  disabled?: boolean;
  iconOnly?: boolean;
  appearance?: "outline" | "ghost";
  triggerContent?: ReactNode;
  triggerLabel?: string;
  header?: ReactNode;
}) {
  const menuId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const itemsRef = useRef(items);
  useLayoutEffect(() => {
    itemsRef.current = items;
  });
  const typed = useRef({ text: "", at: 0 });
  const openingEdge = useRef<"first" | "last">("first");
  const [open, setOpen] = useState(false);
  const align = header ? "end" : "start";
  const enabled = items.map((item, index) => ({ item, index })).filter((entry) => !entry.item.disabled);
  function hide(restore = true) {
    hideLayer(popup.current);
    setOpen(false);
    if (restore) trigger.current?.focus();
  }
  function move(from: number, direction: 1 | -1) {
    if (!enabled.length) return;
    const current = enabled.findIndex((entry) => entry.index === from);
    const next =
      current < 0
        ? enabled[direction === 1 ? 0 : enabled.length - 1]!
        : enabled[(current + direction + enabled.length) % enabled.length]!;
    itemRefs.current[next.index]?.focus();
  }
  useEffect(() => {
    const a = trigger.current,
      p = popup.current;
    if (!a || !p) return;
    let stop: (() => void) | undefined;
    const toggle = () => {
      const visible = p.matches(":popover-open");
      setOpen(visible);
      stop?.();
      stop = undefined;
      if (!visible) return;
      const stopTracking = trackFloating(a, p, () => placeBelow(a, p, { maxWidth: 320, fitHeight: true, align }));
      const stopOutside = onOutsideInteraction(
        a.ownerDocument,
        () => [a, p],
        () => {
          hideLayer(p);
          setOpen(false);
        },
      );
      stop = () => {
        stopTracking();
        stopOutside();
      };
      typed.current = { text: "", at: 0 };
      const index =
        openingEdge.current === "last"
          ? itemsRef.current.reduce((last, item, index) => (item.disabled ? last : index), -1)
          : itemsRef.current.findIndex((item) => !item.disabled);
      openingEdge.current = "first";
      if (index >= 0) itemRefs.current[index]?.focus();
      else p.focus();
    };
    const stopHiding = hideUntilPlaced(p);
    p.addEventListener("toggle", toggle);
    return () => {
      stop?.();
      stopHiding();
      p.removeEventListener("toggle", toggle);
      hideLayer(p);
    };
  }, [align]);
  function onMenuKey(event: KeyboardEvent<HTMLDivElement>) {
    const index = itemRefs.current.findIndex((node) => node === event.target);
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      hide();
      return;
    }
    if (event.key === "Tab") {
      hide(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      move(index, 1);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      move(index, -1);
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      const first = enabled[0];
      if (first) itemRefs.current[first.index]?.focus();
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      const last = enabled[enabled.length - 1];
      if (last) itemRefs.current[last.index]?.focus();
      return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && event.key.trim()) {
      // Letters typed in quick succession extend the search ("ar" finds "Archive").
      const now = event.timeStamp;
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + event.key, at: now };
      let match = typeaheadMatch(items, typed.current.text.length > 1 ? index - 1 : index, typed.current.text);
      // No item starts with the combined text: treat the latest key as a fresh search.
      if (match < 0 && typed.current.text.length > 1) {
        typed.current.text = event.key;
        match = typeaheadMatch(items, index, event.key);
      }
      if (match >= 0) itemRefs.current[match]?.focus();
    }
  }
  return (
    <>
      <Button
        ref={trigger}
        type="button"
        variant={appearance}
        size={iconOnly ? "icon" : "default"}
        className={triggerContent ? "px-[var(--space-compact)] py-0" : undefined}
        disabled={disabled}
        aria-label={iconOnly || triggerContent ? (triggerLabel ?? label) : undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        popoverTarget={menuId}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          event.stopPropagation();
          openingEdge.current = event.key === "ArrowUp" ? "last" : "first";
          showLayer(popup.current);
        }}
      >
        {triggerContent ?? (iconOnly ? <MoreHorizontal aria-hidden="true" /> : label)}
      </Button>
      <div
        ref={popup}
        id={menuId}
        popover="auto"
        role="menu"
        aria-label={label}
        tabIndex={-1}
        style={floatingStyle}
        onKeyDown={onMenuKey}
        className={cn(
          "min-w-44 overflow-y-auto border border-border bg-popover p-1 text-popover-foreground shadow-lg",
          header && "w-72 max-w-full",
        )}
      >
        {header && (
          <div role="presentation" className="border-b border-border px-3 py-3">
            {header}
          </div>
        )}
        {items.map((item, index) => (
          <div key={item.id} role="presentation">
            {item.separatorBefore && <div role="separator" className="my-1 border-t border-border" />}
            <button
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              tabIndex={-1}
              className={cn(
                "v7-role-label flex min-h-11 w-full items-center gap-3 px-3 text-start hover:bg-muted focus-visible:bg-muted v7-focus-boundary disabled:text-muted-foreground disabled:hover:bg-transparent",
                item.destructive ? "text-destructive" : "text-foreground",
              )}
              onClick={() => {
                hide();
                onSelect(item.id);
              }}
            >
              {item.icon && (
                <span aria-hidden="true" className="shrink-0 text-muted-foreground">
                  {item.icon}
                </span>
              )}
              <span className="min-w-0 break-words">{item.label}</span>
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

/** Icon trigger for secondary actions that should not compete with the primary command. */
export function OverflowMenu({
  label,
  items,
  onSelect,
  disabled,
  appearance,
}: {
  label?: string;
  items: readonly MenuItem[];
  onSelect: (id: string) => void;
  disabled?: boolean;
  appearance?: "outline" | "ghost";
}) {
  const { strings } = useCoreBrentwood();
  return (
    <DropdownMenu
      label={label ?? strings.moreActions}
      items={items}
      onSelect={onSelect}
      disabled={disabled}
      appearance={appearance}
      iconOnly
    />
  );
}
