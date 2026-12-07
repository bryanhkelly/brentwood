import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../ui/button";
import { Stack } from "../ui/layout";
import { GuidedExperience, initialGuidedExperienceState } from "./guided-experience";

const meta = {
  id: "workspace-guided-experience",
  title: "05 Interaction patterns/Guided experience",
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [state, setState] = useState(initialGuidedExperienceState);
  const [work, setWork] = useState(0);
  return (
    <Stack>
      <Button onClick={() => setWork((value) => value + 1)}>Continue working</Button>
      <p>Workspace actions: {work}</p>
      <GuidedExperience
        guide={{
          id: "welcome",
          version: 1,
          title: "Explore your workspace",
          steps: [
            { title: "Welcome", description: "Discover the workspace." },
            { title: "Learning", description: "Find your classes." },
          ],
        }}
        announcement={{ id: "new", title: "New learning tools", description: "Try the updated learning experience." }}
        state={state}
        onChange={setState}
        suggest
      />
    </Stack>
  );
}

export const DismissReplayAndPreferences: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const help = await canvas.findByRole("button", { name: "Help & learning" });
    await userEvent.click(await canvas.findByRole("button", { name: "Take a tour" }));
    let dialog = within(await canvas.findByRole("dialog"));
    await expect(dialog.getByText("Step 1 of 2")).toBeVisible();
    await userEvent.click(dialog.getByRole("button", { name: "Next" }));
    await expect(dialog.getByText("Step 2 of 2")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).not.toBeInTheDocument());
    await userEvent.click(canvas.getByRole("button", { name: "Resume tour" }));
    dialog = within(await canvas.findByRole("dialog"));
    await expect(dialog.getByText("Step 2 of 2")).toBeVisible();
    await userEvent.click(dialog.getByRole("button", { name: "Dismiss tour" }));
    await expect(canvas.queryByRole("button", { name: "Take a tour" })).not.toBeInTheDocument();
    await waitFor(() => expect(help).toHaveAttribute("aria-expanded", "false"));
    await userEvent.click(help);
    dialog = within(await canvas.findByRole("dialog"));
    await userEvent.click(dialog.getByRole("button", { name: "Turn off all suggestions" }));
    await expect(dialog.getByRole("switch", { name: "Suggest training tours" })).not.toBeChecked();
    await expect(dialog.getByRole("switch", { name: "Suggest new feature updates" })).not.toBeChecked();
    await userEvent.click(dialog.getByRole("button", { name: "Replay tour" }));
    await expect(dialog.getByText("Step 1 of 2")).toBeVisible();
    await userEvent.click(dialog.getByRole("button", { name: "Next" }));
    await userEvent.click(dialog.getByRole("button", { name: "Finish" }));
    await waitFor(() => expect(help).toHaveFocus());
    await waitFor(() => expect(help).toHaveAttribute("aria-expanded", "false"));
    await expect(canvas.queryByRole("button", { name: "What's new" })).not.toBeInTheDocument();
    await userEvent.click(help);
    dialog = within(await canvas.findByRole("dialog"));
    await expect(dialog.getByText("Completed · 2 steps")).toBeVisible();
    await userEvent.click(dialog.getByRole("button", { name: "Read update" }));
    await expect(dialog.getByText("New learning tools")).toBeVisible();
    await userEvent.click(dialog.getByRole("button", { name: "Mark as read" }));
    await waitFor(() => expect(help).toHaveFocus());
  },
};

export const NonmodalWorkspace: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const help = await canvas.findByRole("button", { name: "Help & learning" });
    await userEvent.click(help);
    const panel = await canvas.findByRole("dialog", { name: "Help & learning" });
    await expect(panel).not.toHaveAttribute("aria-modal", "true");
    await expect(panel).toHaveAttribute("popover", "auto");
    await expect(canvasElement.ownerDocument.querySelector("dialog:modal")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Continue working" }));
    await expect(canvas.getByText("Workspace actions: 1")).toBeVisible();
    await waitFor(() => expect(canvas.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

function EvidenceExample() {
  const [state, setState] = useState(initialGuidedExperienceState);
  const [completed, setCompleted] = useState(false);
  return (
    <Stack>
      <Button guidanceId="demo.publish" onClick={() => setCompleted(true)}>
        Publish example
      </Button>
      <GuidedExperience
        guide={{
          id: "publish",
          version: 1,
          title: "Publish an example",
          steps: [
            {
              title: "Publish",
              description: "Publish the example in the workspace.",
              anchorId: "demo.publish",
              completed,
            },
          ],
        }}
        state={state}
        onChange={setState}
        level="Off"
        suggest
      />
    </Stack>
  );
}

export const EvidenceAndManualHelp: Story = {
  render: () => <EvidenceExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const help = await canvas.findByRole("button", { name: "Help & learning" });
    await expect(canvas.queryByRole("button", { name: "Take a tour" })).not.toBeInTheDocument();
    await userEvent.click(help);
    await userEvent.click(within(await canvas.findByRole("dialog")).getByRole("button", { name: "Start tour" }));
    await expect(within(await canvas.findByRole("dialog")).getByRole("button", { name: "Finish" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Publish example" }));
    await waitFor(() => expect(canvas.queryByRole("dialog")).not.toBeInTheDocument());
    await userEvent.click(help);
    await userEvent.click(within(await canvas.findByRole("dialog")).getByRole("button", { name: "Start tour" }));
    await expect(within(await canvas.findByRole("dialog")).getByRole("button", { name: "Finish" })).toBeEnabled();
  },
};
