import { useEffect, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Stack } from "../ui/layout";
import { Form, useFormValidation } from "./form";
import type { RecordChoice } from "./record-choice";
import { PageCommandNotice, type PageCommandState } from "./page-command";

/**
 * One caller-owned command form on an administration page: the draft, the messages the caller's rules
 * produced for it, whether it holds unsaved edits, and the command lifecycle.
 */
export type AdministrationFormState<D> = {
  draft: D;
  onDraftChange: (draft: D) => void;
  /** Messages from the caller's validation, keyed by draft field. Shown after a submission attempt. */
  errors?: Partial<Record<keyof D & string, string>>;
  /** Field messages returned with a failed command. Shown on their fields; they never block a retry. */
  serverErrors?: Partial<Record<keyof D & string, string>>;
  /** The records each choice field offers. A field with no choices says so; it never asks for a typed ID. */
  choices?: Partial<Record<keyof D & string, readonly RecordChoice[]>>;
  /** Edits that have not been accepted yet. */
  dirty?: boolean;
  command: PageCommandState;
  /** Called only when `errors` is empty. */
  onSubmit: () => void;
};

export type AdministrationFormField = { key: string; label: string; id: string };

/** Shared anatomy for the administration batch's command forms. Not a public export. */
export function AdministrationCommandForm({
  label,
  state,
  fields,
  submitLabel,
  destructive = false,
  result,
  children,
}: {
  label: string;
  state: Pick<AdministrationFormState<unknown>, "dirty" | "command" | "onSubmit"> & {
    errors?: Partial<Record<string, string>>;
    serverErrors?: Partial<Record<string, string>>;
  };
  fields: readonly AdministrationFormField[];
  submitLabel: string;
  destructive?: boolean;
  /** Extra confirmation shown with an accepted command. */
  result?: ReactNode;
  children: (error: (key: string) => string | undefined) => ReactNode;
}) {
  const validation = useFormValidation(
    fields.flatMap((field) => {
      const message = state.errors?.[field.key];
      return message ? [{ id: field.id, label: field.label, message }] : [];
    }),
  );
  const pending = state.command.kind === "pending";
  const accepted = state.command.kind === "accepted";
  const { reset } = validation;
  useEffect(() => {
    if (accepted) reset();
    // Only an accepted command clears shown messages.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accepted]);
  return (
    <Form
      label={label}
      validation={validation}
      dirty={Boolean(state.dirty) && !pending}
      saveState={pending ? { kind: "saving" } : undefined}
      onSubmit={state.onSubmit}
      actions={
        <Button type="submit" variant={destructive ? "destructive" : "default"} loading={pending}>
          {pending ? "Saving..." : submitLabel}
        </Button>
      }
    >
      <Stack>
        <Grid columns={2}>
          {children((key) => {
            const field = fields.find((item) => item.key === key);
            if (!field) return undefined;
            return (
              validation.error(field.id) ??
              (state.command.kind === "failed" ? state.serverErrors?.[field.key] : undefined)
            );
          })}
        </Grid>
        <PageCommandNotice state={state.command} />
        {accepted && result}
      </Stack>
    </Form>
  );
}
