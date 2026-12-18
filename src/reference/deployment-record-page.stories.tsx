import { useState } from "react";
import { exampleClassArtwork } from "./fixtures/example-record-images";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Drawer, DeploymentRecordPage } from "../index";

const meta = {
  title: "07 Product pages/Administration/Deployment record",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [tab, setTab] = useState("overview");
  const [opened, setOpened] = useState<string>();
  return (
    <>
      <DeploymentRecordPage
        state={{
          kind: "ready",
          record: {
            name: "Winter digital skills",
            imageSrc: exampleClassArtwork,
            subtitle: "Central operation · Digital skills v2",
            status: { label: "Active", tone: "info" },
            facts: [
              { label: "Program", value: "AI & Digital Skills" },
              { label: "Offering version", value: "Version 2" },
              { label: "Operation", value: "Central operation" },
              { label: "Participation", value: "Noncredit" },
              { label: "Timezone", value: "Pacific time" },
              { label: "Start date", value: "Dec 7" },
            ],
            classes: {
              rows: [
                {
                  id: "classes-1",
                  name: "AI & Digital Skills",
                  delivery: "Facilitated",
                  capacity: "20",
                  sessions: "4",
                  status: { label: "Scheduled", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("AI & Digital Skills"),
            },
          },
        }}
        selectedTab={tab}
        onTabChange={setTab}
      />
      <Drawer title={opened ?? "Details"} open={!!opened} onClose={() => setOpened(undefined)}>
        <p>Authorized record preview.</p>
      </Drawer>
    </>
  );
}
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Winter digital skills");
    await userEvent.click(canvas.getByRole("tab", { name: "Classes" }));
    await userEvent.click(canvas.getByRole("button", { name: "AI & Digital Skills" }));
    await expect(canvas.getByRole("dialog", { name: "AI & Digital Skills" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "AI & Digital Skills" })).toHaveFocus();
  },
};
export const VisualReview: Story = { render: () => <Example /> };
export const Restricted: Story = {
  render: () => (
    <DeploymentRecordPage
      state={{ kind: "restricted", message: "This record is not available in your current workspace." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
export const Loading: Story = {
  render: () => (
    <DeploymentRecordPage state={{ kind: "loading" }} selectedTab="overview" onTabChange={() => undefined} />
  ),
};
export const Error: Story = {
  render: () => (
    <DeploymentRecordPage
      state={{ kind: "error", message: "The record could not be loaded." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};

/** A deployment without classes: the host's caption, description and empty-state action. */
export const NoClasses: Story = {
  render: () => (
    <DeploymentRecordPage
      state={{
        kind: "ready",
        record: {
          name: "Spring cohort",
          subtitle: "dep-spring",
          status: { label: "active", tone: "neutral" },
          facts: [{ label: "Timezone", value: "America/Los_Angeles" }],
          classes: {
            rows: [],
            description:
              "Classes projected from this deployment. The offering version does not itself authorize local operation.",
            caption: "Classes in this deployment.",
            empty: {
              title: "No Classes deployed",
              description: "Create a class once the deployment, curriculum and schedule are ready.",
              action: { label: "Create class", href: "#classes?deployment=dep-spring" },
            },
          },
        },
      }}
      selectedTab="classes"
      onTabChange={() => undefined}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No Classes deployed")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Create class" })).toHaveAttribute(
      "href",
      "#classes?deployment=dep-spring",
    );
  },
};

export const LoadingMessage: Story = {
  render: () => (
    <DeploymentRecordPage
      state={{ kind: "loading", message: "Loading deployment..." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
