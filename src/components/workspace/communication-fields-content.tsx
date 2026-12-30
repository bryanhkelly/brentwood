import { useId } from "react";
import type { AnnouncementDraft, DiscussionPanelProps, NotificationPreference } from "./communication-fields";
import type { ReactNode } from "react";
import type { ContentMention } from "./rich-content-model";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type CommunicationFieldsControls = {
  useBrentwood: typeof import("../ui/full-context").useBrentwood;
  Stack: typeof import("../ui/layout").Stack;
  Typography: typeof import("../ui/typography").Typography;
  Checkbox: typeof import("../ui/choice").Checkbox;
  Field: typeof import("../ui/field").Field;
  Input: typeof import("../ui/input").Input;
  FormattedTextField: typeof import("./formatted-text-field").FormattedTextField;
  formattedMessageBlocks: typeof import("./formatted-message").formattedMessageBlocks;
  changeFormattedMessage: typeof import("./formatted-message").changeFormattedMessage;
  FieldError: typeof import("../ui/field").FieldError;
  Textarea: typeof import("../ui/textarea").Textarea;
  QueryState: typeof import("./query-state").QueryState;
  pageQueryProps: typeof import("./window-state").pageQueryProps;
  Inline: typeof import("../ui/layout").Inline;
  Button: typeof import("../ui/button").Button;
  Panel: typeof import("./workspace-panel").Panel;
  Link: typeof import("../ui/link").Link;
  StatusBadge: typeof import("./workspace-panel").StatusBadge;
  ConversationThread: typeof import("./communication-fields").ConversationThread;
  MessageComposer: typeof import("./communication-fields").MessageComposer;
  Surface: typeof import("../ui/layout").Surface;
  Avatar: typeof import("./workspace-panel").Avatar;
  EmptyState: typeof import("./empty-state").EmptyState;
};

export type NotificationPreferenceFieldsContentProps = {
  items: readonly NotificationPreference[];
  onChange: (categoryId: string, channelIds: readonly string[]) => void;
  disabled?: boolean;
  readOnly?: boolean;
};
export type AnnouncementFieldsContentProps = {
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
};

export function NotificationPreferenceFields({
  controls,
  items,
  onChange,
  disabled = false,
  readOnly = false,
}: NotificationPreferenceFieldsContentProps & { controls: CommunicationFieldsControls }) {
  const { useBrentwood, Stack, Typography, Checkbox } = controls;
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

export function AnnouncementFields({
  controls,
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
}: AnnouncementFieldsContentProps & { controls: CommunicationFieldsControls }) {
  const {
    useBrentwood,
    Typography,
    Field,
    Input,
    FormattedTextField,
    formattedMessageBlocks,
    changeFormattedMessage,
    FieldError,
    Textarea,
  } = controls;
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

export function DiscussionPanel({
  controls,
  ...props
}: DiscussionPanelProps & { controls: CommunicationFieldsControls }) {
  const {
    QueryState,
    pageQueryProps,
    Stack,
    Inline,
    Typography,
    Button,
    Panel,
    Link,
    StatusBadge,
    ConversationThread,
    MessageComposer,
    Surface,
    Avatar,
    EmptyState,
  } = controls;
  const selected = props.topics.find((topic) => topic.id === props.selectedId);
  const detail = selected && props.detail?.topicId === selected.id ? props.detail : undefined;
  if (props.restricted) return <QueryState state={{ kind: "restricted", message: props.restricted }} />;
  if (props.loading || props.error)
    return (
      <QueryState {...pageQueryProps(props.loading, props.error, "Loading discussions…", "list", props.onRetry)} />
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
                .join(" · ")}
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
                                {topic.context && topic.context + " · "}
                                {topic.authorHref ? (
                                  <Link variant="entity" href={topic.authorHref}>
                                    {topic.author}
                                  </Link>
                                ) : (
                                  topic.author
                                )}
                                {" · " + topic.timeLabel}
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
