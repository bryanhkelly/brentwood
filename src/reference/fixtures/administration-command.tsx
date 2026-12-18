import { useState } from "react";
import type { AdministrationFormState, PageCommandState } from "../../index";

/**
 * Story state for one administration command form: required fields are checked locally and a
 * submission is accepted, or refused when `refuse` says so.
 */
export function useStoryCommand<D extends Record<string, string | boolean>>(
  initial: D,
  {
    required = [],
    accepted,
    refuse,
  }: {
    required?: readonly (keyof D & string)[];
    accepted: string | ((draft: D) => string);
    /** A refusal detail for this draft, or undefined to accept it. */
    refuse?: (draft: D) => string | undefined;
  },
): AdministrationFormState<D> & { reset: () => void } {
  const [draft, setDraft] = useState(initial);
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const errors = Object.fromEntries(
    required.filter((key) => draft[key] === "" || draft[key] === false).map((key) => [key, "Enter a value."]),
  ) as Partial<Record<keyof D & string, string>>;
  return {
    draft,
    onDraftChange: (next) => {
      setDraft(next);
      if (command.kind === "accepted") setCommand({ kind: "idle" });
    },
    errors,
    dirty: JSON.stringify(draft) !== JSON.stringify(initial) && command.kind !== "accepted",
    command,
    onSubmit: () => {
      const refusal = refuse?.(draft);
      setCommand(
        refusal
          ? { kind: "failed", detail: refusal }
          : { kind: "accepted", detail: typeof accepted === "string" ? accepted : accepted(draft) },
      );
    },
    reset: () => {
      setDraft(initial);
      setCommand({ kind: "idle" });
    },
  };
}
