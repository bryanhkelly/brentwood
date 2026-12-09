import { useState } from "react";
import { DiscussionPanel, type ConversationMessage } from "@becomuna/brentwood";
import { markThreadRead, postThread } from "./message-state";
import { instructorFor, type PilotState } from "./state";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";

export function ClassDiscussionThreads({
  state,
  update,
  storageFailed,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  storageFailed: boolean;
}) {
  const threads = state.messageWorkspace.threads.filter((thread) => thread.kind === "class_discussion");
  const teacher = instructorFor(state).name;
  const [selectedId, setSelectedId] = useState<string | undefined>(() => threads[0]?.id);
  const selected = threads.find((thread) => thread.id === selectedId);
  const key = "dashboard:message-reply:" + selectedId;
  const body = state.workDrafts[key]?.body ?? "";
  const messages: ConversationMessage[] = (selected?.posts ?? []).slice(1).map((post) => ({
    id: post.id,
    author: post.sender === "instructor" ? teacher : "Alex Morgan",
    authorHref: post.sender === "instructor" ? "#/people/teacher" : undefined,
    body: post.hiddenReason ? "Message hidden by a moderator." : post.body,
    timeLabel: "Date unavailable",
    own: post.sender === "learner",
  }));
  return (
    <DiscussionPanel
      presentation="inline"
      topics={threads.map((thread) => ({
        id: thread.id,
        title: thread.subject,
        prompt: thread.posts[0]?.hiddenReason ? "Message hidden by a moderator." : (thread.posts[0]?.body ?? ""),
        author: teacher,
        authorHref: "#/people/teacher",
        timeLabel: "Date unavailable",
        replyCount: thread.posts.slice(1).filter((post) => !post.hiddenReason).length,
        locked: thread.locked,
      }))}
      selectedId={selectedId}
      onSelect={(id) => {
        const thread = threads.find((item) => item.id === id);
        if (!thread) return;
        setSelectedId(id);
        update({ ...state, messageWorkspace: markThreadRead(state.messageWorkspace, "learner", id, 0) });
      }}
      onBack={() => setSelectedId(undefined)}
      detail={
        selected
          ? {
              topicId: selected.id,
              messages,
              composer: {
                value: { subject: "", body },
                onChange: (value) =>
                  update({ ...state, workDrafts: writeWorkDraft(state.workDrafts, key, { body: value.body }) }),
                state: { kind: "editing" },
                canSend: !storageFailed,
                sendLabel: "Post reply",
                onSend: () => {
                  if (storageFailed) return;
                  const next = postThread(state.messageWorkspace, "learner", selected.id, body);
                  if (next === state.messageWorkspace) return;
                  update({ ...state, messageWorkspace: next, workDrafts: clearWorkDraft(state.workDrafts, key) });
                },
              },
            }
          : undefined
      }
    />
  );
}
