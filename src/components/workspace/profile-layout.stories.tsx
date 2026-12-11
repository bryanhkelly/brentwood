import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Typography } from "../ui/typography";
import { PageFrame } from "./page-frame";
import { PageSection } from "./page-section";
import { ProfileLayout, type ProfileLayoutProps } from "./profile-layout";
import { RecordAttribution } from "./record-layout";
import {
  demoPortrait,
  exampleClassArtwork,
  exampleOrganizationMark,
  exampleShcuCover,
  exampleSiteArtwork,
} from "../../reference/fixtures/example-record-images";

const meta = {
  title: "06 Page archetypes/Profile layout",
  component: ProfileLayout,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ProfileLayout>;
export default meta;
type Story = StoryObj;

const institution: ProfileLayoutProps = {
  title: "North Community University",
  subtitle: "Community education · Oakland, California",
  identity: { kind: "organization", imageSrc: exampleOrganizationMark },
  cover: { imageSrc: exampleShcuCover },
  overview: {
    about: {
      title: "About this institution",
      text: "Accessible learning for adults and surrounding communities, from in-demand skills to personal enrichment.",
      media: { imageSrc: exampleSiteArtwork },
    },
    highlights: {
      title: "What you can learn",
      items: ["Digital literacy", "AI foundations", "Career readiness", "Health and wellness"],
    },
    list: {
      title: "Upcoming events",
      items: [
        {
          id: "day",
          lead: "Jan 16",
          title: "Community learning day",
          detail: "10:00 AM – 2:00 PM · Main hall",
          href: "#day",
        },
        { id: "sample", lead: "Jan 16", title: "Wellness 101 sample class", detail: "1:00 PM · Studio" },
      ],
      more: { tabId: "events" },
    },
    offerings: {
      title: "Explore classes",
      items: [
        {
          id: "digital",
          title: "Digital Skills & AI Foundations",
          description: "Build practical digital skills and a confident introduction to everyday AI tools.",
          imageSrc: exampleClassArtwork,
          meta: "Hybrid · Free",
          href: "#digital",
        },
        {
          id: "wellness",
          title: "Wellness 101",
          description: "Support your physical and mental well-being with practical, everyday strategies.",
          meta: "In person · Free",
          href: "#wellness",
        },
      ],
      more: { href: "#catalog" },
    },
    people: {
      title: "Meet your educators",
      items: [
        {
          id: "maya",
          name: "Maya Thompson",
          role: "Digital skills instructor",
          imageSrc: demoPortrait("shcu-maya-thompson"),
          href: "#maya",
        },
        {
          id: "jordan",
          name: "Jordan Reed",
          role: "Career readiness",
          imageSrc: demoPortrait("cln-jordan-reed"),
          href: "#jordan",
        },
        { id: "riley", name: "Riley James", role: "Health and wellness", href: "#riley" },
      ],
    },
  },
  details: {
    title: "Institution details",
    facts: [
      { label: "Location", value: "Oakland, California" },
      { label: "Learning formats", value: "In person, online and hybrid" },
    ],
    action: { label: "Get directions", icon: "site", href: "#directions" },
  },
  related: {
    title: "Digital Confidence",
    subtitle: "Featured program",
    description: "Practical digital skills and introductory AI.",
    href: "#program",
    identity: { kind: "program" },
  },
};

function Example({ height, ...props }: Partial<ProfileLayoutProps> & { height?: number }) {
  const [tab, setTab] = useState("overview");
  const [following, setFollowing] = useState(false);
  const [shared, setShared] = useState(0);
  return (
    <PageFrame width="wide" id="main-content" aria-label="North Community University">
      <ProfileLayout
        {...institution}
        primaryAction={{ label: "Explore classes", onSelect: () => setTab("learning") }}
        follow={{ following, onFollowingChange: setFollowing }}
        onShare={() => setShared((count) => count + 1)}
        selectedTab={tab}
        onTabChange={setTab}
        tabs={[
          {
            id: "learning",
            label: "Learning",
            content: (
              <PageSection title="Classes">
                <Typography as="p">Two classes are open for registration.</Typography>
              </PageSection>
            ),
          },
          {
            id: "events",
            label: "Events",
            content: (
              <PageSection title="Public events">
                <Typography as="p">Two events are scheduled.</Typography>
              </PageSection>
            ),
          },
        ]}
        {...props}
      />
      <output className="sr-only" data-testid="shared">
        {shared}
      </output>
      {/* Guarantees enough page to scroll the header away at every viewport. */}
      {height && <div aria-hidden="true" style={{ height }} />}
    </PageFrame>
  );
}

export const Institution: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const overview = canvas.getByRole("tabpanel", { name: "Overview" });
    // The section order is the contract, whatever order the content arrives in.
    await expect(
      within(overview)
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual([
      "About this institution",
      "What you can learn",
      "Upcoming events",
      "Explore classes",
      "Meet your educators",
    ]);
    const header = canvas.getByRole("heading", { level: 1 }).closest("header")!;
    await expect(
      within(within(header).getByRole("group", { name: "Record actions" }))
        .getAllByRole("button")
        .map((button) => button.getAttribute("aria-label") ?? button.textContent),
    ).toEqual(["Explore classes", "Follow North Community University", "Share North Community University"]);

    const follow = canvas.getByRole("button", { name: "Follow North Community University" });
    await expect(follow).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(follow);
    await expect(follow).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Share North Community University" }));
    await expect(canvas.getByTestId("shared")).toHaveTextContent("1");

    // A card without an image keeps the media area of the cards beside it.
    const media = [...canvas.getByRole("region", { name: "Explore classes" }).querySelectorAll("[data-card-media]")];
    await expect(media).toHaveLength(2);
    await expect(
      Math.abs(media[0]!.getBoundingClientRect().height - media[1]!.getBoundingClientRect().height),
    ).toBeLessThanOrEqual(1);

    // "View all" opens the tab and moves focus to what it revealed.
    await expect(canvas.getByRole("link", { name: "View all Explore classes" })).toHaveAttribute("href", "#catalog");
    await userEvent.click(canvas.getByRole("button", { name: "View all Upcoming events" }));
    const events = canvas.getByRole("tabpanel", { name: "Events" });
    await expect(events).toBeVisible();
    await expect(events).toHaveFocus();
    await userEvent.click(canvas.getByRole("tab", { name: "Overview", selected: false }));
  },
};

export const PinnedActions: Story = {
  render: () => <Example height={1600} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = "North Community University actions";
    await expect(canvas.queryByRole("group", { name })).not.toBeInTheDocument();
    const header = canvas.getByRole("heading", { level: 1 }).closest("header")!;
    window.scrollTo(0, header.getBoundingClientRect().bottom + window.scrollY + 200);
    const bar = await canvas.findByRole("group", { name });
    await expect(Math.abs(bar.getBoundingClientRect().top)).toBeLessThanOrEqual(1);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);

    // The bar and the header are the same controls, not two states.
    const pinned = within(bar).getByRole("button", { name: "Follow North Community University" });
    await userEvent.click(pinned);
    await expect(pinned).toHaveAttribute("aria-pressed", "true");
    await expect(
      within(header).getByRole("button", { name: "Follow North Community University", hidden: true }),
    ).toHaveAttribute("aria-pressed", "true");

    // Opening a section from the bar shows its start below the bar.
    await userEvent.click(within(bar).getByRole("button", { name: "Explore classes" }));
    const panel = canvas.getByRole("tabpanel", { name: "Learning" });
    await waitFor(() =>
      expect(Math.abs(panel.getBoundingClientRect().top - bar.getBoundingClientRect().bottom)).toBeLessThanOrEqual(2),
    );

    // Focus is never lost with the bar; it returns to the matching header control.
    within(bar).getByRole("button", { name: "Share North Community University" }).focus();
    window.scrollTo(0, 0);
    await waitFor(() => expect(canvas.queryByRole("group", { name })).not.toBeInTheDocument());
    await expect(within(header).getByRole("button", { name: "Share North Community University" })).toHaveFocus();
  },
};

/** Sections without content, unavailable commands and tabs leave no empty frames behind. */
export const Minimal: Story = {
  render: () => (
    <Example
      title="Community learning open house"
      subtitle="Saturday, January 16"
      attribution={
        <>
          Hosted by{" "}
          <RecordAttribution name="North Community University" href="#host" imageSrc={exampleOrganizationMark} />
        </>
      }
      identity={{ kind: "event" }}
      cover={undefined}
      primaryAction={undefined}
      follow={undefined}
      onShare={undefined}
      tabs={[]}
      related={undefined}
      overview={{
        about: { title: "About this event", text: "Meet instructors and explore upcoming programs." },
        highlights: { title: "What to expect", items: [] },
      }}
      details={{ title: "Event details", note: "Free", facts: [{ label: "Where", value: "Main hall" }] }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("tablist")).not.toBeInTheDocument();
    await expect(canvas.queryByRole("group", { name: "Record actions" })).not.toBeInTheDocument();
    await expect(canvas.queryByText("What to expect")).not.toBeInTheDocument();
    await expect(canvas.getByRole("region", { name: "Event details" })).toHaveTextContent("Free");
    await expect(canvas.getByRole("link", { name: /North Community University/ })).toBeVisible();
  },
};
