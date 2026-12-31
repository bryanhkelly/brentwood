import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { ArrowUp, History, ListTree, Square } from "lucide-react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Inline, Stack } from "../ui/layout";
import { DropdownMenu } from "../ui/menu";
import { Tooltip } from "../ui/tooltip";
import { Input } from "../ui/input";
import { ProductIcon } from "../ui/product-icon";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { ActionFooter } from "./action-footer";
import { AssistantAnswerActions, type AssistantAnswerFeedback } from "./assistant-answer-actions";
import { AssistantMessage, type AssistantProposal } from "./assistant-message";
import { AsyncOperationStatus, type OperationState } from "./action-state";
import { Notice } from "./notice";
import { PageSection } from "./page-section";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { SupplementalPanel } from "./supplemental-panel";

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
  frameId,
}: AssistantExampleProps & PageFrameOptions) {
  const titleId = useId();
  const [review, setReview] = useState(false);
  return (
    <PageFrame id={frameId} width="reading" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title={title}
        subtitle="Review the information and suggested actions. Nothing happens until you approve it."
      />
      <Stack gap="relaxed" className="mt-[var(--space-relaxed)]">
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

/**
 * Where a reply stands. While writing, `label` says what is being done now. A failed reply says why in plain
 * words; offer retry only when asking again is safe.
 */
export type AssistantReplyState =
  | { kind: "writing"; label?: string }
  | { kind: "failed"; reason: string; onRetry?: () => void }
  | { kind: "stopped"; onRetry?: () => void };

export type { AssistantAnswerFeedback };

function replyText(reply: AssistantReplyState) {
  if (reply.kind === "writing") return reply.label ?? "Writing an answer…";
  return reply.kind === "stopped" ? "You stopped this answer." : reply.reason;
}

/** Asks for a missing birth date before the first question. The host decides who may continue. */
export type AssistantBirthDateRequest = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  saving?: boolean;
  error?: string;
};

function BirthDateRequest({ request }: { request: AssistantBirthDateRequest }) {
  const { value, onChange, onSubmit, saving = false, error } = request;
  return (
    <form
      aria-label="Confirm your birth date"
      className="mx-auto w-full max-w-md p-[var(--space-standard)]"
      onSubmit={(event) => {
        event.preventDefault();
        if (value) onSubmit();
      }}
    >
      <PageSection
        title="Confirm your birth date"
        description="Ask is for people 18 and older. We save your birth date to your account, so you only enter it once."
      >
        <Field label="Birth date" required error={error}>
          <Input
            type="date"
            name="bday"
            autoComplete="bday"
            disabled={saving}
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        </Field>
        <Inline>
          <Button type="submit" loading={saving} disabled={saving || !value}>
            Continue
          </Button>
        </Inline>
      </PageSection>
    </form>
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
  messages: readonly (ComponentProps<typeof AssistantMessage> & {
    id: string;
    content?: ReactNode;
    /** Replaces the body while a reply is being written or when none was produced. */
    reply?: AssistantReplyState;
    /** Plain text a person can copy from a written answer. */
    copyText?: string;
    feedback?: AssistantAnswerFeedback;
  })[];
  /** A question is on its way or being answered: the draft stays editable and sending waits. */
  sending?: boolean;
  /** Stops the answer being written. The stop button takes the place of send while `sending`. */
  onStop?: () => void;
  stopping?: boolean;
  /** Something the person asked for did not happen, such as sending or deleting. */
  failure?: string;
  /** The open conversation or the list is loading, or could not be loaded. */
  loading?: boolean;
  loadFailure?: { message: string; onRetry: () => void };
  /** Why this person can't use Ask. Replaces the conversation and message box. */
  unavailable?: string;
  birthDate?: AssistantBirthDateRequest;
  /** Present when older conversations can be loaded. */
  onLoadMoreThreads?: () => void;
  loadingMoreThreads?: boolean;
  activities?: ReactNode;
  preferences?: ReactNode;
  onOpenPreferences?: () => void;
  onFind?: () => void;
  help?: (onExit: () => void) => ReactNode;
  attachmentCount?: number;
  attachments?: ReactNode;
  draft: string;
  /** Longest question the host accepts. */
  maxLength?: number;
  suggestions: readonly string[];
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  onChoose: (id: string) => void;
  onNew: () => void;
  onDelete: () => void;
  onReview?: (id: string) => void;
  onDecline?: (id: string) => void;
  onExpand?: () => void;
  onCollapse?: () => void;
  onClose?: () => void;
};

export type AssistantWorkspacePageProps = PageFrameOptions &
  (AssistantExampleProps | { conversation: ConversationProps });

export function AssistantWorkspacePage(props: AssistantWorkspacePageProps) {
  if ("conversation" in props) return <AssistantConversation {...props.conversation} frameId={props.frameId} />;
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
  sending = false,
  onStop,
  stopping = false,
  maxLength = 4000,
  failure,
  loading = false,
  loadFailure,
  unavailable,
  birthDate,
  onLoadMoreThreads,
  loadingMoreThreads = false,
  activities,
  preferences,
  onOpenPreferences,
  onFind,
  help,
  attachments,
  attachmentCount = 0,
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
  onCollapse,
  onClose,
  frameId,
}: ConversationProps & PageFrameOptions) {
  const titleId = useId();
  const historyId = useId();
  const [confirm, setConfirm] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [historyOpen, setHistoryOpen] = useState(
    () => mode === "workspace" && typeof window !== "undefined" && window.matchMedia("(min-width: 1280px)").matches,
  );
  const [view, setView] = useState<"conversation" | "activities" | "preferences" | "help">("conversation");
  const [showAttachments, setShowAttachments] = useState(false);
  const previousMode = useRef(mode);
  const stream = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const visibleThreads = threads.filter((thread) => thread.title.toLowerCase().includes(query.trim().toLowerCase()));
  const pending = messages.find((message) => message.proposal?.id === confirm)?.proposal;
  const current = threads.find((thread) => thread.id === activeId);
  const lastMessage = messages.at(-1);
  const lastMessageKey = lastMessage && `${lastMessage.id}:${lastMessage.reply?.kind ?? "written"}`;
  const questions = messages.filter((message) => message.author === "user");
  const [pinnedId, setPinnedId] = useState<string>();
  const pinned = questions.find((question) => question.id === pinnedId);
  const placed = useRef({ activeId, questions: 0, atEnd: true });
  const ready = enabled && !unavailable && !birthDate;
  const canSend = Boolean(draft.trim()) && !sending && !loading && !loadFailure;
  useEffect(() => {
    if (view !== "conversation" || !stream.current) return;
    // Start at the latest question, so its answer is read from the beginning. Someone who scrolled
    // back to read something else while waiting stays where they are.
    const { atEnd, activeId: shownId, questions: shown } = placed.current;
    if (atEnd || shownId !== activeId || questions.length > shown) showQuestion(questions.at(-1)?.id);
    placed.current = { ...placed.current, activeId, questions: questions.length };
    notePosition();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when the conversation moves on, not on every render
  }, [activeId, lastMessageKey, view]);
  useEffect(() => {
    if (previousMode.current === mode) return;
    previousMode.current = mode;
    setHistoryOpen(mode === "workspace" && window.matchMedia("(min-width: 1280px)").matches);
    document.getElementById(titleId)?.focus({ preventScroll: true });
  }, [mode, titleId]);
  function questionElements() {
    return [...(stream.current?.querySelectorAll<HTMLElement>("[data-ask-question]") ?? [])];
  }
  function showQuestion(id: string | undefined, focus = false) {
    const element = questionElements().find((question) => question.dataset.askQuestion === id);
    if (!stream.current || !element) return;
    stream.current.scrollTop += element.getBoundingClientRect().top - stream.current.getBoundingClientRect().top;
    if (focus) element.focus({ preventScroll: true });
  }
  /** Pins the question whose answer is being read once the question itself has scrolled away. */
  function notePosition() {
    const area = stream.current;
    if (!area) return;
    const top = area.getBoundingClientRect().top;
    let passed: string | undefined;
    for (const element of questionElements()) {
      const box = element.getBoundingClientRect();
      if (box.bottom <= top + 1) passed = element.dataset.askQuestion;
      else {
        if (box.top < top + 48) passed = undefined;
        break;
      }
    }
    setPinnedId(passed);
    placed.current.atEnd = area.scrollHeight - area.scrollTop - area.clientHeight < 48;
  }
  function choose(id: string) {
    onChoose(id);
    setView("conversation");
    setShowAttachments(false);
    if (mode === "panel" || !window.matchMedia("(min-width: 1280px)").matches) setHistoryOpen(false);
  }
  function newConversation() {
    onNew();
    setView("conversation");
    setShowAttachments(false);
    if (mode === "panel" || !window.matchMedia("(min-width: 1280px)").matches) setHistoryOpen(false);
  }
  const history = (
    <section
      id={historyId}
      aria-label="Conversation history"
      className="min-h-0 min-w-0 overflow-y-auto border-border p-[var(--space-standard)]"
    >
      <Stack gap="compact">
        <Typography as="h2" variant="subheading">
          Conversations
        </Typography>
        <Field label="Search conversations">
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search history"
          />
        </Field>
        {visibleThreads.length === 0 && (
          <Typography as="p" variant="caption" tone="muted">
            {threads.length ? "No conversations match your search." : "Your conversations will appear here."}
          </Typography>
        )}
        <ul className="space-y-1">
          {visibleThreads.map((thread) => (
            <li key={thread.id}>
              <Button
                variant={thread.id === activeId ? "secondary" : "ghost"}
                aria-current={thread.id === activeId ? "true" : undefined}
                className="w-full justify-start text-start"
                onClick={() => choose(thread.id)}
              >
                {thread.title}
              </Button>
            </li>
          ))}
        </ul>
        {onLoadMoreThreads && (
          <Button
            variant="outline"
            loading={loadingMoreThreads}
            disabled={loadingMoreThreads}
            onClick={onLoadMoreThreads}
          >
            Show older conversations
          </Button>
        )}
      </Stack>
    </section>
  );
  const toolbarActions = (
    <Inline gap="none" wrap={false}>
      <Tooltip content="New conversation" describe={false}>
        <Button variant="ghost" size="icon" aria-label="New conversation" onClick={newConversation} disabled={!ready}>
          <ProductIcon name="edit" />
        </Button>
      </Tooltip>
      <Tooltip content="Conversation history" describe={false}>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Conversation history"
          aria-expanded={historyOpen}
          aria-controls={historyOpen ? historyId : undefined}
          onClick={() => setHistoryOpen(!historyOpen)}
        >
          <History aria-hidden="true" />
        </Button>
      </Tooltip>
      {ready && view === "conversation" && questions.length > 1 && (
        <DropdownMenu
          label="Questions in this conversation"
          appearance="ghost"
          triggerLabel="Questions in this conversation"
          triggerContent={<ListTree aria-hidden="true" />}
          items={questions.map(({ id, body }) => ({ id, label: body }))}
          onSelect={(id) => showQuestion(id, true)}
        />
      )}
      <DropdownMenu
        label="Ask options"
        iconOnly
        appearance="ghost"
        items={[
          ...(onFind ? [{ id: "find", label: "Find in workspace" }] : []),
          ...(help ? [{ id: "help", label: "Help & learning" }] : []),
          ...(enabled && activities ? [{ id: "activities", label: "My activities" }] : []),
          ...(onOpenPreferences || preferences ? [{ id: "preferences", label: "Ask preferences" }] : []),
          ...(current
            ? [{ id: "delete", label: "Delete conversation", destructive: true, separatorBefore: true }]
            : []),
        ]}
        onSelect={(id) => {
          if (id === "find") onFind?.();
          if (id === "help") setView("help");
          if (id === "activities") setView("activities");
          if (id === "preferences") {
            if (onOpenPreferences) onOpenPreferences();
            else setView("preferences");
          }
          if (id === "delete") setDeleteOpen(true);
        }}
      />
      {mode === "panel" && onExpand && (
        <Tooltip content="Open full Ask workspace" describe={false}>
          <Button variant="ghost" size="icon" aria-label="Open full Ask workspace" onClick={onExpand}>
            <ProductIcon name="focus" />
          </Button>
        </Tooltip>
      )}
      {mode === "workspace" && onCollapse && (
        <Tooltip content="Return to docked Ask" describe={false}>
          <Button variant="ghost" size="icon" aria-label="Return to docked Ask" onClick={onCollapse}>
            <ProductIcon name="back" />
          </Button>
        </Tooltip>
      )}
      {mode === "workspace" && onClose && (
        <Tooltip content="Close Ask and return to workspace" describe={false}>
          <Button variant="ghost" size="icon" aria-label="Close Ask" onClick={onClose}>
            <ProductIcon name="close" />
          </Button>
        </Tooltip>
      )}
    </Inline>
  );
  const toolbar = (
    <header className="shrink-0 border-b border-border px-[var(--space-standard)] py-[var(--space-compact)]">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-1">
        <Typography as="h1" id={titleId} variant="subheading" tabIndex={-1}>
          {title}
        </Typography>
        {toolbarActions}
      </div>
      <Typography as="p" variant="caption" tone="muted" className="break-words">
        {context}
      </Typography>
    </header>
  );
  const conversation = (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {view !== "conversation" ? (
        <div className="min-h-0 flex-1 overflow-y-auto p-[var(--space-standard)]">
          <Stack>
            <Button variant="ghost" onClick={() => setView("conversation")}>
              <ProductIcon name="back" /> Back to conversation
            </Button>
            {view === "help" ? help?.(() => setView("conversation")) : view === "activities" ? activities : preferences}
          </Stack>
        </div>
      ) : !enabled ? (
        <div className="p-[var(--space-standard)]">
          <Notice tone="info">Ask is turned off in your AI assistance preferences.</Notice>
        </div>
      ) : unavailable ? (
        <div className="p-[var(--space-standard)]">
          <Notice tone="info">{unavailable}</Notice>
        </div>
      ) : birthDate ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <BirthDateRequest request={birthDate} />
        </div>
      ) : (
        <>
          <div className="relative flex min-h-0 flex-1 flex-col">
            {pinned && (
              <div className="absolute inset-x-0 top-0 z-10 border-b border-border bg-card px-[var(--space-standard)]">
                <div className="mx-auto max-w-3xl">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-start"
                    aria-label={`Back to your question: ${pinned.body}`}
                    onClick={() => showQuestion(pinned.id, true)}
                  >
                    <ArrowUp aria-hidden="true" />
                    <span className="min-w-0 truncate">{pinned.body}</span>
                  </Button>
                </div>
              </div>
            )}
            <div
              ref={stream}
              onScroll={notePosition}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-[var(--space-standard)]"
            >
              <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col">
                {loadFailure ? (
                  <Notice tone="danger">
                    <Stack gap="compact">
                      <span>{loadFailure.message}</span>
                      <Inline>
                        <Button variant="outline" size="sm" onClick={loadFailure.onRetry}>
                          Try again
                        </Button>
                      </Inline>
                    </Stack>
                  </Notice>
                ) : loading ? (
                  <Typography as="p" variant="body" tone="muted" role="status">
                    Loading your conversation…
                  </Typography>
                ) : messages.length === 0 ? (
                  <div className="my-auto py-[var(--space-relaxed)]">
                    <Stack align="center" gap="relaxed">
                      <ProductIcon name="ai" size="display" className="text-muted-foreground" />
                      <Typography as="h2" variant="section" className="text-center">
                        What can I help you with?
                      </Typography>
                      <Typography as="p" variant="caption" tone="muted" className="text-center">
                        Explore, learn and get things done.
                      </Typography>
                      <Stack gap="compact" className="w-full max-w-md">
                        {suggestions.slice(0, 3).map((suggestion) => (
                          <Button
                            key={suggestion}
                            variant="ghost"
                            className="w-full justify-between text-start"
                            onClick={() => {
                              onDraftChange(suggestion);
                              composer.current?.focus();
                            }}
                          >
                            <span className="min-w-0">{suggestion}</span>
                            <ArrowUp aria-hidden="true" />
                          </Button>
                        ))}
                      </Stack>
                    </Stack>
                  </div>
                ) : (
                  <section aria-label="Conversation" aria-live="polite">
                    <Stack gap="relaxed">
                      {messages.map(({ id, content, reply, copyText, feedback, ...message }) => (
                        <Stack
                          key={id}
                          gap="compact"
                          data-ask-question={message.author === "user" ? id : undefined}
                          tabIndex={message.author === "user" ? -1 : undefined}
                        >
                          <AssistantMessage
                            {...message}
                            body={reply ? replyText(reply) : message.body}
                            blocks={reply ? undefined : message.blocks}
                            evidence={reply ? undefined : message.evidence}
                            presentation="conversation"
                            footer={
                              (copyText || feedback) && !reply ? (
                                <AssistantAnswerActions copyText={copyText} feedback={feedback} />
                              ) : (
                                message.footer
                              )
                            }
                            onReview={setConfirm}
                            onDecline={onDecline}
                          >
                            {message.children}
                            {reply && reply.kind !== "writing" && reply.onRetry && (
                              <Inline>
                                <Button variant="outline" size="sm" disabled={sending} onClick={reply.onRetry}>
                                  Ask again
                                </Button>
                              </Inline>
                            )}
                          </AssistantMessage>
                          {content}
                        </Stack>
                      ))}
                    </Stack>
                  </section>
                )}
              </div>
            </div>
          </div>
          <div className="shrink-0 px-[var(--space-standard)] pb-[var(--space-standard)]">
            <div className="mx-auto max-w-3xl">
              {failure && (
                <Notice tone="danger" className="mb-[var(--space-compact)]">
                  {failure}
                </Notice>
              )}
              <form
                className="rounded-lg border border-input bg-card"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (canSend) {
                    onSubmit();
                    setShowAttachments(false);
                    composer.current?.focus();
                  }
                }}
              >
                {showAttachments && attachments && (
                  <div className="max-h-44 overflow-y-auto border-b border-border p-[var(--space-standard)]">
                    {attachments}
                  </div>
                )}
                <Textarea
                  ref={composer}
                  aria-label="Message Ask"
                  placeholder="Ask anything..."
                  rows={2}
                  value={draft}
                  onChange={(event) => onDraftChange(event.target.value)}
                  maxLength={maxLength}
                  className="min-h-12 resize-none border-0"
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                      event.preventDefault();
                      if (canSend) event.currentTarget.form?.requestSubmit();
                    }
                  }}
                />
                <div className="flex flex-wrap items-center justify-between gap-1 p-[var(--space-compact)]">
                  <Inline gap="compact">
                    {attachments && (
                      <Tooltip content="Add attachments" describe={false}>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Add attachments"
                          aria-expanded={showAttachments}
                          onClick={() => setShowAttachments(!showAttachments)}
                        >
                          <ProductIcon name="add" />
                        </Button>
                      </Tooltip>
                    )}
                    {attachmentCount > 0 && (
                      <Typography as="span" variant="caption" tone="muted">
                        {attachmentCount} selected
                      </Typography>
                    )}
                  </Inline>
                  {sending && onStop ? (
                    <Tooltip content="Stop" describe={false}>
                      <Button size="icon" aria-label="Stop answering" disabled={stopping} onClick={onStop}>
                        <Square aria-hidden="true" />
                      </Button>
                    </Tooltip>
                  ) : (
                    <Tooltip content="Send message" describe={false}>
                      <Button type="submit" size="icon" aria-label="Send message" disabled={!canSend}>
                        <ArrowUp aria-hidden="true" />
                      </Button>
                    </Tooltip>
                  )}
                </div>
              </form>
              <Typography as="p" variant="caption" tone="muted" className="mt-1 text-center">
                {boundary}
              </Typography>
            </div>
          </div>
        </>
      )}
    </div>
  );
  const body = (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-card">
      {mode === "workspace" && toolbar}
      <div
        className={
          mode === "workspace"
            ? "flex min-h-0 min-w-0 flex-1 flex-col xl:flex-row"
            : "flex min-h-0 min-w-0 flex-1 flex-col"
        }
      >
        {historyOpen && (
          <div
            className={
              mode === "workspace"
                ? "max-h-56 shrink-0 overflow-y-auto border-b border-border xl:max-h-none xl:w-56 xl:border-b-0 xl:border-e"
                : "max-h-48 shrink-0 overflow-y-auto border-b border-border"
            }
          >
            {history}
          </div>
        )}
        {conversation}
      </div>
      <ActionDialog
        title="Confirm proposed action"
        description={pending?.details}
        open={enabled && pending?.state === "proposed"}
        confirmLabel="Confirm action"
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (pending?.state === "proposed") onReview?.(pending.id);
          setConfirm(null);
        }}
      >
        <Typography as="p" variant="body">
          {pending?.summary}
        </Typography>
      </ActionDialog>
      <ActionDialog
        title="Delete conversation"
        description="This removes the saved conversation from your account. It does not reverse any completed actions."
        open={deleteOpen}
        confirmLabel="Delete conversation"
        destructive
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false);
          onDelete();
        }}
      />
    </div>
  );
  if (mode === "panel") {
    return (
      <div className="h-[75dvh] min-h-80 min-w-0 xl:h-[var(--workspace-available-height)] xl:min-h-0">
        <SupplementalPanel
          title={title}
          titleId={titleId}
          description={context}
          actions={toolbarActions}
          onClose={onClose}
          closeLabel="Close Ask"
        >
          {body}
        </SupplementalPanel>
      </div>
    );
  }
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <div className="flex h-[75dvh] min-h-96 min-w-0 flex-col border border-border">{body}</div>
    </PageFrame>
  );
}
