import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Grid, Inline, Stack } from "../ui/layout";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { AssistantMessage } from "./assistant-message";
import { DashboardLayout } from "./dashboard-layout";
import { PageFrame, PageHeader } from "./page-frame";
import { SelectionCard } from "./selection-card";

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
  const field = (
    <Field label={detailLabel} required={detailRequired}>
      <Textarea
        rows={4}
        maxLength={detailLimit}
        value={detail}
        onChange={(event) => onDetailChange(event.target.value)}
      />
    </Field>
  );
  return (
    <Stack>
      <Typography as="h2" variant="section">
        {question}
      </Typography>
      {detailFirst && field}
      {choices.length > 0 && (
        <Grid columns={2}>
          {choices.map((choice) => (
            <SelectionCard
              key={choice.id}
              kind="checkbox"
              title={choice.title}
              detail={choice.detail}
              media={choice.media}
              checked={selected.includes(choice.id)}
              onChange={(checked) => onSelection(choice.id, checked)}
            />
          ))}
        </Grid>
      )}
      {!detailFirst && field}
    </Stack>
  );
}

export type ConversationStudioProps = ConversationQuestionProps & {
  section: string;
  title: string;
  introduction: string;
  context?: ReactNode;
  messages: readonly { id: string; author: "user" | "assistant" | "system"; body: string }[];
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  attachments?: ReactNode;
  artifacts: ReactNode;
  composerLabel?: string;
};

/** Reusable conversation with structured choice and live artifact slots. The owner
 * supplies persistence, questions, authorized assets and all domain decisions. */
export function ConversationStudio({
  section,
  title,
  introduction,
  context,
  messages,
  draft,
  onDraftChange,
  onSubmit,
  attachments,
  artifacts,
  composerLabel = "Share your ideas, notes or links",
  ...question
}: ConversationStudioProps) {
  const id = useId();
  const composer = (
    <Stack>
      <Field label={composerLabel}>
        <Textarea
          rows={6}
          maxLength={12000}
          value={draft}
          placeholder="Paste a brief, describe your vision, or share anything else that will help."
          onChange={(event) => onDraftChange(event.target.value)}
        />
      </Field>
      {attachments}
      <Inline justify="end">
        <Button disabled={!draft.trim()} onClick={onSubmit}>
          Send
        </Button>
      </Inline>
    </Stack>
  );
  return (
    <PageFrame width="wide" aria-labelledby={id}>
      <DashboardLayout
        composition="contextual"
        rail={artifacts}
        primary={
          <Stack gap="relaxed">
            <PageHeader eyebrow={section} title={title} titleId={id} subtitle={introduction} />
            {context}
            {messages.length === 0 && composer}
            {messages.map((message) => (
              <AssistantMessage key={message.id} {...message} />
            ))}
            <ConversationQuestion {...question} />
            {messages.length > 0 && composer}
          </Stack>
        }
      />
    </PageFrame>
  );
}
