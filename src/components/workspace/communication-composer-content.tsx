import { useId } from "react";
import { ArrowUp } from "lucide-react";
import type { MessageComposerState, MessageDraft } from "./communication-fields";
import type { ReactNode } from "react";
import type { ContentMention } from "./rich-content-model";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type MessageComposerControls = {
  useBrentwood: typeof import("../ui/full-context").useBrentwood;
  Button: typeof import("../ui/button").Button;
  cn: typeof import("../../lib/utils").cn;
  Notice: typeof import("./notice").Notice;
  Typography: typeof import("../ui/typography").Typography;
  Field: typeof import("../ui/field").Field;
  Input: typeof import("../ui/input").Input;
  FormattedTextField: typeof import("./formatted-text-field").FormattedTextField;
  formattedMessageBlocks: typeof import("./formatted-message").formattedMessageBlocks;
  changeFormattedMessage: typeof import("./formatted-message").changeFormattedMessage;
  FieldError: typeof import("../ui/field").FieldError;
  Textarea: typeof import("../ui/textarea").Textarea;
  Inline: typeof import("../ui/layout").Inline;
  ActionFooter: typeof import("./action-footer").ActionFooter;
};

export type MessageComposerContentProps = {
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
};

export function MessageComposer({
  controls,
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
}: MessageComposerContentProps & { controls: MessageComposerControls }) {
  const {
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
  } = controls;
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
