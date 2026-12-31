import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  CredentialCollection,
  Drawer,
  MyLearningPage,
  PageSection,
  RecordList,
  RecordRow,
  type MyLearningClass,
} from "../index";

const meta = { title: "07 Product pages/Learner/My learning", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const classes: MyLearningClass[] = [
  {
    id: "digital",
    title: "AI & Digital Skills",
    delivery: "Facilitated",
    dates: "Dec 7–21",
    status: { label: "In progress", tone: "info" },
    progress: { value: 1, max: 4, description: "1 of 4 sessions completed" },
    openAllowed: true,
  },
  {
    id: "workshop",
    title: "Introduction to AI",
    delivery: "Online live",
    dates: "Dec 9",
    status: { label: "Upcoming", tone: "neutral" },
    openAllowed: true,
  },
  {
    id: "career",
    title: "Career exploration",
    delivery: "On-site",
    dates: "Nov 20",
    status: { label: "Completed", tone: "success" },
    openAllowed: true,
  },
];
function Example() {
  const [open, setOpen] = useState<string>();
  const selected = classes.find((item) => item.id === open);
  return (
    <>
      <MyLearningPage
        classes={classes}
        achievements={
          <CredentialCollection
            records={[
              {
                id: "budget",
                title: "Budgeting and saving",
                kind: "digital_badge",
                motif: "finance",
                issuer: "Community Learning Network",
                period: "Dec 2026",
                status: { label: "Confirmed", tone: "success" },
                openAllowed: true,
              },
              {
                id: "digital",
                title: "Digital confidence",
                kind: "digital_badge",
                motif: "technology",
                issuer: "Community Learning Network",
                period: "Dec 2026",
                status: { label: "Confirmed", tone: "success" },
                openAllowed: true,
              },
              {
                id: "wellness",
                title: "Community wellness",
                kind: "completion_certificate",
                motif: "community",
                issuer: "Community University",
                period: "Dec 2026",
                status: { label: "Confirmed", tone: "success" },
                openAllowed: true,
              },
            ]}
            recordHref={(id) => "#" + id}
          />
        }
        onOpen={setOpen}
        relatedNavigation={
          <Button variant="outline" asChild>
            <a href="#records">Learning records</a>
          </Button>
        }
      />
      <Drawer title={selected?.title ?? "Class"} open={!!selected} onClose={() => setOpen(undefined)}>
        {selected && <p>{selected.delivery}</p>}
      </Drawer>
    </>
  );
}
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("My Learning");
    await expect(canvas.getByRole("progressbar", { name: "AI & Digital Skills progress" })).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    await expect(canvas.queryByRole("progressbar", { name: "Introduction to AI progress" })).not.toBeInTheDocument();
    const active = canvas.getByRole("radio", { name: "In progress" });
    await userEvent.click(active);
    await expect(active).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "All classes" })).not.toBeChecked();
    await expect(canvas.queryByRole("button", { name: "Open class Introduction to AI" })).not.toBeInTheDocument();
    const badge = canvas.getByRole("link", { name: /^Budgeting and saving$/ });
    await expect(badge).toBeVisible();
    await expect(badge.closest("article")).toHaveAttribute("data-credential-navigation", "card");
    const credentialCards = canvasElement.querySelectorAll('[data-credential-card="compact"]');
    await expect(credentialCards).toHaveLength(3);
    const cardBounds = Array.from(credentialCards, (card) => card.getBoundingClientRect());
    for (const bounds of cardBounds) {
      await expect(bounds.width).toBeLessThanOrEqual(
        18 * Number.parseFloat(getComputedStyle(document.documentElement).fontSize) + 1,
      );
      await expect(Math.abs(bounds.height - cardBounds[0]!.height)).toBeLessThanOrEqual(1);
    }
    for (const card of credentialCards) {
      const artwork = card.querySelector("svg");
      await expect(artwork).not.toBeNull();
      await expect(artwork?.getBoundingClientRect().width).toBeLessThanOrEqual(64);
      await expect(within(card as HTMLElement).queryByText("Confirmed", { exact: true })).not.toBeInTheDocument();
    }
    await userEvent.click(canvas.getByRole("button", { name: "Open class AI & Digital Skills" }));
    await expect(canvas.getByRole("dialog", { name: "AI & Digital Skills" })).toBeVisible();
  },
};
export const VisualReview: Story = { render: () => <Example /> };
export const Empty: Story = { render: () => <MyLearningPage classes={[]} onOpen={() => undefined} /> };
export const Loading: Story = { render: () => <MyLearningPage classes={[]} loading onOpen={() => undefined} /> };
export const Error: Story = {
  render: () => <MyLearningPage classes={[]} error="Could not load classes." onOpen={() => undefined} />,
};

export const CredentialExceptions: Story = {
  render: () => (
    <CredentialCollection
      records={[
        { id: "earned", title: "Earned badge", period: "Dec 2026", status: { label: "Issued", tone: "success" } },
        {
          id: "revoked",
          title: "Revoked badge",
          period: "Dec 2026",
          status: { label: "Revoked", tone: "danger" },
        },
        {
          id: "expired",
          title: "Expired certificate",
          period: "Dec 2026",
          status: { label: "Expired", tone: "neutral" },
        },
        {
          id: "superseded",
          title: "Superseded certificate",
          period: "Dec 2026",
          status: { label: "Superseded", tone: "neutral" },
        },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Issued", { exact: true })).not.toBeInTheDocument();
    for (const status of ["Revoked", "Expired", "Superseded"]) {
      await expect(canvas.getByText(status, { exact: true })).toBeVisible();
    }
  },
};

export const FeaturedLearning: Story = {
  render: () => {
    const featured: MyLearningClass = {
      ...classes[0]!,
      organization: "Community Learning Network",
      next: "Working with AI",
      href: "#class",
      resumeHref: "#lesson",
      instructors: ["Jordan Williams"],
      instructorProfiles: [{ name: "Jordan Williams", href: "#instructor" }],
    };
    const secondary: MyLearningClass = {
      ...classes[1]!,
      status: { label: "In progress", tone: "info" },
      next: "Getting started",
      href: "#workshop",
      resumeHref: "#workshop-lesson",
    };
    return (
      <MyLearningPage
        classes={[featured, secondary, classes[2]!]}
        resume={featured}
        sections={[]}
        onOpen={() => undefined}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const hero = canvas.getByRole("region", { name: /^Working with AI$/ });
    await expect(hero).toBeVisible();
    await expect(within(hero).getByRole("link", { name: "Continue learning" })).toHaveAttribute("href", "#lesson");
    await expect(within(hero).getByRole("link", { name: "Jordan Williams" })).toHaveAttribute("href", "#instructor");
    await expect(canvas.getByRole("heading", { name: "Other classes in progress" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: /Continue.*Introduction to AI/ })).toHaveAttribute(
      "href",
      "#workshop-lesson",
    );
    await expect(canvas.queryByRole("link", { name: /Continue.*AI & Digital Skills/ })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("tab", { name: /^Classes$/ }));
    await expect(canvas.getByRole("button", { name: "Open class AI & Digital Skills" })).toBeVisible();
  },
};

/** Production adapters may localize labels and return a bounded page of placements. */
export const PartialAuthoritativePlacements: Story = {
  render: () => (
    <MyLearningPage
      classes={[
        {
          ...classes[0]!,
          status: { label: "Currently enrolled", tone: "info", category: "active" },
        },
        {
          ...classes[2]!,
          status: { label: "Finished", tone: "success", category: "completed" },
        },
      ]}
      partial
      sections={[]}
      onOpen={() => undefined}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Classes shown", { exact: true })).toBeVisible();
    await expect(canvas.queryByText("Total classes", { exact: true })).not.toBeInTheDocument();
    await expect(canvas.getByText(/Counts are for the classes shown/)).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: /^Classes$/ }));
    await userEvent.click(canvas.getByRole("radio", { name: "Completed" }));
    await expect(canvas.getByRole("button", { name: "Open class Career exploration" })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Open class AI & Digital Skills" })).not.toBeInTheDocument();
  },
};

/** The caller names each class's open command and adds per-class destinations. */
export const ClassOpenLabels: Story = {
  render: () => (
    <MyLearningPage
      classes={[
        {
          ...classes[0]!,
          openLabel: "Continue learning",
          relatedActions: <a href="#digital-assignments">Digital skills assignments</a>,
        },
        classes[2]!,
      ]}
      onOpen={() => undefined}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: /^Continue learning/ })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Open class Career exploration" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Digital skills assignments" })).toBeVisible();
  },
};

/** The next task and the counts come first; the rest of the overview follows. Totals cover every class. */
export const NextTaskFirst: Story = {
  render: () => (
    <MyLearningPage
      classes={classes}
      partial
      totals={{ classes: 14, active: 2, completed: 11 }}
      nextTask={{
        title: "Checking a source",
        detail: "Quiz · AI & Digital Skills · Due today at 5:00 PM",
        status: { label: "Due today", tone: "attention" },
        action: { label: "Start quiz", href: "#quiz" },
      }}
      sections={[]}
      overview={
        <PageSection title="To do">
          <RecordList label="To do">
            <RecordRow title="My community story" href="#essay" detail="Assignment · Due Fri, Jan 22" />
            <RecordRow title="Reading: choosing a safe password" href="#reading" detail="Due Mon, Jan 25" />
          </RecordList>
        </PageSection>
      }
      onOpen={() => undefined}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const task = canvas.getByRole("region", { name: "Checking a source" });
    await expect(within(task).getByRole("link", { name: "Start quiz" })).toHaveAttribute("href", "#quiz");
    const counts = canvas.getByRole("group", { name: "Learning progress" });
    await expect(within(counts).getByText("14")).toBeVisible();
    await expect(canvas.queryByText(/Counts are for the classes shown/)).not.toBeInTheDocument();
    const work = canvas.getByRole("region", { name: "To do" });
    await expect(task.getBoundingClientRect().bottom).toBeLessThanOrEqual(counts.getBoundingClientRect().top);
    await expect(counts.getBoundingClientRect().bottom).toBeLessThanOrEqual(work.getBoundingClientRect().top);
    // The three counts share one row at every width.
    const tops = Array.from(counts.children, (card) => card.getBoundingClientRect().top);
    await expect(new Set(tops).size).toBe(1);
  },
};
