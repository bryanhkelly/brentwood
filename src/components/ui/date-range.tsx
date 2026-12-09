import { Field } from "./field";
import { Input } from "./input";
import { Button } from "./button";
import { Inline } from "./layout";
import { useCoreBrentwood } from "./core-context";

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
            <Button
              key={preset.id}
              type="button"
              size="sm"
              variant={active?.id === preset.id ? "outline-selected" : "outline"}
              aria-pressed={active?.id === preset.id}
              onClick={() => {
                onStartChange(preset.start);
                onEndChange(preset.end);
              }}
            >
              {preset.label}
            </Button>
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
      {timezone && <p className="text-sm text-muted-foreground">{strings.datesUseTimeZone(timezone)}</p>}
    </fieldset>
  );
}
