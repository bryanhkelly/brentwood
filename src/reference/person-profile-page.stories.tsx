import { useState } from "react";
import { examplePortrait } from "./fixtures/example-record-images";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, Drawer, Panel, PersonProfilePage, RecordFacts, Stack, type PersonProfileData } from "../index";

const meta = {
  title: "07 Product pages/Shared/Person profile",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const teacher: PersonProfileData = {
  name: "Jordan Williams",
  photoSrc: examplePortrait,
  subtitle: "Instructor · Central Learning Center",
  biography: "Jordan helps learners develop practical digital skills and confidence using technology.",
  expertise: ["Digital literacy", "Responsible AI", "Adult learning"],
  facts: [{ label: "Teaching location", value: "Central Learning Center" }],
  connections: [{ id: "site", name: "Taylor Brooks", detail: "Site coordinator" }],
};

function Teacher() {
  const [tab, setTab] = useState("overview");
  return (
    <PersonProfilePage
      state={{ kind: "ready", profile: teacher }}
      tabs={[
        {
          id: "classes",
          label: "Classes",
          content: (
            <Panel title="Teaching assignments">
              <RecordFacts items={[{ label: "Class", value: "AI & Digital Skills" }]} />
            </Panel>
          ),
        },
      ]}
      selectedTab={tab}
      onTabChange={setTab}
    />
  );
}
export const Instructor: Story = {
  render: () => <Teacher />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Jordan Williams");
    const header = canvas.getByRole("heading", { level: 1 }).closest("header")!;
    await expect(header).toHaveAttribute("data-record-kind", "person");
    await expect(header.querySelector("[data-record-identity] img")).toBeVisible();
    await expect(header.querySelector("[data-record-cover]")).toBeNull();
    await userEvent.click(canvas.getByRole("tab", { name: "Classes" }));
    await expect(canvas.getByText("AI & Digital Skills")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Edit profile" })).not.toBeInTheDocument();
  },
};
export const Learner: Story = {
  render: () => (
    <PersonProfilePage
      state={{
        kind: "ready",
        profile: {
          name: "Alex Morgan",
          subtitle: "Learner",
          biography: "Interested in digital creativity and problem solving.",
          connections: [{ id: "teacher", name: "Jordan Williams", detail: "Instructor" }],
        },
      }}
    />
  ),
};
export const Guardian: Story = {
  render: () => (
    <PersonProfilePage
      state={{
        kind: "ready",
        profile: {
          name: "Casey Morgan",
          subtitle: "Guardian",
          connections: [{ id: "learner", name: "Alex Morgan", detail: "Authorized learner relationship" }],
        },
      }}
    />
  ),
};
export const Staff: Story = {
  render: () => (
    <PersonProfilePage
      state={{
        kind: "ready",
        profile: {
          name: "Taylor Brooks",
          subtitle: "Site coordinator",
          facts: [{ label: "Workspace", value: "Central Learning Center" }],
        },
      }}
    />
  ),
};
export const Restricted: Story = {
  render: () => <PersonProfilePage state={{ kind: "restricted", message: "This profile is not available." }} />,
};
export const Loading: Story = { render: () => <PersonProfilePage state={{ kind: "loading" }} /> };
export const Error: Story = {
  render: () => <PersonProfilePage state={{ kind: "error", message: "Profile could not be loaded." }} />,
};
export const VisualReview: Story = { render: () => <Teacher /> };

const demoInstructor: PersonProfileData = {
  photoSrc: examplePortrait,
  name: "Jordan Williams",
  subtitle: "Logic and rhetoric instructor · Central Learning Center",
  biography:
    "My teaching emphasizes clear reasoning, thoughtful dialogue and persuasive writing. Learners practice symbolic reasoning and written argument with regular opportunities for feedback.",
  expertise: ["Logic I", "Logic II", "Rhetoric", "Disputation", "Classical composition"],
  summary: [
    { id: "experience", label: "Teaching experience", value: "12+ years", detail: "Self-reported" },
    { id: "classes", label: "Classes taught", value: "4", detail: "Current academic term" },
    { id: "learners", label: "Learners", value: "96", detail: "Current term, unique participants" },
    { id: "sessions", label: "Lessons conducted", value: "1,840", detail: "Recorded career total" },
  ],
  background: [
    { label: "Education", value: "Graduate study in philosophy" },
    { label: "Teaching approach", value: "Socratic dialogue and guided practice" },
  ],
  facts: [
    { label: "Teaching location", value: "Central Learning Center" },
    { label: "Reviews", value: "4.9 / 5 · 236 reviews (illustrative)" },
    { label: "Office hours", value: "Next available Tuesday, 8:30 AM" },
    { label: "Response time", value: "Typically within 3 hours" },
  ],
  experience: [{ label: "Teaching", value: "Logic and rhetoric instruction (illustrative)" }],
  education: [{ label: "Field of study", value: "Philosophy (illustrative)" }],
  credentials: [{ label: "Professional development", value: "Example teaching credential" }],
  publications: [{ label: "Learning resource", value: "Guide to persuasive writing (illustrative)" }],
  featuredMedia: [{ id: "intro", title: "Teaching introduction", description: "Illustrative media preview" }],
  portfolio: [
    {
      id: "logic",
      title: "Logic II",
      detail: "Instructor-led",
      description: "Propositional and modal logic through guided reasoning exercises.",
      facts: [{ label: "Format", value: "Discussion and practice" }],
      openAllowed: true,
    },
    { id: "rhetoric", title: "Rhetoric seminar", detail: "Classical persuasion · Instructor-led", href: "#restricted" },
    { id: "composition", title: "Composition workshop", openAllowed: true, href: "#composition" },
  ],
};

function RichInstructor({ permitted = true }: { permitted?: boolean }) {
  const [opened, setOpened] = useState<"meeting" | "class" | null>(null);
  return (
    <>
      <PersonProfilePage
        state={{ kind: "ready", profile: demoInstructor }}
        actions={permitted && <Button onClick={() => setOpened("meeting")}>Schedule meeting</Button>}
        onOpenPortfolioItem={permitted ? () => setOpened("class") : undefined}
      />
      <Drawer
        title={opened === "meeting" ? "Meeting availability" : "Class details"}
        open={opened !== null}
        onClose={() => setOpened(null)}
      >
        <Stack>
          <p>{opened === "meeting" ? "Tuesday, 8:30 AM · Example office hours" : "Logic II · Example class preview"}</p>
          <p>Illustrative data only. No meeting or class action is persisted.</p>
        </Stack>
      </Drawer>
    </>
  );
}

export const InstructorPortfolio: Story = {
  render: () => <RichInstructor />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("12+ years")).toBeVisible();
    await expect(canvas.getByText("96", { exact: true })).toBeVisible();
    const portfolio = within(canvas.getByRole("region", { name: "Teaching and learning portfolio" }));
    await expect(portfolio.getAllByRole("article")).toHaveLength(3);
    await expect(
      portfolio.getByText("Propositional and modal logic through guided reasoning exercises."),
    ).toBeVisible();
    await expect(portfolio.getByText("Discussion and practice")).toBeVisible();
    await expect(portfolio.getByRole("link", { name: "Composition workshop" })).toHaveAttribute("href", "#composition");
    await expect(portfolio.queryByRole("link", { name: "Rhetoric seminar" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Schedule meeting" }));
    await expect(canvas.getByRole("dialog", { name: "Meeting availability" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvas.getByRole("button", { name: "View details Logic II" }));
    await expect(canvas.getByRole("dialog", { name: "Class details" })).toBeVisible();
  },
};
export const InstructorReadOnly: Story = {
  render: () => <RichInstructor permitted={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Schedule meeting" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: "View details Logic II" })).not.toBeInTheDocument();
  },
};

export const InstructorPortfolioVisualReview: Story = { render: () => <RichInstructor /> };
