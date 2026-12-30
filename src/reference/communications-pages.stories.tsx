import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  Button,
  CommunicationsPage,
  Combobox,
  Drawer,
  Field,
  Notice,
  MessageComposer,
  type ConversationMessage,
  type MessageDraft,
} from "../index";
import { examplePortrait } from "./fixtures/example-record-images";
import { deferredContentLoaded } from "../testing/deferred-content";

const meta = {
  title: "07 Product pages/Shared/Messages",
  id: "07-product-pages-shared-messages-and-discussions",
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
    title: "Teaching team",
    context: "Sam Rivera, Priya Shah, and Jordan Williams",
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
const initial: Record<string, ConversationMessage[]> = {
  a: [
    ...Array.from({ length: 24 }, (_, index): ConversationMessage => ({
      id: "history-" + index,
      author: index % 2 ? "Alex Morgan" : "Jordan Williams",
      body:
        index === 10
          ? " multilingual message: 请检查原始资料。 الرجاء مراجعة المصدر الأصلي قبل الجلسة القادمة."
          : "Project note " + (index + 1) + ": compare the claim with primary evidence and record the source.",
      own: index % 2 === 1,
      dateLabel: index < 12 ? "Dec 4" : "Dec 5",
      timeLabel: (index < 12 ? "Dec 4" : "Dec 5") + " · 9:00 AM",
    })),
    {
      id: "1",
      author: "Jordan Williams",
      body: "Hi Alex, the project feedback is ready. Please review the notes before our next session.",
      content: [
        {
          id: "feedback-1",
          kind: "paragraph",
          text: "Hi Alex, the project feedback is ready. Please review the notes before our next session.",
          marks: [{ start: 47, end: 63, quote: "review the notes", kind: "strong" }],
        },
      ],
      dateLabel: "Dec 6",
      timeLabel: "Dec 6 · 9:15 AM",
    },
    {
      id: "2",
      author: "Alex Morgan",
      body: "Thank you! I will update my sources before Tuesday.",
      timeLabel: "Dec 6 · 9:32 AM",
      own: true,
      attachments: [
        {
          id: "source-comparison",
          name: "source-comparison-notes.pdf",
          size: 184_320,
          mimeType: "application/pdf",
          state: { kind: "complete" },
        },
      ],
    },
  ],
  b: [{ id: "3", author: "Taylor Brooks", body: "Your documents have been received.", timeLabel: "Dec 5 · 2:10 PM" }],
  c: [{ id: "4", author: "Morgan Lee", body: "See you at the workshop.", timeLabel: "Dec 3 · 3:00 PM" }],
  e: [
    {
      id: "team-1",
      author: "Sam Rivera",
      body: "The December materials are ready for our planning review.",
      dateLabel: "Dec 1",
      timeLabel: "Dec 1 · 10:00 AM",
    },
    {
      id: "team-2",
      author: "Priya Shah",
      body: "I added the accessible worksheet and the facilitator notes.",
      timeLabel: "Dec 1 · 10:12 AM",
    },
    {
      id: "team-3",
      author: "Alex Morgan",
      body: "Thanks. I will check the examples against this week's lesson.",
      timeLabel: "Dec 1 · 10:18 AM",
      own: true,
    },
    {
      id: "team-4",
      author: "Jordan Williams",
      body: "The materials are available in class. Please add any final comments before Friday.",
      timeLabel: "Dec 1 · 10:24 AM",
    },
  ],
};
function Inbox({ detailFirst = false, composeFirst = false }: { detailFirst?: boolean; composeFirst?: boolean }) {
  const [selected, setSelected] = useState(detailFirst ? "a" : "");
  const [view, setView] = useState("all");
  const [composeOpen, setComposeOpen] = useState(composeFirst);
  const [unread, setUnread] = useState(["a", "d"]);
  const [mobile, setMobile] = useState<"list" | "detail">(detailFirst ? "detail" : "list");
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState(initial);
  const [drafts, setDrafts] = useState<Record<string, MessageDraft>>({});
  const [failed, setFailed] = useState(false);
  const [failNext, setFailNext] = useState(true);
  const rows = inbox;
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
        context="Your messages about classes and community activities."
        threads={{
          kind: "ready",
          value: visible.map((item) => ({
            ...item,
            unread: unread.includes(item.id) ? "Unread" : undefined,
          })),
        }}
        navigation={[
          { id: "all", label: "All conversations", count: String(inbox.length) },
          { id: "unread", label: "Unread", count: String(unread.length) },
        ]}
        activeView={view}
        onViewChange={(id) => {
          setView(id);
          setSelected("");
          setMobile("list");
        }}
        onCompose={() => setComposeOpen(true)}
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
                  id: row.id,
                  title: row.title,
                  subject: row.subject,
                  context: row.context,
                  participant: { name: row.title, photoSrc: "photoSrc" in row ? row.photoSrc : undefined },
                  messages: messages[selected] ?? [],
                  presentation: "chat",
                  actions: unread.includes(selected) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setUnread((previous) => previous.filter((id) => id !== selected))}
                    >
                      Mark read
                    </Button>
                  ),
                  composer: {
                    value: draft,
                    onChange: (value) => setDrafts((previous) => ({ ...previous, [selected]: value })),
                    onSend: send,
                    state: failed
                      ? { kind: "failed", message: "Example send failed. Draft retained." }
                      : { kind: "editing" },
                    sendLabel: "Send message",
                  },
                },
              }
            : { kind: "none" }
        }
      />
      <Drawer open={composeOpen} title="New message" onClose={() => setComposeOpen(false)}>
        <Compose />
      </Drawer>
    </>
  );
}
export const InboxVisualReview: Story = { render: () => <Inbox /> };
export const ConversationVisualReview: Story = { render: () => <Inbox detailFirst /> };
export const RetryInteraction: Story = {
  render: () => <Inbox detailFirst />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: /^Message\b/ })).toHaveAttribute("placeholder", "Message");
    const disclosure = canvas.getByText("Conversation details and actions");
    await expect(disclosure.closest("details")).not.toHaveAttribute("open");
    await userEvent.click(disclosure);
    await expect(disclosure.closest("details")).toHaveAttribute("open");
    await userEvent.click(canvas.getByRole("button", { name: "Mark read" }));
    await userEvent.type(canvas.getByRole("textbox", { name: /^Message\b/ }), "Thanks for the feedback.");
    await userEvent.click(canvas.getByRole("button", { name: "Send message" }));
    await expect(canvas.getByRole("textbox", { name: /^Message\b/ })).toHaveValue("Thanks for the feedback.");
    await userEvent.click(canvas.getByRole("button", { name: "Retry send" }));
    await expect(canvas.getByText("Thanks for the feedback.")).toBeVisible();
  },
};
export const ScrollAndDraftPreservation: Story = {
  render: () => <Inbox detailFirst />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const history = canvas.getByRole("region", { name: "Conversation content" });
    history.scrollTop = history.scrollHeight;
    const position = history.scrollTop;
    await expect(position).toBeGreaterThan(0);
    const draft = "Keep this draft while I check another conversation.";
    await userEvent.type(canvas.getByRole("textbox", { name: /^Message\b/ }), draft);
    const queue = canvas.getByRole("region", { name: "Records in queue" });
    await userEvent.click(within(queue).getByRole("button", { name: /Taylor Brooks/ }));
    await expect(canvas.getByRole("textbox", { name: /^Message\b/ })).toHaveValue("");
    await userEvent.click(within(queue).getByRole("button", { name: /^Jordan Williams/ }));
    await expect(canvas.getByRole("textbox", { name: /^Message\b/ })).toHaveValue(draft);
    await waitFor(() => expect(canvas.getByRole("region", { name: "Conversation content" }).scrollTop).toBe(position));
  },
};

const contacts = [
  { id: "j", label: "Jordan Williams", detail: "Instructor · Digital skills" },
  { id: "t", label: "Taylor Brooks", detail: "Registrar · Valor Academy" },
  { id: "g", label: "Morgan Lee (regarding Alex Morgan)", detail: "Guardian messages" },
];
function Compose() {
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
          placeholder="Find a contact"
          required
        />
      </Field>
    ),
  };
  return (
    <>
      {sent && <Notice tone="success">Example message accepted. No real message was sent.</Notice>}
      <MessageComposer {...message} />
    </>
  );
}
export const ComposeVisualReview: Story = { render: () => <Inbox detailFirst composeFirst /> };
export const Restricted: Story = {
  render: () => (
    <CommunicationsPage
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

export const UnavailableConversation: Story = {
  render: () => (
    <CommunicationsPage
      context="Workspace"
      threads={{ kind: "ready", value: inbox }}
      detail={{ kind: "restricted", message: "This conversation is unavailable in your workspace." }}
      selected="missing"
      mobileMode="detail"
      onSelect={() => undefined}
      onBack={() => undefined}
      query=""
      onQueryChange={() => undefined}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("This conversation is unavailable in your workspace.")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Send message" })).not.toBeInTheDocument();
  },
};
