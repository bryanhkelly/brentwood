import { useId } from "react";
import { Field } from "./field";
import { Input } from "./input";
import { Radio } from "./choice";
import { Label } from "./label";
import { comfortableControlHeight } from "./control-styles";
import { cn } from "../../lib/utils";
import { Inline } from "./layout";
import { useCoreBrentwood } from "./core-context";
import { Typography } from "./typography";

export type DateRangePreset = { id: string; label: string; start: string; end: string };

/** Native start and end dates. Timezone labels are displayed, not converted. */
export function DateRangeField({
  start,
  end,
  onStartChange,
  onEndChange,
  startLabel,
  endLabel,
  timezone,
  presets,
  groupLabel,
}: {
  start: string;
  end: string;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  startLabel?: string;
  endLabel?: string;
  timezone?: string;
  presets?: readonly DateRangePreset[];
  groupLabel?: string;
}) {
  const { strings } = useCoreBrentwood();
  const presetGroup = useId();
  const invalid = Boolean(start && end && end < start);
  const active = presets?.find((preset) => preset.start === start && preset.end === end);
  return (
    <fieldset className="min-w-0 space-y-[var(--space-standard)]">
      <legend data-type="subheading" className="v7-type">
        {groupLabel ?? strings.dateRange}
      </legend>
      {presets && presets.length > 0 && (
        <Inline>
          {presets.map((preset) => (
            <Label
              key={preset.id}
              className={cn(
                "inline-flex cursor-pointer items-center gap-[var(--space-compact)]",
                comfortableControlHeight,
              )}
            >
              <Radio
                name={presetGroup}
                value={preset.id}
                checked={active?.id === preset.id}
                onChange={() => {
                  onStartChange(preset.start);
                  onEndChange(preset.end);
                }}
              />
              {preset.label}
            </Label>
          ))}
        </Inline>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={startLabel ?? strings.startDate}>
          <Input
            type="date"
            value={start}
            aria-invalid={invalid || undefined}
            onChange={(event) => onStartChange(event.target.value)}
          />
        </Field>
        <Field label={endLabel ?? strings.endDate}>
          <Input
            type="date"
            value={end}
            aria-invalid={invalid || undefined}
            onChange={(event) => onEndChange(event.target.value)}
          />
        </Field>
      </div>
      {invalid && <p role="alert">{strings.endBeforeStart}</p>}
      {timezone && (
        <Typography as="p" tone="muted">
          {strings.datesUseTimeZone(timezone)}
        </Typography>
      )}
    </fieldset>
  );
}
