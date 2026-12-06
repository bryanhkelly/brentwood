import { forwardRef, type ComponentProps } from "react";
import { cn } from "../../lib/utils";
import { disabledControlClasses, focusRingClasses } from "./control-styles";

type ChoiceProps = Omit<ComponentProps<"input">, "type">;
const choiceClass = cn(
  "size-4 shrink-0 accent-primary aria-invalid:ring-2 aria-invalid:ring-destructive",
  focusRingClasses,
  disabledControlClasses,
);

export const Checkbox = forwardRef<HTMLInputElement, ChoiceProps>(({ className, ...props }, ref) => (
  <input {...props} ref={ref} type="checkbox" className={cn(choiceClass, className)} />
));
Checkbox.displayName = "Checkbox";

export const Radio = forwardRef<HTMLInputElement, ChoiceProps>(({ className, ...props }, ref) => (
  <input {...props} ref={ref} type="radio" className={cn(choiceClass, className)} />
));
Radio.displayName = "Radio";

/** Binary setting. Checked state uses the selection color, not the primary action fill. */
export const Switch = forwardRef<HTMLInputElement, ChoiceProps>(({ className, ...props }, ref) => (
  <span className={cn("relative inline-flex h-11 w-11 shrink-0 items-center align-middle", className)}>
    <input
      {...props}
      ref={ref}
      type="checkbox"
      role="switch"
      className="peer absolute inset-0 z-10 m-0 cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed"
    />
    <span
      data-switch-track=""
      aria-hidden="true"
      className="pointer-events-none relative h-6 w-11 border border-input bg-muted peer-checked:border-selection peer-checked:bg-selection peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background peer-disabled:opacity-50 peer-checked:[&>span]:translate-x-5 rtl:peer-checked:[&>span]:-translate-x-5"
    >
      <span className="absolute start-0.5 top-0.5 size-5 bg-card transition-transform forced-colors:bg-[CanvasText] forced-colors:[forced-color-adjust:none]" />
    </span>
  </span>
));
Switch.displayName = "Switch";
