import { Link } from "../ui/link";
import { ArrowUp } from "lucide-react";
import { cn } from "../../lib/utils";
import { useId, type ComponentProps, type ReactNode } from "react";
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
import type { ContentMention, FormattedContentBlock } from "./rich-content-model";
import { changeFormattedMessage, formattedMessageBlocks, type FormattedMessageDraft } from "./formatted-message";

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
/** Controlled text draft. Owner supplies recipient and file controls, validation and command outcome. */
export function MessageComposer({
  label: labelProp,
  value,
  onChange,
  onSend,
  state,
  recipients,
  attachments,
  showSubject = false,
  disabled = false,
  canSend = true,
  bodyError,
  subjectError,
  sendLabel: sendLabelProp,
  compact = false,
  composition = "plain",
  features,
  mentions = [],
  context,
  submitPresentation = "icon",
}: {
  label?: string;
  value: MessageDraft;
  onChange: (value: MessageDraft) => void;
  onSend: () => void;
  state: MessageComposerState;
  recipients?: ReactNode;
  attachments?: ReactNode;
  showSubject?: boolean;
  disabled?: boolean;
  canSend?: boolean;
  bodyError?: string;
  subjectError?: string;
  sendLabel?: string;
  compact?: boolean;
  /** Plain text for short replies; structured rich content for discussions, announcements and detailed messages. */
  composition?: "plain" | "formatted";
  features?: readonly ("headings" | "quotes")[];
  /** Authorized mention identities supplied by the caller; no directory lookup or permission inference. */
  mentions?: readonly ContentMention[];
  /** Reply, edit or other caller-owned context shown with the draft. */
  context?: ReactNode;
  /**
   * How a compact reply is sent. `icon` sends on Enter. `label` shows `sendLabel`, for replies whose button
   * names who receives them; Enter then starts a new line and Ctrl or Command with Enter sends.
   */
  submitPresentation?: "icon" | "label";
}) {
  const { strings } = useBrentwood();
  const sendLabel = sendLabelProp ?? strings.communication.send;
  const label = labelProp ?? strings.communication.compose;
  const bodyLabelId = useId();
  const bodyErrorId = useId();
  const locked = disabled || state.kind === "sending";
  const plainReply = compact && !recipients && !showSubject && composition === "plain";
  const reply = plainReply && submitPresentation === "icon";
  const labelled = plainReply && submitPresentation === "label";
  const submit = (
    <Button
      type="submit"
      size={reply && state.kind !== "failed" ? "icon" : "default"}
      aria-label={
        state.kind === "failed" && !labelled
          ? "Retry send"
          : state.kind === "sending"
            ? strings.communication.sending
            : sendLabel
      }
      title={reply && state.kind === "editing" ? sendLabel : undefined}
      disabled={locked || !canSend || !value.body.trim()}
      loading={state.kind === "sending"}
      loadingLabel={reply ? undefined : strings.communication.sending}
    >
      {/* A labelled reply keeps naming who receives it; the notice above says it was not sent. */}
      {state.kind === "failed" && !labelled
        ? "Retry send"
        : reply
          ? state.kind !== "sending" && <ArrowUp aria-hidden="true" />
          : sendLabel}
    </Button>
  );
  return (
    <form
      aria-label={label}
      className="min-w-0"
      onSubmit={(event) => {
        event.preventDefault();
        if (!locked && canSend && value.body.trim()) onSend();
      }}
    >
      <div
        className={cn(
          "min-w-0",
          reply
            ? "grid grid-cols-[minmax(0,1fr)_auto] items-end gap-[var(--space-compact)]"
            : labelled
              ? "space-y-[var(--space-compact)]"
              : "space-y-[var(--space-standard)]",
        )}
      >
        {state.kind === "failed" && (
          <Notice tone="danger" className={reply ? "col-span-full" : undefined}>
            {state.message}
          </Notice>
        )}
        {context && <div className={cn("min-w-0", reply && "col-span-full")}>{context}</div>}
        <fieldset
          disabled={locked}
          className="min-w-0 space-y-[var(--space-standard)]"
          onDropCapture={(event) => {
            if (locked) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
          onDragOverCapture={(event) => {
            if (locked) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
        >
          <legend className={compact ? "sr-only" : undefined}>
            <Typography weight="strong" variant="subheading">
              {label}
            </Typography>
          </legend>
          {recipients}
          {showSubject && (
            <Field label={strings.communication.subject} error={subjectError}>
              <Input value={value.subject} onChange={(event) => onChange({ ...value, subject: event.target.value })} />
            </Field>
          )}
          {composition === "formatted" ? (
            <div className="min-w-0">
              <Typography as="span" id={bodyLabelId} className={cn("mb-1 block", compact && "sr-only")}>
                {strings.communication.message}{" "}
                <Typography as="span" variant="caption" tone="muted">
                  {strings.forms.required}
                </Typography>
              </Typography>
              <FormattedTextField
                labelledBy={bodyLabelId}
                describedBy={bodyError ? bodyErrorId : undefined}
                required
                invalid={!!bodyError}
                disabled={locked}
                placeholder={strings.communication.message}
                features={features}
                mentions={mentions}
                size={compact ? "compact" : "standard"}
                blocks={formattedMessageBlocks(value.body, value.content)}
                onChange={(content) => onChange(changeFormattedMessage(value, content))}
              />
              <FieldError id={bodyErrorId}>{bodyError}</FieldError>
            </div>
          ) : (
            <Field
              label={labelled ? label : strings.communication.message}
              error={bodyError}
              required
              visuallyHiddenLabel={compact}
            >
              <Textarea
                rows={compact ? 2 : 5}
                className={plainReply ? "min-h-11 max-h-40 resize-y" : undefined}
                placeholder={labelled ? label : compact ? strings.communication.message : undefined}
                value={value.body}
                onChange={(event) => onChange({ ...value, body: event.target.value, content: undefined })}
                onKeyDown={(event) => {
                  const sends = labelled ? event.ctrlKey || event.metaKey : !event.shiftKey;
                  if (compact && event.key === "Enter" && sends && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    if (!locked && canSend && value.body.trim()) event.currentTarget.form?.requestSubmit();
                  }
                }}
              />
            </Field>
          )}
          {attachments}
        </fieldset>
        {reply ? (
          submit
        ) : labelled ? (
          <Inline justify="between">
            <Typography variant="caption" tone="muted">
              {strings.communication.sendShortcut}
            </Typography>
            {submit}
          </Inline>
        ) : (
          <ActionFooter>{submit}</ActionFooter>
        )}
      </div>
    </form>
  );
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
                            {[message.timeLabel, message.editedLabel].filter(Boolean).join(" � ")}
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
/** Every row describes a category. Mandatory and unavailable options are visibly distinguished. */
export function NotificationPreferenceFields({
  items,
  onChange,
  disabled = false,
  readOnly = false,
}: {
  items: readonly NotificationPreference[];
  onChange: (categoryId: string, channelIds: readonly string[]) => void;
  disabled?: boolean;
  readOnly?: boolean;
}) {
  const { strings } = useBrentwood();
  return (
    <section aria-label={strings.communication.preferences} className="min-w-0">
      <Stack>
        {!items.length && (
          <Typography as="p" tone="muted">
            {strings.communication.noPreferences}
          </Typography>
        )}
        {items.map((item) => (
          <fieldset
            key={item.id}
            className="min-w-0 space-y-[var(--space-compact)] border border-border p-[var(--space-standard)]"
            disabled={disabled || readOnly}
          >
            <legend>
              <Typography variant="subheading">{item.label}</Typography>
            </legend>
            {item.description && (
              <Typography as="p" variant="caption" tone="muted">
                {item.description}
              </Typography>
            )}
            <Stack gap="compact">
              {item.channels.map((channel) => (
                <label
                  key={channel.id}
                  data-type="body"
                  className="v7-type flex min-w-0 min-h-11 items-start gap-[var(--space-compact)]"
                >
                  <Checkbox
                    className="mt-1"
                    checked={item.enabled.includes(channel.id)}
                    disabled={disabled || readOnly || channel.mandatory || channel.disabled}
                    onChange={(event) => {
                      if (disabled || readOnly || channel.mandatory || channel.disabled) return;
                      onChange(
                        item.id,
                        event.target.checked
                          ? [...new Set([...item.enabled, channel.id])]
                          : item.enabled.filter((id) => id !== channel.id),
                      );
                    }}
                  />
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    {channel.label}
                    {channel.mandatory && " (required)"}
                    {channel.disabled && !channel.mandatory && " (unavailable)"}
                    {channel.description && (
                      <span className="block text-xs text-muted-foreground">{channel.description}</span>
                    )}
                  </span>
                </label>
              ))}
            </Stack>
          </fieldset>
        ))}
      </Stack>
    </section>
  );
}
export type AnnouncementDraft = FormattedMessageDraft & { title: string; publishAt: string };
/** Draft editor only; review, audience authorization, scheduling and publication are caller-owned. */
export function AnnouncementFields({
  value,
  onChange,
  audience,
  timezone,
  disabled = false,
  errors = {},
  idPrefix,
  composition = "plain",
  features,
  mentions = [],
}: {
  value: AnnouncementDraft;
  onChange: (value: AnnouncementDraft) => void;
  audience?: ReactNode;
  timezone: string;
  disabled?: boolean;
  errors?: Partial<Record<keyof AnnouncementDraft, string>>;
  /** Control ids become `${idPrefix}-title`, `-body` and `-publishAt`, so a summary or check can focus them. */
  idPrefix?: string;
  composition?: "plain" | "formatted";
  features?: readonly ("headings" | "quotes")[];
  mentions?: readonly ContentMention[];
}) {
  const { strings } = useBrentwood();
  const generatedId = useId();
  const id = idPrefix ?? generatedId;
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-[var(--space-standard)]">
      <legend>
        <Typography variant="subheading">{strings.communication.announcementDetails}</Typography>
      </legend>
      <Field label={strings.communication.announcementTitle} required error={errors.title}>
        <Input
          id={id + "-title"}
          value={value.title}
          onChange={(event) => onChange({ ...value, title: event.target.value })}
        />
      </Field>
      {composition === "formatted" ? (
        <div className="min-w-0">
          <Typography as="span" id={id + "-body-label"} className="mb-1 block">
            {strings.communication.announcementText}{" "}
            <Typography as="span" variant="caption" tone="muted">
              {strings.forms.required}
            </Typography>
          </Typography>
          <FormattedTextField
            id={id + "-body"}
            labelledBy={id + "-body-label"}
            describedBy={errors.body ? id + "-body-error" : undefined}
            required
            invalid={!!errors.body}
            disabled={disabled}
            features={features}
            mentions={mentions}
            blocks={formattedMessageBlocks(value.body, value.content)}
            onChange={(content) => onChange(changeFormattedMessage(value, content))}
          />
          <FieldError id={id + "-body-error"}>{errors.body}</FieldError>
        </div>
      ) : (
        <Field label={strings.communication.announcementText} required error={errors.body}>
          <Textarea
            id={id + "-body"}
            rows={5}
            value={value.body}
            onChange={(event) => onChange({ ...value, body: event.target.value, content: undefined })}
          />
        </Field>
      )}
      {audience}
      <Field
        label={strings.communication.scheduledPublication}
        description={strings.communication.publicationTimeHint(timezone)}
        error={errors.publishAt}
      >
        <Input
          id={id + "-publishAt"}
          type="datetime-local"
          className="min-w-0 max-w-full"
          value={value.publishAt}
          onChange={(event) => onChange({ ...value, publishAt: event.target.value })}
        />
      </Field>
    </fieldset>
  );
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
/** Embedded academic/group discussion surface. The parent owns Class/group identity,
 * authorized topics, thread lifecycle, reply permission, moderation and persistence.
 * Never renders its own page, app shell or unauthorized detail. */
export function DiscussionPanel(props: DiscussionPanelProps) {
  const selected = props.topics.find((topic) => topic.id === props.selectedId);
  const detail = selected && props.detail?.topicId === selected.id ? props.detail : undefined;
  if (props.restricted) return <QueryState state={{ kind: "restricted", message: props.restricted }} />;
  if (props.loading || props.error)
    return (
      <QueryState {...pageQueryProps(props.loading, props.error, "Loading discussions.", "list", props.onRetry)} />
    );
  return (
    <QueryState
      state={{
        kind: "ready",
        retained: props.partial ? { kind: "partial", detail: props.partial } : undefined,
      }}
    >
      <Stack gap="relaxed">
        <Inline justify="between">
          <Typography as="h2" variant="section">
            Discussions
          </Typography>
          {props.actions}
        </Inline>
        {selected && props.presentation !== "inline" ? (
          <Stack gap="relaxed">
            <Button className="self-start" variant="ghost" onClick={props.onBack}>
              Back to topics
            </Button>
            <Panel
              title={selected.title}
              description={[selected.context, selected.authorHref ? undefined : selected.author, selected.timeLabel]
                .filter(Boolean)
                .join(" � ")}
            >
              <Stack>
                {selected.authorHref && (
                  <Link variant="entity" href={selected.authorHref}>
                    {selected.author}
                  </Link>
                )}
                {detail?.actions}
                <StatusBadge tone={selected.locked ? "attention" : "success"}>
                  {selected.locked ? "Locked" : "Open"}
                </StatusBadge>
                <Typography as="p">{selected.prompt}</Typography>
                {detail ? (
                  <QueryState
                    state={{
                      kind: "ready",
                      retained: detail.partial ? { kind: "partial", detail: detail.partial } : undefined,
                    }}
                  >
                    <ConversationThread
                      label="Discussion responses"
                      presentation="reading"
                      messages={detail.messages}
                    />
                    {detail.messageControls}
                    {!selected.locked && detail.composer && <MessageComposer compact {...detail.composer} />}
                  </QueryState>
                ) : (
                  <QueryState
                    state={{ kind: "unavailable", message: "Discussion responses are not available.", temporary: true }}
                    onRetry={props.onRetry}
                  />
                )}
              </Stack>
            </Panel>
          </Stack>
        ) : (
          <>
            {props.topics.length ? (
              <ul className="space-y-[var(--space-standard)]">
                {props.topics.map((topic) => (
                  <li key={topic.id}>
                    <Surface tone="panel" padding="standard">
                      <Stack gap="compact">
                        <Inline justify="between" align="start">
                          <Inline wrap={false}>
                            <Avatar name={topic.author} />
                            <Stack gap="none">
                              <Button
                                variant="ghost"
                                className="self-start text-start"
                                aria-expanded={props.presentation === "inline" ? selected?.id === topic.id : undefined}
                                onClick={() =>
                                  props.presentation === "inline" && selected?.id === topic.id
                                    ? props.onBack()
                                    : props.onSelect(topic.id)
                                }
                              >
                                {topic.title}
                              </Button>
                              <Typography variant="caption" tone="muted">
                                {topic.context && topic.context + " � "}
                                {topic.authorHref ? (
                                  <Link variant="entity" href={topic.authorHref}>
                                    {topic.author}
                                  </Link>
                                ) : (
                                  topic.author
                                )}
                                {" � " + topic.timeLabel}
                              </Typography>
                            </Stack>
                          </Inline>
                          {topic.locked ? (
                            <StatusBadge tone="attention">Locked</StatusBadge>
                          ) : (
                            topic.unreadLabel && <StatusBadge tone="info">{topic.unreadLabel}</StatusBadge>
                          )}
                        </Inline>
                        <Typography as="p">{topic.prompt}</Typography>
                        {topic.replyCount !== undefined && (
                          <Typography variant="caption" tone="muted">
                            {topic.replyCount} {topic.replyCount === 1 ? "reply" : "replies"}
                          </Typography>
                        )}
                        {props.presentation === "inline" && selected?.id === topic.id && detail && (
                          <Stack gap="standard" className="border-s-2 border-border ps-[var(--space-standard)]">
                            <QueryState
                              state={{
                                kind: "ready",
                                retained: detail.partial ? { kind: "partial", detail: detail.partial } : undefined,
                              }}
                            >
                              {detail.actions}
                              <ConversationThread
                                label="Discussion responses"
                                presentation="reading"
                                messages={detail.messages}
                              />
                              {detail.messageControls}
                              {!topic.locked && detail.composer && <MessageComposer compact {...detail.composer} />}
                            </QueryState>
                          </Stack>
                        )}
                      </Stack>
                    </Surface>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="No discussion topics" />
            )}
            {props.pagination}
          </>
        )}
      </Stack>
    </QueryState>
  );
}
