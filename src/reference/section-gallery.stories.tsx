import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  CardCollection,
  DisclosureSection,
  EntityCard,
  Panel,
  PageSection,
  RecordFacts,
  RichContentViewer,
  RotatingDashboardBanner,
  SelectionCard,
  Stack,
  StatusBadge,
  StatusTimeline,
} from "../index";
import { exampleClassArtwork, exampleSiteArtwork } from "./fixtures/example-record-images";

/**
 * The seven section families (docs/PAGE-ARCHETYPES.md), each composed only from exported components.
 * PageSection is the open section; Panel the framed one; arrangement belongs to the content inside.
 * All data is fictional.
 */
const meta = {
  title: "06 Page archetypes/Section Gallery",
  parameters: { layout: "padded" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const classes = [
  { id: "digital", title: "Digital Skills & AI Foundations", subtitle: "Hybrid · Free", meta: "Starts January 12" },
  { id: "money", title: "Everyday Money Management", subtitle: "In person · Free", meta: "Starts January 20" },
  { id: "health", title: "Health Information Online", subtitle: "Online · Free", meta: "Starts February 3" },
  { id: "careers", title: "Career Pathways Workshop", subtitle: "Hybrid · $20", meta: "Starts February 10" },
];
const cards = (size: "sm" | "md" = "md") =>
  classes.map((item) => (
    <EntityCard
      key={item.id}
      title={item.title}
      subtitle={item.subtitle}
      meta={item.meta}
      size={size}
      coverImageSrc={exampleClassArtwork}
      href={"#class-" + item.id}
      headingLevel="h3"
    />
  ));

export const Feature: Story = {
  render: () => (
    <Stack gap="relaxed">
      <PageSection title="Featured this season" description="A rotating banner with explicit pause.">
        <RotatingDashboardBanner
          presentation="feature"
          autoAdvance={false}
          items={[
            {
              id: "a",
              title: "Community learning week",
              subtitle: "Classes at every site",
              href: "#week",
              imageSrc: exampleSiteArtwork,
            },
            {
              id: "b",
              title: "New digital skills cohort",
              subtitle: "Enrollment opens soon",
              href: "#cohort",
              imageSrc: exampleClassArtwork,
            },
          ]}
        />
      </PageSection>
    </Stack>
  ),
};

export const Collection: Story = {
  render: () => (
    <Stack gap="relaxed">
      <PageSection title="Grid" href="#all-classes">
        <CardCollection label="Classes in a grid">{cards()}</CardCollection>
      </PageSection>
      <PageSection title="Shelf" description="Scrolls inline; the page never scrolls sideways.">
        <CardCollection arrangement="shelf" label="Classes on a shelf">
          {cards()}
        </CardCollection>
      </PageSection>
      <PageSection title="Ranked" description="Rank order is supplied by the caller, never inferred.">
        <CardCollection arrangement="ranked" size="sm" label="Most requested classes">
          {cards("sm")}
        </CardCollection>
      </PageSection>
      <PageSection title="List">
        <CardCollection arrangement="list" label="Classes as a list">
          {cards()}
        </CardCollection>
      </PageSection>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 2, name: "Grid" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: /View all\s+Grid/ })).toHaveAttribute("href", "#all-classes");
    await expect(canvas.getByRole("region", { name: "Classes on a shelf" })).toBeVisible();
  },
};

export const Editorial: Story = {
  render: () => (
    <PageSection title="From the learning team">
      <RichContentViewer
        label="Article"
        blocks={[
          { id: "h", kind: "heading", text: "Why we meet learners where they are" },
          {
            id: "p1",
            kind: "paragraph",
            text: "Classes now run at three neighborhood sites, with the same materials online for anyone who cannot attend in person.",
          },
          { id: "p2", kind: "paragraph", text: "Each site keeps a quiet room and a facilitator for the full session." },
        ]}
      />
    </PageSection>
  ),
};

export const Summary: Story = {
  render: () => (
    <Stack gap="relaxed">
      <PageSection title="Class summary">
        <RecordFacts
          items={[
            { label: "Delivery", value: "Hybrid" },
            { label: "Capacity", value: "24 seats" },
            { label: "Lead instructor", value: "Maya Thompson" },
            { label: "Sessions", value: "8 weekly sessions" },
          ]}
        />
      </PageSection>
      <Panel title="Framed summary" description="The same facts when the section needs its own surface.">
        <RecordFacts
          columns={1}
          items={[
            { label: "Status", value: <StatusBadge tone="success">Open for enrollment</StatusBadge> },
            { label: "Site", value: "Community Learning Center" },
          ]}
        />
      </Panel>
    </Stack>
  ),
};

export const Activity: Story = {
  render: () => (
    <PageSection title="Recent activity">
      <StatusTimeline
        label="Class activity"
        entries={[
          {
            id: "1",
            title: "Class published",
            occurredAt: "2026-12-01T17:00:00Z",
            status: "Published",
            tone: "success",
          },
          { id: "2", title: "Enrollment opened", occurredAt: "2026-12-03T17:00:00Z", status: "Open", tone: "info" },
          {
            id: "3",
            title: "Capacity review requested",
            occurredAt: "2026-12-05T17:00:00Z",
            status: "Pending",
            tone: "attention",
          },
        ]}
      />
    </PageSection>
  ),
};

export const Content: Story = {
  render: () => (
    <Stack gap="relaxed">
      <PageSection title="About this class">
        <RichContentViewer
          label="Class description"
          blocks={[
            {
              id: "p",
              kind: "paragraph",
              text: "Practice everyday digital tools and the foundations of artificial intelligence through guided examples.",
            },
          ]}
        />
      </PageSection>
      <DisclosureSection title="What to bring" description="Optional details, expandable">
        <RichContentViewer
          label="What to bring"
          blocks={[
            { id: "p", kind: "paragraph", text: "A charged device if you have one. Loaner laptops are available." },
          ]}
        />
      </DisclosureSection>
    </Stack>
  ),
};

function QuestionExample() {
  const [answer, setAnswer] = useState("weekday");
  const options = [
    { value: "weekday", title: "Weekday evenings", detail: "6:00–8:00 PM" },
    { value: "weekend", title: "Saturday mornings", detail: "9:00–11:00 AM" },
  ];
  return (
    <PageSection title="When can you attend?" description="Choose one. You can change this later.">
      <fieldset className="min-w-0">
        <legend className="sr-only">When can you attend?</legend>
        <Stack gap="compact">
          {options.map((option) => (
            <SelectionCard
              key={option.value}
              kind="radio"
              name="schedule"
              value={option.value}
              title={option.title}
              detail={option.detail}
              checked={answer === option.value}
              onChange={(checked) => checked && setAnswer(option.value)}
            />
          ))}
        </Stack>
      </fieldset>
    </PageSection>
  );
}

export const Question: Story = { render: () => <QuestionExample /> };
