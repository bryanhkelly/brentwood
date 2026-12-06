import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, Drawer, Panel, CourseProfilePage } from "../index";
import { exampleClassArtwork } from "./fixtures/example-record-images";

const meta = {
  title: "07 Product pages/Administration/Course profile",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example({ manage = true }: { manage?: boolean }) {
  const [tab, setTab] = useState("overview");
  const [opened, setOpened] = useState<string>();
  return (
    <>
      <CourseProfilePage
        state={{
          kind: "ready",
          record: {
            name: "Practical Digital Skills",
            imageSrc: exampleClassArtwork,
            subtitle: "DS-101 · Digital literacy · Publisher curriculum",
            description:
              "Develop confidence with digital tools, evaluate online information and practice responsible AI use.",
            status: { label: "Published", tone: "success" },
            summary: [
              { id: "metric-0", label: "Units", value: "4", detail: "Example scoped snapshot" },
              { id: "metric-1", label: "Learning activities", value: "16", detail: "Example scoped snapshot" },
              { id: "metric-2", label: "Published version", value: "2", detail: "Example scoped snapshot" },
            ],
            facts: [
              { label: "Course code", value: "DS-101" },
              { label: "Subject", value: "Digital literacy" },
              { label: "Publisher", value: "Central Community Learning" },
              { label: "Version", value: "Version 2" },
            ],
            units: {
              rows: [
                {
                  id: "units-1",
                  name: "Evaluating information",
                  lessons: "2",
                  activities: "4",
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Evaluating information"),
            },
            versions: {
              rows: [
                {
                  id: "versions-1",
                  name: "Digital skills v2",
                  revision: "2",
                  review: "Approved",
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Digital skills v2"),
            },
            adoptions: {
              rows: [
                {
                  id: "adoptions-1",
                  name: "AI & Digital Skills",
                  pinned: "Version 2",
                  adoption: "Adopted",
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("AI & Digital Skills"),
            },
            objectives: (
              <Panel title="Objectives">
                <p>Example authorized objectives content.</p>
              </Panel>
            ),
            assets: (
              <Panel title="Resources and rights">
                <p>Example authorized resources and rights content.</p>
              </Panel>
            ),
            reviews: manage ? (
              <Panel title="Reviews and publication">
                <p>Example authorized reviews and publication content.</p>
              </Panel>
            ) : undefined,
          },
        }}
        selectedTab={tab}
        onTabChange={setTab}
        actions={manage && <Button onClick={() => setOpened("Manage course")}>Manage course</Button>}
        overviewContent={
          <Panel title="Explore curriculum">
            <Button variant="outline" onClick={() => setTab("units")}>
              View curriculum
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
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Practical Digital Skills");
    await userEvent.click(canvas.getByRole("button", { name: "View curriculum" }));
    await userEvent.click(canvas.getByRole("button", { name: "Evaluating information" }));
    await expect(canvas.getByRole("dialog", { name: "Evaluating information" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
  },
};
export const VisualReview: Story = { render: () => <Example /> };
export const ReadOnly: Story = {
  render: () => <Example manage={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Manage course" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("tab", { name: "Reviews and publication" })).not.toBeInTheDocument();
  },
};
export const Restricted: Story = {
  render: () => (
    <CourseProfilePage
      state={{ kind: "restricted", message: "This record is unavailable in your workspace." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
export const Loading: Story = {
  render: () => <CourseProfilePage state={{ kind: "loading" }} selectedTab="overview" onTabChange={() => undefined} />,
};
export const Error: Story = {
  render: () => (
    <CourseProfilePage
      state={{ kind: "error", message: "This record could not be loaded." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
