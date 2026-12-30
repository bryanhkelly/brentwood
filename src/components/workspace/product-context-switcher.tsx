import { useId, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Modal } from "../ui/modal";
import { Typography } from "../ui/typography";
import { ProductIcon } from "../ui/product-icon";
import { useBrentwood } from "../ui/full-context";
import { Notice } from "./notice";
import { cn } from "../../lib/utils";

export type ProductContextOption = { id: string; label: string; detail?: string; disabled?: boolean; group?: string };
/** Owner-observed state. Current value changes only after the application confirms the new scope. */
export type ProductContextState =
  { kind: "idle" } | { kind: "pending" } | { kind: "failed"; detail: string } | { kind: "unavailable"; detail: string };

/** Caller-owned choices. This control neither discovers nor grants workspace/account access. */
export function ProductContextSwitcher({
  label,
  kind = "workspace",
  options,
  value,
  onChange,
  disabled = false,
  state = { kind: "idle" },
  recovery,
  searchable = false,
  currentLabel,
}: {
  label: string;
  kind?: "workspace" | "account";
  options: readonly ProductContextOption[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  state?: ProductContextState;
  recovery?: ReactNode;
  searchable?: boolean;
  currentLabel?: string;
}) {
  const { strings } = useBrentwood();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const dialogId = useId();
  const selected = options.find((option) => option.id === value);
  const matching = options.filter(
    (option) =>
      !searchable ||
      [option.label, option.detail, option.group]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const groups = Array.from(new Set(matching.map((option) => option.group ?? "")));
  const blocked = state.kind === "pending" || state.kind === "unavailable";
  const statusId = useId();
  return (
    <div className="min-w-0 max-w-full">
      <Button
        variant="ghost"
        disabled={disabled}
        aria-disabled={blocked || undefined}
        aria-describedby={state.kind !== "idle" ? statusId : undefined}
        aria-busy={state.kind === "pending" || undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        onClick={() => {
          if (!blocked) {
            setQuery("");
            setOpen(true);
          }
        }}
        className="max-w-full justify-start gap-[var(--space-compact)] px-[var(--space-compact)] text-start"
      >
        <span
          className="hidden size-8 shrink-0 items-center justify-center border border-border bg-muted text-foreground sm:flex"
          aria-hidden="true"
        >
          <ProductIcon name={kind === "workspace" ? "organization" : "people"} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="sr-only">{label}: </span>
          <Typography weight="strong" tone="inherit" className="block truncate">
            {selected?.label ?? currentLabel ?? strings.shell.chooseContext}
          </Typography>
          {/* The account slot beside the workspace already names the person's role; the chooser lists every detail. */}
          {kind === "account" && selected?.detail && (
            <Typography variant="caption" tone="muted" className="block truncate">
              {selected.detail}
            </Typography>
          )}
        </span>
        <ProductIcon name="expand" size="compact" />
      </Button>
      {state.kind !== "idle" && (
        <div id={statusId} className="mt-1 px-[var(--space-compact)] text-xs">
          {state.kind === "pending" ? (
            <p role="status" className="text-muted-foreground">
              {strings.shell.switchingContext}
            </p>
          ) : (
            <Notice tone={state.kind === "failed" ? "danger" : "attention"}>
              <p>{state.detail}</p>
              {recovery}
            </Notice>
          )}
        </div>
      )}
      <Modal id={dialogId} open={open} onClose={() => setOpen(false)} title={label}>
        <div className="space-y-[var(--space-standard)]">
          {searchable && (
            <Field label={strings.shell.searchContexts}>
              <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
            </Field>
          )}
          {!matching.length && (
            <Typography as="p" role="status" tone="muted" className="p-[var(--space-standard)]">
              {options.length ? strings.shell.noMatchingContexts : strings.shell.noOtherContexts}
            </Typography>
          )}
          {groups.map((group) => (
            <div key={group} className="space-y-1">
              {group && (
                <Typography
                  as="p"
                  variant="caption"
                  weight="strong"
                  tone="muted"
                  className="px-[var(--space-standard)]"
                >
                  {group}
                </Typography>
              )}
              <ul aria-label={group || undefined} className="space-y-1">
                {matching
                  .filter((option) => (option.group ?? "") === group)
                  .map((option) => (
                    <li key={option.id}>
                      <Button
                        variant="ghost"
                        disabled={option.disabled || blocked}
                        aria-pressed={option.id === value}
                        onClick={() => {
                          setOpen(false);
                          if (option.id !== value) onChange(option.id);
                        }}
                        className={cn(
                          "w-full justify-start px-3 py-3 text-start",
                          option.id === value && "bg-selection-surface text-selection",
                        )}
                      >
                        <ProductIcon name={kind === "workspace" ? "organization" : "people"} />
                        <span className="min-w-0 flex-1">
                          <Typography tone="inherit" className="block">
                            {option.label}
                          </Typography>
                          {option.detail && (
                            <Typography variant="caption" tone="muted" className="block">
                              {option.detail}
                            </Typography>
                          )}
                        </span>
                        {option.id === value && (
                          <Typography variant="caption" weight="medium" tone="inherit">
                            {strings.shell.current}
                          </Typography>
                        )}
                      </Button>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
          {recovery && state.kind === "idle" && (
            <div className="border-t border-border pt-[var(--space-standard)]">{recovery}</div>
          )}
        </div>
      </Modal>
    </div>
  );
}
