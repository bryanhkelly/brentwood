/* eslint-disable jsx-a11y/click-events-have-key-events --
   Listbox options use aria-activedescendant: keyboard selection is handled on the combobox input. */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "./button";
import { filterOptions, type ComboboxOption } from "./combobox";
import { fieldControlClasses, textEntryClasses } from "./control-styles";
import { floatingStyle, hideLayer, onOutsideInteraction, placeBelow, showLayer, trackFloating } from "./floating";
import { useListboxNavigation } from "./listbox";
import { useCoreBrentwood } from "./core-context";
import { cn } from "../../lib/utils";
import { Typography } from "./typography";

/**
 * Multiple selection with a visible selected set. Values are caller-owned.
 * The selected list is named after the field ("Selected Roles"), or `selectedLabel`.
 * Keyboard matches Combobox; Enter toggles the active option and keeps the list open.
 */
export function MultiSelect({
  id,
  options,
  value,
  onValueChange,
  placeholder,
  emptyMessage,
  selectedLabel,
  disabled,
  required,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
}: {
  id?: string;
  options: readonly ComboboxOption[];
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  placeholder?: string;
  emptyMessage?: string;
  /** Accessible name for the selected-items list. Defaults to "Selected" plus the field label. */
  selectedLabel?: string;
  disabled?: boolean;
  required?: boolean;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
}) {
  const { strings } = useCoreBrentwood();
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const listId = useId();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [fieldLabel, setFieldLabel] = useState<string>();
  const selected = options.filter((option) => value.includes(option.value));
  const matches = useMemo(() => filterOptions(options, query, { descriptions: false }), [options, query]);
  const nav = useListboxNavigation(matches, listId, open);
  const activeOption = matches[nav.active];
  function show() {
    if (!disabled) setOpen(true);
  }
  function close() {
    setOpen(false);
    setQuery("");
  }
  function toggle(option: ComboboxOption) {
    if (disabled || option.disabled) return;
    onValueChange(
      value.includes(option.value) ? value.filter((item) => item !== option.value) : [...value, option.value],
    );
  }
  useEffect(() => {
    input.current?.setCustomValidity(required && value.length === 0 ? strings.forms.selectAtLeastOne : "");
  }, [required, value, strings.forms.selectAtLeastOne]);
  useEffect(() => {
    // The visible field label names the selected list, so two multiselects never share a name.
    setFieldLabel(input.current?.labels?.[0]?.textContent?.trim() || undefined);
  }, []);
  // Disabling the field closes the list (state adjusted during render, not in an effect).
  const [wasDisabled, setWasDisabled] = useState(disabled);
  if (wasDisabled !== disabled) {
    setWasDisabled(disabled);
    if (disabled) close();
  }
  useEffect(() => {
    const field = input.current,
      p = popup.current,
      node = root.current;
    if (!field || !p || !node) return;
    if (!open) {
      hideLayer(p);
      return;
    }
    showLayer(p);
    const stopTracking = trackFloating(field, p, () =>
      placeBelow(field, p, { width: "anchor", minWidth: 200, maxWidth: 384 }),
    );
    const stopOutside = onOutsideInteraction(node.ownerDocument, () => [node, p], close);
    return () => {
      stopTracking();
      stopOutside();
    };
  }, [open]);
  return (
    <div ref={root} className="min-w-0 space-y-[var(--space-compact)]">
      {selected.length > 0 && (
        <ul
          aria-label={selectedLabel ?? strings.selectedOptions(fieldLabel)}
          className="flex flex-wrap gap-[var(--space-compact)]"
        >
          {selected.map((option) => (
            <li key={option.value}>
              <span className="v7-role-body inline-flex min-h-9 items-center gap-1 border border-selection bg-selection-surface px-[var(--space-compact)] text-selection">
                {option.label}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-comfortable"
                  aria-label={strings.remove(option.label)}
                  disabled={disabled}
                  onClick={() => {
                    if (!disabled) onValueChange(value.filter((item) => item !== option.value));
                  }}
                >
                  <X aria-hidden="true" />
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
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
        placeholder={placeholder ?? strings.searchOptions}
        value={query}
        className={cn("flex min-h-11 w-full", fieldControlClasses, textEntryClasses)}
        onChange={(event) => {
          setQuery(event.target.value);
          nav.reset();
          show();
        }}
        onPointerDown={show}
        onFocus={() => {
          nav.reset();
          show();
        }}
        onKeyDown={(event) => {
          if ((event.key === "ArrowDown" || event.key === "ArrowUp") && !open) {
            event.preventDefault();
            show();
            return;
          }
          if (open && nav.onArrow(event)) return;
          if (event.key === "Enter" && open && activeOption) {
            event.preventDefault();
            toggle(activeOption);
          }
          // Stop here so a surrounding dialog does not also close.
          if (event.key === "Escape" && open) {
            event.preventDefault();
            event.stopPropagation();
            close();
          }
        }}
      />
      <ul
        ref={popup}
        id={listId}
        role="listbox"
        aria-multiselectable="true"
        popover="manual"
        style={floatingStyle}
        className="overflow-auto border border-input bg-popover p-1 text-popover-foreground shadow-md [max-block-size:min(15rem,calc(100dvh-1rem))]"
      >
        {matches.length === 0 ? (
          <li className="px-3 py-[var(--space-compact)]" role="presentation">
            <Typography tone="muted">{emptyMessage ?? strings.noMatchingOptions}</Typography>
          </li>
        ) : (
          matches.map((option, index) => {
            const isSelected = value.includes(option.value);
            return (
              <li
                key={option.value}
                id={nav.optionId(index)}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                className={cn(
                  "v7-role-body flex min-h-11 cursor-pointer items-center gap-[var(--space-compact)] px-3",
                  index === nav.active &&
                    "bg-selection-surface text-selection forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:[forced-color-adjust:none]",
                  isSelected && index !== nav.active && "text-selection",
                  option.disabled && "cursor-not-allowed text-muted-foreground",
                )}
                onMouseEnter={() => {
                  if (!option.disabled) nav.setActive(index);
                }}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => toggle(option)}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-4 items-center justify-center border",
                    isSelected ? "border-selection bg-selection text-selection-foreground" : "border-input bg-card",
                  )}
                >
                  {isSelected ? "✓" : ""}
                </span>
                {option.label}
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}

/** @deprecated Use MultiSelect. Same canonical implementation; retained for V1 migration. */
export const Multiselect = MultiSelect;
