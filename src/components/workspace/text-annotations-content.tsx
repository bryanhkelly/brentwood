import { useId } from "react";
import type { TextAnnotation, TextAnnotationDraft, TextAnnotationRange } from "./text-annotations";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type TextAnnotationsControls = {
  useBrentwood: typeof import("../ui/full-context").useBrentwood;
  useFormValidation: typeof import("./form").useFormValidation;
  Surface: typeof import("../ui/layout").Surface;
  Stack: typeof import("../ui/layout").Stack;
  Typography: typeof import("../ui/typography").Typography;
  QueryState: typeof import("./query-state").QueryState;
  Field: typeof import("../ui/field").Field;
  Textarea: typeof import("../ui/textarea").Textarea;
  Notice: typeof import("./notice").Notice;
  Button: typeof import("../ui/button").Button;
};

export type TextAnnotationPanelContentProps = {
  text: string;
  items: readonly TextAnnotation[];
  value: TextAnnotationDraft;
  onChange: (draft: TextAnnotationDraft) => void;
  onSave: () => void;
  canAnnotate?: boolean;
  pending?: boolean;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
};

function validRange(text: string, range: TextAnnotationRange | null) {
  return (
    !!range &&
    Number.isSafeInteger(range.start) &&
    Number.isSafeInteger(range.end) &&
    range.start >= 0 &&
    range.end > range.start &&
    range.end <= text.length &&
    text.slice(range.start, range.end) === range.quote
  );
}

export function TextAnnotationPanel({
  controls,
  text,
  items,
  value,
  onChange,
  onSave,
  canAnnotate = false,
  pending = false,
  loading,
  error,
  onRetry,
}: TextAnnotationPanelContentProps & { controls: TextAnnotationsControls }) {
  const { useBrentwood, useFormValidation, Surface, Stack, Typography, QueryState, Field, Textarea, Notice, Button } =
    controls;
  const { strings } = useBrentwood();
  const valid = validRange(text, value.range),
    locked = pending || loading || !!error;
  const ids = useId();
  const check = useFormValidation([
    ...(valid
      ? []
      : [
          {
            id: ids + "text",
            label: strings.annotations.submittedText,
            message: value.range ? strings.annotations.stale : strings.annotations.selectHint,
          },
        ]),
    ...(value.comment.trim()
      ? []
      : [
          {
            id: ids + "comment",
            label: strings.annotations.comment,
            message: strings.annotations.comment + " " + strings.forms.required,
          },
        ]),
  ]);
  function capture(target: HTMLTextAreaElement) {
    if (locked) return;
    const start = target.selectionStart,
      end = target.selectionEnd;
    if (end <= start) return;
    const quote = text.slice(start, end);
    if (value.range?.start === start && value.range.end === end && value.range.quote === quote) return;
    onChange({ ...value, range: { start, end, quote } });
  }
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Typography as="h2" variant="subheading">
          {strings.annotations.title}
        </Typography>
        <QueryState
          state={
            loading
              ? { kind: "loading", message: strings.annotations.loading }
              : error
                ? { kind: "error", message: error }
                : { kind: "ready" }
          }
          onRetry={onRetry}
        >
          {canAnnotate && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!locked && check.check() && valid) onSave();
              }}
            >
              <Stack>
                <Field
                  label={strings.annotations.submittedText}
                  description={strings.annotations.selectHint}
                  error={check.error(ids + "text")}
                >
                  <Textarea
                    id={ids + "text"}
                    readOnly
                    value={text}
                    rows={5}
                    onSelect={(event) => capture(event.currentTarget)}
                    onKeyUp={(event) => capture(event.currentTarget)}
                    onPointerUp={(event) => capture(event.currentTarget)}
                  />
                </Field>
                {valid && value.range ? (
                  <blockquote className="border-s-2 border-border ps-3 whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {value.range.quote}
                  </blockquote>
                ) : value.range ? (
                  <Notice tone="attention">{strings.annotations.stale}</Notice>
                ) : null}
                <Field label={strings.annotations.comment} required error={check.error(ids + "comment")}>
                  <Textarea
                    id={ids + "comment"}
                    value={value.comment}
                    disabled={locked}
                    onChange={(event) => onChange({ ...value, comment: event.target.value })}
                  />
                </Field>
                <Button
                  type="submit"
                  className="self-start"
                  disabled={locked}
                  loading={pending}
                  loadingLabel={strings.common.saving}
                >
                  {strings.annotations.save}
                </Button>
              </Stack>
            </form>
          )}
          {!items.length ? (
            <p className="text-sm text-muted-foreground">{strings.annotations.none}</p>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li key={item.id} className="min-w-0 border border-border p-3 [overflow-wrap:anywhere]">
                  <blockquote className="border-s-2 border-border ps-3 whitespace-pre-wrap">
                    {item.range.quote}
                  </blockquote>
                  <p className="mt-[var(--space-compact)] whitespace-pre-wrap">{item.comment}</p>
                  <p className="mt-[var(--space-compact)] text-xs text-muted-foreground">
                    {[item.authorLabel, item.recordedLabel].filter(Boolean).join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </QueryState>
      </Stack>
    </Surface>
  );
}
