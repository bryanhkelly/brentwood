import { useId, useState } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Surface } from "../ui/layout";
import { Form, useFormValidation } from "./form";
import { PageFrame, PageHeader } from "./page-frame";

export type InstitutionalSettingsPageProps = {
  organization: string;
  settings: { email: string; timezone: string };
  onSave: (settings: { email: string; timezone: string }) => void;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InstitutionalSettingsPage({ organization, settings, onSave }: InstitutionalSettingsPageProps) {
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const id = useId() + "email";
  const email = draft.email.trim();
  const validation = useFormValidation(
    !email
      ? [{ id, label: "Organization contact email", message: "Enter the organization contact email." }]
      : emailPattern.test(email)
        ? []
        : [{ id, label: "Organization contact email", message: "Enter an email address like office@example.org." }],
  );
  const change = (next: typeof draft) => {
    setDraft(next);
    setDirty(true);
    setSaved(false);
  };
  return (
    <PageFrame width="standard">
      <PageHeader title="Organization settings" subtitle={organization} />
      <Surface tone="panel" padding="standard">
        <Form
          label="Organization settings"
          validation={validation}
          dirty={dirty}
          saveState={saved ? { kind: "saved" } : undefined}
          savedLabel="Organization settings saved"
          onSubmit={() => {
            onSave({ ...draft, email });
            setDirty(false);
            setSaved(true);
          }}
          actions={<Button type="submit">Save settings</Button>}
        >
          <Field
            label="Organization contact email"
            required
            description="Learners and staff reply to this address."
            error={validation.error(id)}
          >
            <Input
              id={id}
              type="email"
              autoComplete="email"
              spellCheck={false}
              value={draft.email}
              onChange={(event) => change({ ...draft, email: event.target.value })}
            />
          </Field>
          <Field
            label="Time zone"
            help={{
              title: "Time zone",
              content: "Class times, reminders and calendar files use this time zone unless a site sets its own.",
            }}
          >
            <Select value={draft.timezone} onChange={(event) => change({ ...draft, timezone: event.target.value })}>
              <option value="America/Los_Angeles">Pacific</option>
              <option value="America/Chicago">Central</option>
              <option value="America/New_York">Eastern</option>
            </Select>
          </Field>
        </Form>
      </Surface>
    </PageFrame>
  );
}
