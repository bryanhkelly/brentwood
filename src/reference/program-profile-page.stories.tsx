import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, Drawer, Panel, ProgramProfilePage } from "../index";
import { exampleClassArtwork, examplePortrait } from "./fixtures/example-record-images";

const meta = {
  title: "07 Product pages/Administration/Program profile",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example({ manage = true }: { manage?: boolean }) {
  const [tab, setTab] = useState("overview");
  const [opened, setOpened] = useState<string>();
  return (
    <>
      <ProgramProfilePage
        state={{
          kind: "ready",
          record: {
            name: "Community Digital Skills",
            imageSrc: exampleClassArtwork,
            subtitle: "Central Community Learning · Adult education",
            description:
              "Practical digital literacy and AI learning through instructor-led workshops and guided activities.",
            status: { label: "Active", tone: "success" },
            summary: [
              { id: "metric-0", label: "Offering versions", value: "3", detail: "Example scoped snapshot" },
              { id: "metric-1", label: "Active deployments", value: "2", detail: "Example scoped snapshot" },
              { id: "metric-2", label: "Active Classes", value: "5", detail: "Example scoped snapshot" },
            ],
            facts: [
              { label: "Publisher", value: "Central Community Learning" },
              { label: "Audience", value: "Adults and community learners" },
              { label: "Participation", value: "Noncredit" },
              { label: "Delivery", value: "Blended" },
            ],
            offerings: {
              rows: [
                {
                  id: "offerings-1",
                  name: "AI & Digital Skills",
                  version: "Version 2",
                  participation: "Noncredit",
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("AI & Digital Skills"),
            },
            deployments: {
              rows: [
                {
                  id: "deployments-1",
                  name: "Winter digital skills",
                  operation: "Central operation",
                  version: "Version 2",
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Winter digital skills"),
            },
            faculty: manage
              ? {
                  rows: [
                    {
                      id: "faculty-1",
                      name: "Jordan Williams",
                      photoSrc: examplePortrait,
                      role: "Lead instructor",
                      openAllowed: true,
                    },
                  ],
                  onOpen: () => setOpened("Jordan Williams"),
                }
              : undefined,
            outcomes: (
              <Panel title="Outcomes">
                <p>Example authorized outcomes content.</p>
              </Panel>
            ),
            versionImpact: manage ? (
              <Panel title="Version impact">
                <p>Example authorized version impact content.</p>
              </Panel>
            ) : undefined,
          },
        }}
        selectedTab={tab}
        onTabChange={setTab}
        actions={manage && <Button onClick={() => setOpened("Manage program")}>Manage program</Button>}
        overviewContent={
          <Panel title="Explore offerings">
            <Button variant="outline" onClick={() => setTab("offerings")}>
              View offerings
            </Button>
          </Panel>
        }
      />
      <Drawer title={opened ?? "Details"} open={!!opened} onClose={() => setOpened(undefined)}>
        <p>Fictional record preview. No command is persisted.</p>
      </Drawer>
    </>
  );
}

export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Community Digital Skills");
    await userEvent.click(canvas.getByRole("button", { name: "View offerings" }));
    await userEvent.click(canvas.getByRole("button", { name: "AI & Digital Skills" }));
    await expect(canvas.getByRole("dialog", { name: "AI & Digital Skills" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
  },
};
export const VisualReview: Story = { render: () => <Example /> };
export const ReadOnly: Story = {
  render: () => <Example manage={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Manage program" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("tab", { name: "Version impact" })).not.toBeInTheDocument();
  },
};
export const Restricted: Story = {
  render: () => (
    <ProgramProfilePage
      state={{ kind: "restricted", message: "This record is unavailable in your workspace." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
export const Loading: Story = {
  render: () => <ProgramProfilePage state={{ kind: "loading" }} selectedTab="overview" onTabChange={() => undefined} />,
};
export const Error: Story = {
  render: () => (
    <ProgramProfilePage
      state={{ kind: "error", message: "This record could not be loaded." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
