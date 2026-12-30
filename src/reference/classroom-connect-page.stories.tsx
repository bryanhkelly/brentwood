import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, ClassroomConnectPage, Notice, type QuestionResponseValue } from "../index";
import { deferredContentLoaded } from "../testing/deferred-content";

const meta = {
  title: "07 Product pages/Learner/Classroom Connect",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [code, setCode] = useState("");
  const [connected, setConnected] = useState(false);
  const [answer, setAnswer] = useState<QuestionResponseValue>("");
  const [submitted, setSubmitted] = useState(false);
  return (
    <ClassroomConnectPage
      title="Example classroom"
      connection={{
        code,
        onCodeChange: setCode,
        connection: connected ? { kind: "connected", roomLabel: "Example room" } : { kind: "not-connected" },
        command: { kind: "idle" },
        canPair: true,
        canLeave: true,
        onPair: () => setConnected(code === "DEMO-ABCDE"),
        onLeave: () => {
          setConnected(false);
          setSubmitted(false);
        },
      }}
      response={{
        state: connected
          ? {
              kind: "open",
              question: {
                id: "q1",
                title: "Describe a reliable source",
                response: { kind: "long-text" },
              },
            }
          : { kind: "waiting", detail: "Pair first." },
        value: answer,
        onChange: setAnswer,
        command: submitted ? { kind: "accepted", detail: "Response recorded privately." } : { kind: "idle" },
        canSubmit: connected,
        valid: typeof answer === "string" && !!answer.trim(),
        onSubmit: () => setSubmitted(true),
      }}
    />
  );
}
export const Reference: Story = { render: () => <Example /> };

function LearnerJoinExample() {
  const [code, setCode] = useState("");
  const [mode, setMode] = useState<"personal" | "registered">("personal");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [connected, setConnected] = useState(false);
  const [answer, setAnswer] = useState("");
  const [recorded, setRecorded] = useState(false);
  const ready = !!code.trim() && (mode === "registered" ? false : !!location && !!category);
  return (
    <ClassroomConnectPage
      title="Join a facilitator-led classroom and participate on your own device."
      actions={<Button variant="outline">My Learning</Button>}
      connection={{
        code,
        onCodeChange: setCode,
        connection: connected
          ? {
              kind: "connected",
              roomLabel: "You are connected to the class.",
              observedLabel: "Recent device contact confirmed.",
            }
          : { kind: "not-connected" },
        command: connected
          ? { kind: "accepted", detail: "Device connection accepted. Checking classroom state." }
          : { kind: "idle" },
        canPair: true,
        canLeave: true,
        ready,
        codeLabel: "Classroom join link or code",
        pairLabel: "Join classroom",
        leaveLabel: "Leave classroom",
        onPair: () => setConnected(true),
        onLeave: () => setConnected(false),
        device: {
          mode,
          onModeChange: setMode,
          locations: [{ id: "harbor", name: "Harbor Hall" }],
          location,
          onLocationChange: setLocation,
          categories: location ? ["laptop", "tablet"] : [],
          category,
          onCategoryChange: setCategory,
        },
      }}
      playback={connected ? <Notice tone="info">Shared playback is in focus.</Notice> : undefined}
      activities={
        connected
          ? [
              {
                id: "a1",
                title: "Browser check-in",
                body: "Name one thing you learned today.",
                state: recorded ? "recorded" : "open",
                value: answer,
                onChange: setAnswer,
                onSubmit: () => setRecorded(true),
                enabled: true,
              },
              {
                id: "a2",
                title: "Warm-up poll",
                body: "Which tool did you use?",
                state: "closed",
                options: ["Search", "Chat"],
                value: "",
                onChange: () => undefined,
                onSubmit: () => undefined,
                enabled: false,
                results: <Notice tone="info">Search: 3 · Chat: 5</Notice>,
              },
            ]
          : []
      }
      conversation={connected ? <Notice tone="info">Session conversation.</Notice> : undefined}
    />
  );
}

/** Device type, learning location and personal device, then several released activities. */
export const LearnerJoin: Story = {
  render: () => <LearnerJoinExample />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { name: "Classroom Connect" })).toBeVisible();
    const join = c.getByRole("button", { name: "Join classroom" });
    await userEvent.type(c.getByRole("textbox", { name: "Classroom join link or code" }), "ROOM-1234");
    await expect(join).toBeDisabled();
    await userEvent.selectOptions(c.getByLabelText("Learning location", { exact: true }), "harbor");
    await userEvent.selectOptions(c.getByLabelText("Personal device", { exact: true }), "laptop");
    await userEvent.click(join);
    await expect(c.getByText("You are connected to the class.", { exact: true })).toBeVisible();
    await expect(c.getByText("Recent device contact confirmed.", { exact: true })).toBeVisible();
    await userEvent.type(c.getByLabelText("Your response (required)", { exact: true }), "Browser acceptance response.");
    await userEvent.click(c.getByRole("button", { name: "Submit response" }));
    await expect(c.getByText("Response recorded.", { exact: true })).toBeVisible();
    await expect(c.getByText("This activity has closed.")).toBeVisible();
    await expect(c.getByRole("button", { name: "Leave classroom" })).toBeVisible();
  },
};

/** A site-registered device needs no location; an unregistered browser is told how to register. */
export const RegisteredDevice: Story = {
  render: () => (
    <ClassroomConnectPage
      title="Join a facilitator-led classroom."
      connection={{
        code: "",
        onCodeChange: () => undefined,
        connection: { kind: "not-connected" },
        command: { kind: "idle" },
        canPair: true,
        onPair: () => undefined,
        device: {
          mode: "registered",
          onModeChange: () => undefined,
          locations: [],
          location: "",
          onLocationChange: () => undefined,
          categories: [],
          category: "",
          onCategoryChange: () => undefined,
        },
      }}
      activities={[]}
    />
  ),
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    await expect(within(canvasElement).getByText(/not registered as a classroom device/)).toBeVisible();
  },
};
