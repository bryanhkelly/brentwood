import { useState } from "react";
import {
  ActionDialog,
  Button,
  DiscussionPanel,
  type ConversationMessage,
  type DiscussionTopic,
  type MessageDraft,
} from "../../index";

const classTopics: DiscussionTopic[] = [
  {
    id: "a",
    title: "Evaluating information online",
    prompt: "What are two ways to verify an online source before using it in your research?",
    author: "Jordan Williams",
    timeLabel: "Dec 4 · 10:00 AM",
    context: "Session 2 · Source evaluation",
    replyCount: 2,
    unreadLabel: "1 unread",
    locked: false,
  },
  {
    id: "b",
    title: "Responsible AI reflection",
    prompt: "Share one responsible use of AI in your learning.",
    author: "Jordan Williams",
    timeLabel: "Dec 3",
    context: "Session 1 · Introduction",
    replyCount: 1,
    locked: false,
  },
];
const groupTopics: DiscussionTopic[] = [
  {
    id: "a",
    title: "Weekly practice questions",
    prompt: "Welcome to the study circle. Which worksheet should we review together?",
    author: "Jordan Williams",
    timeLabel: "Dec 4",
    context: "Weekly practice",
    replyCount: 2,
    locked: false,
  },
];
const initial: Record<string, ConversationMessage[]> = {
  a: [
    {
      id: "1",
      author: "Alex Morgan",
      body: "Compare the claim with an independent source.",
      content: [
        {
          id: "content-1",
          kind: "paragraph",
          text: "Compare the claim with an independent source.",
          marks: [{ start: 26, end: 45, quote: "independent source", kind: "strong" }],
        },
      ],
      dateLabel: "December 5",
      timeLabel: "Dec 5 · 1:15 PM",
    },
    {
      id: "2",
      author: "Maya Bennett",
      body: "Check the original publication date and whether the evidence is linked.",
      parentId: "1",
      editedLabel: "Edited",
      dateLabel: "December 6",
      timeLabel: "Dec 6 · 8:30 AM",
    },
  ],
  b: [{ id: "3", author: "Alex Morgan", body: "Use AI to brainstorm, then verify the results.", timeLabel: "Dec 5" }],
};
export function DiscussionExample({
  group = false,
  moderator = false,
  initialTopic,
  instructorHref,
  instructorName,
}: {
  group?: boolean;
  moderator?: boolean;
  initialTopic?: string;
  instructorHref?: string;
  instructorName?: string;
}) {
  const [topics, setTopics] = useState(group ? groupTopics : classTopics);
  const [selected, setSelected] = useState<string | undefined>(initialTopic);
  const [messages, setMessages] = useState(initial);
  const [drafts, setDrafts] = useState<Record<string, MessageDraft>>({});
  const [confirm, setConfirm] = useState(false);
  const topic = topics.find((item) => item.id === selected);
  const draft = selected ? (drafts[selected] ?? { subject: "", body: "" }) : { subject: "", body: "" };
  return (
    <>
      <DiscussionPanel
        topics={topics.map((item) => ({
          ...item,
          author: instructorName ?? item.author,
          authorHref: instructorHref,
        }))}
        selectedId={selected}
        onSelect={setSelected}
        onBack={() => setSelected(undefined)}
        detail={
          topic
            ? {
                topicId: topic.id,
                messages: messages[topic.id] ?? [],
                actions: moderator && (
                  <Button variant="outline" onClick={() => setConfirm(true)}>
                    {topic.locked ? "Unlock discussion" : "Lock discussion"}
                  </Button>
                ),
                composer: {
                  value: draft,
                  onChange: (value) => setDrafts((previous) => ({ ...previous, [topic.id]: value })),
                  state: { kind: "editing" },
                  composition: "formatted",
                  features: ["headings", "quotes"],
                  mentions: [
                    { id: "instructor", label: instructorName ?? "Jordan Williams" },
                    { id: "maya", label: "Maya Bennett" },
                  ],
                  sendLabel: "Post reply",
                  onSend: () => {
                    setMessages((previous) => ({
                      ...previous,
                      [topic.id]: [
                        ...(previous[topic.id] ?? []),
                        {
                          id: "local-" + (previous[topic.id]?.length ?? 0),
                          author: "Alex Morgan",
                          body: draft.body,
                          ...(draft.content ? { content: draft.content } : {}),
                          parentId: messages[topic.id]?.at(-1)?.id,
                          timeLabel: "Just now",
                          own: true,
                        },
                      ],
                    }));
                    setTopics((previous) =>
                      previous.map((item) =>
                        item.id === topic.id ? { ...item, replyCount: (item.replyCount ?? 0) + 1 } : item,
                      ),
                    );
                    setDrafts((previous) => ({ ...previous, [topic.id]: { subject: "", body: "" } }));
                  },
                },
              }
            : undefined
        }
      />
      <ActionDialog
        open={confirm && !!topic}
        title={topic?.locked ? "Unlock discussion" : "Lock discussion"}
        confirmLabel="Confirm"
        description="Change whether participants can post replies to this topic."
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setTopics((previous) =>
            previous.map((item) => (item.id === selected ? { ...item, locked: !item.locked } : item)),
          );
          setConfirm(false);
        }}
      >
        <p>Change whether participants can post replies to this topic. Example only.</p>
      </ActionDialog>
    </>
  );
}
