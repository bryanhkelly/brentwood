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
import { Label } from "./label";
import { HelpPopover } from "./tooltip";
import { Stack } from "./layout";
import { cn } from "../../lib/utils";
import { useCoreBrentwood } from "./core-context";

export const FieldError = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ id, className, children, ...props }, ref) => {
    if (!children) return null;
    return (
      <p
        ref={ref}
        id={id}
        role="alert"
        className={cn("text-sm leading-5 text-destructive [overflow-wrap:anywhere]", className)}
        {...props}
      >
        {children}
      </p>
    );
  },
);
FieldError.displayName = "FieldError";

export function Field({
  label,
  description,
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
  const errorId = `${id}-error`;
  const describedBy =
    [
      ...new Set([
        ...(children.props["aria-describedby"]?.split(/\s+/).filter(Boolean) ?? []),
        ...(description ? [descriptionId] : []),
        ...(error ? [errorId] : []),
      ]),
    ].join(" ") || undefined;
  const fieldLabel = (
    <Label htmlFor={id} className={cn(error && "text-destructive", visuallyHiddenLabel && "sr-only")}>
      {label}
      {isRequired && <span className="ms-1 text-xs text-muted-foreground">{" " + strings.forms.required}</span>}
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
    <div id={descriptionId} className="text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]">
      {description}
    </div>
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
          "grid min-w-0 gap-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-start md:gap-6",
          className,
        )}
      >
        <Stack gap="compact">
          {labelContent}
          {descriptionContent}
        </Stack>
        <Stack gap="compact">
          {control}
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
      <FieldError id={errorId}>{error}</FieldError>
    </Stack>
  );
}
