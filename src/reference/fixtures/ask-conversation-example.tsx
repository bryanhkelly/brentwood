import { useState } from "react";
import {
  AssistantWorkspacePage,
  Button,
  Inline,
  Stack,
  type AssistantAnswerFeedback,
  type AssistantReplyState,
} from "../../index";

type Start = "empty" | "answered" | "failed" | "birth-date" | "unavailable" | "loading" | "load-failed" | "long";

const reasons = [
  { id: "wrong", label: "Something is wrong" },
  { id: "incomplete", label: "Something is missing" },
  { id: "unhelpful", label: "It did not help" },
];

const earlierExchanges = [
  { question: "Which classes am I taking?", answer: "You are taking three classes this term" },
  { question: "When is my next session?", answer: "Your next session is on Saturday morning" },
].flatMap(({ question, answer }, index) => [
  { id: `earlier-${index}`, author: "user" as const, body: question },
  {
    id: `earlier-answer-${index}`,
    author: "assistant" as const,
    body: answer,
    blocks: [
      { kind: "paragraph" as const, text: `${answer}. Here is what each part involves.` },
      ...Array.from({ length: 12 }, (_, item) => ({ kind: "item" as const, text: `Example detail ${item + 1}` })),
    ],
  },
]);

const threads = [
  { id: "week", title: "What is due this week" },
  { id: "schedule", title: "My Saturday schedule" },
];

/** Fictional conversation held in local state. No question leaves the page. */
export function AskExample({ mode = "workspace", start = "empty" }: { mode?: "panel" | "workspace"; start?: Start }) {
  const [draft, setDraft] = useState("");
  const [question, setQuestion] = useState(
    start === "answered" || start === "failed" || start === "long" ? "What is due this week?" : undefined,
  );
  const [reply, setReply] = useState<AssistantReplyState | undefined>(
    start === "failed" ? { kind: "failed", reason: "The answer took too long. Your question is saved." } : undefined,
  );
  const [rating, setRating] = useState<AssistantAnswerFeedback["rating"]>(null);
  const [birthDate, setBirthDate] = useState("");
  const [asking, setAsking] = useState(start === "birth-date");
  const retry = () => setReply({ kind: "writing", label: "Looking at your calendar…" });
  return (
    <Stack>
      <AssistantWorkspacePage
        conversation={{
          title: "Ask",
          mode,
          context: "Answers use only what you can already see in Becomuna.",
          boundary: "Ask can make mistakes. Check the linked records.",
          enabled: true,
          threads,
          activeId: "week",
          messages: question
            ? [
                ...(start === "long" ? earlierExchanges : []),
                { id: "question", author: "user", body: question },
                {
                  id: "answer",
                  author: "assistant",
                  body: "Two things are due this week. Your reading reflection is first, on Thursday. The unit 3 quiz closes on Saturday at noon.",
                  blocks: [
                    { kind: "paragraph", text: "Two things are due this week. Your reading reflection is first." },
                    { kind: "item", text: "Reading reflection, due Thursday" },
                    { kind: "item", text: "Unit 3 quiz, closes Saturday at noon" },
                  ],
                  evidenceLabel: "Records used",
                  evidence: [
                    { id: "reflection", label: "Reading reflection", href: "#reflection" },
                    { id: "quiz", label: "Unit 3 quiz", href: "#quiz" },
                  ],
                  reply: reply?.kind === "failed" || reply?.kind === "stopped" ? { ...reply, onRetry: retry } : reply,
                  copyText: "Two things are due this week. Your reading reflection is first.",
                  feedback: { rating, state: "ready", onRate: setRating, reasons, onExplain: () => undefined },
                },
              ]
            : [],
          sending: reply?.kind === "writing",
          onStop: () => setReply({ kind: "stopped" }),
          loading: start === "loading",
          loadFailure:
            start === "load-failed"
              ? { message: "Your conversation did not load.", onRetry: () => undefined }
              : undefined,
          unavailable: start === "unavailable" ? "Ask is available to people 18 and older." : undefined,
          birthDate: asking
            ? { value: birthDate, onChange: setBirthDate, onSubmit: () => setAsking(false) }
            : undefined,
          draft,
          suggestions: [
            "What needs my attention?",
            "What is on my calendar this week?",
            "How am I doing in my classes?",
          ],
          onDraftChange: setDraft,
          onSubmit: () => {
            setQuestion(draft.trim());
            setDraft("");
            setReply({ kind: "writing", label: "Understanding your question…" });
          },
          onChoose: () => undefined,
          onNew: () => setQuestion(undefined),
          onDelete: () => setQuestion(undefined),
          onExpand: () => undefined,
          onClose: () => undefined,
        }}
      />
      {reply?.kind === "writing" && (
        <Inline>
          <Button variant="outline" onClick={() => setReply(undefined)}>
            Show example answer
          </Button>
          <Button
            variant="outline"
            onClick={() => setReply({ kind: "failed", reason: "The answer took too long. Your question is saved." })}
          >
            Show example failure
          </Button>
        </Inline>
      )}
    </Stack>
  );
}
