import { useEffect, useId, useRef } from "react";
import { Button } from "../ui/button";
import { Inline, Stack, Surface } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { AssistantMessage } from "./assistant-message";
import { ConversationComposer } from "./conversation-composer";
import { GuidedSetupProgress } from "../workflow/guided-setup-shell";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { RailLayout } from "./rail-layout";
import { RecordFacts } from "./record-layout";
import { Panel, StatusBadge } from "./workspace-panel";

export type LaunchStudioSection = {
  id: string;
  title: string;
  /** Complete when every required fact is confirmed; the host decides. */
  status: "complete" | "current" | "upcoming";
  description?: string;
};

export type LaunchStudioChange = { label: string; value: string };

export type LaunchStudioProposal = {
  id: string;
  /** submitted awaits the person; applied and rejected are settled. */
  state: "submitted" | "applied" | "rejected";
  changes: readonly LaunchStudioChange[];
};

export type LaunchStudioTurn = {
  id: string;
  author: "person" | "assistant";
  /**
   * failed: no reply was produced. uncertain: the reply may not have
   * finished and is not retried automatically.
   */
  state: "completed" | "pending" | "failed" | "uncertain";
  body: string | null;
  proposal?: LaunchStudioProposal | null;
};

export type LaunchStudioFact = {
  id: string;
  label: string;
  value: string | null;
  required: boolean;
  /** decided facts are approved and change only through reconsideration. */
  state: "confirmed" | "decided" | "unknown" | "missing";
};

export type LaunchStudioPageProps = PageFrameOptions & {
  title?: string;
  /** The site being launched. */
  siteName: string;
  sections: readonly LaunchStudioSection[];
  onSectionChange: (id: string) => void;
  section: { title: string; purpose: string; opening: string };
  /** The conversation's loading state; the page renders turns only when ready. */
  conversation: QueryViewState;
  onRetry?: () => void;
  turns: readonly LaunchStudioTurn[];
  /** Unavailable keeps the conversation readable and sends the person to the form. */
  assistant: "available" | "unavailable";
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: () => void;
  /** The message being sent, shown until the host has the recorded reply. */
  sending?: string;
  /** A send that was refused; the draft stays with the person. */
  sendError?: string;
  onAcceptProposal?: (id: string) => void;
  onDeclineProposal?: (id: string) => void;
  decidingProposalId?: string;
  decisionError?: string;
  brief: readonly LaunchStudioFact[];
  /** The section's form, for answering without the assistant. */
  manualEntry?: { label: string; href: string };
  /** Where the launch overview lives. */
  overview?: { label: string; href: string };
};

const factState: Record<
  LaunchStudioFact["state"],
  { label: string; tone: "success" | "info" | "neutral" | "attention" }
> = {
  confirmed: { label: "Confirmed", tone: "success" },
  decided: { label: "Approved", tone: "info" },
  unknown: { label: "Not known yet", tone: "neutral" },
  missing: { label: "Needed", tone: "attention" },
};
/** An unanswered optional fact is not a gap. */
const factBadge = (fact: LaunchStudioFact) =>
  fact.state === "missing" && !fact.required ? { label: "Optional", tone: "neutral" as const } : factState[fact.state];

function ProposalReview({
  proposal,
  busy,
  onAccept,
  onDecline,
}: {
  proposal: LaunchStudioProposal;
  busy: boolean;
  onAccept?: (id: string) => void;
  onDecline?: (id: string) => void;
}) {
  const id = useId();
  return (
    <Surface tone="subtle" padding="standard" role="group" aria-labelledby={id}>
      <Stack gap="compact">
        <Inline justify="between">
          <Typography as="p" variant="subheading" id={id}>
            Suggested for your brief
          </Typography>
          <StatusBadge
            tone={proposal.state === "submitted" ? "attention" : proposal.state === "applied" ? "success" : "neutral"}
          >
            {proposal.state === "submitted"
              ? "Needs your answer"
              : proposal.state === "applied"
                ? "Added"
                : "Not added"}
          </StatusBadge>
        </Inline>
        <RecordFacts
          columns={1}
          density="compact"
          items={proposal.changes.map((change) => ({
            label: change.label,
            value: <span className="whitespace-pre-wrap">{change.value}</span>,
          }))}
        />
        {proposal.state === "submitted" && (
          <Inline>
            <Button
              disabled={busy || !onAccept}
              loading={busy}
              loadingLabel="Adding"
              onClick={() => onAccept?.(proposal.id)}
            >
              Add to brief
            </Button>
            <Button variant="outline" disabled={busy || !onDecline} onClick={() => onDecline?.(proposal.id)}>
              Not now
            </Button>
          </Inline>
        )}
      </Stack>
    </Surface>
  );
}

function turnBody(turn: LaunchStudioTurn) {
  if (turn.state === "pending") return "Writing a reply…";
  if (turn.state === "failed") return "I couldn't reply to that. Send it again, or answer with the form.";
  if (turn.state === "uncertain")
    return "My reply may not have finished. Check your brief, then send your message again if something is missing.";
  return turn.body ?? "";
}

/**
 * Launch Studio's guided setup: one conversation per launch section, a
 * working brief beside it, and suggestions the person accepts before they
 * reach the brief. The host owns the assistant, persistence and authority.
 */
export function LaunchStudioPage({
  frameId,
  title = "Launch Studio",
  siteName,
  sections,
  onSectionChange,
  section,
  conversation,
  onRetry,
  turns,
  assistant,
  draft,
  onDraftChange,
  onSend,
  sending,
  sendError,
  onAcceptProposal,
  onDeclineProposal,
  decidingProposalId,
  decisionError,
  brief,
  manualEntry,
  overview,
}: LaunchStudioPageProps) {
  const id = useId();
  const stream = useRef<HTMLDivElement>(null);
  const lastId = turns.at(-1)?.id;
  useEffect(() => {
    if (stream.current) stream.current.scrollTop = stream.current.scrollHeight;
  }, [lastId, sending]);
  const required = brief.filter((fact) => fact.required);
  const settled = required.filter((fact) => fact.state === "confirmed" || fact.state === "decided").length;
  const ready = conversation.kind === "ready";

  const rail = (
    <Panel title="Your brief" description={`${settled} of ${required.length} required answers confirmed`}>
      <Stack gap="relaxed">
        {brief.length === 0 ? (
          <Typography as="p" tone="muted">
            Nothing in this section yet.
          </Typography>
        ) : (
          <RecordFacts
            columns={1}
            items={brief.map((fact) => ({
              id: fact.id,
              label: fact.label,
              value: (
                <Stack gap="compact">
                  <StatusBadge tone={factBadge(fact).tone}>{factBadge(fact).label}</StatusBadge>
                  <Typography as="span" tone={fact.value ? "default" : "muted"} className="whitespace-pre-wrap">
                    {fact.value ?? "No answer yet"}
                  </Typography>
                </Stack>
              ),
            }))}
          />
        )}
        <Typography as="p" variant="caption" tone="muted">
          Only what you add or confirm is saved to your brief.
        </Typography>
        {manualEntry && (
          <Link variant="standalone" href={manualEntry.href}>
            {manualEntry.label}
          </Link>
        )}
      </Stack>
    </Panel>
  );

  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={id + "-title"}>
      <PageHeader
        titleId={id + "-title"}
        title={title}
        subtitle={siteName}
        actions={
          overview && (
            <Link variant="standalone" href={overview.href}>
              {overview.label}
            </Link>
          )
        }
      />
      <Stack gap="relaxed">
        <GuidedSetupProgress label="Launch sections" steps={sections} onStepChange={onSectionChange} />
        <RailLayout gap="relaxed" rail={rail} railLabel="Your brief" dividedRail>
          <section aria-labelledby={id + "-section"} className="flex min-h-[30rem] min-w-0 flex-col">
            <Stack gap="compact">
              <Typography as="h2" id={id + "-section"} variant="section">
                {section.title}
              </Typography>
              <Typography as="p" tone="muted">
                {section.purpose}
              </Typography>
            </Stack>
            <QueryState state={conversation} onRetry={onRetry}>
              <div
                ref={stream}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-[var(--space-standard)]"
              >
                <section aria-label="Conversation" role="log" aria-live="polite">
                  <Stack gap="relaxed">
                    <AssistantMessage author="assistant" presentation="conversation" body={section.opening} />
                    {turns.map((turn) => (
                      <AssistantMessage
                        key={turn.id}
                        author={turn.author === "person" ? "user" : turn.state === "completed" ? "assistant" : "system"}
                        presentation="conversation"
                        body={turnBody(turn)}
                      >
                        {turn.proposal && turn.proposal.changes.length > 0 && (
                          <ProposalReview
                            proposal={turn.proposal}
                            busy={decidingProposalId === turn.proposal.id}
                            onAccept={onAcceptProposal}
                            onDecline={onDeclineProposal}
                          />
                        )}
                      </AssistantMessage>
                    ))}
                    {sending !== undefined && (
                      <>
                        <AssistantMessage author="user" presentation="conversation" body={sending} />
                        <AssistantMessage author="assistant" presentation="conversation" body="Writing a reply…" />
                      </>
                    )}
                  </Stack>
                </section>
              </div>
            </QueryState>
            <Stack gap="compact">
              {decisionError && <Notice tone="danger">{decisionError}</Notice>}
              {sendError && <Notice tone="danger">{sendError}</Notice>}
              {assistant === "unavailable" ? (
                <Notice tone="attention">
                  The assistant isn't available right now.{" "}
                  {manualEntry ? (
                    <Link variant="inline" href={manualEntry.href}>
                      {manualEntry.label}
                    </Link>
                  ) : (
                    "Try again later."
                  )}
                </Notice>
              ) : (
                <ConversationComposer
                  label={"Message about " + section.title}
                  placeholder="Answer in your own words, or ask a question…"
                  draft={draft}
                  onDraftChange={onDraftChange}
                  onSubmit={onSend}
                  canSend={ready && draft.trim().length > 0}
                  busy={sending !== undefined}
                  maxLength={4000}
                />
              )}
            </Stack>
          </section>
        </RailLayout>
      </Stack>
    </PageFrame>
  );
}
