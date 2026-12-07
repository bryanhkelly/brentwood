import { useState } from "react";
import { AssistantWorkspacePage, type AssistantProposal, type OperationState } from "../../index";

const initialProposal: AssistantProposal = {
  id: "reminder",
  summary: "Prepare an example review reminder.",
  details: "This would create a draft reminder only, not send a message.",
  state: "proposed",
};
export function AssistantExample({ preview = false }: { preview?: boolean }) {
  const [draft, setDraft] = useState("");
  const [question, setQuestion] = useState(preview ? "What needs my attention?" : "");
  const [state, setState] = useState<"idle" | "working" | "failed" | "answered">(preview ? "answered" : "idle");
  const [proposal, setProposal] = useState(initialProposal);
  const [result, setResult] = useState<OperationState>({ kind: "idle" });
  return (
    <AssistantWorkspacePage
      title="Ask Becomuna"
      draft={draft}
      question={question}
      state={state}
      answer="One example submission is awaiting instructor review. You can inspect the supplied evidence before deciding on a reminder."
      evidence={[{ id: "review", label: "Example review queue — one pending submission" }]}
      proposal={proposal}
      result={result}
      boundary="Fictional response, evidence and action outcomes. No AI provider is called and no reminder is sent."
      onDraftChange={setDraft}
      onSubmit={() => {
        if (!draft.trim()) return;
        if (state !== "failed") {
          setState("failed");
          return;
        }
        setQuestion(draft.trim());
        setDraft("");
        setState("working");
      }}
      onObserveAnswer={() => setState("answered")}
      onObserveResult={() =>
        setResult({ kind: "partial", detail: "The draft may exist. Refresh the result before retrying." })
      }
      onRefreshResult={() => setResult({ kind: "succeeded" })}
      onDecline={() => setProposal((previous) => ({ ...previous, state: "declined" }))}
      onConfirm={() => {
        setProposal((previous) => ({ ...previous, state: "confirmed" }));
        setResult({ kind: "running" });
      }}
    />
  );
}
