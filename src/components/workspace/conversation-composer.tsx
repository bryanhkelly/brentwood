import { useRef, type ReactNode, type RefObject } from "react";
import { ArrowUp } from "lucide-react";
import { Button } from "../ui/button";
import { Inline } from "../ui/layout";
import { Textarea } from "../ui/textarea";
import { Tooltip } from "../ui/tooltip";
/** The message box shared by conversation pages. Not a public export. */
export function ConversationComposer({
  label,
  placeholder = "Tell me more, share a link, or ask a question...",
  draft,
  onDraftChange,
  onSubmit,
  canSend,
  busy = false,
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
  canSend: boolean;
  /** While a message is being sent the draft stays editable but cannot be sent again. */
  busy?: boolean;
  maxLength?: number;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  above?: ReactNode;
  tools?: ReactNode;
}) {
  const fallback = useRef<HTMLTextAreaElement>(null);
  const composer = inputRef ?? fallback;
  const ready = canSend && !busy;
  return (
    <form
      className="shrink-0 border border-input bg-card"
      aria-busy={busy}
      onSubmit={(event) => {
        event.preventDefault();
        if (!ready) return;
        onSubmit();
        composer.current?.focus();
      }}
    >
      {above && <div className="max-h-44 overflow-y-auto border-b border-border p-3">{above}</div>}
      <Textarea
        ref={composer}
        aria-label={label}
        placeholder={placeholder}
        rows={3}
        maxLength={maxLength}
        value={draft}
        className="min-h-20 resize-y border-0"
        onChange={(event) => onDraftChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            if (ready) event.currentTarget.form?.requestSubmit();
          }
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-[var(--space-compact)] p-[var(--space-compact)]">
        <Inline>{tools}</Inline>
        <Tooltip content="Send message" describe={false}>
          <Button
            type="submit"
            size="icon"
            aria-label="Send message"
            disabled={!ready}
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
