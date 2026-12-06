import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "./button";
import { fieldControlClasses, standardControlHeight, textEntryClasses } from "./control-styles";
import { useCoreBrentwood } from "./core-context";
import { cn } from "../../lib/utils";

/** Parses a typed number using the locale's decimal separator. Returns null for anything else. */
export function parseDecimal(text: string, locale = "en-US"): number | null {
  const decimal =
    new Intl.NumberFormat(locale).formatToParts(1.5).find((part) => part.type === "decimal")?.value ?? ".";
  const group = new Intl.NumberFormat(locale).formatToParts(10000).find((part) => part.type === "group")?.value ?? ",";
  const normalized = text
    .trim()
    .replaceAll(group === " " || group === "\u202f" || group === "\u00a0" ? /[\s\u00a0\u202f]/g : group, "")
    .replace(decimal, ".")
    .replace("−", "-");
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

/** Adds `delta` steps and clamps, keeping the step's decimal precision (0.1 + 0.2 → 0.3). */
export function stepNumber(
  current: number | null,
  delta: number,
  { min, max, step = 1 }: { min?: number; max?: number; step?: number },
) {
  const decimals = Math.max(0, (String(step).split(".")[1] ?? "").length);
  const base = current ?? (min !== undefined && min > 0 ? min : 0);
  const raw = current === null ? base : base + delta * step;
  const rounded = Number(raw.toFixed(decimals));
  return Math.min(max ?? Infinity, Math.max(min ?? -Infinity, rounded));
}

export type NumberFieldProps = Omit<
  React.ComponentProps<"input">,
  "value" | "onChange" | "type" | "min" | "max" | "step"
> & {
  /** The draft text, owned by the caller (may be empty or partially typed). */
  value: string;
  onValueChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Name used for the step buttons. Defaults to the field's visible label. */
  stepLabel?: string;
};

/**
 * Numeric entry with step buttons (APG spinbutton). The value stays a caller-owned draft
 * string, so partial input is never rewritten while typing. Keyboard: ArrowUp/ArrowDown step,
 * PageUp/PageDown step by ten, Home/End go to min/max when set. Step buttons are pointer
 * conveniences and are skipped by Tab.
 */
export const NumberField = React.forwardRef<HTMLInputElement, NumberFieldProps>(
  (
    { value, onValueChange, min, max, step = 1, stepLabel, disabled, readOnly, className, onKeyDown, ...props },
    forwarded,
  ) => {
    const { locale, strings } = useCoreBrentwood();
    const input = React.useRef<HTMLInputElement | null>(null);
    const [fieldLabel, setFieldLabel] = React.useState<string>();
    React.useEffect(() => {
      setFieldLabel(input.current?.labels?.[0]?.textContent?.trim() || undefined);
    }, []);
    const parsed = parseDecimal(value, locale);
    const format = (next: number) =>
      new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 20 }).format(next);
    const change = (delta: number) => {
      if (!disabled && !readOnly) onValueChange(format(stepNumber(parsed, delta, { min, max, step })));
    };
    const name = stepLabel ?? fieldLabel ?? "value";
    return (
      <div className={cn("flex min-w-0 items-stretch", className)}>
        <Button
          type="button"
          variant="outline"
          size="icon"
          tabIndex={-1}
          aria-label={strings.decrease(name)}
          disabled={disabled || readOnly || (parsed !== null && min !== undefined && parsed <= min)}
          onClick={() => change(-1)}
          className="border-e-0"
        >
          <Minus aria-hidden="true" />
        </Button>
        <input
          ref={(node) => {
            input.current = node;
            if (typeof forwarded === "function") forwarded(node);
            else if (forwarded) forwarded.current = node;
          }}
          role="spinbutton"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          disabled={disabled}
          readOnly={readOnly}
          aria-valuenow={parsed ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          className={cn("flex text-center tabular-nums", standardControlHeight, fieldControlClasses, textEntryClasses)}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented) return;
            const keys: Record<string, () => void> = {
              ArrowUp: () => change(1),
              ArrowDown: () => change(-1),
              PageUp: () => change(10),
              PageDown: () => change(-10),
              ...(min !== undefined
                ? {
                    Home: () => {
                      if (!disabled && !readOnly) onValueChange(format(min));
                    },
                  }
                : {}),
              ...(max !== undefined
                ? {
                    End: () => {
                      if (!disabled && !readOnly) onValueChange(format(max));
                    },
                  }
                : {}),
            };
            const action = keys[event.key];
            if (action) {
              event.preventDefault();
              action();
            }
          }}
          {...props}
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          tabIndex={-1}
          aria-label={strings.increase(name)}
          disabled={disabled || readOnly || (parsed !== null && max !== undefined && parsed >= max)}
          onClick={() => change(1)}
          className="border-s-0"
        >
          <Plus aria-hidden="true" />
        </Button>
      </div>
    );
  },
);
NumberField.displayName = "NumberField";
