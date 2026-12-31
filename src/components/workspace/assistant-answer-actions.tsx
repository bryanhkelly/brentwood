import { useState } from "react";
import { Check, Copy, ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/choice";
import { Field } from "../ui/field";
import { Inline, Stack } from "../ui/layout";
import { Textarea } from "../ui/textarea";
import { Tooltip } from "../ui/tooltip";
import { Typography } from "../ui/typography";
import { Notice } from "./notice";

/** What a person thought of an answer. The host records it and reports its progress here. */
export type AssistantAnswerFeedback = {
  rating: "up" | "down" | null;
  state: "ready" | "saving" | "failed";
  /** Null takes the rating back. A rating of down is sent before any reason is given. */
  onRate: (rating: "up" | "down" | null) => void;
  /** What can be chosen as wrong with an answer rated down. */
  reasons: readonly { id: string; label: string }[];
  onExplain: (reasonIds: string[], note: string) => void;
};

function CopyAnswer({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const label =
    state === "copied" ? "Copied" : state === "failed" ? "Could not copy. Select the text instead." : "Copy";
  return (
    <>
      <Tooltip content={label} describe={false}>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Copy answer"
          onClick={() => {
            const written = navigator.clipboard?.writeText(text) ?? Promise.reject(new Error("No clipboard"));
            void written.then(
              () => setState("copied"),
              () => setState("failed"),
            );
          }}
          onBlur={() => setState("idle")}
        >
          {state === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        </Button>
      </Tooltip>
      <span className="sr-only" role="status">
        {state === "idle" ? "" : label}
      </span>
    </>
  );
}

/** Copy an answer and say whether it helped. */
export function AssistantAnswerActions({
  copyText,
  feedback,
}: {
  copyText?: string;
  feedback?: AssistantAnswerFeedback;
}) {
  const [step, setStep] = useState<"closed" | "open" | "sent">("closed");
  const [chosen, setChosen] = useState<readonly string[]>([]);
  const [note, setNote] = useState("");
  const saving = feedback?.state === "saving";
  const explaining =
    feedback?.rating === "down" && (step === "open" || (step === "sent" && feedback.state !== "ready"));
  function rate(rating: "up" | "down") {
    if (!feedback || saving) return;
    const next = feedback.rating === rating ? null : rating;
    feedback.onRate(next);
    setStep(next === "down" ? "open" : "closed");
    setChosen([]);
    setNote("");
  }
  return (
    <Stack gap="compact">
      <Inline gap="none">
        {copyText && <CopyAnswer text={copyText} />}
        {feedback &&
          (["up", "down"] as const).map((rating) => {
            const label = rating === "up" ? "Good answer" : "Bad answer";
            const Icon = rating === "up" ? ThumbsUp : ThumbsDown;
            const pressed = feedback.rating === rating;
            return (
              <Tooltip key={rating} content={label} describe={false}>
                <Button
                  variant={pressed ? "secondary" : "ghost"}
                  size="icon"
                  aria-label={label}
                  aria-pressed={pressed}
                  onClick={() => rate(rating)}
                >
                  <Icon aria-hidden="true" />
                </Button>
              </Tooltip>
            );
          })}
        {step === "sent" && feedback?.state === "ready" && (
          <Typography as="p" variant="caption" tone="muted" role="status">
            Thank you. This helps us improve Ask.
          </Typography>
        )}
      </Inline>
      {feedback?.state === "failed" && (
        <Notice tone="danger">
          {step === "sent" ? "Your reasons were not sent. Try again." : "Your rating was not saved. Try again."}
        </Notice>
      )}
      {feedback && explaining && (
        <form
          aria-label="What went wrong with this answer"
          onSubmit={(event) => {
            event.preventDefault();
            if (!chosen.length && !note.trim()) return setStep("closed");
            setStep("sent");
            feedback.onExplain([...chosen], note.trim());
          }}
        >
          <Stack gap="compact">
            <fieldset disabled={saving}>
              <Typography as="span" variant="label">
                What went wrong? (optional)
              </Typography>
              <Stack gap="none">
                {feedback.reasons.map((reason) => (
                  <label key={reason.id} className="flex min-h-11 items-center gap-[var(--space-compact)]">
                    <Checkbox
                      checked={chosen.includes(reason.id)}
                      onChange={(event) =>
                        setChosen(
                          event.target.checked ? [...chosen, reason.id] : chosen.filter((id) => id !== reason.id),
                        )
                      }
                    />
                    <Typography variant="body">{reason.label}</Typography>
                  </label>
                ))}
              </Stack>
            </fieldset>
            <Field label="Tell us more (optional)">
              <Textarea
                rows={2}
                maxLength={1000}
                value={note}
                disabled={saving}
                onChange={(event) => setNote(event.target.value)}
              />
            </Field>
            <Inline>
              <Button type="submit" size="sm" loading={saving} disabled={saving}>
                Send
              </Button>
              <Button variant="outline" size="sm" disabled={saving} onClick={() => setStep("closed")}>
                Not now
              </Button>
            </Inline>
          </Stack>
        </form>
      )}
    </Stack>
  );
}
