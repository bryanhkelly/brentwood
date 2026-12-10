/* eslint-disable jsx-a11y/click-events-have-key-events --
   Listbox options use aria-activedescendant: keyboard selection is handled on the combobox input. */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { fieldControlClasses, standardControlHeight, textEntryClasses } from "./control-styles";
import { floatingStyle, hideLayer, onOutsideInteraction, placeBelow, showLayer, trackFloating } from "./floating";
import { useListboxNavigation } from "./listbox";
import { useCoreBrentwood } from "./core-context";
import { cn } from "../../lib/utils";
import { Typography } from "./typography";

export type ComboboxOption = { value: string; label: string; description?: string; disabled?: boolean };

/** Options whose label (or description) contains the query, case-insensitively. */
export function filterOptions(
  options: readonly ComboboxOption[],
  query: string,
  { descriptions = true }: { descriptions?: boolean } = {},
) {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return [...options];
  return options.filter(
    (option) =>
      option.label.toLocaleLowerCase().includes(needle) ||
      (descriptions && option.description?.toLocaleLowerCase().includes(needle)),
  );
}

/**
 * Single-value searchable combobox. The caller owns the selected value.
 * Keyboard: ArrowDown opens and moves, ArrowUp moves, Enter chooses, Escape closes
 * (without closing a surrounding dialog), Home/End edit the search text.
 */
export function Combobox({
  id,
  options,
  value,
  onValueChange,
  placeholder,
  emptyMessage,
  disabled,
  required,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
}: {
  id?: string;
  options: readonly ComboboxOption[];
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  required?: boolean;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
}) {
  const { strings } = useCoreBrentwood();
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const listId = useId();
  const anchor = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLUListElement>(null);
  const selected = options.find((option) => option.value === value);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const skipFocus = useRef(false);
  const matches = useMemo(() => filterOptions(options, query), [options, query]);
  const nav = useListboxNavigation(matches, listId, open);
  function openList(nextQuery: string) {
    if (disabled) return;
    setQuery(nextQuery);
    nav.reset();
    setOpen(true);
  }
  function closeList() {
    setOpen(false);
    setQuery("");
  }
  function choose(option: ComboboxOption) {
    if (disabled || option.disabled) return;
    onValueChange(option.value);
    closeList();
    const field = input.current;
    if (field && field.ownerDocument.activeElement !== field) {
      skipFocus.current = true;
      field.focus();
    }
  }
  useEffect(() => {
    input.current?.setCustomValidity(required && !value ? strings.forms.selectOption : "");
  }, [required, value, strings.forms.selectOption]);
  // Disabling the field closes the list (state adjusted during render, not in an effect).
  const [wasDisabled, setWasDisabled] = useState(disabled);
  if (wasDisabled !== disabled) {
    setWasDisabled(disabled);
    if (disabled) closeList();
  }
  useEffect(() => {
    const a = anchor.current,
      p = popup.current;
    if (!a || !p) return;
    if (!open) {
      hideLayer(p);
      return;
    }
    showLayer(p);
    const stopTracking = trackFloating(a, p, () => placeBelow(a, p, { width: "anchor", minWidth: 200, maxWidth: 384 }));
    const stopOutside = onOutsideInteraction(a.ownerDocument, () => [a, p], closeList);
    return () => {
      stopTracking();
      stopOutside();
    };
  }, [open]);
  const activeOption = matches[nav.active];
  return (
    <div ref={anchor} className="relative min-w-0">
      <input
        ref={input}
        id={inputId}
        role="combobox"
        aria-required={required || undefined}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={nav.activeId}
        className={cn("flex w-full", standardControlHeight, fieldControlClasses, textEntryClasses)}
        placeholder={placeholder ?? strings.searchOptions}
        value={open ? query : (selected?.label ?? "")}
        onChange={(event) => openList(event.target.value)}
        onPointerDown={() => {
          if (!open) openList("");
        }}
        onFocus={() => {
          if (skipFocus.current) {
            skipFocus.current = false;
            return;
          }
          openList("");
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            openList(query);
            return;
          }
          if (open && nav.onArrow(event)) return;
          if (event.key === "Enter" && open && activeOption) {
            event.preventDefault();
            choose(activeOption);
          }
          if (event.key === "Escape" && open) {
            event.preventDefault();
            event.stopPropagation();
            closeList();
          }
        }}
      />
      <ul
        ref={popup}
        id={listId}
        role="listbox"
        popover="manual"
        style={floatingStyle}
        className="overflow-auto border border-input bg-popover p-1 text-popover-foreground shadow-md [max-block-size:min(15rem,calc(100dvh-1rem))]"
      >
        {matches.length === 0 ? (
          <li className="px-3 py-[var(--space-compact)]" role="presentation">
            <Typography tone="muted">{emptyMessage ?? strings.noMatchingOptions}</Typography>
          </li>
        ) : (
          matches.map((option, index) => (
            <li
              key={option.value}
              id={nav.optionId(index)}
              role="option"
              aria-selected={option.value === value}
              aria-disabled={option.disabled || undefined}
              className={cn(
                "v7-role-body flex min-h-11 cursor-pointer flex-col justify-center px-3 py-[var(--space-compact)]",
                index === nav.active &&
                  "bg-selection-surface text-selection forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:[forced-color-adjust:none]",
                option.disabled && "cursor-not-allowed text-muted-foreground",
              )}
              onMouseEnter={() => {
                if (!option.disabled) nav.setActive(index);
              }}
              // Keep focus in the field; choose on click so a touch that starts a scroll does not select.
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
            >
              <Typography weight="medium" tone="inherit">
                {option.label}
              </Typography>
              {option.description && (
                <Typography variant="caption" tone="muted">
                  {option.description}
                </Typography>
              )}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
