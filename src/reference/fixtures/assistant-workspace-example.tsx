import { useState } from "react";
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
  Notice,
  type AssistantProposal,
  type OperationState,
} from "../../index";

const initialProposal: AssistantProposal = {
  id: "reminder",
  summary: "Prepare an example review reminder.",
  details: "This would create a draft reminder only, not send a message.",
  state: "proposed",
};
export function AssistantExample({ preview = false }: { preview?: boolean }) {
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
        {state === "failed" && <Notice tone="danger">Example request failed. Your draft is retained.</Notice>}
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
