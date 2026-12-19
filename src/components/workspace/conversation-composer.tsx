import { useId, useRef, type ReactNode, type RefObject } from "react";
import { ArrowUp } from "lucide-react";
import { Button } from "../ui/button";
import { FieldError } from "../ui/field";
import { Inline } from "../ui/layout";
import { Textarea } from "../ui/textarea";
import { Tooltip } from "../ui/tooltip";
import { useFormValidation } from "./form";
/** The message box shared by conversation pages. Not a public export. */
export function ConversationComposer({
  label,
  placeholder = "Tell me more, share a link, or ask a question...",
  draft,
  onDraftChange,
  onSubmit,
  canSend,
  emptyMessage = "Write a message before sending.",
  busy = false,
  disabled = false,
  maxLength = 12000,
  inputRef,
  above,
  tools,
}: {
  label: string;
  placeholder?: string;
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  /** Whether the draft has something to send. Send stays available; an attempt without content explains why. */
  canSend: boolean;
  /** Shown on the message box when Send is chosen with nothing to send. */
  emptyMessage?: string;
  /** While a message is being sent the draft stays editable but cannot be sent again. */
  busy?: boolean;
  /** The conversation cannot take a message yet, for example while it loads. Not for an empty draft. */
  disabled?: boolean;
  maxLength?: number;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  above?: ReactNode;
  tools?: ReactNode;
}) {
  const fallback = useRef<HTMLTextAreaElement>(null);
  const composer = inputRef ?? fallback;
  const id = useId();
  const errorId = id + "-error";
  const validation = useFormValidation(canSend ? [] : [{ id, label, message: emptyMessage }]);
  const error = validation.error(id);
  return (
    <form
      className="shrink-0 border border-input bg-card"
      aria-busy={busy}
      onSubmit={(event) => {
        event.preventDefault();
        if (busy || disabled || !validation.check()) return;
        onSubmit();
        validation.reset();
        composer.current?.focus();
      }}
    >
      {above && <div className="max-h-44 overflow-y-auto border-b border-border p-3">{above}</div>}
      <Textarea
        ref={composer}
        id={id}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        placeholder={placeholder}
        rows={3}
        maxLength={maxLength}
        value={draft}
        className="min-h-20 resize-y border-0"
        onChange={(event) => onDraftChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            if (!busy && !disabled) event.currentTarget.form?.requestSubmit();
          }
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-[var(--space-compact)] p-[var(--space-compact)]">
        {error && (
          <FieldError id={errorId} className="w-full">
            {error}
          </FieldError>
        )}
        <Inline>{tools}</Inline>
        <Tooltip content="Send message" describe={false}>
          <Button
            type="submit"
            size="icon"
            aria-label="Send message"
            disabled={disabled}
            loading={busy}
            loadingLabel="Sending"
          >
            <ArrowUp aria-hidden="true" />
          </Button>
        </Tooltip>
      </div>
    </form>
  );
}
