import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Inline, Stack, Surface } from "../ui/layout";
import { Select } from "../ui/select";
import { Input } from "../ui/input";
import { ProductIcon } from "../ui/product-icon";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { ActionFooter } from "./action-footer";
import { AssistantMessage, type AssistantProposal } from "./assistant-message";
import { AsyncOperationStatus, type OperationState } from "./action-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";

type AssistantExampleProps = {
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

function AssistantExamplePage({
  title,
  draft,
  question,
  state,
  answer,
  evidence,
  proposal,
  result,
  boundary,
  onDraftChange,
  onSubmit,
  onObserveAnswer,
  onObserveResult,
  onRefreshResult,
  onDecline,
  onConfirm,
}: AssistantExampleProps) {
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
                <Button variant="outline" onClick={onObserveResult}>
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

type ConversationProps = {
  title: string;
  mode: "panel" | "workspace";
  context: string;
  boundary: string;
  enabled: boolean;
  threads: readonly { id: string; title: string }[];
  activeId: string;
  messages: readonly (ComponentProps<typeof AssistantMessage> & { id: string; content?: ReactNode })[];
  activities?: ReactNode;
  preferences?: ReactNode;
  attachments?: ReactNode;
  draft: string;
  suggestions: readonly string[];
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  onChoose: (id: string) => void;
  onNew: () => void;
  onDelete: () => void;
  onReview: (id: string) => void;
  onDecline: (id: string) => void;
  onExpand?: () => void;
  onClose?: () => void;
};

export type AssistantWorkspacePageProps = AssistantExampleProps | { conversation: ConversationProps };

export function AssistantWorkspacePage(props: AssistantWorkspacePageProps) {
  if ("conversation" in props) return <AssistantConversation {...props.conversation} />;
  return <AssistantExamplePage {...props} />;
}

function AssistantConversation({
  title,
  mode,
  context,
  boundary,
  enabled,
  threads,
  activeId,
  messages,
  activities,
  preferences,
  attachments,
  draft,
  suggestions,
  onDraftChange,
  onSubmit,
  onChoose,
  onNew,
  onDelete,
  onReview,
  onDecline,
  onExpand,
  onClose,
}: ConversationProps) {
  const titleId = useId();
  const [confirm, setConfirm] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [showActivities, setShowActivities] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const visibleThreads = threads.filter(
    (thread) => thread.id === activeId || thread.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const pending = messages.find((message) => message.proposal?.id === confirm)?.proposal;
  const body = (
    <Stack gap="relaxed">
      <Typography as="p" variant="caption" tone="muted">
        {context}
      </Typography>
      <Inline justify="between">
        <Button variant="outline" size="sm" onClick={onNew}>
          <ProductIcon name="add" /> New conversation
        </Button>
        {threads.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setDeleteOpen(true)}>
            <ProductIcon name="remove" /> Delete conversation
          </Button>
        )}
      </Inline>
      {threads.length > 0 && (
        <Field label="Search conversations">
          <Input value={query} onChange={(event) => setQuery(event.target.value)} />
        </Field>
      )}
      {threads.length > 0 && (
        <Field label="Conversation history">
          <Select value={activeId} onChange={(event) => onChoose(event.target.value)}>
            {visibleThreads.map((thread) => (
              <option key={thread.id} value={thread.id}>
                {thread.title}
              </option>
            ))}
          </Select>
        </Field>
      )}
      {enabled && activities && (
        <>
          <Button variant="outline" aria-expanded={showActivities} onClick={() => setShowActivities(!showActivities)}>
            My activities
          </Button>
          {showActivities && activities}
        </>
      )}
      {preferences && (
        <>
          <Button
            variant="outline"
            aria-expanded={showPreferences}
            onClick={() => setShowPreferences(!showPreferences)}
          >
            Ask preferences
          </Button>
          {showPreferences && preferences}
        </>
      )}
      {!enabled ? (
        <Notice tone="info">Ask is turned off in your AI assistance preferences.</Notice>
      ) : (
        <>
          {messages.length === 0 && (
            <Stack>
              <Typography as="h2" variant="section">
                What can I help you with?
              </Typography>
              {suggestions.map((suggestion) => (
                <Button key={suggestion} variant="outline" onClick={() => onDraftChange(suggestion)}>
                  {suggestion}
                </Button>
              ))}
            </Stack>
          )}
          <section aria-label="Conversation" aria-live="polite">
            <Stack>
              {messages.map(({ id, content, ...message }) => (
                <Stack key={id}>
                  <AssistantMessage {...message} onReview={setConfirm} onDecline={onDecline} />
                  {content}
                </Stack>
              ))}
            </Stack>
          </section>
          {attachments && (
            <>
              <Button
                variant="outline"
                aria-expanded={showAttachments}
                onClick={() => setShowAttachments(!showAttachments)}
              >
                Add attachments
              </Button>
              {showAttachments && attachments}
            </>
          )}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (draft.trim()) onSubmit();
            }}
          >
            <Field label="Message Ask">
              <Textarea value={draft} onChange={(event) => onDraftChange(event.target.value)} maxLength={4000} />
            </Field>
            <ActionFooter>
              <Button type="submit" disabled={!draft.trim()}>
                Send message
              </Button>
            </ActionFooter>
          </form>
        </>
      )}
      <Typography as="p" variant="caption" tone="muted">
        {boundary}
      </Typography>
      <ActionDialog
        title="Confirm proposed action"
        description={pending?.details}
        open={enabled && pending?.state === "proposed"}
        confirmLabel="Confirm action"
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (pending?.state === "proposed") onReview(pending.id);
          setConfirm(null);
        }}
      >
        <Typography as="p" variant="body">
          {pending?.summary}
        </Typography>
      </ActionDialog>
      <ActionDialog
        title="Delete conversation"
        description="This removes the saved conversation from this fictional account. It does not reverse any completed actions."
        open={deleteOpen}
        confirmLabel="Delete conversation"
        destructive
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false);
          onDelete();
        }}
      />
    </Stack>
  );
  if (mode === "panel") {
    return (
      <section aria-labelledby={titleId}>
        <Surface padding="standard">
          <Stack>
            <Inline justify="between">
              <Typography as="h2" id={titleId} variant="section">
                {title}
              </Typography>
              <Inline>
                <Button variant="ghost" size="icon" aria-label="Open full Ask workspace" onClick={onExpand}>
                  <ProductIcon name="focus" />
                </Button>
                <Button variant="ghost" size="icon" aria-label="Close Ask" onClick={onClose}>
                  <ProductIcon name="close" />
                </Button>
              </Inline>
            </Inline>
            {body}
          </Stack>
        </Surface>
      </section>
    );
  }
  return (
    <PageFrame width="reading" aria-labelledby={titleId}>
      <PageHeader titleId={titleId} title={title} subtitle="Find information and work with your current workspace." />
      {body}
    </PageFrame>
  );
}
