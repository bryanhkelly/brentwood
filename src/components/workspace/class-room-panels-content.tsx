import { useId, useState, type ReactNode } from "react";
import { CircleHelp, ClipboardList, Hand, PlayCircle } from "lucide-react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { ProgressBar } from "../ui/progress";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { PageSection } from "./page-section";
import type {
  ClassRoomActivitiesProps,
  ClassRoomActivityProps,
  ClassRoomAttendanceProps,
  ClassRoomAttendee,
} from "./class-room-panels";

// Loaded when somebody is in a live class, apart from the pages that lead to one.

/**
 * What a class looks at together: a question with its choices, the viewer's own answer, or the
 * counts once the teacher shows them. `large` is for a screen across a room.
 */
export function ClassRoomActivity({
  from,
  title,
  text,
  choices = [],
  answer,
  results,
  answered,
  closed = false,
  large = false,
}: ClassRoomActivityProps) {
  const name = useId();
  const locked = !answer || answer.sent || answer.disabled || answer.pending || closed;
  const [missing, setMissing] = useState(false);
  const problem = missing && answer && !answer.value.trim() ? "Give an answer first." : answer?.error;
  const most = Math.max(1, results?.reduce((sum, result) => sum + result.count, 0) ?? 0);
  return (
    <Stack gap="relaxed" className={large ? undefined : "mx-auto w-full max-w-2xl"}>
      <Stack gap="compact">
        {from && <Typography tone="muted">Question from {from}</Typography>}
        <Typography as="h2" variant={large ? "page" : "section"}>
          {title}
        </Typography>
        {text && text !== title && <Typography className="whitespace-pre-wrap">{text}</Typography>}
      </Stack>
      {results?.length ? (
        results.map((result) => (
          <ProgressBar
            key={result.label}
            label={result.label}
            value={result.count}
            max={most}
            valueText={String(result.count)}
          />
        ))
      ) : choices.length ? (
        answer ? (
          <fieldset className="grid gap-3" disabled={locked}>
            <legend className="sr-only">Your answer</legend>
            {choices.map((choice) => (
              <label
                key={choice}
                className="flex min-h-14 items-center gap-3 border border-border px-4 py-2 has-[:checked]:border-primary has-[:checked]:bg-muted"
              >
                <input
                  type="radio"
                  name={name}
                  checked={choice === answer.value}
                  onChange={() => answer.onChange(choice)}
                />
                <Typography as="span">{choice}</Typography>
              </label>
            ))}
          </fieldset>
        ) : (
          <ul className="grid gap-3">
            {choices.map((choice) => (
              <li key={choice} className="border border-border px-4 py-3">
                <Typography as="span" variant={large ? "subheading" : "body"}>
                  {choice}
                </Typography>
              </li>
            ))}
          </ul>
        )
      ) : (
        answer &&
        !answer.sent && (
          <Textarea
            aria-label="Your answer"
            rows={5}
            value={answer.value}
            disabled={locked}
            onChange={(event) => answer.onChange(event.target.value)}
          />
        )
      )}
      {answer && !(closed && !answer.sent) && (
        <Inline gap="standard">
          <Button
            size="lg"
            disabled={locked}
            loading={answer.pending ?? false}
            onClick={() => {
              if (answer.value.trim()) answer.onSend();
              else setMissing(true);
            }}
          >
            {answer.sent ? "Answer sent" : "Send answer"}
          </Button>
          <Typography variant="caption" tone="muted">
            Only your teacher sees your answer.
          </Typography>
        </Inline>
      )}
      {problem && (
        <Typography role="alert" className="text-status-danger-foreground">
          {problem}
        </Typography>
      )}
      {closed && <Typography tone="muted">This question is closed.</Typography>}
      {answered && <Typography tone="muted">{answered}</Typography>}
    </Stack>
  );
}

function Row({
  icon,
  title,
  detail,
  action,
}: {
  icon?: ReactNode;
  title: string;
  detail?: string;
  action?: ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-border py-3 [&>svg]:size-5 [&>svg]:shrink-0">
      {icon}
      <span className="min-w-32 flex-1">
        <Typography as="span" className="block wrap-break-word">
          {title}
        </Typography>
        {detail && (
          <Typography as="span" variant="caption" tone="muted" className="block">
            {detail}
          </Typography>
        )}
      </span>
      {action}
    </li>
  );
}

const plannedIcons = { video: PlayCircle, question: CircleHelp, task: ClipboardList };

/** For the teacher: what everyone sees now, hands that are up, what comes next, and ending the class. */
export function ClassRoomActivities({
  current,
  hands = [],
  planned = [],
  composer,
  busy = false,
  notice,
  onEnd,
}: ClassRoomActivitiesProps) {
  const [asking, setAsking] = useState(false);
  const [ending, setEnding] = useState(false);
  return (
    <div className="flex flex-1 flex-col gap-4">
      {notice}
      <section className="grid gap-3 bg-muted p-4" aria-label="Everyone sees this now">
        <Typography variant="label">Everyone sees this now</Typography>
        <Typography>{current?.title ?? "Nothing yet. Choose what comes next."}</Typography>
        {current?.detail && (
          <Typography variant="caption" tone="muted">
            {current.detail}
          </Typography>
        )}
        {current && (
          <Inline>
            {current.commands.map((command) => (
              <Button
                key={command.label}
                size="sm"
                variant={command.primary ? "default" : "outline"}
                disabled={busy}
                onClick={command.onSelect}
              >
                {command.label}
              </Button>
            ))}
          </Inline>
        )}
      </section>
      {hands.length > 0 && (
        <PageSection title="Hands raised" headingLevel="h3" gap="compact">
          <ul>
            {hands.map((hand) => (
              <Row
                key={hand.id}
                icon={<Hand aria-hidden="true" />}
                title={hand.name}
                action={
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Lower hand of ${hand.name}`}
                    disabled={busy}
                    onClick={hand.onLower}
                  >
                    Lower hand
                  </Button>
                }
              />
            ))}
          </ul>
        </PageSection>
      )}
      {planned.length > 0 && (
        <PageSection title="Next in this class" headingLevel="h3" gap="compact">
          <ul>
            {planned.map((item) => {
              const Icon = plannedIcons[item.kind];
              return (
                <Row
                  key={item.id}
                  icon={<Icon aria-hidden="true" />}
                  title={item.title}
                  {...(item.detail ? { detail: item.detail } : {})}
                  action={
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`${item.action.label} ${item.title}`}
                      disabled={busy}
                      onClick={item.action.onSelect}
                    >
                      {item.action.label}
                    </Button>
                  }
                />
              );
            })}
          </ul>
        </PageSection>
      )}
      {composer && (
        <Button variant="outline" aria-expanded={asking} onClick={() => setAsking(!asking)}>
          Ask a quick question
        </Button>
      )}
      {asking && composer}
      {onEnd &&
        (ending ? (
          <section className="mt-auto grid gap-3 border border-border p-4" aria-label="End class">
            <Typography>End the class for everyone? Questions close and learners leave.</Typography>
            <Inline>
              <Button variant="destructive" loading={busy} disabled={busy} onClick={onEnd}>
                End for everyone
              </Button>
              <Button variant="outline" onClick={() => setEnding(false)}>
                Keep going
              </Button>
            </Inline>
          </section>
        ) : (
          <Button variant="destructive" className="mt-auto" disabled={busy} onClick={() => setEnding(true)}>
            End class
          </Button>
        ))}
    </div>
  );
}

/** For the teacher: mark who is here without leaving the class. Joining never marks anybody. */
export function ClassRoomAttendance({
  people,
  marks,
  onMark,
  onReason,
  onSave,
  saving = false,
  disabled = false,
  notice,
}: ClassRoomAttendanceProps) {
  const [checked, setChecked] = useState(false);
  const lacksReason = (person: ClassRoomAttendee) => Boolean(person.needsReason && !person.reason?.trim());
  return (
    <Stack>
      <Typography tone="muted">You mark attendance. Joining the class does not.</Typography>
      {notice}
      <ul>
        {people.map((person) => (
          <li key={person.id} className="grid gap-2 border-b border-border py-3">
            <span>
              <Typography as="span" className="block">
                {person.name}
              </Typography>
              {person.place && (
                <Typography as="span" variant="caption" tone="muted" className="block">
                  {person.place}
                </Typography>
              )}
            </span>
            <span role="group" aria-label={`Attendance of ${person.name}`} className="flex flex-wrap gap-1">
              {marks.map((mark) => (
                <Button
                  key={mark.value}
                  size="sm"
                  variant={person.mark === mark.value ? "default" : "outline"}
                  aria-pressed={person.mark === mark.value}
                  disabled={disabled || saving}
                  onClick={() => onMark(person.id, mark.value)}
                >
                  {mark.label}
                </Button>
              ))}
            </span>
            {person.needsReason && (
              <label className="grid gap-1">
                <Typography as="span" variant="label">
                  Reason for {person.name}
                </Typography>
                <Textarea
                  rows={2}
                  value={person.reason ?? ""}
                  aria-invalid={checked && lacksReason(person)}
                  disabled={disabled || saving}
                  onChange={(event) => onReason(person.id, event.target.value)}
                />
                {checked && lacksReason(person) && (
                  <Typography as="span" role="alert" variant="caption" className="text-status-danger-foreground">
                    An absence needs a reason.
                  </Typography>
                )}
              </label>
            )}
          </li>
        ))}
      </ul>
      <Button
        disabled={disabled || saving}
        loading={saving}
        onClick={() => {
          setChecked(true);
          if (!people.some(lacksReason)) onSave();
        }}
      >
        Save attendance
      </Button>
    </Stack>
  );
}
