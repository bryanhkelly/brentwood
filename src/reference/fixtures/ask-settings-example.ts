import type { AskProviderOption, AskSettingsDraft, AskSettingsPageProps } from "../../index";
import { useStoryCommand } from "./administration-command";

export const askProviders: readonly AskProviderOption[] = [
  { id: "gloo", name: "Gloo", connected: true, model: "example-model-1" },
  { id: "anthropic", name: "Claude", connected: true, model: "example-model-2" },
  { id: "openai", name: "OpenAI", connected: false },
  { id: "gemini", name: "Gemini", connected: false },
];

/** Fictional providers and settings held in local state. */
export function useAskSettingsProps(changes: Partial<AskSettingsPageProps> = {}): AskSettingsPageProps {
  const settings = useStoryCommand<AskSettingsDraft>(
    { provider: "gloo", model: "example-model-1", childDetails: false },
    { required: ["provider", "model"], accepted: "Ask settings saved." },
  );
  return {
    providers: askProviders,
    activeProvider: "gloo",
    settings: {
      ...settings,
      onDraftChange: (next) =>
        settings.onDraftChange(
          next.provider === settings.draft.provider
            ? next
            : { ...next, model: askProviders.find((provider) => provider.id === next.provider)?.model ?? "" },
        ),
    },
    lastChanged: "Last changed by Jordan Lee, Dec 7, 2026",
    ...changes,
  };
}
