import { useState } from "react";
import { exampleCommunityHealthCover, examplePortrait } from "./fixtures/example-record-images";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  AnnouncementBanner,
  Button,
  DashboardProgress,
  Inline,
  ProductIcon,
  ProductShell,
  Stack,
  LearnerDashboardPage,
  Typography,
  Drawer,
} from "../index";
const meta = {
  title: "07 Product pages/Learner/Dashboard",
  id: "07-reference-experiences-learner-home",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const classes = [
  {
    id: "digital",
    title: "Digital information skills",
    description: "Independent learning",
    completed: 2,
    total: 4,
    next: "Evaluate information sources",
  },
  {
    id: "creative",
    title: "Creative problem solving",
    description: "Facilitated learning",
    completed: 1,
    total: 3,
    next: "Develop a solution",
  },
];
function LearnerHome() {
  const [opened, setOpened] = useState<string | null>(null);
  const [banner, setBanner] = useState(true);
  const selected = classes.find((c) => c.id === opened);
  return (
    <ProductShell
      groups={[
        {
          id: "learn",
          label: "Learning",
          items: [
            { id: "home", label: "Home", href: "#home", current: true, icon: <ProductIcon name="home" /> },
            { id: "classes", label: "My classes", href: "#classes", icon: <ProductIcon name="class" /> },
            { id: "schedule", label: "Schedule", href: "#schedule", icon: <ProductIcon name="calendar" /> },
            { id: "progress", label: "Progress", href: "#progress", icon: <ProductIcon name="assessment" /> },
          ],
        },
      ]}
      context={
        <div>
          <Typography as="div" variant="body">
            Learning workspace
          </Typography>
          <Typography as="div" variant="caption" tone="muted">
            Alex Morgan
          </Typography>
        </div>
      }
    >
      <LearnerDashboardPage
        welcome={{ title: "Good morning, Alex.", context: "Your learning day · December 7" }}
        momentum={{
          learningHref: "#classes",
          streak: { current: 4, best: 6, context: "Scheduled sessions" },
          completedActivities: 3,
          completedClasses: 1,
          earnedBadges: [
            {
              id: "digital-fluency",
              title: "Digital Fluency",
              kind: "digital_badge",
              motif: "technology",
              issuer: "Community Learning Network",
              period: "December 2026",
              status: { label: "Confirmed", tone: "success" },
              openAllowed: true,
              href: "#classes",
            },
          ],
          upcoming: [
            {
              id: "applied-ai",
              title: "Applied AI",
              context: "One required activity remaining. Review and issuance required.",
              value: 3,
              max: 4,
              href: "#classes",
              kind: "badge",
            },
          ],
        }}
        tasks={[{ id: "reflection", title: "Reflection activity", description: "Digital information skills" }]}
        classes={classes.map((item) => ({
          ...item,
          progress: {
            value: item.completed,
            max: item.total,
            description: item.completed + " of " + item.total + " lessons completed",
          },
          openAllowed: true,
        }))}
        resume={{
          ...classes[0]!,
          organization: "Community Learning Network",
          instructors: ["Jordan Williams"],
          instructorProfiles: [{ name: "Jordan Williams", photoSrc: examplePortrait, href: "#instructor" }],
          delivery: "Independent learning",
          progress: { value: 2, max: 4, description: "2 of 4 lessons completed" },
          openAllowed: true,
        }}
        overallProgress={{
          value: 3,
          max: 7,
          description: "3 of 7 lessons completed across your active classes.",
          status: { label: "Learning in progress", tone: "info" },
        }}
        upcoming={[
          {
            id: "1",
            date: "2026-12-07",
            timeLabel: "Dec 7",
            title: "Creative problem solving",
            description: "10:00 AM · Facilitated session",
          },
          {
            id: "2",
            date: "2026-12-09",
            timeLabel: "Dec 9",
            title: "Reflection activity",
            description: "Digital information skills",
          },
        ]}
        onOpen={setOpened}
        announcement={
          banner && (
            <AnnouncementBanner title="Spring term registration" onDismiss={() => setBanner(false)}>
              Registration for the illustrative spring term closes December 15.
            </AnnouncementBanner>
          )
        }
        overlays={
          <Drawer
            open={selected !== undefined}
            title={selected?.title ?? "Class details"}
            onClose={() => setOpened(null)}
          >
            {selected && (
              <Stack>
                <Typography as="p" variant="reading">
                  {selected.description}
                </Typography>
                <DashboardProgress label="Selected class progress" value={selected.completed} max={selected.total} />
                <Typography as="h3" variant="subheading">
                  Next lesson
                </Typography>
                <Typography as="p" variant="body">
                  {selected.next}
                </Typography>
                <Typography as="p" variant="caption" tone="muted">
                  Class details preview. The application owns the actual lesson destination.
                </Typography>
                <Inline>
                  <Button variant="outline" onClick={() => setOpened(null)}>
                    Back to my learning
                  </Button>
                </Inline>
              </Stack>
            )}
          </Drawer>
        }
      />
    </ProductShell>
  );
}
export const Interactive: Story = {
  render: () => <LearnerHome />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Good morning, Alex.");
    await expect(canvas.getByRole("heading", { name: "Your next steps" })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Learning momentum" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Digital Fluency" })).toHaveAttribute("href", "#classes");
    const earned = canvasElement.querySelector('[data-credential-card="featured"]');
    await expect(earned).not.toBeNull();
    await expect(earned).toHaveAttribute("data-credential-navigation", "card");
    await expect(within(earned as HTMLElement).queryByText("Confirmed", { exact: true })).not.toBeInTheDocument();
    const others = within(canvas.getByRole("region", { name: "Up next" }));
    await expect(others.getByText("Develop a solution")).toBeVisible();
    await expect(others.getByText("1 of 3 lessons completed")).toBeVisible();
    await expect(others.queryByRole("progressbar")).not.toBeInTheDocument();
    await expect(others.queryByText("Creative problem solving progress")).not.toBeInTheDocument();
    await expect(others.queryByText("Digital information skills", { exact: true })).not.toBeInTheDocument();
    await expect(canvas.getByText("One required activity remaining. Review and issuance required.")).toBeVisible();
    await expect(canvas.getByText("Badge · not issued")).toBeVisible();
    const momentum = within(canvas.getByRole("region", { name: "Learning momentum" }));
    await expect(momentum.getByRole("heading", { name: "Next milestones" })).toBeVisible();
    await expect(momentum.queryByText("Applied AI progress")).not.toBeInTheDocument();
    await expect(momentum.getByRole("link", { name: /View Applied AI|View Badge.*Applied AI/ })).toHaveAttribute(
      "href",
      "#classes",
    );
    const hero = within(canvas.getByRole("region", { name: /^Evaluate information sources$/ }));
    await expect(hero.getByRole("heading", { name: "Evaluate information sources", level: 2 })).toBeVisible();
    await expect(hero.getByText("Community Learning Network · Independent learning")).toBeVisible();
    await expect(hero.getByRole("link", { name: "Jordan Williams" })).toHaveAttribute("href", "#instructor");
    await expect(canvasElement.querySelector("[data-learner-resume-hero] img")).toHaveAttribute("src", examplePortrait);
    await expect(hero.queryByText("Digital information skills progress")).not.toBeInTheDocument();
    await expect(hero.getByText("2 activities remaining")).toBeVisible();
    const next = hero.getByRole("button", { name: "Continue learning" });
    await expect(hero.queryByRole("progressbar")).not.toBeInTheDocument();
    await userEvent.click(next);
    const detail = within(canvas.getByRole("dialog", { name: "Digital information skills" }));
    await expect(detail.getByText("Evaluate information sources")).toBeVisible();
    await userEvent.click(detail.getByRole("button", { name: "Back to my learning" }));
    await expect(next).toHaveFocus();
    await userEvent.click(others.getByRole("button", { name: "Develop a solution" }));
    await expect(
      within(canvas.getByRole("dialog", { name: "Creative problem solving" })).getByText("Develop a solution"),
    ).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(others.getByRole("button", { name: "Develop a solution" })).toHaveFocus();
  },
};
export const VisualReview: Story = { render: () => <LearnerHome /> };

export const NoEnrollment: Story = {
  render: () => <LearnerDashboardPage classes={[]} upcoming={[]} onOpen={() => undefined} />,
};
export const Loading: Story = {
  render: () => <LearnerDashboardPage classes={[]} upcoming={[]} loading onOpen={() => undefined} />,
};

export const DirectResume: Story = {
  render: () => (
    <LearnerDashboardPage
      classes={[]}
      resume={{
        id: "health",
        coverImageSrc: exampleCommunityHealthCover,
        title: "Community Health Education",
        description: "Community health learning",
        organization: "Community University",
        instructors: ["Riley James"],
        instructorProfiles: [{ name: "Riley James", href: "#faculty" }],
        delivery: "Hybrid",
        next: "Community resources",
        href: "#class",
        resumeHref: "#lesson",
        progress: { value: 1, max: 3, description: "1 of 3 activities completed" },
        openAllowed: true,
      }}
      onOpen={() => undefined}
    />
  ),
  play: async ({ canvasElement }) => {
    const hero = within(within(canvasElement).getByRole("region", { name: "Community resources" }));
    await expect(hero.getByRole("link", { name: "Continue learning" })).toHaveAttribute("href", "#lesson");
    await expect(hero.getByRole("link", { name: "View class details" })).toHaveAttribute("href", "#class");
    await expect(hero.getByText("2 activities remaining")).toBeVisible();
    await expect(hero.getByRole("link", { name: "Riley James" })).toHaveAttribute("href", "#faculty");
    await expect(hero.getByText("RJ", { exact: true })).toBeVisible();
    await expect(canvasElement.querySelector("[data-activity-hero-cover]")).toHaveAttribute(
      "src",
      exampleCommunityHealthCover,
    );
  },
};
