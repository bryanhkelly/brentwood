import { useId, type ReactNode } from "react";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { SelectionCard } from "./selection-card";
import { QueryState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { EmptyState } from "./empty-state";
import { useBrentwood } from "../ui/full-context";

export type EntityPickerOption = { id: string; label: string; detail?: ReactNode; disabled?: boolean };
/** Owner supplies the authorized result window. Selections survive filtering. */
export function EntityPicker({
  label,
  options,
  query,
  onQueryChange,
  selected,
  onChange,
  multiple = false,
  disabled = false,
  loading,
  error,
  onRetry,
  pagination,
}: {
  label: string;
  options: readonly EntityPickerOption[];
  query: string;
  onQueryChange: (query: string) => void;
  selected: readonly string[];
  onChange: (ids: readonly string[]) => void;
  multiple?: boolean;
  disabled?: boolean;
  loading?: string;
  error?: string;
  onRetry?: () => void;
  pagination?: ReactNode;
}) {
  const { strings } = useBrentwood();
  const name = useId();
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend data-type="subheading" className="v7-type mb-[var(--space-standard)]">
        {label}
      </legend>
      <Stack>
        <Field label={"Search " + label.toLowerCase()}>
          <Input type="search" value={query} onChange={(e) => onQueryChange(e.target.value)} />
        </Field>
        <Typography as="p" variant="caption" role="status">
          {strings.common.countSelected(selected.length)}
        </Typography>
        <QueryState
          {...pageQueryProps(loading, error, loading, "list", onRetry, !options.length)}
          empty={<EmptyState kind="matches" />}
        >
          <Stack gap="compact">
            {options.map((option) => (
              <SelectionCard
                key={option.id}
                kind={multiple ? "checkbox" : "radio"}
                name={name}
                value={option.id}
                title={option.label}
                detail={option.detail}
                checked={selected.includes(option.id)}
                disabled={disabled || option.disabled}
                compact
                onChange={(checked) => {
                  if (disabled || option.disabled) return;
                  onChange(
                    multiple
                      ? checked
                        ? [...new Set([...selected, option.id])]
                        : selected.filter((id) => id !== option.id)
                      : checked
                        ? [option.id]
                        : selected,
                  );
                }}
              />
            ))}
          </Stack>
        </QueryState>
        {pagination}
      </Stack>
    </fieldset>
  );
}
