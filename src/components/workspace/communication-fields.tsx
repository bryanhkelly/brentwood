import { Link } from "../ui/link";
import { cn } from "../../lib/utils";
import { type ComponentProps, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field, FieldError } from "../ui/field";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Checkbox } from "../ui/choice";
import { Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { ActionFooter } from "./action-footer";
import { AttachmentCollection, type AttachmentItem, type AttachmentActions } from "./file-uploader";
import { Notice } from "./notice";
import { QueryState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { Panel, StatusBadge, Avatar, type StatusTone } from "./workspace-panel";
import { EmptyState } from "./empty-state";
import { useBrentwood } from "../ui/full-context";
import { FormattedTextField } from "./formatted-text-field";
import { RichContentViewer } from "./rich-content";
import type { FormattedContentBlock } from "./rich-content-model";
import { changeFormattedMessage, formattedMessageBlocks, type FormattedMessageDraft } from "./formatted-message";
import { DeferredContent } from "./deferred-feature-boundary";
import type {
  CommunicationFieldsControls,
  NotificationPreferenceFieldsContentProps,
  AnnouncementFieldsContentProps,
} from "./communication-fields-content";
import type { MessageComposerControls, MessageComposerContentProps } from "./communication-composer-content";

export type MessageDeliveryState = "draft" | "queued" | "sending" | "accepted" | "delivered" | "failed" | "cancelled";
const deliveryLabels: Record<MessageDeliveryState, { tone: StatusTone }> = {
  draft: { tone: "neutral" },
  queued: { tone: "neutral" },
  sending: { tone: "info" },
  accepted: { tone: "info" },
  delivered: { tone: "success" },
  failed: { tone: "danger" },
  cancelled: { tone: "neutral" },
};
/** Accepted for delivery is not delivered. State is always reported by the owner. */
export function DeliveryStatus({ state, detail }: { state: MessageDeliveryState; detail?: string }) {
  const { strings } = useBrentwood();
  const item = { ...deliveryLabels[state], label: strings.status.delivery[state] };
  return (
    <div className="min-w-0" role="status" aria-atomic="true">
      <StatusBadge tone={item.tone}>{item.label}</StatusBadge>
      {detail && (
        <Typography as="p" variant="caption" tone="muted" className="mt-1 [overflow-wrap:anywhere]">
          {detail}
        </Typography>
      )}
    </div>
  );
}
export type MessageDraft = FormattedMessageDraft & { subject: string };
export type MessageComposerState = { kind: "editing" } | { kind: "sending" } | { kind: "failed"; message: string };

// Shared controls stay in the initial graph, not a new common dependency chunk.
const composerControls: MessageComposerControls = {
  useBrentwood,
  Button,
  cn,
  Notice,
  Typography,
  Field,
  Input,
  FormattedTextField,
  formattedMessageBlocks,
  changeFormattedMessage,
  FieldError,
  Textarea,
  Inline,
  ActionFooter,
};

const loadMessageComposer = () =>
  import("./communication-composer-content").then((module) => ({ default: module.MessageComposer }));
/** Controlled text draft. Owner supplies recipient and file controls, validation and command outcome. */
export function MessageComposer(props: MessageComposerContentProps) {
  return <DeferredContent load={loadMessageComposer} props={{ ...props, controls: composerControls }} />;
}
export type ConversationMessage = {
  id: string;
  author: string;
  authorHref?: string;
  /** Opens details about the author in place. Takes the place of `authorHref`. */
  onOpenAuthor?: () => void;
  /** Plain-text projection used for search, previews and non-rich rendering. */
  body: string;
  /** Optional structured equivalent rendered with the canonical safe rich-content viewer. */
  content?: readonly FormattedContentBlock[];
  timeLabel: string;
  /** Explicit separator label; chronology remains entirely caller supplied. */
  dateLabel?: string;
  /** A direct reply is presented one level beneath its parent, never as a deeply nested tree. */
  parentId?: string;
  replyTo?: { author: string; excerpt: string };
  own?: boolean;
  subject?: string;
  editedLabel?: string;
  actions?: ReactNode;
  delivery?: MessageDeliveryState;
  deliveryDetail?: string;
  attachments?: readonly AttachmentItem[];
  retryAllowed?: boolean;
};
function orderedConversation(messages: readonly ConversationMessage[]) {
  const byId = new Map(messages.map((message) => [message.id, message]));
  const rootId = (message: ConversationMessage) => {
    let current = message;
    const visited = new Set<string>();
    while (current.parentId && byId.has(current.parentId) && !visited.has(current.id)) {
      visited.add(current.id);
      current = byId.get(current.parentId)!;
    }
    return current.id;
  };
  return messages
    .filter((message) => rootId(message) === message.id)
    .flatMap((root) => [root, ...messages.filter((message) => message.id !== root.id && rootId(message) === root.id)]);
}

/** Message history preserves supplied chronology within each shallow thread. No implied delivery, read receipt or auto-scroll. */
export function ConversationThread({
  label: labelProp,
  messages,
  onRetry,
  attachmentActions,
  disabled = false,
  presentation = "cards",
}: {
  label?: string;
  messages: readonly ConversationMessage[];
  onRetry?: (id: string) => void;
  attachmentActions?: AttachmentActions;
  disabled?: boolean;
  /** `flat` keeps the supplied order and sets every message beside its author, for reading panes and side threads. */
  presentation?: "cards" | "reading" | "chat" | "flat";
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.communication.history;
  const flat = presentation === "flat";
  const ordered = flat ? messages : orderedConversation(messages);
  const byId = new Map(messages.map((message) => [message.id, message]));
  return (
    <section aria-label={label} className="min-w-0">
      {!messages.length ? (
        <EmptyState title={strings.communication.noMessages} description={strings.communication.noMessagesHint} />
      ) : (
        <ol
          aria-label={label}
          className={
            presentation === "reading" ? "min-w-0 divide-y divide-border" : "min-w-0 space-y-[var(--space-standard)]"
          }
        >
          {ordered.flatMap((message, index) => {
            const parent = message.parentId ? byId.get(message.parentId) : undefined;
            const reply = message.replyTo ?? (parent ? { author: parent.author, excerpt: parent.body } : undefined);
            const item = (
              <li key={message.id} data-conversation-message-id={message.id} className="min-w-0">
                <div
                  className={cn(reply && !flat && "ms-4 border-s-2 border-border ps-[var(--space-compact)] sm:ms-6")}
                >
                  <Surface
                    tone={presentation === "cards" ? (message.own ? "subtle" : "panel") : "plain"}
                    padding={presentation === "chat" || flat ? "none" : "standard"}
                    className={cn(
                      presentation === "chat" && "w-fit max-w-[90%] sm:max-w-[80%]",
                      presentation === "chat" && message.own && "ms-auto",
                    )}
                  >
                    <Stack
                      gap="compact"
                      className={flat ? "[&>:not(:first-child)]:ms-[calc(2.75rem+var(--space-standard))]" : undefined}
                    >
                      <div className="flex min-w-0 items-start gap-[var(--space-standard)]">
                        {presentation !== "chat" &&
                          (message.authorHref && !message.onOpenAuthor ? (
                            <Link
                              variant="entity"
                              href={message.authorHref}
                              aria-label={"View profile for " + message.author}
                            >
                              <Avatar name={message.author} />
                            </Link>
                          ) : (
                            <Avatar name={message.author} />
                          ))}
                        <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                          <Typography as="p" variant={presentation === "chat" ? "caption" : "subheading"}>
                            {message.onOpenAuthor ? (
                              <Link asChild variant="entity">
                                <button
                                  type="button"
                                  className="inline-flex min-h-6 items-center"
                                  onClick={message.onOpenAuthor}
                                >
                                  {message.author}
                                </button>
                              </Link>
                            ) : message.authorHref ? (
                              <Link variant="entity" href={message.authorHref}>
                                {message.author}
                              </Link>
                            ) : (
                              message.author
                            )}
                          </Typography>
                          <Typography as="p" variant="caption" tone="muted">
                            {[message.timeLabel, message.editedLabel].filter(Boolean).join(" · ")}
                          </Typography>
                        </div>
                        {message.actions && <div className="shrink-0">{message.actions}</div>}
                      </div>
                      {message.subject && (
                        <Typography as="h3" variant="subheading">
                          {message.subject}
                        </Typography>
                      )}
                      {reply && (
                        <blockquote className="border-s-2 border-border ps-[var(--space-compact)] text-sm text-muted-foreground">
                          <span className="font-medium">{strings.communication.replyingTo(reply.author)}</span>
                          <p className="line-clamp-2 [overflow-wrap:anywhere]">{reply.excerpt}</p>
                        </blockquote>
                      )}
                      {message.content ? (
                        <div
                          className={cn(
                            "min-w-0",
                            presentation === "chat" &&
                              "rounded-lg px-[var(--space-standard)] py-[var(--space-compact)]",
                            presentation === "chat" &&
                              (message.own ? "bg-primary text-primary-foreground" : "bg-muted"),
                          )}
                        >
                          <RichContentViewer
                            blocks={message.content}
                            label={strings.communication.messageFrom(message.author)}
                          />
                        </div>
                      ) : (
                        <Typography
                          as="p"
                          tone={presentation === "chat" ? "inherit" : "default"}
                          className={cn(
                            "whitespace-pre-wrap [overflow-wrap:anywhere]",
                            presentation === "chat" &&
                              "rounded-lg px-[var(--space-standard)] py-[var(--space-compact)]",
                            presentation === "chat" &&
                              (message.own ? "bg-primary text-primary-foreground" : "bg-muted"),
                          )}
                        >
                          {message.body}
                        </Typography>
                      )}
                      {!!message.attachments?.length && (
                        <AttachmentCollection
                          label={strings.communication.attachmentsFrom(message.author)}
                          items={message.attachments}
                          actions={attachmentActions}
                          readOnly
                          disabled={disabled}
                        />
                      )}
                      {message.delivery && <DeliveryStatus state={message.delivery} detail={message.deliveryDetail} />}
                      {message.delivery === "failed" && message.retryAllowed && onRetry && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={disabled}
                          className="self-start"
                          aria-label={strings.communication.retryDeliveryOf(message.author, message.timeLabel)}
                          onClick={() => onRetry(message.id)}
                        >
                          {strings.communication.retryDelivery}
                        </Button>
                      )}
                    </Stack>
                  </Surface>
                </div>
              </li>
            );
            const separator = message.dateLabel && message.dateLabel !== ordered[index - 1]?.dateLabel && (
              <li key={message.id + "-date"} className="min-w-0 py-[var(--space-compact)]">
                <div role="separator" aria-label={message.dateLabel} className="flex items-center gap-3">
                  <span aria-hidden="true" className="h-px flex-1 bg-border" />
                  <Typography as="span" variant="caption" tone="muted">
                    {message.dateLabel}
                  </Typography>
                  <span aria-hidden="true" className="h-px flex-1 bg-border" />
                </div>
              </li>
            );
            return separator ? [separator, item] : [item];
          })}
        </ol>
      )}
    </section>
  );
}
export type NotificationChannelOption = {
  id: string;
  label: string;
  description?: string;
  mandatory?: boolean;
  disabled?: boolean;
};
export type NotificationPreference = {
  id: string;
  label: string;
  description?: string;
  channels: readonly NotificationChannelOption[];
  enabled: readonly string[];
};

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: CommunicationFieldsControls = {
  useBrentwood,
  Stack,
  Typography,
  Checkbox,
  Field,
  Input,
  FormattedTextField,
  formattedMessageBlocks,
  changeFormattedMessage,
  FieldError,
  Textarea,
  QueryState,
  pageQueryProps,
  Inline,
  Button,
  Panel,
  Link,
  StatusBadge,
  ConversationThread,
  MessageComposer,
  Surface,
  Avatar,
  EmptyState,
};

const loadNotificationPreferenceFields = () =>
  import("./communication-fields-content").then((module) => ({ default: module.NotificationPreferenceFields }));
/** Every row describes a category. Mandatory and unavailable options are visibly distinguished. */
export function NotificationPreferenceFields(props: NotificationPreferenceFieldsContentProps) {
  return <DeferredContent load={loadNotificationPreferenceFields} props={{ ...props, controls }} />;
}
export type AnnouncementDraft = FormattedMessageDraft & { title: string; publishAt: string };

const loadAnnouncementFields = () =>
  import("./communication-fields-content").then((module) => ({ default: module.AnnouncementFields }));
/** Draft editor only; review, audience authorization, scheduling and publication are caller-owned. */
export function AnnouncementFields(props: AnnouncementFieldsContentProps) {
  return <DeferredContent load={loadAnnouncementFields} props={{ ...props, controls }} />;
}

export type DiscussionTopic = {
  id: string;
  title: string;
  prompt: string;
  author: string;
  authorHref?: string;
  timeLabel: string;
  context?: string;
  replyCount?: number;
  unreadLabel?: string;
  locked: boolean;
};
export type DiscussionPanelProps = {
  /** Inline expands a thread beneath its topic while keeping the surrounding list visible. */
  presentation?: "inline" | "detail";
  topics: readonly DiscussionTopic[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onBack: () => void;
  detail?: {
    topicId: string;
    messages: readonly ConversationMessage[];
    composer?: ComponentProps<typeof MessageComposer>;
    actions?: ReactNode;
    partial?: string;
    messageControls?: ReactNode;
  };
  actions?: ReactNode;
  partial?: string;
  pagination?: ReactNode;
  error?: string;
  loading?: boolean;
  restricted?: string;
  onRetry?: () => void;
};

const loadDiscussionPanel = () =>
  import("./communication-fields-content").then((module) => ({ default: module.DiscussionPanel }));
/** Embedded academic/group discussion surface. The parent owns Class/group identity,
 * authorized topics, thread lifecycle, reply permission, moderation and persistence.
 * Never renders its own page, app shell or unauthorized detail. */
export function DiscussionPanel(props: DiscussionPanelProps) {
  return <DeferredContent load={loadDiscussionPanel} props={{ ...props, controls }} />;
}
