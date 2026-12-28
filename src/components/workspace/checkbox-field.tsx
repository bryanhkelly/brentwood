import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Checkbox } from "../ui/choice";
import { FieldError } from "../ui/field";
import { Label } from "../ui/label";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { useScopedBrentwood } from "../ui/core-context";
import { formsStrings } from "../ui/pattern-strings";

const scopedStrings = { forms: formsStrings };

/**
 * One checkbox with its label beside it. The whole label toggles the box, and the hint and message are
 * announced with it. Use Field for every other control, and SelectionCard when the choice needs a card.
 */
export function CheckboxField({
  label,
  description,
  error,
  required,
  id: idProp,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type" | "children"> & {
  label: ReactNode;
  description?: ReactNode;
  error?: string;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const generated = useId();
  const id = idProp ?? generated;
  const describedBy =
    [props["aria-describedby"], description && id + "-description", error && id + "-error"].filter(Boolean).join(" ") ||
    undefined;
  return (
    <Stack gap="compact" className={className} data-checkbox-field="">
      <div className="flex min-w-0 items-start gap-[var(--space-compact)]">
        <span className="flex h-[1lh] shrink-0 items-center">
          <Checkbox
            {...props}
            id={id}
            required={required}
            aria-invalid={error ? true : props["aria-invalid"]}
            aria-describedby={describedBy}
          />
        </span>
        <Label htmlFor={id} className={cn("min-w-0 cursor-pointer", error && "text-destructive")}>
          {label}
          {required && (
            <Typography variant="caption" tone="muted" className="ms-1">
              {" " + strings.forms.required}
            </Typography>
          )}
        </Label>
      </div>
      {description && (
        <Typography as="div" id={id + "-description"} tone="muted" className="ps-6">
          {description}
        </Typography>
      )}
      <FieldError id={id + "-error"} className="ps-6">
        {error}
      </FieldError>
    </Stack>
  );
}
