import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { AskSettingsPage, type AskProviderOption, type AskSettingsDraft, type AskSettingsPageProps } from "../index";
import { useStoryCommand } from "./fixtures/administration-command";

const meta = {
  title: "07 Product pages/Administration/Ask settings",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const providers: readonly AskProviderOption[] = [
  { id: "gloo", name: "Gloo", connected: true, model: "example-model-1" },
  { id: "anthropic", name: "Claude", connected: true, model: "example-model-2" },
  { id: "openai", name: "OpenAI", connected: false },
  { id: "gemini", name: "Gemini", connected: false },
];

function Example(props: Partial<AskSettingsPageProps>) {
  const settings = useStoryCommand<AskSettingsDraft>(
    { provider: "gloo", model: "example-model-1", childDetails: true },
    { required: ["provider", "model"], accepted: "Ask settings saved." },
  );
  return (
    <AskSettingsPage
      providers={providers}
      activeProvider="gloo"
      settings={{
        ...settings,
        onDraftChange: (next) =>
          settings.onDraftChange(
            next.provider === settings.draft.provider
              ? next
              : { ...next, model: providers.find((provider) => provider.id === next.provider)?.model ?? "" },
          ),
      }}
      lastChanged="Last changed by Jordan Lee, Dec 7, 2026"
      {...props}
    />
  );
}

export const ChangeProvider: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const provider = canvas.getByRole("combobox", { name: /^AI provider/ });
    await expect(within(provider).queryByRole("option", { name: "OpenAI" })).not.toBeInTheDocument();
    await userEvent.selectOptions(provider, "anthropic");
    await expect(canvas.getByRole("textbox", { name: /^Model/ })).toHaveValue("example-model-2");
    await userEvent.click(canvas.getByRole("checkbox", { name: /children's details/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Save settings" }));
    await expect(canvas.getByText("Ask settings saved.")).toBeVisible();
  },
};
export const Overview: Story = { render: () => <Example /> };
export const ProviderDisconnected: Story = {
  render: () => (
    <Example providers={providers.map((row) => (row.id === "gloo" ? { ...row, connected: false } : row))} />
  ),
};
export const Loading: Story = { render: () => <Example loading /> };
export const LoadFailed: Story = {
  render: () => <Example loadFailure={{ message: "Ask settings did not load.", onRetry: () => undefined }} />,
};
export const Unavailable: Story = { render: () => <Example available={false} /> };
