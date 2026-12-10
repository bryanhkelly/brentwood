import { forwardRef } from "react";
import { useCoreBrentwood } from "./core-context";
import { Typography } from "./typography";

export type FormErrorItem = { id: string; label: string; message: string };

/** Focusable summary of field errors. Links move to the named controls. */
export const FormErrorSummary = forwardRef<HTMLDivElement, { title?: string; errors: readonly FormErrorItem[] }>(
  ({ title, errors }, ref) => {
    const { strings } = useCoreBrentwood();
    if (!errors.length) return null;
    return (
      <div
        ref={ref}
        tabIndex={-1}
        role="alert"
        className="v7-role-body border border-status-danger-border bg-status-danger-background p-4 text-status-danger-foreground v7-focus-boundary"
      >
        <Typography as="p" weight="strong" tone="inherit">
          {title ?? strings.correctErrors}
        </Typography>
        <ul className="mt-[var(--space-compact)] list-disc space-y-1 ps-5">
          {errors.map((error) => (
            <li key={error.id}>
              <a
                href={"#" + error.id}
                className="underline underline-offset-4"
                onClick={(event) => {
                  const target = event.currentTarget.ownerDocument.getElementById(error.id);
                  if (target instanceof HTMLElement) {
                    event.preventDefault();
                    target.focus();
                  }
                }}
              >
                {error.label}: {error.message}
              </a>
            </li>
          ))}
        </ul>
      </div>
    );
  },
);
FormErrorSummary.displayName = "FormErrorSummary";
