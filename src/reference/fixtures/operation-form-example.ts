import { useState } from "react";
import type { PageCommandState } from "../../components/workspace/page-command";

/**
 * A story's operations command form: a local draft, required-field validation and an accepted command
 * that keeps the draft until the next edit. Records the submitted drafts in `submitted`.
 */
export function useExampleOperationForm<D extends Record<string, unknown>>(
  initial: D,
  {
    required = [],
    accepted = "Changes saved.",
    onSubmit,
  }: { required?: readonly (keyof D & string)[]; accepted?: string; onSubmit?: (draft: D) => string | void } = {},
) {
  const [draft, setDraft] = useState(initial);
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const errors: Partial<Record<keyof D & string, string>> = {};
  for (const key of required) {
    const value = draft[key];
    if (value === "" || value === false || value === undefined) errors[key] = "Enter a value.";
  }
  return {
    draft,
    onDraftChange: (next: D) => {
      setDraft(next);
      setCommand({ kind: "idle" });
    },
    errors,
    dirty: JSON.stringify(draft) !== JSON.stringify(initial),
    command,
    onSubmit: () => {
      const failure = onSubmit?.(draft);
      setCommand(failure ? { kind: "failed", detail: failure } : { kind: "accepted", detail: accepted });
    },
  };
}
