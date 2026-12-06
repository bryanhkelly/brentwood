import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  Button,
  CommunicationComposePage,
  CommunicationQueuePage,
  CommunicationsPage,
  Combobox,
  Drawer,
  Field,
  Notice,
  MessageComposer,
  Select,
  type CommunicationQueuePageProps,
  type ConversationMessage,
  type MessageDraft,
} from "../index";
import { examplePortrait } from "./fixtures/example-record-images";

const meta = {
  title: "07 Product pages/Shared/Messages and discussions",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const inbox = [
  {
    id: "a",
    title: "Jordan Williams",
    context: "Instructor · Digital skills",
    subject: "Project feedback is ready",
    photoSrc: examplePortrait,
    preview: "The project feedback is ready.",
    time: "9:15 AM",
    unread: "Unread",
  },
  {
    id: "b",
    title: "Taylor Brooks",
    context: "Registrar · Valor Academy",
    subject: "Enrollment documents",
    preview: "Enrollment documents received.",
    time: "Yesterday",
  },
  {
    id: "c",
    title: "Morgan Lee",
    context: "Facilitator · North Learning Center",
    subject: "Workshop reminder",
    preview: "See you at the workshop.",
    time: "Dec 3",
  },
  {
    id: "d",
    title: "Maya Bennett",
    context: "Digital skills",
    subject: "Study group invitation",
    preview: "Would you like to join our study session?",
    time: "Dec 2",
    unread: "Unread",
  },
  {
    id: "e",
    title: "Sam Rivera",
    context: "Teaching team",
    subject: "December class materials",
    preview: "The materials are available in class.",
    time: "Dec 1",
  },
  {
    id: "f",
    title: "Avery Chen",
    context: "Community learning",
    subject: "Community open house",
    preview: "Thank you for your interest.",
    time: "Nov 30",
  },
  {
    id: "g",
    title: "Jamie Patel",
    context: "Instructor",
    subject: "Session recording",
    preview: "Here is an update on the recording.",
    time: "Nov 29",
  },
  {
    id: "h",
    title: "Casey Thompson",
    context: "Program coordinator",
    subject: "Winter workshop",
    preview: "Please review the upcoming dates.",
    time: "Nov 28",
  },
];
const discussions = [
  {
    id: "a",
    title: "Evaluating information online",
    context: "Digital information skills · Week 2",
    preview: "4 responses",
    time: "Today",
  },
  {
    id: "b",
    title: "Responsible AI reflection",
    context: "Digital information skills · Week 1",
    preview: "8 responses",
    time: "Dec 3",
  },
];
const initial: Record<string, ConversationMessage[]> = {
  a: [
    {
      id: "1",
      author: "Jordan Williams",
      body: "Hi Alex, the project feedback is ready. Please review the notes before our next session.",
      timeLabel: "Dec 6 · 9:15 AM",
    },
    {
      id: "2",
      author: "Alex Morgan",
      body: "Thank you! I will update my sources before Tuesday.",
      timeLabel: "Dec 6 · 9:32 AM",
      own: true,
    },
  ],
  b: [{ id: "3", author: "Taylor Brooks", body: "Your documents have been received.", timeLabel: "Dec 5 · 2:10 PM" }],
  c: [{ id: "4", author: "Morgan Lee", body: "See you at the workshop.", timeLabel: "Dec 3 · 3:00 PM" }],
};
const discussionMessages: Record<string, ConversationMessage[]> = {
  a: [
    {
      id: "1",
      author: "Jordan Williams",
      body: "What are two ways to verify an online source before using it in your research?",
      timeLabel: "Dec 4 · 10:00 AM",
    },
    {
      id: "2",
      author: "Alex Morgan",
      body: "Check the author's qualifications and compare the claim with independent sources.",
      timeLabel: "Dec 5 · 1:15 PM",
      own: true,
    },
    {
      id: "3",
      author: "Maya Bennett",
      body: "I also check the original publication date and whether the evidence is linked.",
      timeLabel: "Dec 6 · 8:30 AM",
    },
  ],
  b: [
    {
      id: "4",
      author: "Jordan Williams",
      body: "Share one responsible use of AI in your learning.",
      timeLabel: "Dec 3",
    },
  ],
};
function Inbox({
  discussion = false,
  moderator = false,
  detailFirst = false,
}: {
  discussion?: boolean;
  moderator?: boolean;
  detailFirst?: boolean;
}) {
  const [selected, setSelected] = useState(detailFirst || discussion ? "a" : "");
  const [view, setView] = useState("all");
  const [composeOpen, setComposeOpen] = useState(false);
  const [unread, setUnread] = useState(["a", "d"]);
  const [mobile, setMobile] = useState<"list" | "detail">(detailFirst ? "detail" : "list");
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState(discussion ? discussionMessages : initial);
  const [drafts, setDrafts] = useState<Record<string, MessageDraft>>({});
  const [failed, setFailed] = useState(false);
  const [failNext, setFailNext] = useState(true);
  const [locked, setLocked] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const rows = discussion ? discussions : inbox;
  const row = rows.find((item) => item.id === selected);
  const visible = rows.filter(
    (item) =>
      (view !== "unread" || unread.includes(item.id)) &&
      (item.title + item.context + ("subject" in item ? String(item.subject) : ""))
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const draft = drafts[selected] ?? { subject: "", body: "" };
  function send() {
    if (failNext) {
      setFailNext(false);
      setFailed(true);
      return;
    }
    setMessages((previous) => ({
      ...previous,
      [selected]: [
        ...(previous[selected] ?? []),
        {
          id: "local-" + (previous[selected]?.length ?? 0),
          author: "Alex Morgan",
          body: draft.body,
          timeLabel: "Just now",
          own: true,
        },
      ],
    }));
    setDrafts((previous) => ({ ...previous, [selected]: { subject: "", body: "" } }));
    setFailed(false);
  }
  return (
    <>
      <CommunicationsPage
        mode={discussion ? "discussions" : "messages"}
        context={
          discussion
            ? "Digital information skills · Fall 2026"
            : "Your authorized correspondence across learning and community activities."
        }
        threads={{
          kind: "ready",
          value: visible.map((item) => ({
            ...item,
            unread: !discussion && unread.includes(item.id) ? "Unread" : undefined,
          })),
        }}
        navigation={
          discussion
            ? [{ id: "all", label: "All topics" }]
            : [
                { id: "all", label: "All conversations", count: String(inbox.length) },
                { id: "unread", label: "Unread", count: String(unread.length) },
              ]
        }
        activeView={view}
        onViewChange={(id) => {
          setView(id);
          setSelected("");
          setMobile("list");
        }}
        onCompose={!discussion ? () => setComposeOpen(true) : undefined}
        onRefresh={() => setQuery("")}
        selected={selected}
        mobileMode={mobile}
        onSelect={(id) => {
          setSelected(id);
          setMobile("detail");
          setFailed(false);
        }}
        onBack={() => setMobile("list")}
        query={query}
        onQueryChange={setQuery}
        detail={
          row
            ? {
                kind: "ready",
                value: {
                  id: selected,
                  title: row.title,
                  subject: "subject" in row ? String(row.subject) : undefined,
                  context: row.context,
                  participant: !discussion
                    ? { name: row.title, photoSrc: selected === "a" ? examplePortrait : undefined }
                    : undefined,
                  status: discussion
                    ? { label: locked ? "Locked" : "Open", tone: locked ? "attention" : "success" }
                    : undefined,
                  messages: messages[selected] ?? [],
                  actions:
                    !discussion && unread.includes(selected) ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setUnread((previous) => previous.filter((id) => id !== selected))}
                      >
                        Mark read
                      </Button>
                    ) : (
                      moderator && (
                        <Button variant="outline" onClick={() => setConfirm(true)}>
                          {locked ? "Unlock discussion" : "Lock discussion"}
                        </Button>
                      )
                    ),
                  composer: !locked
                    ? {
                        value: draft,
                        onChange: (value) => setDrafts((previous) => ({ ...previous, [selected]: value })),
                        onSend: send,
                        state: failed
                          ? { kind: "failed", message: "Example send failed. Draft retained." }
                          : { kind: "editing" },
                        sendLabel: discussion ? "Post reply" : "Send message",
                      }
                    : undefined,
                },
              }
            : { kind: "none" }
        }
      />
      <Drawer open={composeOpen} title="New message" onClose={() => setComposeOpen(false)}>
        <Compose embedded />
      </Drawer>
      <ActionDialog
        open={confirm}
        title={locked ? "Unlock discussion" : "Lock discussion"}
        confirmLabel="Confirm"
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setLocked(!locked);
          setConfirm(false);
        }}
      >
        <p>Example only: change whether participants may post replies.</p>
      </ActionDialog>
    </>
  );
}
export const InboxVisualReview: Story = { render: () => <Inbox /> };
export const ConversationVisualReview: Story = { render: () => <Inbox detailFirst /> };
export const DiscussionsVisualReview: Story = { render: () => <Inbox discussion moderator /> };
export const RetryInteraction: Story = {
  render: () => <Inbox detailFirst />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Message" }), "Thanks for the feedback.");
    await userEvent.click(canvas.getByRole("button", { name: "Send message" }));
    await expect(canvas.getByRole("textbox", { name: "Message" })).toHaveValue("Thanks for the feedback.");
    await userEvent.click(canvas.getByRole("button", { name: "Retry send" }));
    await expect(canvas.getByText("Thanks for the feedback.")).toBeVisible();
  },
};

const contacts = [
  { id: "j", label: "Jordan Williams", detail: "Instructor · Digital skills" },
  { id: "t", label: "Taylor Brooks", detail: "Registrar · Valor Academy" },
  { id: "g", label: "Morgan Lee (regarding Alex Morgan)", detail: "Guardian correspondence · Authorized relationship" },
];
function Compose({ embedded = false }: { embedded?: boolean } = {}) {
  const [recipient, setRecipient] = useState("j");
  const [draft, setDraft] = useState({
    subject: "Question about project feedback",
    body: "Hi Jordan, could you clarify the source evaluation feedback before our next session? Thank you!",
  });
  const [sent, setSent] = useState(false);
  const message = {
    value: draft,
    onChange: setDraft,
    onSend: () => setSent(true),
    state: { kind: "editing" as const },
    showSubject: true,
    canSend: !!recipient && !!draft.subject.trim() && !sent,
    recipients: (
      <Field label="To" required>
        <Combobox
          options={contacts.map((item) => ({ value: item.id, label: item.label, description: item.detail }))}
          value={recipient}
          onValueChange={setRecipient}
          placeholder="Find an authorized contact"
          required
        />
      </Field>
    ),
  };
  if (embedded) return <MessageComposer {...message} />;
  return (
    <CommunicationComposePage
      kind="private"
      context="Digital information skills · Choose an authorized contact."
      notice={sent && <Notice tone="success">Example message accepted. No real message was sent.</Notice>}
      message={message}
    />
  );
}
export const ComposeVisualReview: Story = { render: () => <Compose /> };
function Announcement() {
  const [draft, setDraft] = useState({
    title: "December learning schedule",
    body: "Please review the updated session dates.",
    publishAt: "2026-12-07T09:00",
  });
  const [audience, setAudience] = useState("class");
  const [review, setReview] = useState(false);
  return (
    <CommunicationComposePage
      kind="announcement"
      context="Central Community Learning · Publication planning"
      announcement={{
        value: draft,
        onChange: setDraft,
        timezone: "America/Los_Angeles",
        audience: (
          <Field label="Authorized audience">
            <Select value={audience} onChange={(event) => setAudience(event.target.value)}>
              <option value="class">Digital information skills</option>
              <option value="staff">Teaching team</option>
            </Select>
          </Field>
        ),
      }}
      actions={
        <Button onClick={() => setReview(true)} disabled={!draft.title.trim() || !draft.body.trim()}>
          Review announcement
        </Button>
      }
      review={
        <ActionDialog
          open={review}
          title="Review announcement"
          confirmLabel="Close review"
          onClose={() => setReview(false)}
          onConfirm={() => setReview(false)}
        >
          <p>
            {draft.title} · {audience === "class" ? "Digital information skills" : "Teaching team"}
          </p>
          <p>Example review only; publication is not implemented in this fixture.</p>
        </ActionDialog>
      }
    />
  );
}
export const AnnouncementCompose: Story = { render: () => <Announcement /> };
const announcements = [
  {
    id: "a",
    title: "December learning schedule",
    context: "All enrolled learners",
    author: "Jordan Williams",
    date: "Dec 7 · 9:00 AM",
    status: { label: "Scheduled", tone: "info" },
  },
  {
    id: "b",
    title: "Community open house",
    context: "North Learning Center",
    author: "Taylor Brooks",
    date: "Dec 4",
    status: { label: "Published", tone: "success" },
  },
  {
    id: "c",
    title: "Winter workshop reminders",
    context: "Teaching team",
    author: "Morgan Lee",
    date: "Not scheduled",
    status: { label: "Draft", tone: "neutral" },
  },
] as const;
const reports = [
  {
    id: "a",
    title: "Reported discussion reply",
    detail: "Reported for off-topic content",
    context: "Digital information skills · Week 2",
    author: "Example learner",
    date: "Dec 6 · 8:30 AM",
    status: { label: "Needs review", tone: "attention" },
  },
  {
    id: "b",
    title: "Reported study group post",
    context: "Algebra study lab",
    author: "Example learner",
    date: "Dec 5",
    status: { label: "Reviewed", tone: "success" },
  },
] as const;
function Queue({ kind }: { kind: CommunicationQueuePageProps["kind"] }) {
  const [query, setQuery] = useState("");
  const [review, setReview] = useState("");
  const rows = kind === "announcements" ? announcements : reports;
  const item = rows.find((row) => row.id === review);
  return (
    <CommunicationQueuePage
      kind={kind}
      context={
        kind === "announcements"
          ? "Central Community Learning · Authorized publication records"
          : "Review authorized reported content and record a decision."
      }
      state={{ kind: "ready", value: rows.filter((row) => row.title.toLowerCase().includes(query.toLowerCase())) }}
      query={query}
      onQueryChange={setQuery}
      rowActions={[{ id: "review", label: "Review record", allowed: () => true, onClick: (row) => setReview(row.id) }]}
      review={
        <ActionDialog
          open={!!item}
          title={item?.title ?? "Review"}
          confirmLabel="Close review"
          onClose={() => setReview("")}
          onConfirm={() => setReview("")}
        >
          <p>{item?.context}</p>
          <Notice>Example review only. No publication or moderation command is executed.</Notice>
        </ActionDialog>
      }
    />
  );
}
export const AnnouncementsVisualReview: Story = { render: () => <Queue kind="announcements" /> };
export const ModerationVisualReview: Story = { render: () => <Queue kind="moderation" /> };
export const Restricted: Story = {
  render: () => (
    <CommunicationsPage
      mode="messages"
      context="Workspace"
      threads={{ kind: "restricted", message: "Conversation access is unavailable." }}
      detail={{
        kind: "ready",
        value: { id: "a", title: "Private example", context: "Restricted", messages: initial.a! },
      }}
      selected="a"
      mobileMode="detail"
      onSelect={() => undefined}
      onBack={() => undefined}
      query=""
      onQueryChange={() => undefined}
    />
  ),
};
