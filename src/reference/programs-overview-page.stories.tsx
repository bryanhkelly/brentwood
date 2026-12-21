import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  CurriculumCard,
  DiscoveryCollection,
  ProgramsOverviewPage,
  type CollectionView,
  type ProgramDestination,
  type ProgramsOverviewItem,
} from "../index";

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

const network = { name: "Community Learning Network" };
const programs: ProgramsOverviewItem[] = [
  {
    id: "older-adults",
    title: "Technology for Older Adults",
    href: "#program-older-adults",
    provider: network,
    status: { label: "Published", tone: "success" },
    kind: "Community series · Noncredit",
    offeringCount: 2,
    classCount: 6,
    description: "Six sessions for everyday digital confidence.",
    delivery: "In person",
    price: "Free",
    location: "Community Learning Center",
  },
  {
    id: "health",
    title: "Community Health Education",
    href: "#program-health",
    provider: network,
    status: { label: "Draft", tone: "neutral" },
    kind: "Community series",
    offeringCount: 0,
    description: "General community health education; no medical records.",
    delivery: "Facilitated",
  },
];

function OrganizationProgramsExample() {
  const [view, setView] = useState<CollectionView>("cards");
  return (
    <>
      <ProgramsOverviewPage
        destinations={destinations}
        programs={programs}
        createProgramHref="#programs-new"
        view={view}
        onViewChange={setView}
        marketplace={
          <DiscoveryCollection title="Available curriculums" description="From the marketplace.">
            <CurriculumCard
              title="Understanding IRA Rollovers"
              href="#listing-ira"
              provider={{ name: "Cedar Learning Center" }}
              status={{ label: "Available to license", tone: "info" }}
              revision={2}
              unitCount={1}
              price="USD 120 per class"
              actionLabel="View listing"
            />
          </DiscoveryCollection>
        }
      />
      <output>Saved view: {view}</output>
    </>
  );
}

/** The organization's programs as cards or a list, marketplace curriculum, then program setup. */
export const OrganizationPrograms: Story = {
  render: () => <OrganizationProgramsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Create program" })).toHaveAttribute("href", "#programs-new");
    await expect(canvas.getAllByRole("article")).toHaveLength(3);
    await expect(canvas.getByText("Community series · Noncredit · 2 offerings · 6 classes")).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "List view" }));
    await expect(canvas.getByText("Saved view: list")).toBeInTheDocument();
    await expect(canvas.getByRole("table", { name: "Your programs" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Community Health Education" })).toHaveAttribute(
      "href",
      "#program-health",
    );
    await expect(canvas.getByRole("heading", { name: "Program administration" })).toBeVisible();
  },
};

export const NoProgramsYet: Story = {
  render: () => <ProgramsOverviewPage destinations={destinations} programs={[]} createProgramHref="#programs-new" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No programs yet")).toBeVisible();
    await expect(canvas.queryByRole("radio", { name: "List view" })).toBeInTheDocument();
  },
};

export const ProgramsLoading: Story = {
  render: () => (
    <ProgramsOverviewPage
      destinations={destinations}
      programs={[]}
      programsState={{ kind: "loading", message: "Loading programs." }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("radio", { name: "List view" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("heading", { name: "Program administration" })).toBeVisible();
  },
};
