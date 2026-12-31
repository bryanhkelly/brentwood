import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { AskSettingsPage, type AskSettingsPageProps } from "../index";
import { askProviders as providers, useAskSettingsProps } from "./fixtures/ask-settings-example";

const meta = {
  title: "07 Product pages/Administration/Ask settings",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example(changes: Partial<AskSettingsPageProps>) {
  return <AskSettingsPage {...useAskSettingsProps(changes)} />;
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
