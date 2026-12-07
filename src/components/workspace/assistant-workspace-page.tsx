import { useId, useState, type ComponentProps } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Stack } from "../ui/layout";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { ActionFooter } from "./action-footer";
import { AssistantMessage, type AssistantProposal } from "./assistant-message";
import { AsyncOperationStatus, type OperationState } from "./action-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";

export type AssistantWorkspacePageProps = {
  title: string;
  draft: string;
  question: string;
  state: "idle" | "working" | "failed" | "answered";
  answer: string;
  evidence: ComponentProps<typeof AssistantMessage>["evidence"];
  proposal: AssistantProposal;
  result: OperationState;
  boundary: string;
  onDraftChange: (draft: string) => void;
  onSubmit: () => void;
  onObserveAnswer: () => void;
  onObserveResult: () => void;
  onRefreshResult: () => void;
  onDecline: () => void;
  onConfirm: () => void;
};

export function AssistantWorkspacePage({
  title, draft, question, state, answer, evidence, proposal, result, boundary,
  onDraftChange, onSubmit, onObserveAnswer, onObserveResult, onRefreshResult, onDecline, onConfirm,
}: AssistantWorkspacePageProps) {
  const titleId = useId();
  const [review, setReview] = useState(false);
  return (
    <PageFrame width="reading" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title={title}
        eyebrow="Assistant"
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
                  body={answer}
                  evidence={evidence}
                  proposal={proposal}
                  busy={result.kind === "running"}
                  onReview={() => setReview(true)}
                  onDecline={onDecline}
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
              <Button variant="outline" onClick={onObserveAnswer}>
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
                  onClick={onObserveResult}
                >
                  Observe example result
                </Button>
              ) : result.kind === "partial" ? (
                <Button variant="outline" onClick={onRefreshResult}>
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
              if (draft.trim()) onSubmit();
            }}
          >
            <Field label="Your question">
              <Textarea value={draft} onChange={(event) => onDraftChange(event.target.value)} />
            </Field>
            <ActionFooter>
              <Button type="submit" disabled={!draft.trim()}>
                {state === "failed" ? "Retry question" : "Send question"}
              </Button>
            </ActionFooter>
          </form>
        )}
        <Typography as="p" variant="caption" tone="muted">
          {boundary}
        </Typography>
      </Stack>
      <ActionDialog
        title="Confirm proposed action"
        description={proposal.details}
        open={review}
        confirmLabel="Confirm action"
        onClose={() => setReview(false)}
        onConfirm={() => {
          setReview(false);
          onConfirm();
        }}
      >
        <Typography as="p" variant="body">
          {proposal.summary}
        </Typography>
      </ActionDialog>
    </PageFrame>
  );
}
