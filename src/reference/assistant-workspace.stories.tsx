import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  ActionFooter,
  AssistantMessage,
  AsyncOperationStatus,
  Button,
  Field,
  PageFrame,
  PageHeader,
  Stack,
  Textarea,
  Typography,
  WorkspaceNotice,
  type AssistantProposal,
  type OperationState,
} from "../index";
const meta = {
  title: "07 Reference experiences/Assistant workspace",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const initialProposal: AssistantProposal = {
  id: "reminder",
  summary: "Prepare an example review reminder.",
  details: "This would create a draft reminder only, not send a message.",
  state: "proposed",
};
function Example({ preview = false }: { preview?: boolean }) {
  const [draft, setDraft] = useState("");
  const [question, setQuestion] = useState(preview ? "What needs my attention?" : "");
  const [state, setState] = useState<"idle" | "working" | "failed" | "answered">(preview ? "answered" : "idle");
  const [proposal, setProposal] = useState(initialProposal);
  const [review, setReview] = useState(false);
  const [result, setResult] = useState<OperationState>({ kind: "idle" });
  return (
    <PageFrame width="reading" aria-labelledby="assistant-title">
      <PageHeader
        titleId="assistant-title"
        title="Ask Becomuna"
        eyebrow="Example assistant"
        subtitle="Review supplied evidence and proposed actions. Decisions and execution are separate."
      />
      <Stack gap="relaxed" className="mt-6">
        {question && (
          <section aria-label="Conversation">
            <Stack>
              <Typography as="h2" variant="section">
                Conversation
              </Typography>
              <AssistantMessage author="user" body={question} />
              {state === "answered" && (
                <AssistantMessage
                  author="assistant"
                  body="One example submission is awaiting instructor review. You can inspect the supplied evidence before deciding on a reminder."
                  evidence={[{ id: "review", label: "Example review queue — one pending submission" }]}
                  proposal={proposal}
                  busy={result.kind === "running"}
                  onReview={() => setReview(true)}
                  onDecline={() => setProposal((previous) => ({ ...previous, state: "declined" }))}
                />
              )}
            </Stack>
          </section>
        )}
        {state === "working" && (
          <AsyncOperationStatus
            title="Answer preparation"
            state={{ kind: "running" }}
            recovery={
              <Button variant="outline" onClick={() => setState("answered")}>
                Observe example answer
              </Button>
            }
          />
        )}
        {state === "failed" && (
          <WorkspaceNotice tone="danger">Example request failed. Your draft is retained.</WorkspaceNotice>
        )}
        {result.kind !== "idle" && (
          <AsyncOperationStatus
            title="Draft reminder"
            state={result}
            recovery={
              result.kind === "running" ? (
                <Button
                  variant="outline"
                  onClick={() =>
                    setResult({ kind: "partial", detail: "The draft may exist. Refresh the result before retrying." })
                  }
                >
                  Observe example result
                </Button>
              ) : result.kind === "partial" ? (
                <Button variant="outline" onClick={() => setResult({ kind: "succeeded" })}>
                  Refresh action result
                </Button>
              ) : undefined
            }
          />
        )}
        {!question && state !== "working" && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!draft.trim()) return;
              if (state !== "failed") {
                setState("failed");
                return;
              }
              setQuestion(draft.trim());
              setDraft("");
              setState("working");
            }}
          >
            <Field label="Your question">
              <Textarea value={draft} onChange={(event) => setDraft(event.target.value)} />
            </Field>
            <ActionFooter>
              <Button type="submit" disabled={!draft.trim()}>
                {state === "failed" ? "Retry question" : "Send question"}
              </Button>
            </ActionFooter>
          </form>
        )}
        <Typography as="p" variant="caption" tone="muted">
          Fictional response, evidence and action outcomes. No AI provider is called and no reminder is sent.
        </Typography>
      </Stack>
      <ActionDialog
        title="Confirm proposed action"
        description={initialProposal.details}
        open={review}
        confirmLabel="Confirm action"
        onClose={() => setReview(false)}
        onConfirm={() => {
          setReview(false);
          setProposal((previous) => ({ ...previous, state: "confirmed" }));
          setResult({ kind: "running" });
        }}
      >
        <Typography as="p" variant="body">
          {initialProposal.summary}
        </Typography>
      </ActionDialog>
    </PageFrame>
  );
}
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const question = canvas.getByRole("textbox", { name: "Your question" });
    await userEvent.type(question, "What needs my attention?");
    await userEvent.click(canvas.getByRole("button", { name: "Send question" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("Your draft is retained");
    await expect(question).toHaveValue("What needs my attention?");
    await userEvent.click(canvas.getByRole("button", { name: "Retry question" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Processing");
    await userEvent.click(canvas.getByRole("button", { name: "Observe example answer" }));
    await expect(canvas.getByRole("region", { name: "Evidence references" })).toHaveTextContent("Example review queue");
    await userEvent.click(canvas.getByRole("button", { name: "Review action" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Confirm proposed action" })).getByRole("button", { name: "Cancel" }),
    );
    await expect(canvas.getByText("Decision required")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Review action" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Confirm proposed action" })).getByRole("button", {
        name: "Confirm action",
      }),
    );
    await expect(canvas.getByText("Decision confirmed")).toBeVisible();
    await expect(canvas.getByRole("status")).toHaveTextContent("Processing");
    await userEvent.click(canvas.getByRole("button", { name: "Observe example result" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Completed with follow-up");
    await userEvent.click(canvas.getByRole("button", { name: "Refresh action result" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Draft reminder: Completed");
  },
};
export const Decline: Story = {
  render: () => <Example preview />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Not now" }));
    await expect(canvas.getByText("Declined")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Review action" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("status")).not.toBeInTheDocument();
  },
};
export const VisualReview: Story = { render: () => <Example preview /> };
