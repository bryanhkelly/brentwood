/**
 * V7 form-control geometry and interaction contract.
 *
 * Use native HTML where it supplies the correct semantics. Sharing these classes prevents
 * Input, Select, Textarea and Choice from quietly diverging on focus, disabled
 * or invalid states. Keep every utility as a static string for Tailwind's scanner.
 */
export const focusRingClasses =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export const disabledControlClasses =
  "disabled:cursor-not-allowed disabled:opacity-50";

export const invalidFieldClasses =
  "aria-invalid:border-destructive aria-invalid:ring-destructive";

export const standardControlHeight = "min-h-[var(--control-height-standard)]";
export const compactControlHeight = "min-h-[var(--control-height-compact)]";
export const comfortableControlHeight = "min-h-[var(--control-height-comfortable)]";

export const fieldSurfaceClasses =
  "min-w-0 w-full border border-input bg-card px-3 py-2 text-foreground transition-colors";

export const fieldControlClasses = [
  fieldSurfaceClasses,
  focusRingClasses,
  "disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:placeholder:text-muted-foreground",
  invalidFieldClasses,
].join(" ");

/** Read-only is distinct from disabled: preserve focus, selection and readable value. */
export const readOnlyTextClasses = "read-only:bg-muted/50 read-only:cursor-text";

export const textEntryClasses =
  "text-base placeholder:text-muted-foreground md:text-sm";
