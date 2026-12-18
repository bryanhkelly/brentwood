import { useState } from "react";
import type { CommandFormState, PageCommandState, RecordFact } from "../../index";

type Errors<D> = Partial<Record<keyof D & string, string>>;

/**
 * Story-local command form state: required fields are validated, a confirmation checkbox must be
 * checked, and an accepted command reports `accept`'s detail and receipt. No request is made.
 */
export function useExampleCommand<D extends Record<string, string | boolean>>({
  initial,
  required = [],
  confirm,
  accept,
}: {
  initial: D;
  required?: readonly (keyof D & string)[];
  /** The confirmation field and the message when it is not checked. */
  confirm?: { key: keyof D & string; message: string };
  accept: (draft: D) => { detail: string; receipt?: readonly RecordFact[] };
}): CommandFormState<D> & { reset: (draft: D) => void } {
  const [draft, setDraft] = useState(initial);
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const [receipt, setReceipt] = useState<readonly RecordFact[]>();
  const errors: Errors<D> = {};
  for (const key of required) if (draft[key] === "") errors[key] = "This field is required.";
  return {
    draft,
    onDraftChange: (next) => {
      setDraft(next);
      setCommand({ kind: "idle" });
    },
    errors,
    dirty: command.kind !== "accepted" && JSON.stringify(draft) !== JSON.stringify(initial),
    command,
    receipt: command.kind === "accepted" ? receipt : undefined,
    onSubmit: () => {
      if (confirm && draft[confirm.key] !== true) {
        setCommand({ kind: "failed", detail: "Changes were not saved. " + confirm.message });
        return;
      }
      const result = accept(draft);
      setReceipt(result.receipt);
      setCommand({ kind: "accepted", detail: result.detail });
    },
    reset: (next) => {
      setDraft(next);
      setCommand({ kind: "idle" });
    },
  };
}
