import {
  cloneElement,
  forwardRef,
  useId,
  useRef,
  type AriaAttributes,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { Circle, CircleCheck } from "lucide-react";
import { Label } from "./label";
import { HelpPopover } from "./tooltip";
import { Stack } from "./layout";
import { Typography } from "./typography";
import { cn } from "../../lib/utils";
import { useCoreBrentwood } from "./core-context";

export const FieldError = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ id, className, children, ...props }, ref) => {
    if (!children) return null;
    return (
      <p
        {...props}
        ref={ref}
        id={id}
        role="alert"
        data-type="body"
        className={cn("v7-type text-destructive", className)}
      >
        {children}
      </p>
    );
  },
);
FieldError.displayName = "FieldError";

/** One rule for a field's value, and whether the current value satisfies it. */
export type FieldRequirement = { label: string; met: boolean };

/** Rules that turn green as they are met. An icon and hidden text carry the state as well as the color. */
function FieldRequirements({ id, requirements }: { id: string; requirements: readonly FieldRequirement[] }) {
  const { strings } = useCoreBrentwood();
  return (
    <ul id={id} data-type="body" className="v7-type grid gap-[var(--space-compact)]">
      {requirements.map(({ label, met }) => {
        const Icon = met ? CircleCheck : Circle;
        return (
          <li
            key={label}
            data-met={met}
            aria-live="polite"
            aria-atomic="true"
            className={cn(
              "flex items-center gap-[var(--space-compact)]",
              met ? "text-status-success-foreground" : "text-muted-foreground",
            )}
          >
            <Icon aria-hidden="true" className="size-[var(--icon-size-compact)] shrink-0" />
            <span>
              {label}
              <span className="sr-only">
                {" " + (met ? strings.forms.requirementMet : strings.forms.requirementNotMet)}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function Field({
  label,
  description,
  requirements,
  error,
  required,
  children,
  className,
  help,
  visuallyHiddenLabel = false,
  layout = "stack",
  guidanceId,
}: {
  label: ReactNode;
  /** For matrix cells with visible row and column headers; retains the accessible label. */
  visuallyHiddenLabel?: boolean;
  /** Settings rows place the explanation beside the control and stack on narrow screens. */
  layout?: "stack" | "row";
  guidanceId?: string;
  description?: ReactNode;
  /** Rules shown beneath the control while the person types, such as those for a new password. */
  requirements?: readonly FieldRequirement[];
  /** Optional contextual explanation; never required instructions or validation. */
  help?: { title: string; content: ReactNode };
  error?: string;
  required?: boolean;
  children: ReactElement<AriaAttributes & { id?: string; required?: boolean }>;
  className?: string;
}) {
  const { strings } = useCoreBrentwood();
  const generatedId = useId();
  const id = children.props.id || generatedId;
  const controlRef = useRef<HTMLDivElement>(null);
  const isRequired = required ?? children.props.required;
  const descriptionId = `${id}-description`;
  const requirementsId = `${id}-requirements`;
  const errorId = `${id}-error`;
  const describedBy =
    [
      ...new Set([
        ...(children.props["aria-describedby"]?.split(/\s+/).filter(Boolean) ?? []),
        ...(description ? [descriptionId] : []),
        ...(requirements?.length ? [requirementsId] : []),
        ...(error ? [errorId] : []),
      ]),
    ].join(" ") || undefined;
  const fieldLabel = (
    <Label htmlFor={id} className={cn(error && "text-destructive", visuallyHiddenLabel && "sr-only")}>
      {label}
      {isRequired && (
        <Typography variant="caption" tone="muted" className="ms-1">
          {" " + strings.forms.required}
        </Typography>
      )}
    </Label>
  );
  const labelContent = help ? (
    <div className="flex min-h-11 min-w-0 items-center gap-1">
      {fieldLabel}
      <HelpPopover title={help.title} avoid={controlRef}>
        {help.content}
      </HelpPopover>
    </div>
  ) : (
    fieldLabel
  );
  const descriptionContent = description && (
    <Typography as="div" id={descriptionId} tone="muted">
      {description}
    </Typography>
  );
  const requirementsContent = requirements && requirements.length > 0 && (
    <FieldRequirements id={requirementsId} requirements={requirements} />
  );
  const control = (
    <div ref={controlRef} data-guidance-id={guidanceId} className="min-w-0">
      {cloneElement(children, {
        id,
        required: isRequired,
        "aria-invalid": error ? true : children.props["aria-invalid"],
        "aria-describedby": describedBy,
      })}
    </div>
  );
  if (layout === "row") {
    return (
      <div
        className={cn(
          "grid min-w-0 gap-[var(--space-standard)] md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-start md:gap-[var(--space-relaxed)]",
          className,
        )}
      >
        <Stack gap="compact">
          {labelContent}
          {descriptionContent}
        </Stack>
        <Stack gap="compact">
          {control}
          {requirementsContent}
          <FieldError id={errorId}>{error}</FieldError>
        </Stack>
      </div>
    );
  }
  return (
    <Stack gap="compact" className={className}>
      {labelContent}
      {control}
      {descriptionContent}
      {requirementsContent}
      <FieldError id={errorId}>{error}</FieldError>
    </Stack>
  );
}
