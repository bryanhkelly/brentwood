import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { ProductIcon } from "../ui/product-icon";
import { Tooltip } from "../ui/tooltip";
import { AssistantMessage } from "./assistant-message";
import { ConversationComposer } from "./conversation-composer";
import { DashboardLayout } from "./dashboard-layout";
import { PageFrame, PageHeader } from "./page-frame";
import { QuestionResponseField } from "./question-response-field";
import { SelectionChip, SelectionChipGroup } from "./selection-chip";

export type ConversationChoice = { id: string; title: string; detail?: string; media?: ReactNode };
export type ConversationQuestionProps = {
  question: string;
  choices?: readonly ConversationChoice[];
  selected: readonly string[];
  onSelection: (id: string, checked: boolean) => void;
  detail: string;
  onDetailChange: (value: string) => void;
  detailLabel?: string;
  detailRequired?: boolean;
  detailLimit?: number;
  detailFirst?: boolean;
};

/** Choice cards supplement, rather than replace, a user's own words. */
export function ConversationQuestion({
  question,
  choices = [],
  selected,
  onSelection,
  detail,
  onDetailChange,
  detailLabel = "Tell me more in your own words",
  detailRequired = false,
  detailLimit = 4000,
  detailFirst = false,
}: ConversationQuestionProps) {
  const instance = useId();
  const field = (
    <QuestionResponseField
      question={{
        id: "conversation-detail-" + instance,
        title: detailLabel,
        required: detailRequired,
        response: { kind: "long-text", rows: 4, maxLength: detailLimit },
      }}
      value={detail}
      onValueChange={(value) => onDetailChange(typeof value === "string" ? value : "")}
    />
  );
  return (
    <Stack>
      {choices.length === 0 && (
        <Typography as="h2" variant="section">
          {question}
        </Typography>
      )}
      {detailFirst && field}
      {choices.length > 0 && (
        <QuestionResponseField
          question={{
            id: "conversation-choices-" + instance,
            title: question,
            response: {
              kind: "multiple-choice",
              options: choices.map((choice) => ({
                id: choice.id,
                label: choice.title,
                description: choice.detail,
                media: choice.media,
              })),
            },
          }}
          value={selected}
          onValueChange={(value) => {
            if (!Array.isArray(value)) return;
            const next = value.map(String);
            for (const choice of choices) {
              if (selected.includes(choice.id) !== next.includes(choice.id)) {
                onSelection(choice.id, next.includes(choice.id));
              }
            }
          }}
        />
      )}
      {!detailFirst && field}
    </Stack>
  );
}

export type ConversationStudioProps = Pick<
  ConversationQuestionProps,
  "question" | "choices" | "selected" | "onSelection"
> & {
  section: string;
  title: string;
  introduction: string;
  context?: ReactNode;
  messages: readonly { id: string; author: "user" | "assistant" | "system"; body: string }[];
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  selectionDirty?: boolean;
  attachments?: ReactNode;
  attachmentCount?: number;
  artifacts: ReactNode;
  composerLabel?: string;
};

/** A chat stream with inline quick choices and an independent artifact rail.
 * The owner supplies the conversation, persistence and authorized domain actions. */
export function ConversationStudio({
  title,
  introduction,
  context,
  messages,
  question,
  choices = [],
  selected,
  onSelection,
  draft,
  onDraftChange,
  onSubmit,
  selectionDirty = false,
  attachments,
  attachmentCount = 0,
  artifacts,
  composerLabel = "Share your ideas, notes or links",
}: ConversationStudioProps) {
  const id = useId();
  const stream = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const [showAttachments, setShowAttachments] = useState(false);
  const [showChoices, setShowChoices] = useState(false);
  const canSend = !!draft.trim() || selectionDirty;
  const lastId = messages.at(-1)?.id;
  useEffect(() => {
    if (stream.current) stream.current.scrollTop = stream.current.scrollHeight;
  }, [lastId, showChoices]);
  const quickChoices = (
    <SelectionChipGroup density="standard">
      {choices.map((choice) => (
        <SelectionChip
          key={choice.id}
          density="standard"
          selected={selected.includes(choice.id)}
          onChange={(checked) => onSelection(choice.id, checked)}
        >
          {choice.title}
        </SelectionChip>
      ))}
    </SelectionChipGroup>
  );
  return (
    <PageFrame width="wide" aria-labelledby={id}>
      <DashboardLayout
        composition="contextual"
        rail={artifacts}
        primary={
          <div className="flex min-h-[30rem] min-w-0 flex-col xl:h-[max(30rem,calc(var(--workspace-available-height)-5rem))]">
            <PageHeader title={title} titleId={id} />
            <div ref={stream} className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-4">
              <section aria-label="Conversation" role="log" aria-live="polite">
                <Stack gap="relaxed">
                  <AssistantMessage
                    author="assistant"
                    presentation="conversation"
                    body={introduction + "\n\n" + question}
                  >
                    {context}
                    {messages.length === 0 && choices.length > 0 && quickChoices}
                  </AssistantMessage>
                  {messages.map((message) => (
                    <AssistantMessage key={message.id} {...message} presentation="conversation" />
                  ))}
                  {messages.length > 0 && showChoices && choices.length > 0 && (
                    <AssistantMessage author="assistant" presentation="conversation" body={question}>
                      {quickChoices}
                    </AssistantMessage>
                  )}
                </Stack>
              </section>
            </div>
            <ConversationComposer
              label={composerLabel}
              draft={draft}
              onDraftChange={onDraftChange}
              canSend={canSend}
              emptyMessage={
                choices.length > 0
                  ? "Write a message or choose an option before sending."
                  : "Write a message before sending."
              }
              inputRef={composer}
              onSubmit={() => {
                onSubmit();
                setShowAttachments(false);
                setShowChoices(false);
              }}
              above={showAttachments && attachments ? attachments : undefined}
              tools={
                <>
                  {attachments && (
                    <Tooltip content="Add attachments" describe={false}>
                      <Button
                        type="button"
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
                      {attachmentCount} references
                    </Typography>
                  )}
                  {messages.length > 0 && choices.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-expanded={showChoices}
                      onClick={() => setShowChoices(!showChoices)}
                    >
                      Quick choices
                    </Button>
                  )}
                  {selectionDirty && (
                    <Typography as="span" variant="caption" tone="muted">
                      Choices ready to send
                    </Typography>
                  )}
                </>
              }
            />
          </div>
        }
      />
    </PageFrame>
  );
}
