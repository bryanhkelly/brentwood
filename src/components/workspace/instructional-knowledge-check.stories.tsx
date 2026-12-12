import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, userEvent, within } from "storybook/test";
import {
  InstructionalKnowledgeCheck,
  Notice,
  type InstructionalCheckpoint,
  type QuestionResponseValue,
} from "../../index";
import { exampleRecording } from "../../reference/fixtures/example-media";

const meta = {
  title: "03 Components/Instructional knowledge check",
  parameters: { layout: "padded" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const checkpointDefinitions: readonly InstructionalCheckpoint[] = [
  {
    id: "manual-checkpoint",
    title: "Check the source",
    seconds: 0.5,
    timecodeOrigin: "manual",
    presentation: "inline",
    questions: [
      {
        id: "source-checked",
        title: "The original source should be checked.",
        required: true,
        response: { kind: "true-false", trueLabel: "True", falseLabel: "False" },
        feedback: <Notice tone="success">Correct. Consult the original source and independent evidence.</Notice>,
      },
    ],
  },
  {
    id: "external-checkpoint",
    title: "Evaluate the evidence",
    seconds: 1,
    timecodeOrigin: "external",
    presentation: "inline",
    repeatable: true,
    questions: [
      {
        id: "evidence-type",
        title: "Which evidence is independent?",
        required: true,
        response: {
          kind: "single-choice",
          options: [
            { id: "publisher", label: "The publisher's own claim" },
            { id: "comparison", label: "A comparison with unrelated reporting" },
          ],
        },
      },
      {
        id: "evidence-reason",
        title: "Explain your choice",
        required: true,
        response: { kind: "long-text", rows: 3 },
        explanation: <p>Released explanation: independent evidence is not controlled by the original claimant.</p>,
      },
    ],
  },
];

function MediaCheckpoints({ initialActive }: { initialActive?: string }) {
  const [active, setActive] = useState<string | undefined>(initialActive);
  const [completed, setCompleted] = useState<readonly string[]>([]);
  const [submitted, setSubmitted] = useState<readonly string[]>([]);
  const [responses, setResponses] = useState<Record<string, QuestionResponseValue>>({});
  const [resumed, setResumed] = useState("None");
  const activeDefinition = checkpointDefinitions.find((checkpoint) => checkpoint.id === active);
  const errors = Object.fromEntries(
    (activeDefinition?.questions ?? []).flatMap((question) =>
      question.required && !String(responses[question.id] ?? "").trim()
        ? [[question.id, "Answer this checkpoint question."]]
        : [],
    ),
  );
  const checkpoints = checkpointDefinitions.map((checkpoint) => ({
    ...checkpoint,
    questions: checkpoint.questions.map((question) => ({
      ...question,
      feedback: submitted.includes(checkpoint.id) ? question.feedback : undefined,
      explanation: submitted.includes(checkpoint.id) ? question.explanation : undefined,
    })),
  }));
  return (
    <>
      <InstructionalKnowledgeCheck
        media={{ title: "Source evaluation lesson", state: exampleRecording, onActivate: () => {} }}
        checkpoints={checkpoints}
        activeCheckpointId={active}
        onActiveCheckpointChange={setActive}
        completedCheckpointIds={completed}
        submittedCheckpointIds={submitted}
        responses={responses}
        onResponseChange={(id, value) => setResponses((current) => ({ ...current, [id]: value }))}
        errors={errors}
        onSubmitCheckpoint={(id) => {
          setSubmitted((current) => [...new Set([...current, id])]);
          setCompleted((current) => [...new Set([...current, id])]);
        }}
        onResume={setResumed}
      />
      <p role="status">Resumed checkpoint: {resumed}</p>
    </>
  );
}

export const ManualAndExternalTimecodeJourney: Story = {
  render: () => <MediaCheckpoints />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const video = canvasElement.querySelector("video")!;
    Object.defineProperty(video, "play", { configurable: true, value: () => Promise.resolve() });
    Object.defineProperty(video, "currentTime", { configurable: true, writable: true, value: 0 });
    video.currentTime = 0.5;
    fireEvent.timeUpdate(video);
    await expect(await canvas.findByText("Check the source", { exact: true })).toBeVisible();
    await expect(canvas.getByText("Authored timecode")).toBeVisible();
    await expect(canvas.queryByText(/Correct. Consult the original source/)).not.toBeInTheDocument();
    await expect(video.paused).toBe(true);
    await userEvent.click(canvas.getByRole("radio", { name: "True" }));
    await userEvent.click(canvas.getByRole("button", { name: "Review submission" }));
    await userEvent.click(canvas.getByRole("button", { name: "Submit responses" }));
    await expect(canvas.getByText(/Correct. Consult the original source/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Resume playback" }));
    await expect(canvas.getByText("Resumed checkpoint: manual-checkpoint")).toBeVisible();
    video.currentTime = 1;
    fireEvent.timeUpdate(video);
    await expect(await canvas.findByText("Evaluate the evidence", { exact: true })).toBeVisible();
    await expect(canvas.getByText("Externally supplied timecode")).toBeVisible();
    await expect(canvas.queryByText(/Released explanation/)).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: "A comparison with unrelated reporting" }));
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Explain your choice(required)" }),
      "It is independently controlled.",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Review submission" }));
    await userEvent.click(canvas.getByRole("button", { name: "Submit responses" }));
    await expect(canvas.getByText(/Released explanation/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Resume playback" }));
    video.currentTime = 0.5;
    fireEvent.timeUpdate(video);
    await expect(canvas.queryByText("Check the source", { exact: true })).not.toBeInTheDocument();
    video.currentTime = 1;
    fireEvent.timeUpdate(video);
    await expect(await canvas.findByText("Evaluate the evidence", { exact: true })).toBeVisible();
  },
};

export const ManualCheckpointVisualReview: Story = {
  render: () => <MediaCheckpoints initialActive="manual-checkpoint" />,
};

export const ExternalCheckpointVisualReview: Story = {
  render: () => <MediaCheckpoints initialActive="external-checkpoint" />,
};

export const OverlayCheckpoint: Story = {
  render: () => (
    <InstructionalKnowledgeCheck
      media={{ title: "Source evaluation lesson", state: exampleRecording, onActivate: () => {} }}
      checkpoints={[
        {
          ...checkpointDefinitions[0]!,
          presentation: "overlay",
          questions: checkpointDefinitions[0]!.questions.map((question) => ({ ...question, feedback: undefined })),
        },
      ]}
      activeCheckpointId="manual-checkpoint"
      onActiveCheckpointChange={() => {}}
      completedCheckpointIds={[]}
      submittedCheckpointIds={[]}
      responses={{}}
      onResponseChange={() => {}}
      onSubmitCheckpoint={() => {}}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    await expect(await canvas.findByRole("dialog", { name: "Check the source" })).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "True" })).toBeVisible();
  },
};
