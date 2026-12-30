import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  Field,
  LearnerClassPage,
  Stack,
  Textarea,
  Typography,
  type InstructionalMediaState,
  type LearnerClassDelivery,
  type LearnerClassPageProps,
} from "../index";
import { DiscussionExample } from "./fixtures/discussion-example";
import { exampleRecording } from "./fixtures/example-media";
import { exampleClassArtwork, exampleShcuCover, examplePortrait } from "./fixtures/example-record-images";
import { pilotClass, pilotLessons as lessons } from "./fixtures/pilot-learning";
import { deferredContentLoaded } from "../testing/deferred-content";

const meta = {
  title: "07 Product pages/Learner/Class",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
type Mode = LearnerClassDelivery["kind"];

function PilotClass({
  mode = "recorded",
  workshop = false,
  initialTab = "overview",
  focused = false,
}: {
  mode?: Mode;
  workshop?: boolean;
  initialTab?: string;
  focused?: boolean;
}) {
  const [selected, setSelected] = useState(workshop ? "intro" : "practice");
  const [tab, setTab] = useState(initialTab);
  const [media, setMedia] = useState<InstructionalMediaState>({ kind: "idle" });
  const [muted, setMuted] = useState(true);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [savedNotes, setSavedNotes] = useState<Record<string, string>>({});
  const items = workshop ? lessons.slice(0, 1) : lessons;
  const lesson = items.find((item) => item.id === selected) ?? items[0]!;
  const recording = {
    title: lesson.title + " recording",
    state: media,
    onActivate: () => setMedia(exampleRecording),
    onError: () => setMedia({ kind: "error", message: "Recording could not be played." }),
    chapters: [
      { id: "orientation", title: "Orientation", startTime: 0 },
      { id: "practice", title: "Guided practice", startTime: 1 },
    ],
    transcript: [
      { id: "orientation", text: "Review the lesson goal and the source in front of you.", startTime: 0 },
      { id: "practice", text: "Apply the source-checking questions to a new example.", startTime: 1 },
    ],
  };
  const delivery: LearnerClassDelivery =
    mode === "recorded"
      ? { kind: mode, media: recording }
      : mode === "synchronized"
        ? {
            kind: mode,
            detail: "Playback follows the classroom facilitator.",
            media: { ...recording, muted },
            actions: (
              <Button onClick={() => setMuted((value) => !value)}>{muted ? "Enable sound" : "Mute sound"}</Button>
            ),
          }
        : mode === "live"
          ? {
              kind: mode,
              session: {
                title: "Live class",
                provider: { id: "zoom", label: "Zoom" },
                state: { kind: "scheduled" },
                timeLabel: "Saturday, 10:00 AM",
                description: "The join link will be available when the session opens.",
              },
            }
          : {
              kind: mode,
              title:
                mode === "in-person"
                  ? "Class location"
                  : mode === "completed"
                    ? "Class completed"
                    : "Independent study",
              detail:
                mode === "in-person"
                  ? "Community Learning Center · Room 2"
                  : mode === "completed"
                    ? "Your completion has been recorded."
                    : "Work through the materials at your own pace.",
            };
  const state: LearnerClassPageProps["state"] = {
    kind: "ready",
    imageSrc: exampleClassArtwork,
    coverImageSrc: exampleShcuCover,
    brandAccent: "#18364b",
    headerMetadata: [{ label: "Sessions", value: workshop ? "1" : "4" }],
    title: workshop ? "Introduction to AI" : pilotClass.title,
    description: workshop ? "One-hour introductory workshop" : pilotClass.description,
    instructors: [{ ...pilotClass.instructor, photoSrc: examplePortrait, messageHref: "#/messages?thread=welcome" }],
    session: {
      title: lesson.title,
      detail: lesson.detail,
      description: "Explore practical ways to use AI responsibly.",
    },
    delivery,
    activities: items.map((item) => ({
      ...item,
      state: mode === "completed" || (!workshop && item.id === "intro") ? "complete" : "available",
      openAllowed: true,
    })),
    selectedActivityId: selected,
    progress: {
      label: "Class progress",
      value: mode === "completed" ? items.length : workshop ? 0 : 1,
      max: items.length,
    },
    sessionTabId: "overview",
    tabs: [
      {
        id: "overview",
        label: "Overview",
        content: (
          <Typography as="p">Learn how to evaluate AI-generated information and apply it to everyday tasks.</Typography>
        ),
      },
      { id: "discussions", label: "Discussions", content: <DiscussionExample /> },
      {
        id: "resources",
        label: "Resources",
        content: <Typography as="p">Session worksheet and practice guide.</Typography>,
      },
      {
        id: "notes",
        label: "My notes",
        content: (
          <Stack>
            <Field label="Session notes">
              <Textarea
                value={notes[lesson.id] ?? savedNotes[lesson.id] ?? ""}
                onChange={(event) => setNotes((previous) => ({ ...previous, [lesson.id]: event.target.value }))}
              />
            </Field>
            <Button
              className="self-start"
              disabled={(notes[lesson.id] ?? "") === (savedNotes[lesson.id] ?? "")}
              onClick={() => setSavedNotes((previous) => ({ ...previous, [lesson.id]: notes[lesson.id] ?? "" }))}
            >
              Save notes
            </Button>
            {savedNotes[lesson.id] !== undefined && notes[lesson.id] === savedNotes[lesson.id] && (
              <p role="status">Notes saved.</p>
            )}
          </Stack>
        ),
      },
    ],
    selectedTab: tab,
  };
  return (
    <LearnerClassPage
      state={state}
      focused={focused}
      onTabChange={setTab}
      onSelectActivity={(id) => {
        setSelected(id);
        setMedia({ kind: "idle" });
        setTab("overview");
      }}
    />
  );
}

export const PhaseOneWorkshop: Story = { render: () => <PilotClass workshop mode="live" /> };
export const PhaseTwoProgram: Story = {
  render: () => <PilotClass />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("AI & Digital Skills");
    const header = canvas.getByRole("heading", { name: "AI & Digital Skills", level: 1 }).closest("header")!;
    await expect(header.querySelector("[data-record-cover] img")).toBeVisible();
    await expect(within(header).getByText("Jordan Williams")).toBeVisible();
    await expect(canvas.getByText("Jordan Williams")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Message Jordan Williams" })).toHaveAttribute(
      "href",
      "#/messages?thread=welcome",
    );
    await userEvent.click(canvas.getByRole("tab", { name: "Resources" }));
    await expect(canvas.getByText("Session worksheet and practice guide.")).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "My notes" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Session notes" }), "Check the source.");
    await userEvent.click(canvas.getByRole("button", { name: "Save notes" }));
    await expect(canvas.getByText("Notes saved.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Open Digital productivity" }));
    await expect(canvas.getByRole("heading", { name: "Digital productivity", level: 2 })).toBeVisible();
  },
};
export const Recorded: Story = {
  render: () => <PilotClass />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open recording" }));
    const video = canvasElement.querySelector("video");
    await expect(video).toBeInTheDocument();
    await expect(video).toHaveAttribute("controls");
    await userEvent.click(canvas.getByRole("tab", { name: "My notes" }));
    await expect(canvasElement.querySelector("video")).toBe(video);
    await expect(video).toBeVisible();
    await expect(canvas.getAllByRole("tablist")).toHaveLength(1);
    await expect(canvas.getByRole("progressbar", { name: "Class progress" })).toHaveAttribute("aria-valuenow", "1");
    await userEvent.click(canvas.getByRole("button", { name: "Open Digital productivity" }));
    await expect(canvasElement.querySelector("video")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Hide class outline" }));
    await expect(canvas.queryByRole("region", { name: "Class activities" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Show class outline" }));
    await expect(canvas.getByRole("region", { name: "Class activities" })).toBeVisible();
  },
};
export const Synchronized: Story = {
  render: () => <PilotClass mode="synchronized" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open recording" }));
    await expect(canvasElement.querySelector("video")).not.toHaveAttribute("controls");
    await userEvent.click(canvas.getByRole("button", { name: "Enable sound" }));
    await expect(canvas.getByRole("button", { name: "Mute sound" })).toBeVisible();
  },
};
export const Independent: Story = { render: () => <PilotClass mode="independent" /> };
export const InPerson: Story = { render: () => <PilotClass mode="in-person" /> };
export const Completed: Story = { render: () => <PilotClass mode="completed" /> };
export const Loading: Story = {
  render: () => <LearnerClassPage state={{ kind: "loading" }} onTabChange={() => undefined} />,
};
export const Restricted: Story = {
  render: () => (
    <LearnerClassPage
      state={{ kind: "restricted", message: "Class access is unavailable." }}
      onTabChange={() => undefined}
    />
  ),
};
export const Error: Story = {
  render: () => (
    <LearnerClassPage state={{ kind: "error", message: "Class could not be loaded." }} onTabChange={() => undefined} />
  ),
};

export const RecordedVisualReview: Story = { render: () => <PilotClass /> };

export const DiscussionsVisualReview: Story = { render: () => <PilotClass initialTab="discussions" /> };
export const DiscussionParticipation: Story = {
  render: () => <PilotClass initialTab="discussions" />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await expect(c.getByRole("main")).toHaveAccessibleName("AI & Digital Skills");
    const topic = c.getByRole("button", { name: "Evaluating information online" });
    await expect(topic.closest("li")).toHaveTextContent(
      "Session 2 · Source evaluation · Jordan Williams · Dec 4 · 10:00 AM",
    );
    await userEvent.click(topic);
    await expect(c.getByText("Dec 6 · 8:30 AM · Edited")).toBeVisible();
    const editor = await c.findByRole("textbox", { name: /^Message\b/ });
    await userEvent.click(editor);
    document.execCommand("insertText", false, "Compare evidence from independent sources.");
    await expect(editor).toHaveTextContent("Compare evidence from independent sources.");
    await userEvent.click(c.getByRole("button", { name: "Post reply" }));
    await expect(c.getByText("Compare evidence from independent sources.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Back to topics" }));
    await expect(c.getByRole("button", { name: "Responsible AI reflection" })).toBeVisible();
  },
};

export const InstructionalFocus: Story = {
  render: () => <PilotClass focused mode="independent" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("AI & Digital Skills");
    await expect(canvas.queryByText("Jordan Williams")).not.toBeInTheDocument();
    await expect(canvas.queryByRole("region", { name: "Class activities" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Next activity" }));
    await expect(canvas.getByRole("heading", { name: "Digital productivity", level: 2 })).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: "Show class outline" }));
    await expect(canvas.getByRole("region", { name: "Class activities" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Previous activity" }));
    await expect(canvas.getByRole("heading", { name: "Working with AI", level: 2 })).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "My notes" }));
    await expect(canvas.getByRole("textbox", { name: "Session notes" })).toBeVisible();
  },
};

function ClassWorkspace() {
  const [tab, setTab] = useState("overview");
  return (
    <LearnerClassPage
      onTabChange={setTab}
      state={{
        kind: "ready",
        title: "Algebra I",
        description:
          "Details, pinned curriculum, schedule, learner work, and released outcomes in one Class experience.",
        instructors: [],
        activities: [],
        actions: (
          <Button asChild variant="secondary">
            <a href="#learning">Back to My Learning</a>
          </Button>
        ),
        related: (
          <Typography as="p" tone="muted">
            Class connections and report links appear here.
          </Typography>
        ),
        tabsLabel: "Class workspace views",
        selectedTab: tab,
        tabs: [
          { id: "overview", label: "Overview", content: <Typography as="p">Resume where you left off.</Typography> },
          { id: "grades", label: "Released grades", content: <Typography as="p">No released grades yet.</Typography> },
        ],
      }}
    />
  );
}

export const WorkspaceWithoutSession: Story = {
  render: () => <ClassWorkspace />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Algebra I" })).toBeVisible();
    await expect(canvas.getByText("Class connections and report links appear here.")).toBeVisible();
    const tabs = canvas.getByRole("tablist", { name: "Class workspace views" });
    await userEvent.click(within(tabs).getByRole("tab", { name: "Released grades" }));
    await expect(canvas.getByText("No released grades yet.")).toBeVisible();
  },
};
