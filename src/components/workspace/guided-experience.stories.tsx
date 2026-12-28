import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../ui/button";
import { Stack } from "../ui/layout";
import { GuidedExperience, initialGuidedExperienceState } from "./guided-experience";
import { OnboardingChecklist } from "./guidance-patterns";
import { ProductShell } from "./product-shell";

const meta = {
  id: "workspace-guided-experience",
  title: "05 Interaction patterns/Guidance & learning",
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example({ off = false }: { off?: boolean }) {
  const [state, setState] = useState(initialGuidedExperienceState);
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  const [published, setPublished] = useState(false);
  return (
    <ProductShell
      groups={[]}
      navigationMode="none"
      supportPanelRef={setTarget}
      actions={
        <GuidedExperience
          guide={{
            id: "publish",
            version: 1,
            title: "Publish an example",
            steps: [
              { title: "Welcome", description: "Discover your workspace." },
              {
                title: "Publish",
                description: "Publish the example in the workspace.",
                anchorId: "demo.publish",
                completed: published,
              },
            ],
          }}
          announcement={{ id: "new", title: "New learning tools", description: "Try the updated learning experience." }}
          state={state}
          onChange={setState}
          level={off ? "Off" : "Standard"}
          panelTarget={target}
          suggest
        />
      }
    >
      <Stack gap="relaxed">
        <Button guidanceId="demo.publish" onClick={() => setPublished(true)}>
          Publish example
        </Button>
        <p>{published ? "Example published" : "Example not published"}</p>
      </Stack>
    </ProductShell>
  );
}

export const DockedGuidance: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const help = await canvas.findByRole("button", { name: "Help & learning" }, { timeout: 10000 });
    await userEvent.click(help);
    const panel = within(await canvas.findByRole("complementary", { name: "Help & learning" }));
    // One owner for full-canvas height: the viewport below the measured product header.
    const shell = canvasElement.querySelector<HTMLElement>("[data-product-shell]")!;
    const header = shell.querySelector<HTMLElement>('header[aria-label="Product top bar"]')!;
    const dock = shell.querySelector<HTMLElement>("[data-support-panel-size]")!;
    // Match the CSS dynamic viewport unit, not window.innerHeight (which can
    // include scrollbar space in WebKit). The probes must not affect layout.
    const measure = (height: string) => {
      const element = document.createElement("div");
      Object.assign(element.style, {
        position: "fixed",
        visibility: "hidden",
        pointerEvents: "none",
        width: "0",
        height,
      });
      shell.append(element);
      return element;
    };
    const viewportProbe = measure("100dvh");
    const availableProbe = measure("var(--workspace-available-height)");
    try {
      // Header height is maintained by ResizeObserver, so await the real
      // measured contract rather than sampling before its delivery.
      await waitFor(async () => {
        await expect(Math.round(availableProbe.getBoundingClientRect().height)).toBe(
          Math.round(viewportProbe.getBoundingClientRect().height - header.getBoundingClientRect().height),
        );
        if (window.matchMedia("(min-width: 80rem)").matches)
          await expect(getComputedStyle(dock).maxHeight).toBe(getComputedStyle(availableProbe).height);
      });
    } finally {
      availableProbe.remove();
      viewportProbe.remove();
    }
    await userEvent.type(panel.getByRole("searchbox", { name: "Search help" }), "publish");
    await expect(panel.getByRole("heading", { name: "Search results" })).toBeVisible();
    await userEvent.clear(panel.getByRole("searchbox", { name: "Search help" }));
    await userEvent.click(panel.getByRole("button", { name: "Start tour" }));
    await expect(panel.getByText("Step 1 of 2")).toBeVisible();
    await userEvent.click(panel.getByRole("button", { name: "Next" }));
    await expect(panel.getByText("Step 2 of 2")).toBeVisible();
    await expect(panel.getByRole("button", { name: "Finish" })).toBeDisabled();
    await userEvent.click(panel.getByRole("button", { name: "Show me" }));
    await expect(await canvas.findByRole("dialog", { name: "Find this feature" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvas.getByRole("button", { name: "Publish example" }));
    await expect(canvas.getByText("Example published")).toBeVisible();
    await expect(panel.getByRole("button", { name: "Finish" })).toBeEnabled();
    await userEvent.click(panel.getByRole("button", { name: "Finish" }));
    await expect(panel.getByText("Completed · 2 steps")).toBeVisible();
    await userEvent.click(panel.getByRole("button", { name: "Close help" }));
    await expect(help).toHaveFocus();
  },
};

export const ManualHelpWhenOff: Story = {
  render: () => <Example off />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Help & learning" }, { timeout: 10000 }));
    const panel = within(await canvas.findByRole("complementary", { name: "Help & learning" }));
    await userEvent.click(panel.getByRole("button", { name: "Guidance preferences" }));
    await expect(panel.getByRole("switch", { name: "Suggest training tours" })).not.toBeChecked();
    await userEvent.click(panel.getByRole("button", { name: "All help" }));
    await userEvent.click(panel.getByRole("button", { name: "Start tour" }));
    await expect(panel.getByText("Step 1 of 2")).toBeVisible();
  },
};

export const Checklist: Story = {
  render: () => (
    <OnboardingChecklist
      guide={{
        id: "launch",
        version: 1,
        title: "Launch your learning center",
        steps: [
          { title: "Establish your site", description: "Save the site.", completed: true },
          { title: "Publish your website", description: "Approve and publish the website.", completed: false },
          { title: "Open registration", description: "Open enrollment.", completed: false },
        ],
      }}
      onOpen={() => {}}
    />
  ),
};
