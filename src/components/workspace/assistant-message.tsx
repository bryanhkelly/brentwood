import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { Avatar, StatusBadge } from "./workspace-panel";
import { Link } from "../ui/link";
import { useBrentwood } from "../ui/full-context";

export type AssistantEvidence = { id: string; label: string; href?: string };
export type AssistantProposal = {
  id: string;
  summary: string;
  state: "proposed" | "declined" | "confirmed";
  details?: string;
};
/** One part of a longer message. Consecutive items form one list. */
export type AssistantMessageBlock = { kind: "heading" | "paragraph" | "item"; text: string };

function MessageBlocks({ blocks }: { blocks: readonly AssistantMessageBlock[] }) {
  const parts: ReactNode[] = [];
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index]!;
    if (block.kind !== "item") {
      parts.push(
        <Typography
          key={index}
          as="p"
          variant={block.kind === "heading" ? "subheading" : "reading"}
          className="whitespace-pre-wrap [overflow-wrap:anywhere]"
        >
          {block.text}
        </Typography>,
      );
      continue;
    }
    const start = index;
    while (blocks[index + 1]?.kind === "item") index += 1;
    parts.push(
      <ul key={start} className="list-disc ps-[var(--space-relaxed)]">
        {blocks.slice(start, index + 1).map((item, position) => (
          <li key={position}>
            <Typography variant="reading" className="[overflow-wrap:anywhere]">
              {item.text}
            </Typography>
          </li>
        ))}
      </ul>,
    );
  }
  return <>{parts}</>;
}

/** Plain text and owner-supplied evidence. Confirmed means a decision, not execution. */
export function AssistantMessage({
  author,
  body,
  blocks,
  evidence = [],
  evidenceLabel,
  proposal,
  busy = false,
  onReview,
  onDecline,
  presentation = "standard",
  children,
  footer,
}: {
  author: "user" | "assistant" | "system";
  body: string;
  /** A formatted message: headings, paragraphs and lists shown in place of `body`. */
  blocks?: readonly AssistantMessageBlock[];
  evidence?: readonly AssistantEvidence[];
  /** Names the list of evidence when it is not attachments, such as "Records used". */
  evidenceLabel?: string;
  proposal?: AssistantProposal;
  busy?: boolean;
  onReview?: (id: string) => void;
  onDecline?: (id: string) => void;
  presentation?: "standard" | "conversation";
  children?: ReactNode;
  /** Shown after the evidence and any proposal, such as a way to report the answer. */
  footer?: ReactNode;
}) {
  const { strings } = useBrentwood();
  const evidenceTitle = evidenceLabel ?? strings.assistant.evidence;
  const label =
    author === "user"
      ? strings.assistant.authorUser
      : author === "assistant"
        ? strings.assistant.authorAssistant
        : strings.assistant.authorSystem;
  const content = (
    <Surface
      tone={author === "user" ? "subtle" : "plain"}
      padding={author === "user" ? "standard" : "compact"}
      className="min-w-0"
    >
      <Stack>
        <Typography as="p" variant="caption" tone="muted">
          {label}
        </Typography>
        {blocks?.length ? (
          <MessageBlocks blocks={blocks} />
        ) : (
          <Typography as="p" variant="reading" className="whitespace-pre-wrap [overflow-wrap:anywhere]">
            {body}
          </Typography>
        )}
        {children}
        {evidence.length > 0 && (
          <section aria-label={evidenceTitle}>
            <Stack gap="compact">
              <Typography as="p" variant="caption" weight="strong">
                {evidenceTitle}
              </Typography>
              <ul className="space-y-1 text-sm">
                {evidence.map((ref) => (
                  <li key={ref.id} className="[overflow-wrap:anywhere]">
                    {ref.href ? <Link href={ref.href}>{ref.label}</Link> : ref.label}
                  </li>
                ))}
              </ul>
            </Stack>
          </section>
        )}
        {proposal && (
          <Surface tone="subtle" padding="standard">
            <Stack>
              <Inline justify="between">
                <Typography as="p" variant="subheading">
                  {strings.assistant.proposedAction}
                </Typography>
                <StatusBadge tone={proposal.state === "proposed" ? "attention" : "neutral"}>
                  {proposal.state === "proposed"
                    ? strings.assistant.decisionRequired
                    : proposal.state === "confirmed"
                      ? strings.assistant.decisionConfirmed
                      : strings.assistant.declined}
                </StatusBadge>
              </Inline>
              <Typography as="p" variant="body">
                {proposal.summary}
              </Typography>
              {proposal.details && (
                <Typography as="p" variant="caption" tone="muted">
                  {proposal.details}
                </Typography>
              )}
              {proposal.state === "proposed" && (
                <Inline>
                  <Button disabled={busy || !onReview} onClick={() => onReview?.(proposal.id)}>
                    {strings.assistant.reviewAction}
                  </Button>
                  <Button variant="outline" disabled={busy || !onDecline} onClick={() => onDecline?.(proposal.id)}>
                    {strings.assistant.notNow}
                  </Button>
                </Inline>
              )}
            </Stack>
          </Surface>
        )}
        {footer}
      </Stack>
    </Surface>
  );
  if (presentation === "conversation") {
    return (
      <article aria-label={label} data-conversation-message={author} className="min-w-0">
        <div
          className={
            author === "user" ? "flex min-w-0 items-start justify-end gap-3" : "flex min-w-0 items-start gap-3"
          }
        >
          {author !== "user" && (
            <Avatar name={label} fallbackIcon={author === "assistant" ? "ai" : "settings"} shape="square" />
          )}
          <div className={author === "user" ? "min-w-0 max-w-[82%]" : "min-w-0 flex-1"}>{content}</div>
          {author === "user" && <Avatar name={label} fallbackIcon="user" />}
        </div>
      </article>
    );
  }
  return (
    <article aria-label={label} className={author === "user" ? "ms-auto min-w-0 max-w-[90%]" : "min-w-0"}>
      {content}
    </article>
  );
}
