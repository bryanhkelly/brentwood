import { useId, type ComponentProps, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Select } from "../ui/select";
import { Stack, Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import { EntityPicker, type EntityPickerOption } from "./entity-picker";
import { Avatar } from "./workspace-panel";
import { useBrentwood } from "../ui/provider";

/** Metadata is supplied independently from the current search result window. */
export type SelectedEntity = {
  id: string;
  label: string;
  detail?: ReactNode;
  kind?: "person" | "organization" | "tag" | "other";
  removable?: boolean;
};
/** Retained identity summaries, including selections outside the visible search results. */
export function SelectedEntityCollection({
  label: labelProp,
  items,
  onRemove,
  disabled = false,
  readOnly = false,
  empty: emptyProp,
}: {
  label?: string;
  items: readonly SelectedEntity[];
  onRemove?: (id: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
  empty?: string;
}) {
  const { strings } = useBrentwood();
  const empty = emptyProp ?? strings.relationships.noSelections;
  const label = labelProp ?? strings.relationships.selectedEntities;
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="min-w-0 space-y-[var(--space-compact)]">
      <Typography id={headingId} as="h3" variant="subheading">
        {label}
      </Typography>
      {!items.length ? (
        <Typography as="p" variant="caption" tone="muted">
          {empty}
        </Typography>
      ) : (
        <ul className="divide-y divide-border border border-border bg-card">
          {items.map((item) => (
            <li key={item.id} className="min-w-0 p-3">
              <Inline justify="between" align="start">
                <div className="flex min-w-0 flex-1 items-start gap-[var(--space-compact)]">
                  {item.kind === "person" && <Avatar name={item.label} />}
                  <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <Typography as="p" weight="strong">
                      {item.label}
                    </Typography>
                    {item.detail && (
                      <Typography as="div" variant="caption" tone="muted">
                        {item.detail}
                      </Typography>
                    )}
                  </div>
                </div>
                {!readOnly && item.removable === true && onRemove && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    aria-label={strings.remove(item.label)}
                    onClick={() => onRemove(item.id)}
                  >
                    {strings.common.remove}
                  </Button>
                )}
              </Inline>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
export type TagOption = { id: string; label: string; detail?: ReactNode; disabled?: boolean };
/** Readable tags are separate from toggle actions and do not imply editable assignments. */
export function TagCollection({
  tags,
  label: labelProp,
  empty: emptyProp,
}: {
  tags: readonly TagOption[];
  label?: string;
  empty?: string;
}) {
  const { strings } = useBrentwood();
  const empty = emptyProp ?? strings.relationships.noTags;
  const label = labelProp ?? strings.relationships.tags;
  return (
    <section aria-label={label} className="min-w-0">
      {!tags.length ? (
        <Typography as="p" variant="caption" tone="muted">
          {empty}
        </Typography>
      ) : (
        <ul className="flex min-w-0 flex-wrap gap-[var(--space-compact)]">
          {tags.map((tag) => (
            <li
              key={tag.id}
              className="max-w-full border border-border bg-muted px-[var(--space-compact)] py-1 text-sm [overflow-wrap:anywhere]"
            >
              {tag.label}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
/** Tag selection is an entity selection specialization, not a separate search engine. */
export function TagPicker({
  label: labelProp,
  ...props
}: Omit<ComponentProps<typeof EntityPicker>, "multiple" | "label"> & { label?: string }) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.relationships.tags;
  return <EntityPicker {...props} label={label} multiple />;
}
export type HierarchyLevel = {
  id: string;
  label: string;
  options: readonly EntityPickerOption[];
  query: string;
  selected: readonly string[];
  loading?: string;
  error?: string;
};
/** Each level receives its own authorized search window. Parent changes do not silently select descendants. */
export function HierarchicalEntityPicker({
  label,
  levels,
  onQueryChange,
  onChange,
  disabled = false,
}: {
  label: string;
  levels: readonly HierarchyLevel[];
  onQueryChange: (levelId: string, query: string) => void;
  onChange: (levelId: string, ids: readonly string[]) => void;
  disabled?: boolean;
}) {
  return (
    <section aria-label={label} className="min-w-0">
      <Stack>
        {levels.map((level, index) => (
          <EntityPicker
            key={level.id}
            label={level.label}
            options={level.options}
            query={level.query}
            selected={level.selected}
            onQueryChange={(query) => onQueryChange(level.id, query)}
            onChange={(ids) => onChange(level.id, ids)}
            disabled={disabled || (index > 0 && !levels[index - 1]?.selected.length)}
            loading={level.loading}
            error={level.error}
          />
        ))}
      </Stack>
    </section>
  );
}
export type RelationshipOption = { id: string; label: string; disabled?: boolean };
/** Relationship type and target are distinct controlled values. Owner validates allowed combinations. */
export function RelationshipPicker({
  label: labelProp,
  types,
  typeId,
  onTypeChange,
  target,
  disabled = false,
  error,
}: {
  label?: string;
  types: readonly RelationshipOption[];
  typeId: string;
  onTypeChange: (id: string) => void;
  target: ComponentProps<typeof EntityPicker>;
  disabled?: boolean;
  error?: string;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.relationships.relationship;
  return (
    <fieldset className="min-w-0 space-y-[var(--space-standard)]" disabled={disabled}>
      <legend data-type="subheading" className="v7-type">
        {label}
      </legend>
      <Field label={strings.relationships.relationshipType} error={error}>
        <Select value={typeId} disabled={disabled} onChange={(event) => onTypeChange(event.target.value)}>
          <option value="">{strings.relationships.chooseType}</option>
          {types.map((type) => (
            <option key={type.id} value={type.id} disabled={type.disabled}>
              {type.label}
            </option>
          ))}
        </Select>
      </Field>
      <EntityPicker {...target} disabled={disabled || target.disabled || !typeId} />
    </fieldset>
  );
}
