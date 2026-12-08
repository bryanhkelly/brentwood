import {
  ConversationThread,
  MessageComposer,
  Button,
  Inline,
  Stack,
  Typography,
  Notice,
  type ConversationMessage,
} from "@becomuna/brentwood";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { instructorFor, sendPilotMessage, type PilotState } from "./state";
import { markThreadRead } from "./message-state";
import { personRecordPath } from "./routes";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";

/** Both the full inbox and the contextual dock project this same private thread. */
export function pilotWelcomeMessages(state: PilotState, sender: "learner" | "instructor"): ConversationMessage[] {
  const teacher = instructorFor(state).name;
  return [
    {
      id: "welcome",
      author: teacher,
      authorHref: "#/people/teacher",
      body: "Welcome, Alex. Bring your questions to our next session.",
      timeLabel: "Dec 6",
      own: sender === "instructor",
    },
    ...state.replies.map((reply, i) => ({
      id: "reply-" + i,
      author: reply.sender === "learner" ? "Alex Morgan" : teacher,
      authorHref:
        reply.sender === "instructor" ? "#/people/teacher" : sender === "instructor" ? "#" + personRecordPath("alex") : undefined,
      body: reply.body,
      timeLabel: "Demo session",
      own: reply.sender === sender,
    })),
  ];
}

export function InstructorMessagePanel({
  state,
  update,
  onClose,
  storageFailed,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  onClose: () => void;
  storageFailed: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const key = "dashboard:message-reply:welcome";
  const body = state.workDrafts[key]?.body ?? "";
  const messages = pilotWelcomeMessages(state, "learner");
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
  return (
    <section aria-label="Instructor messages" className="min-w-0 p-4">
      <Stack gap="standard">
        <Inline justify="between" align="start">
          <Stack gap="none">
            <h2 ref={heading} tabIndex={-1} data-type="subheading" className="v7-type">
              Message {instructorFor(state).name}
            </h2>
            <Typography variant="caption" tone="muted">
              Private conversation
            </Typography>
          </Stack>
          <Button variant="ghost" size="icon" aria-label="Close instructor messages" onClick={onClose}>
            <X aria-hidden="true" />
          </Button>
        </Inline>
        <ConversationThread messages={messages} presentation="reading" />
        {storageFailed && <Notice tone="attention">Your message cannot be saved. Retry storage before sending.</Notice>}
        <MessageComposer
          compact
          label="Reply"
          value={{ subject: "", body }}
          state={{ kind: "editing" }}
          canSend={!storageFailed}
          onChange={(value) =>
            update({ ...state, workDrafts: writeWorkDraft(state.workDrafts, key, { body: value.body }) })
          }
          onSend={() => {
            if (storageFailed || !body.trim()) return;
            const next = sendPilotMessage(state, "learner", body);
            update({
              ...next,
              messageWorkspace: markThreadRead(next.messageWorkspace, "learner", "welcome", next.replies.length + 1),
              workDrafts: clearWorkDraft(next.workDrafts, key),
            });
          }}
        />
      </Stack>
    </section>
  );
}
