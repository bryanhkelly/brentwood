import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  DashboardPanel,
  WorkspaceHomePage,
  type WorkspaceHomeClass,
  type WorkspaceHomeLink,
  type WorkspaceHomeRecentDestination,
  type WorkspaceHomeWorkItem,
} from "../index";

const meta = {
  title: "07 Product pages/Shared/Workspace home",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const classes: WorkspaceHomeClass[] = [
  { id: "c1", title: "Algebra Foundations", state: "Active", creditMode: "Credit", href: "#learning-c1" },
  { id: "c2", title: "Watercolor Basics", state: "Active", creditMode: "Noncredit", href: "#learning-c2" },
];
const learnerSteps: WorkspaceHomeLink[] = [
  { href: "#notifications", label: "Review 2 unread notifications" },
  { href: "#assignments", label: "Check assignments" },
];
const recent: WorkspaceHomeRecentDestination[] = [
  { href: "#learning-c1", label: "Algebra Foundations", kindLabel: "Class" },
  { href: "#event-e1", label: "Family science night", kindLabel: "Event" },
];
const adminWork: WorkspaceHomeWorkItem[] = [
  {
    key: "admissions-a1",
    title: "Jordan Lee — Spring cohort",
    state: "Submitted",
    kindLabel: "Application",
    action: { href: "#enrollments", label: "Review application" },
  },
  {
    key: "dependents-d1",
    title: "Riley Lee",
    state: "Active",
    kindLabel: "Family",
    action: { href: "#family", label: "View family records" },
  },
  { key: "conferences-x1", title: "Regional educators summit", state: "Registered", kindLabel: "Conference" },
];
const highlights = [
  { id: "h1", title: "Winter session registration opens January 5", href: "#highlight-h1" },
  { id: "h2", title: "Libraries closed December 24–26" },
];

function Example({ learner }: { learner: boolean }) {
  const [destinations, setDestinations] = useState(recent);
  return (
    <WorkspaceHomePage
      givenName={learner ? "Avery" : "Morgan"}
      organizationName="Riverside Learning Collaborative"
      workspace={{ kind: "ready" }}
      nextSteps={
        learner
          ? learnerSteps
          : [
              { href: "#enrollments", label: "Review applications" },
              { href: "#classes", label: "Manage classes" },
              { href: "#people", label: "Manage people and access" },
            ]
      }
      learnerAgenda={
        learner ? (
          <DashboardPanel title="Today" description="Your sessions and due work for today.">
            Algebra Foundations · 9:00 AM
          </DashboardPanel>
        ) : undefined
      }
      learningClasses={learner ? classes : []}
      allClassesHref="#learning"
      findClassHref="#discover"
      recentDestinations={destinations}
      onClearRecentDestinations={() => setDestinations([])}
      otherWork={learner ? [] : adminWork}
      highlights={{ kind: "ready" }}
      highlightItems={highlights}
      organizationsHref={learner ? undefined : "#organizations"}
    />
  );
}

export const Learner: Story = {
  render: () => <Example learner />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Welcome, Avery" })).toBeVisible();
    await expect(canvas.getAllByRole("link", { name: "Continue learning" })).toHaveLength(2);
    await userEvent.click(canvas.getByRole("button", { name: "Clear" }));
    await expect(canvas.getByText("Nothing viewed yet")).toBeVisible();
    await expect(canvas.queryByText("Administration")).not.toBeInTheDocument();
  },
};

export const Administrator: Story = {
  render: () => <Example learner={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No current classes")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Review application" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "View organizations" })).toBeVisible();
  },
};

const base = {
  nextSteps: [],
  learningClasses: [],
  allClassesHref: "#learning",
  findClassHref: "#discover",
  recentDestinations: [],
  onClearRecentDestinations: () => {},
  otherWork: [],
  highlights: { kind: "ready" as const },
  highlightItems: [],
};

export const NoAssignedWork: Story = {
  render: () => <WorkspaceHomePage {...base} givenName="Sam" workspace={{ kind: "ready" }} />,
};

export const Loading: Story = {
  render: () => <WorkspaceHomePage {...base} workspace={{ kind: "loading", message: "Loading your workspace." }} />,
};

export const LoadError: Story = {
  render: () => (
    <WorkspaceHomePage
      {...base}
      givenName="Sam"
      organizationName="Riverside Learning Collaborative"
      workspace={{ kind: "error", message: "Your workspace could not be loaded." }}
      onRetry={() => {}}
    />
  ),
};
