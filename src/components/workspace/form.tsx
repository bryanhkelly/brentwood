import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { ActionFooter } from "./action-footer";
import { FormErrorSummary, type FormErrorItem } from "../ui/form-error-summary";
import { Stack } from "../ui/layout";
import { SaveStatus, type SaveState } from "./action-state";

export type FormValidation = {
  /** Every current problem, in reading order. Empty when the form can be submitted. */
  errors: readonly FormErrorItem[];
  /** True after the first submission attempt; messages then update as the person types. */
  attempted: boolean;
  /** The message for one control id, only once it should be shown. Pass it to `Field error`. */
  error: (id: string) => string | undefined;
  /** Clears shown messages, for example after a successful save or a reset. */
  reset: () => void;
  /** Internal: records a submission attempt. Form calls this. */
  attempt: () => void;
  /**
   * For a command outside a Form, such as "Return for scoring" that needs a reason, or one step of a
   * multi-step flow: returns true when the named controls (all, when none are named) have no errors;
   * otherwise shows their messages and moves focus to the first invalid control.
   */
  check: (...ids: string[]) => boolean;
};

/**
 * Validation for one form. The caller derives `errors` from current values on every render;
 * nothing is shown until the first submission, so people are not told off while still typing.
 */
export function useFormValidation(errors: readonly FormErrorItem[]): FormValidation {
  // `true` once the whole form was attempted; otherwise the controls a command has checked.
  const [shown, setShown] = useState<true | readonly string[]>([]);
  const visible = (id: string) => shown === true || shown.includes(id);
  return {
    errors,
    attempted: shown === true || shown.length > 0,
    error: (id) => (visible(id) ? errors.find((item) => item.id === id)?.message : undefined),
    reset: () => setShown([]),
    attempt: () => setShown(true),
    check: (...ids) => {
      const relevant = ids.length ? errors.filter((item) => ids.includes(item.id)) : errors;
      if (!relevant.length) return true;
      setShown((previous) => (previous === true || !ids.length ? true : [...new Set([...previous, ...ids])]));
      document.getElementById(relevant[0].id)?.focus();
      return false;
    },
  };
}

/**
 * The single form contract: submit stays available, a failed submission shows each message on its
 * field plus a focused summary, browser validation bubbles are replaced, and save progress and unsaved
 * changes are reported in one place beside the actions.
 */
export function Form({
  validation,
  onSubmit,
  actions,
  leading,
  children,
  saveState,
  savedLabel,
  savedTime,
  dirty = false,
  label,
  layout = "form",
  sticky = false,
  className,
  id,
}: {
  validation?: FormValidation;
  /** Called only when there are no errors. */
  onSubmit: () => void;
  /** Footer commands. The primary command is a `type="submit"` button and is never disabled for invalid input. */
  actions: ReactNode;
  /** Back or step commands at the start of a step footer. */
  leading?: ReactNode;
  children: ReactNode;
  /** The confirmed outcome of the caller's save command, shown beside the actions. */
  saveState?: SaveState;
  /** Names what was saved, for example "Saved version 2". */
  savedLabel?: string;
  /** When the confirmed save happened, already formatted. */
  savedTime?: string;
  /** Unsaved edits: reported beside the actions and guarded against leaving the page. */
  dirty?: boolean;
  /** Accessible name when the form has no visible heading of its own. */
  label?: string;
  layout?: "form" | "dialog" | "step";
  /** Long forms keep their actions in view. */
  sticky?: boolean;
  className?: string;
  id?: string;
}) {
  const summary = useRef<HTMLDivElement>(null);
  // Each failed attempt moves focus to the summary once it has rendered.
  const [failedAttempts, setFailedAttempts] = useState(0);
  const errors = validation?.attempted ? validation.errors : [];
  useEffect(() => {
    if (failedAttempts) summary.current?.focus();
  }, [failedAttempts]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const submit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (saveState?.kind === "saving") return;
      if (validation?.errors.length) {
        validation.attempt();
        setFailedAttempts((count) => count + 1);
        return;
      }
      onSubmit();
    },
    [onSubmit, saveState, validation],
  );
  // Unsaved edits outrank an earlier confirmation; "unchanged" needs no message.
  const status: SaveState | undefined =
    dirty && (!saveState || saveState.kind === "saved" || saveState.kind === "unchanged")
      ? { kind: "ready" }
      : saveState?.kind === "unchanged"
        ? undefined
        : saveState;
  return (
    <form
      id={id}
      noValidate
      aria-label={label}
      aria-busy={saveState?.kind === "saving" || undefined}
      data-form=""
      className={cn("min-w-0", className)}
      onSubmit={submit}
    >
      <Stack gap="relaxed">
        <FormErrorSummary ref={summary} errors={errors} />
        {children}
      </Stack>
      <ActionFooter layout={layout} sticky={sticky} leading={leading}>
        <div className="me-auto min-w-0" data-form-status={status?.kind ?? ""}>
          {status && (
            <SaveStatus
              presentation="inline"
              state={status}
              label={status.kind === "saved" ? savedLabel : undefined}
              timeLabel={status.kind === "saved" ? savedTime : undefined}
            />
          )}
        </div>
        {actions}
      </ActionFooter>
    </form>
  );
}
