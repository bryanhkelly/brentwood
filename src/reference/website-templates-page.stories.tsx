import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { useState } from "react";
import { WebsiteTemplatesPage, type QueryViewState, type WebsiteTemplate } from "../index";

const meta = {
  title: "07 Product pages/Administration/Website templates",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const templates: WebsiteTemplate[] = [
  { id: "t1", name: "Community school", code: "community-school", versionId: "v2026.11.2" },
  { id: "t2", name: "Learning center", code: "learning-center", versionId: "v2026.10.0" },
  { id: "t3", name: "Summer camp", code: "summer-camp", versionId: "v2026.06.4" },
];

export const Available: Story = {
  render: () => <WebsiteTemplatesPage templates={{ kind: "ready" }} items={templates} />,
};

export const Empty: Story = {
  render: () => <WebsiteTemplatesPage templates={{ kind: "ready" }} items={[]} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No available templates")).toBeVisible();
  },
};

function RetryExample() {
  const [state, setState] = useState<QueryViewState>({ kind: "error", message: "Templates could not be loaded." });
  return (
    <WebsiteTemplatesPage
      templates={state}
      items={state.kind === "ready" ? templates : []}
      onRetry={() => setState({ kind: "ready" })}
    />
  );
}

export const ErrorThenRetry: Story = {
  render: () => <RetryExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Templates could not be loaded.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Retry/ }));
    await expect(canvas.getByRole("heading", { name: "Community school" })).toBeVisible();
  },
};

export const Loading: Story = {
  render: () => <WebsiteTemplatesPage templates={{ kind: "loading", message: "Loading templates." }} items={[]} />,
};
