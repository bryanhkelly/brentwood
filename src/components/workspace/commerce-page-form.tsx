import type { ComponentProps, FormEvent, ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Select } from "../ui/select";
import { UnsavedChangesNotice } from "../ui/unsaved-changes";
import { ActionFooter } from "./action-footer";
import { PageCommandNotice, type PageCommandState } from "./page-command";

/** Internal form frame for the commerce product pages. Not a public export. */
export function CommercePageForm({
  submitLabel,
  destructive = false,
  command,
  dirty = false,
  nextActions,
  onSubmit,
  children,
}: {
  submitLabel: string;
  destructive?: boolean;
  command: PageCommandState;
  /** Unsent or failed edits the person would lose by leaving. */
  dirty?: boolean;
  /** Where people usually go after the command is accepted. */
  nextActions?: readonly { href: string; label: string }[];
  onSubmit: () => void;
  children: ReactNode;
}) {
  const pending = command.kind === "pending";
  return (
    <form
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        if (!pending) onSubmit();
      }}
    >
      <Stack>
        <Grid columns={2}>{children}</Grid>
        {dirty && !pending && <UnsavedChangesNotice />}
        <PageCommandNotice state={command} />
        {command.kind === "accepted" && nextActions?.length ? (
          <nav aria-label="Next steps">
            <Inline>
              {nextActions.map((action) => (
                <Link key={action.href} href={action.href}>
                  {action.label}
                </Link>
              ))}
            </Inline>
          </nav>
        ) : null}
        <ActionFooter layout="form">
          <Button type="submit" variant={destructive ? "destructive" : "default"} disabled={pending} loading={pending}>
            {pending ? "Saving..." : submitLabel}
          </Button>
        </ActionFooter>
      </Stack>
    </form>
  );
}

/** A select with the shared "Select an option" placeholder. Not a public export. */
export function CommerceOptionSelect({
  options,
  onValueChange,
  ...props
}: Omit<ComponentProps<"select">, "onChange" | "value"> & {
  value: string;
  options: readonly { value: string; label: string }[];
  onValueChange: (value: string) => void;
}) {
  return (
    <Select {...props} onChange={(event) => onValueChange(event.target.value)}>
      <option value="">Select an option</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Select>
  );
}
