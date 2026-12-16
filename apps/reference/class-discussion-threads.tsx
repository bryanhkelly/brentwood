import { useState } from "react";
import {
  ActionDialog,
  Button,
  DiscussionPanel,
  Field,
  Input,
  Stack,
  Textarea,
  useFormValidation,
  type ConversationMessage,
} from "@becomuna/brentwood";
import {
  createThread,
  hideDiscussionPost,
  lockDiscussion,
  markThreadRead,
  participantKey,
  postThread,
} from "./message-state";
import { conversationScopes, participantName } from "./class-instruction-state";
import { personRecordPath } from "./routes";
import type { PilotState } from "./state";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";
import { responseBlocks, restoreContent } from "./assignment-state";

/**
 * One Class's discussions for whoever takes part in them: its lead instructor (who opens, locks and moderates
 * discussions) and its registered learners (who reply). Other workspaces see why they are unavailable.
 */
export function ClassDiscussionThreads({
  state,
  update,
  storageFailed,
  classId,
  workspace,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  storageFailed: boolean;
  classId: string;
  /** The workspace taking part (a learner workspace, the seeded instructor's or a staff member's). */
  workspace: string;
}) {
  const entry = conversationScopes(state, workspace).find((item) => item.scope.classId === classId);
  const threads = state.messageWorkspace.threads.filter(
    (thread) => thread.classId === classId && thread.kind === "class_discussion",
  );
  const [selectedId, setSelectedId] = useState<string | undefined>(() => threads[0]?.id);
  const [opening, setOpening] = useState<{ subject: string; prompt: string } | null>(null);
  const [moderationReason, setModerationReason] = useState("");
  const openingInvalid = opening !== null && (opening.subject.trim().length < 3 || opening.prompt.trim().length < 3);
  const openingCheck = useFormValidation(
    openingInvalid
      ? [
          {
            id: "discussion-subject",
            label: "Discussion title",
            message: "Enter a title and a prompt of at least three characters.",
          },
        ]
      : [],
  );
  const moderationCheck = useFormValidation(
    moderationReason.trim()
      ? []
      : [{ id: "discussion-moderation-reason", label: "Moderation reason", message: "Enter a moderation reason." }],
  );
  if (!entry)
    return (
      <DiscussionPanel
        presentation="inline"
        topics={[]}
        onSelect={() => undefined}
        onBack={() => undefined}
        restricted="Class discussions are available to the Class's instructor and registered learners."
      />
    );
  const { scope, actor } = entry;
  const instructor = actor.role === "instructor";
  const save = (messageWorkspace: PilotState["messageWorkspace"]) => {
    if (messageWorkspace !== state.messageWorkspace) update({ ...state, messageWorkspace });
  };
  const selected = threads.find((thread) => thread.id === selectedId);
  const key =
    (actor.role === "instructor" ? "teaching" : "dashboard") + ":message-reply:" + selectedId + ":" + actor.id;
  const body = state.workDrafts[key]?.body ?? "";
  const serializedContent = state.workDrafts[key]?.content;
  const content = responseBlocks(body, restoreContent(serializedContent, body));
  const authorHref = (sender: (typeof threads)[number]["creator"]) =>
    sender.role === "instructor"
      ? "#" + personRecordPath(sender.id)
      : sender.id.startsWith("learner-")
        ? "#" + personRecordPath(sender.id)
        : undefined;
  const messages: ConversationMessage[] = (selected?.posts ?? []).slice(1).map((post) => {
    const formatted = post.content && !post.hiddenReason ? restoreContent(post.content, post.body) : undefined;
    return {
      id: post.id,
      author: participantName(state, post.sender),
      authorHref: authorHref(post.sender),
      body: post.hiddenReason ? "Message hidden by a moderator." : post.body,
      ...(formatted ? { content: formatted } : {}),
      timeLabel: "Date unavailable",
      own: participantKey(post.sender) === participantKey(actor),
    };
  });
  return (
    <>
      <DiscussionPanel
        presentation="inline"
        actions={
          instructor ? (
            <Button
              onClick={() => {
                openingCheck.reset();
                setOpening({ subject: "", prompt: "" });
              }}
            >
              Start a discussion
            </Button>
          ) : undefined
        }
        topics={threads.map((thread) => ({
          id: thread.id,
          title: thread.subject,
          prompt: thread.posts[0]?.hiddenReason ? "Message hidden by a moderator." : (thread.posts[0]?.body ?? ""),
          author: participantName(state, thread.creator),
          authorHref: authorHref(thread.creator),
          timeLabel: "Date unavailable",
          replyCount: thread.posts.slice(1).filter((post) => !post.hiddenReason).length,
          locked: thread.locked,
        }))}
        selectedId={selectedId}
        onSelect={(id) => {
          if (!threads.some((item) => item.id === id)) return;
          setSelectedId(id);
          setModerationReason("");
          save(markThreadRead(state.messageWorkspace, scope, actor, id));
        }}
        onBack={() => setSelectedId(undefined)}
        detail={
          selected
            ? {
                topicId: selected.id,
                messages,
                actions: instructor ? (
                  <Button
                    variant="outline"
                    onClick={() =>
                      save(lockDiscussion(state.messageWorkspace, scope, actor, selected.id, !selected.locked))
                    }
                  >
                    {selected.locked ? "Unlock discussion" : "Lock discussion"}
                  </Button>
                ) : undefined,
                messageControls: instructor ? (
                  <Stack>
                    <Field
                      label="Moderation reason"
                      description="Required."
                      error={moderationCheck.error("discussion-moderation-reason")}
                    >
                      <Input
                        id="discussion-moderation-reason"
                        value={moderationReason}
                        maxLength={1000}
                        onChange={(event) => setModerationReason(event.target.value)}
                      />
                    </Field>
                    {selected.posts
                      .filter((post) => !post.hiddenReason)
                      .map((post, index) => (
                        <Button
                          key={post.id}
                          variant="outline"
                          onClick={() => {
                            if (!moderationCheck.check()) return;
                            save(
                              hideDiscussionPost(
                                state.messageWorkspace,
                                scope,
                                actor,
                                selected.id,
                                post.id,
                                moderationReason,
                              ),
                            );
                            setModerationReason("");
                          }}
                        >
                          Hide post {index + 1} · {participantName(state, post.sender)}
                        </Button>
                      ))}
                  </Stack>
                ) : undefined,
                composer: selected.locked
                  ? undefined
                  : {
                      value: { subject: "", body, content },
                      composition: "formatted",
                      features: ["headings", "quotes"],
                      mentions: [
                        {
                          id: scope.instructorId,
                          label: participantName(state, { role: "instructor", id: scope.instructorId }),
                        },
                        ...scope.learnerIds.map((id) => ({
                          id,
                          label: participantName(state, { role: "learner", id }),
                        })),
                      ],
                      onChange: (value) =>
                        update({
                          ...state,
                          workDrafts: writeWorkDraft(state.workDrafts, key, {
                            body: value.body,
                            content: JSON.stringify(value.content ?? []),
                          }),
                        }),
                      state: { kind: "editing" },
                      canSend: !storageFailed,
                      sendLabel: "Post reply",
                      onSend: () => {
                        if (storageFailed) return;
                        const next = postThread(
                          state.messageWorkspace,
                          scope,
                          actor,
                          selected.id,
                          body,
                          serializedContent,
                        );
                        if (next === state.messageWorkspace) return;
                        update({ ...state, messageWorkspace: next, workDrafts: clearWorkDraft(state.workDrafts, key) });
                      },
                    },
              }
            : undefined
        }
      />
      <ActionDialog
        open={opening !== null}
        title="Start a discussion"
        description="Every learner registered in this Class can read and reply."
        confirmLabel="Start discussion"
        onClose={() => setOpening(null)}
        onConfirm={() => {
          if (!opening || !openingCheck.check()) return;
          const next = createThread(
            state.messageWorkspace,
            scope,
            actor,
            "class_discussion",
            opening.subject,
            opening.prompt,
          );
          if (next === state.messageWorkspace) return;
          save(next);
          setSelectedId(next.threads.at(-1)!.id);
          setOpening(null);
        }}
      >
        {opening && (
          <Stack>
            <Field label="Discussion title" description="Required." error={openingCheck.error("discussion-subject")}>
              <Input
                id="discussion-subject"
                value={opening.subject}
                maxLength={160}
                onChange={(event) => setOpening({ ...opening, subject: event.target.value })}
              />
            </Field>
            <Field label="Prompt" description="Required.">
              <Textarea
                id="discussion-prompt"
                rows={4}
                value={opening.prompt}
                maxLength={4000}
                onChange={(event) => setOpening({ ...opening, prompt: event.target.value })}
              />
            </Field>
          </Stack>
        )}
      </ActionDialog>
    </>
  );
}
