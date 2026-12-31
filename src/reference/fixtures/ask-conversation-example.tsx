import { useState } from "react";
import {
  AssistantWorkspacePage,
  Button,
  Inline,
  Stack,
  type AssistantAnswerReport,
  type AssistantReplyState,
} from "../../index";

type Start = "empty" | "answered" | "failed" | "birth-date" | "unavailable" | "loading" | "load-failed";

const threads = [
  { id: "week", title: "What is due this week" },
  { id: "schedule", title: "My Saturday schedule" },
];

/** Fictional conversation held in local state. No question leaves the page. */
export function AskExample({ mode = "workspace", start = "empty" }: { mode?: "panel" | "workspace"; start?: Start }) {
  const [draft, setDraft] = useState("");
  const [question, setQuestion] = useState(
    start === "answered" || start === "failed" ? "What is due this week?" : undefined,
  );
  const [reply, setReply] = useState<AssistantReplyState | undefined>(
    start === "failed" ? { kind: "failed", reason: "The answer took too long. Your question is saved." } : undefined,
  );
  const [report, setReport] = useState<AssistantAnswerReport["state"]>("ready");
  const [birthDate, setBirthDate] = useState("");
  const [asking, setAsking] = useState(start === "birth-date");
  const retry = () => setReply({ kind: "writing" });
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
                  reply: reply?.kind === "failed" ? { ...reply, onRetry: retry } : reply,
                  report: { state: report, onSend: () => setReport("sent") },
                },
              ]
            : [],
          sending: reply?.kind === "writing",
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
            setReply({ kind: "writing" });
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
