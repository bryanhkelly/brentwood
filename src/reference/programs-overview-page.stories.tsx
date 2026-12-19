import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ProgramsOverviewPage, type ProgramDestination } from "../index";

const meta = {
  title: "07 Product pages/Administration/Programs overview",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const destinations: ProgramDestination[] = [
  {
    title: "Program catalog",
    href: "#catalog",
    description: "Browse programs and their offering versions, and publish new ones.",
  },
  {
    title: "Curriculum",
    href: "#curriculum",
    description: "Author, review and publish curriculum, local supplements and class tracks.",
  },
  {
    title: "Deployments",
    href: "#deployments",
    description: "Offer a program at your organization and create its classes.",
  },
  {
    title: "Classes",
    href: "#classes",
    description: "Create classes, set registration and consent, and check roster readiness.",
  },
  {
    title: "Admissions and capacity",
    href: "#enrollments",
    description: "Review applications, enroll learners, hold seats, manage waitlists and transfers.",
  },
  {
    title: "Completion policy",
    href: "#completion",
    description: "Publish completion policies and adopt them for classes.",
  },
];

export const Overview: Story = {
  render: () => <ProgramsOverviewPage destinations={destinations} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Programs" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: /Program catalog/ })).toHaveAttribute("href", "#catalog");
    await expect(canvas.getAllByRole("link")).toHaveLength(destinations.length);
  },
};

export const ReturnToLaunchStudio: Story = {
  render: () => <ProgramsOverviewPage destinations={destinations} returnToLaunchHref="#launch-studio" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Return to Launch Studio" })).toHaveAttribute(
      "href",
      "#launch-studio",
    );
  },
};
