import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { NotFoundPage } from "../index";

const meta = { title: "07 Product pages/Shared/Not found", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = {
  render: () => <NotFoundPage message="This destination is not available." onReturn={() => {}} />,
};

function WorkspaceRouteExample() {
  const [returned, setReturned] = useState(false);
  return returned ? (
    <p role="status">Returned to the workspace.</p>
  ) : (
    <NotFoundPage
      width="reading"
      title="Page not found"
      subtitle="This route is not part of the current application manifest."
      message="No application content was loaded for this address."
      returnLabel="Return to workspace"
      onReturn={() => setReturned(true)}
    />
  );
}

/** A host's unknown route: its own subtitle and return label in the reading frame. */
export const WorkspaceRoute: Story = {
  render: () => <WorkspaceRouteExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Page not found");
    await expect(canvas.getByText("This route is not part of the current application manifest.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Return to workspace" }));
    await expect(await canvas.findByRole("status")).toHaveTextContent("Returned to the workspace.");
  },
};
