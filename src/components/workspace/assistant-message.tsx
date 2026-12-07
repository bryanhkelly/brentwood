import { Button } from "../ui/button";
import { Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { StatusBadge } from "./workspace-panel";
import { Link } from "../ui/link";
import { useBrentwood } from "../ui/provider";

export type AssistantEvidence = { id: string; label: string; href?: string };
export type AssistantProposal = {
  id: string;
  summary: string;
  state: "proposed" | "declined" | "confirmed";
  details?: string;
};
/** Plain text and owner-supplied evidence. Confirmed means a decision, not execution. */
export function AssistantMessage({
  author,
  body,
  evidence = [],
  proposal,
  busy = false,
  onReview,
  onDecline,
}: {
  author: "user" | "assistant" | "system";
  body: string;
  evidence?: readonly AssistantEvidence[];
  proposal?: AssistantProposal;
  busy?: boolean;
  onReview?: (id: string) => void;
  onDecline?: (id: string) => void;
}) {
  const { strings } = useBrentwood();
  const label =
    author === "user"
      ? strings.assistant.authorUser
      : author === "assistant"
        ? strings.assistant.authorAssistant
        : strings.assistant.authorSystem;
  return (
    <article aria-label={label} className={author === "user" ? "ms-auto min-w-0 max-w-[90%]" : "min-w-0"}>
      <Surface
        tone={author === "user" ? "subtle" : "plain"}
        padding={author === "user" ? "standard" : "compact"}
        className="min-w-0"
      >
        <Stack>
          <Typography as="h3" variant="caption" tone="muted">
            {label}
          </Typography>
          <Typography as="p" variant="reading" className="whitespace-pre-wrap [overflow-wrap:anywhere]">
            {body}
          </Typography>
          {evidence.length > 0 && (
            <section aria-label={strings.assistant.evidence}>
              <Stack gap="compact">
                <Typography as="h4" variant="caption" className="font-semibold">
                  {strings.assistant.evidence}
                </Typography>
                <ul className="space-y-1 text-sm">
                  {evidence.map((ref) => (
                    <li key={ref.id} className="[overflow-wrap:anywhere]">
                      {ref.href ? (
                        <Link variant="entity" href={ref.href}>
                          {ref.label}
                        </Link>
                      ) : (
                        ref.label
                      )}
                    </li>
                  ))}
                </ul>
              </Stack>
            </section>
          )}
          {proposal && (
            <Surface tone="subtle" padding="standard">
              <Stack>
                <Inline justify="between">
                  <Typography as="h4" variant="subheading">
                    {strings.assistant.proposedAction}
                  </Typography>
                  <StatusBadge tone={proposal.state === "proposed" ? "attention" : "neutral"}>
                    {proposal.state === "proposed"
                      ? strings.assistant.decisionRequired
                      : proposal.state === "confirmed"
                        ? strings.assistant.decisionConfirmed
                        : strings.assistant.declined}
                  </StatusBadge>
                </Inline>
                <Typography as="p" variant="body">
                  {proposal.summary}
                </Typography>
                {proposal.details && (
                  <Typography as="p" variant="caption" tone="muted">
                    {proposal.details}
                  </Typography>
                )}
                {proposal.state === "proposed" && (
                  <Inline>
                    <Button disabled={busy || !onReview} onClick={() => onReview?.(proposal.id)}>
                      {strings.assistant.reviewAction}
                    </Button>
                    <Button variant="outline" disabled={busy || !onDecline} onClick={() => onDecline?.(proposal.id)}>
                      {strings.assistant.notNow}
                    </Button>
                  </Inline>
                )}
              </Stack>
            </Surface>
          )}
        </Stack>
      </Surface>
    </article>
  );
}
