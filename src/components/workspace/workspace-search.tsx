/* eslint-disable jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus --
   Listbox options use aria-activedescendant: keyboard selection is handled on the combobox input. */
import { useEffect, useId, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Modal } from "../ui/modal";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { Notice } from "./notice";
import { Avatar } from "./workspace-panel";
import type { ProductIconName } from "../ui/product-icon";
import { useBrentwood } from "../ui/provider";
export type WorkspaceSearchResult = {
  id: string;
  label: string;
  detail?: string;
  disabled?: boolean;
  identity?: { kind: ProductIconName; imageSrc?: string; shape?: "circle" | "square" };
};
export type WorkspaceSearchGroup = { id: string; label: string; items: readonly WorkspaceSearchResult[] };
/** The caller supplies only authorized results for the current query and context.
 * No navigation, network access, global key binding, or stale-result retention is inferred. */
export function WorkspaceSearchDialog({
  open,
  onClose,
  query,
  onQueryChange,
  groups,
  onChoose,
  searching = false,
  error,
  onRetry,
  label: labelProp,
}: {
  open: boolean;
  onClose: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  groups: readonly WorkspaceSearchGroup[];
  onChoose: (result: WorkspaceSearchResult) => void;
  searching?: boolean;
  error?: string;
  onRetry?: () => void;
  label?: string;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.search.workspace;
  const id = useId(),
    input = useRef<HTMLInputElement>(null),
    list = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<{ query: string; key: string } | null>(null);
  const flat = groups.flatMap((group, g) =>
    group.items.map((item, i) => ({ item, key: g + "-" + i, identity: JSON.stringify([group.id, item.id]) })),
  );
  const enabled = flat.filter((result) => !result.item.disabled);
  const selected =
    (active?.query === query ? enabled.find((result) => result.identity === active.key) : undefined) ?? enabled[0];
  const activeId = selected ? id + "-option-" + selected.key : undefined;
  if (!open && active !== null) setActive(null);
  useEffect(() => {
    if (open && activeId) list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [open, activeId]);
  function move(delta: number) {
    if (!enabled.length) return;
    const position = enabled.findIndex((result) => result.identity === selected?.identity);
    const next = enabled[(position + delta + enabled.length) % enabled.length];
    if (next) setActive({ query, key: next.identity });
  }
  return (
    <Modal open={open} onClose={onClose} label={label} initialFocus={input}>
      <Stack className="p-[var(--space-standard)]">
        <Typography as="h2" variant="subheading">
          {label}
        </Typography>
        <Inline wrap={false}>
          <Search aria-hidden="true" className="size-5 shrink-0" />
          <Input
            ref={input}
            role="combobox"
            aria-label={strings.search.search}
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={id + "-results"}
            aria-activedescendant={activeId}
            autoComplete="off"
            value={query}
            placeholder={strings.search.placeholder}
            onChange={(event) => {
              setActive(null);
              onQueryChange(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                move(event.key === "ArrowDown" ? 1 : -1);
              } else if (event.key === "Enter" && selected) {
                event.preventDefault();
                onChoose(selected.item);
              }
            }}
          />
          <Button variant="ghost" size="sm" onClick={onClose}>
            {strings.close}
          </Button>
        </Inline>
        {error && (
          <Notice tone="attention">
            {error}
            {onRetry && (
              <div className="mt-[var(--space-compact)]">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={searching}
                  onClick={() => {
                    input.current?.focus();
                    onRetry();
                  }}
                >
                  {strings.search.retry}
                </Button>
              </div>
            )}
          </Notice>
        )}
        <Typography as="p" role="status" aria-atomic="true" tone="muted">
          {searching
            ? "Searching…"
            : flat.length
              ? flat.length + " results available."
              : error
                ? strings.search.noOtherResults
                : strings.search.noMatchesPages}
        </Typography>
        <div
          id={id + "-results"}
          ref={list}
          role="listbox"
          aria-label={strings.search.results}
          aria-busy={searching}
          className="max-h-[50dvh] min-w-0 overflow-y-auto"
        >
          {groups.map(
            (group, g) =>
              group.items.length > 0 && (
                <div
                  key={group.id}
                  role="group"
                  aria-labelledby={id + "-group-" + g}
                  className="mb-[var(--space-compact)]"
                >
                  <Typography
                    as="p"
                    id={id + "-group-" + g}
                    variant="caption"
                    weight="strong"
                    tone="muted"
                    className="px-[var(--space-compact)] py-1"
                  >
                    {group.label}
                  </Typography>
                  {group.items.map((item, i) => {
                    const key = g + "-" + i,
                      chosen = selected?.key === key;
                    return (
                      <div
                        key={item.id}
                        id={id + "-option-" + key}
                        role="option"
                        aria-selected={chosen}
                        aria-disabled={item.disabled || undefined}
                        className={
                          "min-w-0 border border-transparent px-[var(--space-standard)] py-[var(--space-compact)] [overflow-wrap:anywhere] " +
                          (item.disabled
                            ? "text-muted-foreground"
                            : chosen
                              ? "border-selection bg-selection-surface text-selection cursor-pointer"
                              : "cursor-pointer hover:bg-muted")
                        }
                        onPointerDown={(event) => {
                          if (event.pointerType === "mouse") event.preventDefault();
                        }}
                        onClick={() => {
                          if (!item.disabled) {
                            setActive({ query, key: JSON.stringify([group.id, item.id]) });
                            onChoose(item);
                          }
                        }}
                      >
                        <div className="flex min-w-0 items-center gap-[var(--space-standard)]">
                          {item.identity && (
                            <Avatar
                              name={item.label}
                              photoSrc={item.identity.imageSrc}
                              shape={item.identity.shape ?? "square"}
                              fallbackIcon={item.identity.kind}
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <Typography weight="strong" tone="inherit" className="block">
                              {item.label}
                            </Typography>
                            {item.detail && (
                              <Typography variant="caption" tone="inherit" className="block">
                                {item.detail}
                              </Typography>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ),
          )}
        </div>
      </Stack>
    </Modal>
  );
}
