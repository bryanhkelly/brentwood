import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, Drawer, Panel, SiteProfilePage } from "../index";
import { AnnouncementExample } from "./fixtures/announcement-example";
import { exampleSiteArtwork, examplePortrait } from "./fixtures/example-record-images";

const meta = {
  title: "07 Product pages/Administration/Site profile",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example({
  manage = true,
  initialTab = "overview",
  composeFirst = false,
}: {
  manage?: boolean;
  initialTab?: string;
  composeFirst?: boolean;
}) {
  const [tab, setTab] = useState(initialTab);
  const [opened, setOpened] = useState<string>();
  return (
    <>
      <SiteProfilePage
        state={{
          kind: "ready",
          record: {
            name: "North Learning Center",
            imageSrc: exampleSiteArtwork,
            subtitle: "Central Community Learning · Physical site · Pacific time",
            description:
              "A community learning center providing instructor-led and facilitated learning for youth and adults.",
            status: { label: "Active", tone: "success" },
            summary: [
              { id: "metric-0", label: "Active learners", value: "86", detail: "Example scoped snapshot" },
              { id: "metric-1", label: "Programs", value: "4", detail: "Example scoped snapshot" },
              { id: "metric-2", label: "Learning spaces", value: "6", detail: "Example scoped snapshot" },
            ],
            facts: [
              { label: "Organization", value: "Central Community Learning" },
              { label: "Operation", value: "Community learning" },
              { label: "Timezone", value: "America/Los_Angeles" },
              { label: "Site type", value: "Physical" },
            ],
            programs: {
              rows: [
                {
                  id: "programs-1",
                  name: "Digital skills",
                  audience: "Adults",
                  enrollment: "32",
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Digital skills"),
            },
            spaces: {
              rows: [
                {
                  id: "spaces-1",
                  name: "Room A",
                  kind: "Classroom",
                  capacity: "24",
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Room A"),
            },
            staff: manage
              ? {
                  rows: [
                    {
                      id: "staff-1",
                      name: "Jordan Williams",
                      photoSrc: examplePortrait,
                      role: "Instructor",
                      openAllowed: true,
                    },
                  ],
                  onOpen: () => setOpened("Jordan Williams"),
                }
              : undefined,
            calendar: (
              <Panel title="Calendar">
                <p>Example authorized calendar content.</p>
              </Panel>
            ),
            announcements: <AnnouncementExample manage={manage} composeFirst={composeFirst} />,
            conferences: (
              <Panel title="Teacher conferences">
                <p>Example authorized teacher conferences content.</p>
              </Panel>
            ),
            management: manage ? (
              <Panel title="Site management">
                <p>Example authorized site management content.</p>
              </Panel>
            ) : undefined,
          },
        }}
        selectedTab={tab}
        onTabChange={setTab}
        actions={manage && <Button onClick={() => setOpened("Manage site")}>Manage site</Button>}
        overviewContent={
          <Panel title="Explore programs">
            <Button variant="outline" onClick={() => setTab("programs")}>
              View programs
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
    await expect(canvas.getByRole("main")).toHaveAccessibleName("North Learning Center");
    const spaces = within(canvas.getByRole("region", { name: "Learning spaces" }));
    await expect(spaces.getByRole("heading", { name: "Room A" })).toBeVisible();
    await expect(spaces.getByText("24", { exact: true })).toBeVisible();
    await expect(canvas.getByRole("region", { name: "Site team" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "View programs" }));
    await userEvent.click(canvas.getByRole("button", { name: "Digital skills" }));
    await expect(canvas.getByRole("dialog", { name: "Digital skills" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
  },
};
export const VisualReview: Story = { render: () => <Example /> };
export const ReadOnly: Story = {
  render: () => <Example manage={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Manage site" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("tab", { name: "Site management" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("region", { name: "Site team" })).not.toBeInTheDocument();
  },
};
export const Restricted: Story = {
  render: () => (
    <SiteProfilePage
      state={{ kind: "restricted", message: "This record is unavailable in your workspace." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
export const Loading: Story = {
  render: () => <SiteProfilePage state={{ kind: "loading" }} selectedTab="overview" onTabChange={() => undefined} />,
};
export const Error: Story = {
  render: () => (
    <SiteProfilePage
      state={{ kind: "error", message: "This record could not be loaded." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};

export const AnnouncementsVisualReview: Story = { render: () => <Example initialTab="announcements" /> };
export const AnnouncementCompose: Story = { render: () => <Example initialTab="announcements" composeFirst /> };
