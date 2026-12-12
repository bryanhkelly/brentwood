import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ClassroomConnectPage, type QuestionResponseValue } from "../index";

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
