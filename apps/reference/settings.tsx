import { InstitutionalSettingsPage } from "@becomuna/brentwood";
import type { PilotState } from "./state";

export function InstitutionalSettings({ state, update }: { state: PilotState; update: (next: PilotState) => void }) {
  return (
    <InstitutionalSettingsPage
      organization="Community Learning Network · reference simulation"
      settings={state.settings}
      onSave={(settings) => update({ ...state, settings })}
    />
  );
}
