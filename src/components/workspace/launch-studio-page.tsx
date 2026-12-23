import { useEffect, useId, useRef } from "react";
import { Button } from "../ui/button";
import { SegmentedControl } from "../ui/segmented-control";
import { Inline, Stack, Surface } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { AssistantMessage } from "./assistant-message";
import { ConversationComposer } from "./conversation-composer";
import { GuidedSetupProgress } from "../workflow/guided-setup-shell";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { PageSection } from "./page-section";
import { QueryState, type QueryViewState } from "./query-state";
import { RailLayout } from "./rail-layout";
import { RecordFacts } from "./record-layout";
import { type AdministrationFormState } from "./administration-command-form";
import { LaunchApprovalSection, type LaunchApprovalPanelProps } from "./launch-approval";
import { SiteSetupDetailsForm, type SiteSetupDetailsDraft, type SiteSetupOnlineBlock } from "./site-setup-details-form";
import { Panel, StatusBadge } from "./workspace-panel";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { SelectionCard } from "./selection-card";
import { Field } from "../ui/field";
import { Textarea } from "../ui/textarea";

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

/**
 * forms: each section is a form that saves to the site's own records, the same forms as site settings.
 * assistant: each section is a conversation with the platform assistant that suggests answers for a brief.
 */
export type LaunchStudioMode = "forms" | "assistant";

/** The Site Story a site writes in Launch Studio, saved apart from the site details, and its reuse consent. */
export type LaunchSiteStory = {
  value: string;
  onChange: (value: string) => void;
  canSave: boolean;
  onSave: () => void;
  save: PageCommandState;
  /** Whether website copy suggestions may reuse the story, as last recorded. */
  consent: boolean;
  onConsentChange: (granted: boolean) => void;
  consentState: PageCommandState;
};

function LaunchSiteStoryPanel({ story }: { story: LaunchSiteStory }) {
  return (
    <Panel title="Site Story" description="Private working material for your team and the website studio.">
      <Stack>
        <Field
          label="Purpose and site story"
          description="Describe the community need, without private participant data."
        >
          <Textarea
            value={story.value}
            rows={4}
            maxLength={2000}
            onChange={(event) => story.onChange(event.target.value)}
          />
        </Field>
        <Inline>
          <Button disabled={!story.canSave || story.save.kind === "pending"} onClick={story.onSave}>
            Save site story
          </Button>
        </Inline>
        <PageCommandNotice state={story.save} />
        <SelectionCard
          kind="checkbox"
          title="Allow website copy suggestions from this Site Story"
          detail="Optional. Suggestions remain private until explicitly applied and published. Removing consent stops future suggestions; review previously published copy separately."
          checked={story.consent}
          disabled={story.consentState.kind === "pending"}
          onChange={story.onConsentChange}
        />
        <PageCommandNotice state={story.consentState} />
      </Stack>
    </Panel>
  );
}

/** What a form-mode section shows: the shared site details form, or where that part of setup is done. */
export type LaunchStudioSetupSection =
  | {
      kind: "siteDetails";
      form?: AdministrationFormState<SiteSetupDetailsDraft>;
      locked?: string;
      /** Present while the site must stay in person. */
      onlineBlocked?: SiteSetupOnlineBlock | undefined;
      /** The site's purpose and story in its own words, and whether website copy may reuse it. */
      story?: LaunchSiteStory | undefined;
    }
  | {
      kind: "destination";
      description: string;
      action: { label: string; href: string };
      /** What is already set up there, such as "3 invitations sent, 1 accepted". */
      summary?: string | undefined;
    };

type LaunchStudioCommonProps = PageFrameOptions & {
  title?: string;
  /** The site being launched. */
  siteName: string;
  sections: readonly LaunchStudioSection[];
  onSectionChange: (id: string) => void;
  /** Present when the person can switch between forms and the assistant; the page shows the toggle. */
  onModeChange?: (mode: LaunchStudioMode) => void;
  /** False when the assistant isn't configured; the toggle then offers forms only. Defaults to true. */
  assistantAvailable?: boolean | undefined;
  /** Where the launch overview lives. */
  overview?: { label: string; href: string };
  /**
   * The site's launch approval, shown after the section being set up: a Becomuna administrator approves the
   * site before it places Classes. Absent, the page has no approval section.
   */
  approval?: LaunchApprovalPanelProps | undefined;
};

export type LaunchStudioFormsProps = LaunchStudioCommonProps & {
  mode: "forms";
  section: { title: string; purpose: string };
  setup: LaunchStudioSetupSection;
};

export type LaunchStudioAssistantProps = LaunchStudioCommonProps & {
  mode: "assistant";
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
};

export type LaunchStudioPageProps = LaunchStudioFormsProps | LaunchStudioAssistantProps;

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

const modes = [
  { value: "forms", label: "Forms" },
  { value: "assistant", label: "Assistant" },
] as const;

/**
 * Launch Studio's guided setup. In forms mode each section is a form that saves to the site's own records,
 * shared with site settings. In assistant mode each section is a conversation with the platform assistant,
 * with a working brief beside it and suggestions the person accepts before they reach the brief. The host
 * owns the assistant, persistence and authority, and decides which mode is shown.
 */
export function LaunchStudioPage(props: LaunchStudioPageProps) {
  const {
    frameId,
    title = "Launch Studio",
    siteName,
    sections,
    onSectionChange,
    onModeChange,
    assistantAvailable = true,
    overview,
    approval,
  } = props;
  const modeOptions = modes.map((option) =>
    option.value === "assistant" && !assistantAvailable && props.mode !== "assistant"
      ? { ...option, disabled: true }
      : option,
  );
  const id = useId();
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
        {onModeChange && (
          <Stack gap="compact">
            <SegmentedControl
              label="Set up with"
              options={modeOptions}
              value={props.mode}
              size="compact"
              onValueChange={(value) => onModeChange(value === "assistant" ? "assistant" : "forms")}
            />
            {!assistantAvailable && (
              <Typography as="p" variant="caption" tone="muted">
                The assistant isn't available right now, so Launch Studio uses forms.
              </Typography>
            )}
          </Stack>
        )}
        <GuidedSetupProgress label="Launch sections" steps={sections} onStepChange={onSectionChange} />
        {props.mode === "forms" ? <FormsSection page={props} /> : <AssistantSection page={props} />}
        {approval ? <LaunchApprovalSection title="Approval" approval={approval} /> : null}
      </Stack>
    </PageFrame>
  );
}

function FormsSection({ page }: { page: LaunchStudioFormsProps }) {
  const { section, setup } = page;
  return (
    <PageSection title={section.title} description={section.purpose}>
      {setup.kind === "siteDetails" ? (
        setup.form ? (
          <Stack gap="compact">
            <Typography as="p" variant="caption" tone="muted">
              These are the same details as in site settings; saving here updates both.
            </Typography>
            <SiteSetupDetailsForm state={setup.form} onlineBlocked={setup.onlineBlocked} />
            {setup.story ? <LaunchSiteStoryPanel story={setup.story} /> : null}
          </Stack>
        ) : (
          <Notice tone="info">{setup.locked ?? "These details can't be changed right now."}</Notice>
        )
      ) : (
        <Stack gap="compact">
          <Typography as="p">{setup.description}</Typography>
          {setup.summary ? <StatusBadge tone="info">{setup.summary}</StatusBadge> : null}
          <Inline>
            <Button asChild variant="secondary">
              <a href={setup.action.href}>{setup.action.label}</a>
            </Button>
          </Inline>
        </Stack>
      )}
    </PageSection>
  );
}

function AssistantSection({ page }: { page: LaunchStudioAssistantProps }) {
  const {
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
  } = page;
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
    <RailLayout gap="relaxed" rail={rail} railLabel="Your brief" dividedRail>
      <PageSection
        title={section.title}
        description={section.purpose}
        gap="compact"
        className="flex min-h-[30rem] flex-col [&>*]:flex-1"
      >
        <QueryState state={conversation} onRetry={onRetry}>
          <div ref={stream} className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-[var(--space-standard)]">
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
              canSend={draft.trim().length > 0}
              disabled={!ready}
              busy={sending !== undefined}
              maxLength={4000}
            />
          )}
        </Stack>
      </PageSection>
    </RailLayout>
  );
}
