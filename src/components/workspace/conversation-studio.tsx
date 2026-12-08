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
export type ConversationStudioProps = {
  section: string;
  title: string;
  introduction: string;
  context?: ReactNode;
  messages: readonly { id: string; author: "user" | "assistant" | "system"; body: string }[];
  question: string;
  choices?: readonly ConversationChoice[];
  selected: readonly string[];
  onSelection: (id: string, checked: boolean) => void;
  detail: string;
  onDetailChange: (value: string) => void;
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
  section, title, introduction, context, messages, question, choices = [], selected,
  onSelection, detail, onDetailChange, draft, onDraftChange, onSubmit, attachments,
  artifacts, composerLabel = "Share your ideas, notes or links",
}: ConversationStudioProps) {
  const id = useId();
  return (
    <PageFrame width="wide" aria-labelledby={id}>
      <DashboardLayout composition="contextual" rail={artifacts} primary={
        <Stack gap="relaxed">
          <PageHeader eyebrow={section} title={title} titleId={id} subtitle={introduction} />
          {context}
          {messages.map((message) => <AssistantMessage key={message.id} {...message} />)}
          <Stack gap="standard">
            <Typography as="h2" variant="section">{question}</Typography>
            {choices.length > 0 && (
              <Grid columns={2}>
                {choices.map((choice) => (
                  <SelectionCard key={choice.id} kind="checkbox" title={choice.title} detail={choice.detail}
                    media={choice.media} checked={selected.includes(choice.id)}
                    onChange={(checked) => onSelection(choice.id, checked)} />
                ))}
              </Grid>
            )}
            <Field label="Tell me more in your own words">
              <Textarea rows={3} maxLength={4000} value={detail}
                onChange={(event) => onDetailChange(event.target.value)} />
            </Field>
          </Stack>
          <Stack>
            <Field label={composerLabel}>
              <Textarea rows={5} maxLength={12000} value={draft}
                placeholder="Paste a brief, describe your vision, or share anything else that will help."
                onChange={(event) => onDraftChange(event.target.value)} />
            </Field>
            {attachments}
            <Inline justify="end">
              <Button disabled={!draft.trim()} onClick={onSubmit}>Send</Button>
            </Inline>
          </Stack>
        </Stack>
      } />
    </PageFrame>
  );
}
