import { useState } from "react";
import { Button, Field, Input, Notice, PageFrame, PageHeader, Select, Stack, Surface } from "@becomuna/brentwood";
import type { PilotState } from "./state";

export function InstitutionalSettings({ state, update }: { state: PilotState; update: (next: PilotState) => void }) {
  const [draft, setDraft] = useState(state.settings);
  const [saved, setSaved] = useState(false);
  return (
    <PageFrame width="reading">
      <PageHeader title="Organization settings" subtitle="Community Learning Network · reference simulation" />
      <Surface tone="panel" padding="standard">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            update({ ...state, settings: draft });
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
            {saved && <Notice tone="success">Organization settings saved locally.</Notice>}
          </Stack>
        </form>
      </Surface>
    </PageFrame>
  );
}
