import {
  ConversationThread,
  MessageComposer,
  Stack,
  SupplementalPanel,
  Surface,
  Notice,
  Link,
  type ConversationMessage,
} from "@becomuna/brentwood";
import { instructorFor, sendPilotMessage, type PilotState } from "./state";
import { markThreadRead } from "./message-state";
import { messageThreadPath, personRecordPath } from "./routes";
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
        reply.sender === "instructor"
          ? "#/people/teacher"
          : sender === "instructor"
            ? "#" + personRecordPath("alex")
            : undefined,
      body: reply.body,
      timeLabel: "Date unavailable",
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
  const key = "dashboard:message-reply:welcome";
  const body = state.workDrafts[key]?.body ?? "";
  const messages = pilotWelcomeMessages(state, "learner");
  return (
    <SupplementalPanel
      title={`Message ${instructorFor(state).name}`}
      description="Private conversation"
      actions={<Link href={"#" + messageThreadPath("welcome")}>Open full conversation</Link>}
      onClose={onClose}
      closeLabel="Close instructor messages"
    >
      <Surface padding="standard">
        <Stack gap="standard">
          <ConversationThread messages={messages} presentation="reading" />
          {storageFailed && (
            <Notice tone="attention">Your message cannot be saved. Retry storage before sending.</Notice>
          )}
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
      </Surface>
    </SupplementalPanel>
  );
}
