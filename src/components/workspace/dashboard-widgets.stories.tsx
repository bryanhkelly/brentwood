import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { DashboardProgress, DashboardPreviewList } from "./dashboard-widgets";
import { EditorialFeature as EditorialFeatureComponent } from "./editorial-feature";
import { AgendaList } from "./schedule-week";
import { DashboardPanel } from "./dashboard-layout";
import { StatusBadge } from "./workspace-panel";

const meta = {
  id: "v6-1-templates-dashboard-widgets",
  title: "04 Composites/Experimental dashboard widgets",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const StudentDashboardWidgets: Story = {
  render: () => (
    <div className="grid gap-4 bg-background p-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="space-y-4">
        <DashboardPanel title="Continue Learning">
          <h3 className="font-semibold">Algebra II</h3>
          <p className="mt-1 text-xs text-muted-foreground">Linear equations and functions · Illustrative course</p>
          <DashboardProgress label="Course progress" value={4} max={8} description="Lesson 4 of 8" className="mt-4" />
        </DashboardPanel>
        <DashboardPanel title="Upcoming assignments">
          <DashboardPreviewList
            items={[
              {
                id: "english",
                title: "English essay draft",
                description: "English · Due today",
                href: "#english",
                status: <StatusBadge tone="attention">Due today</StatusBadge>,
              },
              {
                id: "science",
                title: "Science lab",
                description: "Science · Due Friday",
                href: "#science",
                status: <StatusBadge>In progress</StatusBadge>,
              },
            ]}
          />
        </DashboardPanel>
        <DashboardPanel title="School life">
          <EditorialFeatureComponent
            autoAdvance
            items={[
              {
                id: "chapel",
                title: "Chapel & spiritual life",
                subtitle: "Community and encouragement",
                href: "#chapel",
              },
              { id: "arts", title: "Spring arts showcase", subtitle: "Creative opportunities", href: "#arts" },
              { id: "service", title: "Serve together", subtitle: "Make a difference", href: "#service" },
            ]}
          />
        </DashboardPanel>
      </div>
      <div className="space-y-4">
        <DashboardPanel title="Upcoming classes">
          <AgendaList
            entries={[
              { id: "a", date: "2026-12-07", timeLabel: "8:00 AM", title: "Chapel", description: "Sanctuary" },
              {
                id: "b",
                date: "2026-12-07",
                timeLabel: "9:00 AM",
                title: "English",
                description: "Room 102",
                recordHref: "#english",
              },
              {
                id: "c",
                date: "2026-12-07",
                timeLabel: "10:30 AM",
                title: "Mathematics",
                description: "Room 204",
                recordHref: "#math",
              },
            ]}
          />
        </DashboardPanel>
        <DashboardPanel title="Announcements">
          <DashboardPreviewList
            items={[
              {
                id: "show",
                title: "Spring arts showcase",
                description: "Published school announcement",
                href: "#show",
              },
              {
                id: "registration",
                title: "Course registration",
                description: "See official school dates",
                href: "#registration",
              },
            ]}
          />
        </DashboardPanel>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const banner = within(canvas.getByRole("region", { name: "Highlights" }));
    await expect(banner.getByRole("group", { name: "1 of 3" })).toBeVisible();
    await expect(banner.getByRole("button", { name: "Pause highlights" })).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(banner.getByRole("button", { name: "Pause highlights" }));
    await expect(banner.getByRole("button", { name: "Play highlights" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(banner.getByRole("button", { name: "Play highlights" }));
    await expect(banner.getByRole("link", { name: /Chapel & spiritual life/ })).toBeVisible();
    await userEvent.click(banner.getByRole("button", { name: "Next highlight" }));
    await expect(banner.getByRole("link", { name: /Spring arts showcase/ })).toBeVisible();
    await expect(banner.queryByRole("link", { name: /Chapel & spiritual life/ })).not.toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: "Spring arts showcase" })).toBeVisible();
    await userEvent.click(banner.getByRole("button", { name: "Next highlight" }));
    await expect(banner.getByRole("link", { name: /Serve together/ })).toBeVisible();
    await userEvent.click(banner.getByRole("button", { name: "Previous highlight" }));
    await expect(banner.getByRole("link", { name: /Spring arts showcase/ })).toBeVisible();
  },
};

export const MissingData: Story = {
  render: () => (
    <div className="max-w-xl space-y-5 bg-background p-5">
      <DashboardPanel title="Unverified progress">
        <DashboardProgress label="Course progress" value={-1} max={0} />
      </DashboardPanel>
      <DashboardPanel title="Schedule">
        <AgendaList entries={[]} />
      </DashboardPanel>
      <DashboardPanel title="Next actions">
        <DashboardPreviewList items={[]} />
      </DashboardPanel>
    </div>
  ),
};

const originalHighlights = [
  { id: "a", title: "Community learning", href: "#community" },
  { id: "b", title: "Digital skills", href: "#skills" },
  { id: "c", title: "Upcoming workshop", href: "#workshop" },
];
function DynamicHighlights() {
  const [items, setItems] = useState(originalHighlights);
  return (
    <div className="max-w-xl space-y-3 p-4">
      <EditorialFeatureComponent autoAdvance items={items} />
      <button onClick={() => setItems((previous) => [...previous].reverse())}>Reverse highlights</button>
      <button onClick={() => setItems((previous) => previous.filter((item) => item.id === "a"))}>
        Show one highlight
      </button>
      <button onClick={() => setItems([])}>Clear highlights</button>
    </div>
  );
}
export const DynamicBanner: Story = {
  render: () => <DynamicHighlights />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const banner = within(canvas.getByRole("region", { name: "Highlights" }));
    await userEvent.click(banner.getByRole("button", { name: "Pause highlights" }));
    await userEvent.click(banner.getByRole("button", { name: "Next highlight" }));
    await userEvent.click(canvas.getByRole("button", { name: "Reverse highlights" }));
    await expect(banner.getByRole("link", { name: "Digital skills" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Show one highlight" }));
    await expect(banner.getByRole("link", { name: "Community learning" })).toBeVisible();
    await expect(banner.queryByRole("button", { name: "Next highlight" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Clear highlights" }));
    await expect(canvas.queryByRole("region", { name: "Highlights" })).not.toBeInTheDocument();
  },
};

export const EditorialFeature: Story = {
  render: () => (
    <EditorialFeatureComponent
      label="Featured learning"
      presentation="feature"
      autoAdvance={false}
      items={[
        {
          id: "skills",
          title: "Build digital skills",
          subtitle: "Explore practical learning opportunities.",
          href: "#skills",
          label: "Explore digital skills",
        },
        {
          id: "leadership",
          title: "Lead with purpose",
          subtitle: "Discover leadership workshops.",
          href: "#leadership",
          label: "Explore leadership",
        },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const banner = within(within(canvasElement).getByRole("region", { name: "Featured learning" }));
    await expect(banner.getByRole("heading", { name: "Build digital skills" })).toBeVisible();
    await expect(banner.getByRole("link", { name: "Explore digital skills" })).toHaveAttribute("href", "#skills");
    await expect(banner.queryByRole("button", { name: "Pause highlights" })).not.toBeInTheDocument();
    await userEvent.click(banner.getByRole("button", { name: "Next highlight" }));
    await expect(banner.getByRole("heading", { name: "Lead with purpose" })).toBeVisible();
    await userEvent.click(banner.getByRole("button", { name: "Previous highlight" }));
    await expect(banner.getByRole("heading", { name: "Build digital skills" })).toBeVisible();
  },
};
