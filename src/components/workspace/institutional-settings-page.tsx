import { useState } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Stack, Surface } from "../ui/layout";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";

export type InstitutionalSettingsPageProps = {
  organization: string;
  settings: { email: string; timezone: string };
  onSave: (settings: { email: string; timezone: string }) => void;
};

export function InstitutionalSettingsPage({ organization, settings, onSave }: InstitutionalSettingsPageProps) {
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);
  return (
    <PageFrame width="reading">
      <PageHeader title="Organization settings" subtitle={organization} />
      <Surface tone="panel" padding="standard">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSave(draft);
            setSaved(true);
          }}
        >
          <Stack gap="relaxed">
            <Field label="Organization contact email" required>
              <Input
                type="email"
                required
                value={draft.email}
                onChange={(event) => {
                  setDraft({ ...draft, email: event.target.value });
                  setSaved(false);
                }}
              />
            </Field>
            <Field label="Time zone">
              <Select
                value={draft.timezone}
                onChange={(event) => {
                  setDraft({ ...draft, timezone: event.target.value });
                  setSaved(false);
                }}
              >
                <option value="America/Los_Angeles">Pacific</option>
                <option value="America/Chicago">Central</option>
                <option value="America/New_York">Eastern</option>
              </Select>
            </Field>
            <Button type="submit">Save settings</Button>
            {saved && <Notice tone="success">Organization settings saved.</Notice>}
          </Stack>
        </form>
      </Surface>
    </PageFrame>
  );
}
