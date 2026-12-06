import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, Panel, Stack, StudyGroupProfilePage } from "../index";
import { DiscussionExample } from "./fixtures/discussion-example";
import { exampleClassArtwork, examplePortrait } from "./fixtures/example-record-images";

const meta = {
  title: "07 Product pages/Shared/Study groups",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example({
  variant = "member",
  initialTab = "overview",
}: {
  variant?: "member" | "visitor" | "facilitator";
  initialTab?: string;
}) {
  const [tab, setTab] = useState(initialTab);
  const [requested, setRequested] = useState(false);
  const [session, setSession] = useState(false);
  const approved = variant !== "visitor";
  return (
    <StudyGroupProfilePage
      state={{
        kind: "ready",
        record: {
          name: "Digital skills study circle",
          imageSrc: exampleClassArtwork,
          subtitle: "Peer learning · AI & Digital Skills",
          description: "Practice together, share questions, and review the weekly exercises with your facilitator.",
          status: {
            label: approved ? "Active member" : requested ? "Request pending" : "Not joined",
            tone: approved ? "success" : "neutral",
          },
          headerMetadata: [
            { label: "Facilitator", value: "Jordan Williams" },
            { label: "Next meeting", value: "Dec 9 · 4:00 PM Pacific" },
          ],
          summary: [
            { id: "members", label: "Approved members", value: "8", detail: "Capacity 12" },
            ...(approved
              ? [
                  { id: "sessions", label: "Upcoming sessions", value: "2" },
                  { id: "posts", label: "Discussion posts", value: "6" },
                ]
              : []),
          ],
          facts: [
            { label: "Group type", value: "Study circle" },
            { label: "Membership", value: "Approval required" },
          ],
          discussion: approved ? <DiscussionExample group moderator={variant === "facilitator"} /> : undefined,
          resources: approved ? (
            <Panel title="Study resources">
              <p>Session worksheet and practice guide</p>
            </Panel>
          ) : undefined,
          sessions: approved
            ? {
                rows: [
                  {
                    id: "next",
                    name: "Weekly practice",
                    starts: "Dec 9 · 4:00 PM",
                    location: "Room 2",
                    status: { label: "Scheduled", tone: "info" },
                    openAllowed: true,
                  },
                  {
                    id: "review",
                    name: "Peer review",
                    starts: "Dec 16 · 4:00 PM",
                    location: "Room 2",
                    status: { label: "Scheduled", tone: "neutral" },
                  },
                ],
                onOpen: () => setSession(true),
              }
            : undefined,
          members: approved
            ? {
                rows: [
                  {
                    id: "teacher",
                    name: "Jordan Williams",
                    photoSrc: examplePortrait,
                    role: "Facilitator",
                    membership: "Approved",
                  },
                  { id: "learner", name: "Alex Morgan", role: "Learner", membership: "Approved" },
                ],
              }
            : undefined,
          moderation:
            variant === "facilitator" ? (
              <Panel title="Membership review">
                <p>Review pending requests using the authorized membership workflow.</p>
              </Panel>
            ) : undefined,
        },
      }}
      selectedTab={tab}
      onTabChange={setTab}
      actions={
        !approved && (
          <Button disabled={requested} onClick={() => setRequested(true)}>
            {requested ? "Request pending" : "Request to join"}
          </Button>
        )
      }
      overviewContent={
        approved && (
          <Panel title="Next study session">
            <Stack>
              <p>Weekly practice · Dec 9 · Room 2</p>
              <Button variant="outline" onClick={() => setTab("sessions")}>
                View sessions
              </Button>
            </Stack>
          </Panel>
        )
      }
      rail={
        session && (
          <Panel title="Session preview">
            <p>Weekly practice · Dec 9 · 4:00 PM Pacific</p>
            <Button variant="outline" onClick={() => setSession(false)}>
              Close preview
            </Button>
          </Panel>
        )
      }
    />
  );
}
export const Member: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "View sessions" }));
    await userEvent.click(canvas.getByRole("button", { name: "Weekly practice" }));
    await expect(canvas.getByText("Weekly practice · Dec 9 · 4:00 PM Pacific")).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Discussion" }));
    await expect(canvas.getByRole("button", { name: "Weekly practice questions" })).toBeVisible();
  },
};
export const Visitor: Story = {
  render: () => <Example variant="visitor" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("tab", { name: "Discussion" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("tab", { name: "Members" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Request to join" }));
    await expect(canvas.getByRole("button", { name: "Request pending" })).toBeDisabled();
  },
};
export const Facilitator: Story = { render: () => <Example variant="facilitator" /> };
export const VisualReview: Story = { render: () => <Example /> };
export const Restricted: Story = {
  render: () => (
    <StudyGroupProfilePage
      state={{ kind: "restricted", message: "This group is not available." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};

export const DiscussionVisualReview: Story = { render: () => <Example initialTab="discussion" /> };
