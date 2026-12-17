import { useId } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Textarea } from "../ui/textarea";
import { Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { QueryState } from "./query-state";
import { Notice } from "./notice";
import { useFormValidation } from "./form";
import { useBrentwood } from "../ui/full-context";
export type TextAnnotationRange = { start: number; end: number; quote: string };
export type TextAnnotation = {
  id: string;
  range: TextAnnotationRange;
  comment: string;
  authorLabel: string;
  recordedLabel?: string;
};
export type TextAnnotationDraft = { range: TextAnnotationRange | null; comment: string };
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
/** Owner supplies authorized immutable revision text, annotation records and command outcome.
 * Offsets are UTF-16 textarea offsets. No persistence, release inference or PDF markup. */
export function TextAnnotationPanel({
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
}: {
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
}) {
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
