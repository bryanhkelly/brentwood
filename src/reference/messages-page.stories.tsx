import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "../components/ui/button";
import {
  MessagesPage,
  type MessageClassTag,
  type MessageDetails,
  type MessagePane,
  type MessagePost,
  type MessageRow,
} from "../components/workspace/messages-page";
import { deferredContentLoaded } from "../testing/deferred-content";

const meta = {
  id: "reference-messages-page",
  title: "07 Product pages/Shared/Messages/Messages page",
  component: MessagesPage,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof MessagesPage>;
export default meta;
type Story = StoryObj;

type Role = "staff" | "safeguarding" | "learner";
const classes = [
  { id: "ai", label: "AI & Digital Skills", tone: "blue", unread: 1 },
  { id: "coding", label: "Youth Coding Club", tone: "rose" },
  { id: "english", label: "Workplace English", tone: "green" },
] as const;
const wait = { kind: "ready" } as const;

const people: Record<string, { role: string; classes: readonly string[] }> = {
  "Alex Morgan": { role: "Learner", classes: ["ai"] },
  "Jordan Williams": { role: "Instructor", classes: ["ai", "coding"] },
  "Priya Shah": { role: "Learner", classes: ["ai"] },
  "Sam Rivera": { role: "Learner", classes: ["ai", "english"] },
  "Mateo Torres": { role: "Learner, under 18", classes: ["coding"] },
};

function Demo({
  viewer = "staff",
  initialView = "inbox",
  initialSelected = "",
  failed = false,
  longHistory = false,
  empty = false,
  list: listState = "ready",
}: {
  viewer?: Role;
  initialView?: string;
  initialSelected?: string;
  failed?: boolean;
  longHistory?: boolean;
  empty?: boolean;
  list?: "ready" | "loading" | "error";
}) {
  const [view, setView] = useState(initialView);
  const [selected, setSelected] = useState(initialSelected);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("discussion");
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState<readonly string[]>([]);
  const [incoming, setIncoming] = useState(0);
  const [flags, setFlags] = useState<readonly string[]>(["priya"]);
  const [read, setRead] = useState<readonly string[]>([]);
  const [trail, setTrail] = useState<readonly { kind: "person" | "class"; id: string }[]>([]);
  const [composing, setComposing] = useState(false);
  const [to, setTo] = useState("");
  const [toQuery, setToQuery] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [checked, setChecked] = useState(false);
  const [opened, setOpened] = useState(false);
  const [taken, setTaken] = useState(false);
  const channel = classes.find((item) => item.id === view);
  const person = (name: string) => () => setTrail((prior) => [...prior, { kind: "person", id: name }]);
  const course = (id: string) => () => setTrail((prior) => [...prior, { kind: "class", id }]);
  const tag = (id: string): MessageClassTag => {
    const item = classes.find((entry) => entry.id === id)!;
    return { label: item.label, tone: item.tone, onOpen: course(id) };
  };
  const seen = (id: string) => read.includes(id);
  const all: MessageRow[] = [
    {
      id: "alex",
      name: "Alex Morgan",
      onOpenPerson: person("Alex Morgan"),
      subject: "Question about the privacy activity",
      preview: "Alex: That helps, thank you. One more thing: can I use my work email as the example?",
      time: "10:42 AM",
      dateLabel: "Today",
      classTag: tag("ai"),
      kindLabel: "Direct message",
    },
    {
      id: "claim",
      name: "Jordan Williams",
      onOpenPerson: person("Jordan Williams"),
      subject: "How would you check an AI claim?",
      preview: "Priya: I check the date first.",
      time: "10:02 AM",
      dateLabel: "Today",
      unread: true,
      classTag: tag("ai"),
      kindLabel: "Discussion",
    },
    {
      id: "priya",
      name: "Priya Shah",
      onOpenPerson: person("Priya Shah"),
      subject: "I will miss Tuesday",
      preview: "Priya: I have a medical appointment on Tuesday.",
      time: "9:58 AM",
      dateLabel: "Today",
      unread: true,
      classTag: tag("ai"),
      kindLabel: "Direct message",
    },
    {
      id: "mateo",
      name: "Mateo Torres",
      onOpenPerson: person("Mateo Torres"),
      subject: "My game will not start",
      preview: "You: Yes. Bring the file and we will find it together.",
      time: "Dec 27",
      dateLabel: "Yesterday",
      classTag: tag("coding"),
      kindLabel: "Direct message",
    },
  ].map((row) => ({ ...row, unread: !!row.unread && !seen(row.id), followUp: flags.includes(row.id) }));
  const mailbox =
    view === "unread" ? all.filter((row) => row.unread) : view === "follow" ? all.filter((row) => row.followUp) : all;
  const matching = mailbox.filter((row) =>
    [row.name, row.subject, row.classTag?.label].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  const alerts: MessageRow[] = [
    {
      id: "alert",
      name: opened ? "Riley Chen" : "Alert from a learner",
      icon: opened ? undefined : "security",
      preview: taken ? "You have this" : "Reminds the whole team again in 3 minutes",
      status: taken ? { label: "Taken up", tone: "success" } : { label: "Waiting 12 min", tone: "danger" },
    },
    {
      id: "report",
      name: "Report from staff",
      icon: "security",
      preview: "Dana Brooks has this",
      status: { label: "Taken up", tone: "success" },
    },
  ];
  const posts: MessagePost[] = [
    {
      id: "claim",
      author: "Jordan Williams",
      onOpenAuthor: person("Jordan Williams"),
      time: "Today, 9:05 AM",
      title: "How would you check an AI claim?",
      body: "Pick one claim an AI tool gave you this week. How would you check whether it is true?",
      unread: !seen("claim"),
      open: { label: "3 replies", onSelect: () => open("claim") },
    },
    {
      id: "encounter",
      author: "Jordan Williams",
      onOpenAuthor: person("Jordan Williams"),
      time: "Dec 21, 9:12 AM",
      title: "Where do you encounter AI?",
      body: "Think of an everyday tool that uses AI. What does it help you do?",
      status: { label: "Locked", tone: "neutral" },
      open: { label: "1 reply", onSelect: () => open("encounter") },
    },
  ];
  function open(id: string) {
    setSelected(id);
    setReply("");
    setRead((prior) => [...prior, id]);
  }
  function change(id: string) {
    setView(id);
    setSelected("");
    setQuery("");
  }
  const composer = (label: string, audience: string, sendLabel: string) => ({
    label,
    audience,
    sendLabel,
    value: { subject: "", body: reply },
    onChange: (draft: { body: string }) => setReply(draft.body),
    onSend: () => {
      setSent((prior) => [...prior, reply]);
      setReply("");
    },
    state: { kind: "editing" as const },
  });
  const mine = sent.map((text, index) => ({
    id: `sent-${index}`,
    author: "Jordan Williams",
    body: text,
    timeLabel: "Now",
    own: true,
  }));
  const row = all.find((item) => item.id === selected);
  const pane: MessagePane =
    view === "safety"
      ? selected !== "alert"
        ? { kind: "none", title: "Choose an alert", description: "Open one to see who sent it." }
        : !opened
          ? {
              kind: "sealed",
              title: "A learner is waiting for a reply",
              description: "Sent 12 minutes ago. The name and message appear when you open it.",
              actionLabel: "Open alert",
              onOpen: () => setOpened(true),
              notice: "Becomuna is not an emergency service. If someone is in immediate danger, call 911 first.",
            }
          : {
              kind: "conversation",
              id: "alert",
              title: "Riley Chen",
              context: "Learner, sent today, 10:46 AM",
              notice: {
                tone: "attention",
                text: "Becomuna is not an emergency service. If someone is in immediate danger, call 911 first.",
              },
              messages: [
                {
                  id: "alert-1",
                  author: "Riley Chen",
                  body: "Someone keeps messaging me after I asked them to stop. I do not feel safe walking home after class.",
                  timeLabel: "10:46 AM",
                },
                ...mine,
              ],
              primaryAction: taken ? undefined : { label: "Take this up", onSelect: () => setTaken(true) },
              composer: taken
                ? composer("Reply to Riley", "Riley and the safeguarding team can read this", "Send reply")
                : undefined,
              readOnlyReason: "Take this up to reply. The rest of the team will see that you have it.",
            }
      : !selected
        ? { kind: "none" }
        : {
            kind: "conversation",
            id: selected,
            title: channel ? "Thread" : (row?.subject ?? "Conversation"),
            context: channel ? posts.find((post) => post.id === selected)?.title : undefined,
            classTag: row?.classTag,
            kindLabel: channel ? undefined : row?.kindLabel,
            primaryAction: longHistory
              ? { label: "Simulate incoming message", onSelect: () => setIncoming((previous) => previous + 1) }
              : undefined,
            messages: [
              ...(longHistory
                ? Array.from({ length: Math.max(0, 40 - Math.max(0, incoming - 1)) }, (_, index) => ({
                    id: `earlier-${index + Math.max(0, incoming - 1)}`,
                    author: "Alex Morgan",
                    body: `Earlier conversation message ${index + Math.max(0, incoming - 1) + 1}`,
                    timeLabel: "Yesterday",
                  }))
                : []),
              {
                id: "one",
                author: row?.name ?? "Jordan Williams",
                onOpenAuthor: person(row?.name ?? "Jordan Williams"),
                body: "Hi Jordan, I started the privacy activity but I am not sure how much detail you want in the second part.",
                timeLabel: "Yesterday, 4:15 PM",
              },
              {
                id: "two",
                author: "Jordan Williams",
                onOpenAuthor: person("Jordan Williams"),
                body: "Good question. Two or three sentences is plenty.",
                timeLabel: "Yesterday, 5:02 PM",
                own: true,
                delivery: failed ? ("failed" as const) : undefined,
                retryAllowed: failed,
              },
              ...mine,
              ...Array.from({ length: incoming }, (_, index) => ({
                id: `incoming-${index}`,
                author: "Alex Morgan",
                body: `New incoming message ${index + 1}`,
                timeLabel: "Now",
              })),
            ],
            onRetryMessage: () => undefined,
            followUp: {
              active: flags.includes(selected),
              onToggle: () =>
                setFlags((prior) =>
                  prior.includes(selected) ? prior.filter((id) => id !== selected) : [...prior, selected],
                ),
            },
            menu: {
              items: [
                { id: "unread", label: "Mark as unread" },
                ...(viewer === "learner"
                  ? []
                  : [{ id: "report", label: "Report a safety concern", destructive: true, separatorBefore: true }]),
              ],
              onSelect: (id) => {
                if (id === "unread") setSelected("");
              },
            },
            composer:
              selected === "encounter"
                ? undefined
                : channel || selected === "claim"
                  ? composer("Reply in thread", "Everyone in AI & Digital Skills can read your reply", "Reply to class")
                  : composer(
                      "Write a reply",
                      selected === "mateo"
                        ? "Private to you and Mateo. Mateo is under 18, so their guardians can read it too."
                        : `Private to you and ${row?.name.split(" ")[0]}`,
                      `Send to ${row?.name.split(" ")[0]}`,
                    ),
            readOnlyReason: "This discussion is locked. You can read it, but nobody can add to it.",
          };
  const shown = trail.at(-1);
  const close = () => setTrail([]);
  const recent = (match: (item: MessageRow) => boolean) => ({
    title: "Recent messages",
    empty: "No messages yet.",
    items: all.filter(match).map((item) => ({
      id: item.id,
      label: item.subject ?? item.name,
      detail: item.time,
      onOpen: () => {
        close();
        setView("inbox");
        open(item.id);
      },
    })),
  });
  const back = trail.length > 1 ? { label: "Back", onBack: () => setTrail((prior) => prior.slice(0, -1)) } : undefined;
  const details: MessageDetails | undefined =
    shown?.kind === "person"
      ? {
          title: shown.id,
          subtitle: people[shown.id]?.role,
          person: {},
          related: {
            title: "Classes you share",
            items: (people[shown.id]?.classes ?? []).map((id) => ({
              id,
              label: tag(id).label,
              tone: tag(id).tone,
              onOpen: course(id),
            })),
          },
          recent: recent((item) => item.name === shown.id),
          actions: <Button onClick={close}>View profile</Button>,
          back,
          onClose: close,
        }
      : shown
        ? {
            title: tag(shown.id).label,
            subtitle: "Class",
            facts: [
              { label: "Next session", value: "Tuesday, Dec 29, 6:00 PM" },
              { label: "Place", value: "Room 204" },
            ],
            related: {
              title: "People",
              items: Object.entries(people)
                .filter(([, value]) => value.classes.includes(shown.id))
                .map(([name, value]) => ({ id: name, label: name, detail: value.role, onOpen: person(name) })),
            },
            recent: recent((item) => item.classTag?.label === tag(shown.id).label),
            actions: (
              <Button
                onClick={() => {
                  close();
                  change(shown.id);
                }}
              >
                Go to discussion
              </Button>
            ),
            back,
            onClose: close,
          }
        : undefined;
  const recipients = [
    ...classes.map((item) => ({
      id: item.id,
      name: item.label,
      detail: "Class, everyone can read it",
      classTone: item.tone,
    })),
    ...Object.entries(people)
      .filter(([name]) => name !== "Jordan Williams")
      .map(([name, value]) => ({ id: name, name, detail: value.role })),
  ];
  const recipient = recipients.find((item) => item.id === to);
  const first = recipient?.name.split(" ")[0];
  const wide = classes.some((item) => item.id === to);
  const titles: Record<string, string> = {
    inbox: "Inbox",
    unread: "Unread",
    follow: "Follow up",
    sent: "Sent",
    announcements: "Announcements",
  };
  return (
    <MessagesPage
      mailboxes={[
        ...(viewer === "safeguarding"
          ? [
              {
                id: "safety",
                label: "Safety",
                icon: "security" as const,
                count: taken ? 0 : 1,
                urgent: !taken,
                featured: true,
              },
            ]
          : []),
        { id: "inbox", label: "Inbox", icon: "communication", count: all.filter((item) => item.unread).length },
        { id: "unread", label: "Unread", icon: "notifications" },
        { id: "follow", label: "Follow up", icon: "milestone", count: flags.length },
        { id: "sent", label: "Sent", icon: "send" },
        { id: "announcements", label: "Announcements", icon: "document" },
      ]}
      classes={classes}
      view={view}
      onViewChange={change}
      onCompose={() => setComposing(true)}
      links={[{ id: "people", label: "People", icon: "people", onSelect: () => undefined }]}
      help={viewer === "learner" ? { label: "Get help", onSelect: () => undefined } : undefined}
      list={
        view === "safety"
          ? {
              title: "Safety",
              description: "Only the safeguarding team can see this.",
              footnote: "Names and details stay hidden until you open an alert.",
              rows: { ...wait, value: alerts },
              empty: { title: "No alerts are waiting" },
            }
          : {
              title: titles[view] ?? "Inbox",
              rows:
                listState === "loading"
                  ? { kind: "loading" }
                  : listState === "error"
                    ? { kind: "error", message: "Your messages could not be loaded." }
                    : { ...wait, value: empty ? [] : matching },
              onRetry: () => undefined,
              empty: query
                ? { title: "No matches", description: "Try a name, a class or a word from the subject." }
                : { title: "You are all caught up", description: "New messages will appear here." },
              search: { value: query, onQueryChange: setQuery },
            }
      }
      channel={
        channel && {
          title: channel.label,
          onOpenClass: course(channel.id),
          tabs: [
            { id: "discussion", label: "Discussion" },
            { id: "announcements", label: "Announcements" },
          ],
          activeTab: tab,
          onTabChange: (id) => {
            setTab(id);
            setSelected("");
          },
          posts: { ...wait, value: tab === "discussion" && channel.id === "ai" ? posts : [] },
          empty: { title: "Nothing posted yet", description: "New posts for this class will appear here." },
        }
      }
      selected={selected}
      onSelect={open}
      onBack={() => setSelected("")}
      mobileMode={selected ? "detail" : "list"}
      pane={pane}
      details={details}
      compose={
        composing
          ? {
              onClose: () => setComposing(false),
              recipient: recipient && {
                name: recipient.name,
                onClear: () => setTo(""),
                audience: wide
                  ? {
                      title: `Everyone in ${recipient.name} will see this`,
                      description: "It will be posted as a class discussion that anyone in the class can reply to.",
                      wide: true,
                    }
                  : {
                      title: `Private to you and ${recipient.name}`,
                      description: recipient.detail.includes("under 18")
                        ? `${first} is under 18, so their guardians can read it too.`
                        : "Nobody else in the class will see it.",
                    },
              },
              query: toQuery,
              onQueryChange: setToQuery,
              options: {
                ...wait,
                value: recipients.filter((item) => item.name.toLowerCase().includes(toQuery.trim().toLowerCase())),
              },
              onPick: setTo,
              recipientError: checked && !to ? "Choose who this goes to." : undefined,
              subject,
              onSubjectChange: setSubject,
              subjectError: checked && !subject.trim() ? "Enter a subject." : undefined,
              body,
              onBodyChange: setBody,
              bodyError: checked && !body.trim() ? "Write a message." : undefined,
              sendLabel: !recipient ? "Send" : wide ? "Post to everyone in class" : `Send to ${first}`,
              onSend: () => {
                setChecked(true);
                if (to && subject.trim() && body.trim()) setComposing(false);
              },
            }
          : undefined
      }
    />
  );
}

/** A teacher reads, flags and answers a private message. */
export const Inbox: Story = {
  render: () => <Demo initialSelected="alex" />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Messages" })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /Safety/ })).toBeNull();
    await expect(canvas.queryByRole("button", { name: "Get help" })).toBeNull();
    await expect(canvas.getByText("Private to you and Alex")).toBeVisible();
    const flag = canvas.getByRole("button", { name: "Follow up", pressed: false });
    await userEvent.click(flag);
    await expect(flag).toHaveAttribute("aria-pressed", "true");
    const reply = canvas.getByRole("textbox", { name: /Write a reply/ });
    await userEvent.type(reply, "First line{Enter}second line");
    await expect(reply).toHaveValue("First line\nsecond line");
    await userEvent.type(reply, "{Control>}{Enter}{/Control}");
    await expect(reply).toHaveValue("");
    await expect(canvas.getByText(/second line/)).toBeVisible();
  },
};

/** A class is a channel: posts in place, one thread beside them. */
export const ClassChannel: Story = {
  render: () => <Demo initialView="ai" />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("heading", { name: "Thread" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "3 replies: How would you check an AI claim?" }));
    await expect(canvas.getByRole("heading", { name: "Thread" })).toHaveFocus();
    await expect(await canvas.findByRole("button", { name: "Reply to class" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Close thread" }));
    await expect(canvas.getByRole("button", { name: "3 replies: How would you check an AI claim?" })).toHaveFocus();
    await userEvent.click(canvas.getByRole("tab", { name: "Announcements" }));
    await expect(canvas.getByText("Nothing posted yet")).toBeVisible();
  },
};

export const LockedThread: Story = {
  render: () => <Demo initialView="ai" initialSelected="encounter" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/This discussion is locked/)).toBeVisible();
    await expect(canvas.queryByRole("textbox", { name: /Reply/ })).toBeNull();
  },
};

/** Names and class tags open details over the page, and link to each other. */
export const PersonAndClassDetails: Story = {
  render: () => <Demo initialSelected="alex" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getAllByRole("button", { name: "About Priya Shah" })[0]!);
    const body = within(canvasElement.ownerDocument.body);
    const person = await body.findByRole("dialog", { name: "Priya Shah" });
    await userEvent.click(within(person).getByRole("button", { name: /AI & Digital Skills/ }));
    const course = await body.findByRole("dialog", { name: "AI & Digital Skills" });
    await expect(within(course).getByText("Room 204")).toBeVisible();
    await userEvent.click(within(course).getByRole("button", { name: "Back" }));
    await expect(await body.findByRole("dialog", { name: "Priya Shah" })).toBeVisible();
  },
};

/** Who can read a message is said before it is sent. */
export const NewMessage: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(within(canvasElement).getByRole("button", { name: "New message" }));
    const dialog = within(await body.findByRole("dialog", { name: "New message" }));
    await userEvent.click(dialog.getByRole("button", { name: "Send" }));
    await expect(dialog.getByText("Choose who this goes to.")).toBeVisible();
    await userEvent.type(dialog.getByRole("textbox", { name: /To/ }), "mateo");
    await userEvent.click(dialog.getByRole("button", { name: /Mateo Torres/ }));
    await expect(dialog.getByText(/their guardians can read it too/)).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Send to Mateo" })).toBeVisible();
    await userEvent.click(dialog.getByRole("button", { name: "Change who this goes to" }));
    await userEvent.clear(dialog.getByRole("textbox", { name: /To/ }));
    await userEvent.click(dialog.getByRole("button", { name: /AI & Digital Skills/ }));
    await expect(dialog.getByText("Everyone in AI & Digital Skills will see this")).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Post to everyone in class" })).toBeVisible();
  },
};

/** The safeguarding team opens an alert, takes it up, then replies. */
export const SafetyMailbox: Story = {
  render: () => <Demo viewer="safeguarding" initialView="safety" />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Riley Chen")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: /Alert from a learner/ }));
    await expect(canvas.queryByText("Riley Chen")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Open alert" }));
    await expect(canvas.getByRole("heading", { name: "Riley Chen" })).toHaveFocus();
    await deferredContentLoaded(canvasElement);
    await expect(canvas.queryByRole("textbox", { name: /Reply to Riley/ })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Take this up" }));
    await expect(await canvas.findByRole("textbox", { name: /Reply to Riley/ })).toBeVisible();
  },
};

export const Learner: Story = {
  render: () => <Demo viewer="learner" initialSelected="alex" />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("button", { name: /Safety/ })).toBeNull();
  },
};

/** One thing at a time on a phone: list, conversation, details. */
export const LearnerPhone: Story = {
  render: () => (
    <div className="mx-auto max-w-[24rem]">
      <Demo viewer="learner" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Get help" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /I will miss Tuesday/ }));
    await expect(canvas.getByRole("heading", { name: "I will miss Tuesday" })).toHaveFocus();
    await expect(canvas.queryByRole("list", { name: "Inbox" })).toBeNull();
    // Help stays within reach while a conversation is open.
    await expect(canvas.getByRole("button", { name: "Get help" })).toBeVisible();
    // The page keeps its heading while only the conversation shows.
    await expect(canvas.getByRole("heading", { level: 1, name: "Messages" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Back to messages" }));
    await expect(canvas.getByRole("button", { name: /I will miss Tuesday/ })).toHaveFocus();
  },
};

async function expectCurrentInView(canvas: ReturnType<typeof within>) {
  const navigation = canvas.getByRole("navigation", { name: "Messages" });
  const current = navigation.querySelector("[aria-current=page]");
  const item = current?.getBoundingClientRect();
  const strip = navigation.getBoundingClientRect();
  await expect(item && item.left >= strip.left - 1 && item.right <= strip.right + 1).toBe(true);
}

/** A guardian reads what staff and their child write, and writes to staff from their own inbox. */
function GuardianDemo({ empty = false }: { empty?: boolean }) {
  const [view, setView] = useState("mateo");
  const [selected, setSelected] = useState("");
  const [reported, setReported] = useState(false);
  const [reply, setReply] = useState("");
  const own = view === "inbox";
  const name = view === "lucia" ? "Lucia" : "Mateo";
  const rows: readonly MessageRow[] = own
    ? [
        {
          id: "pickup",
          name: "Jordan Williams",
          subject: "Pickup on Thursday",
          preview: "Jordan: Thanks for letting me know.",
          time: "9:12 AM",
          dateLabel: "Today",
          kindLabel: "Direct message",
        },
      ]
    : [
        {
          id: "project",
          name: "Jordan Williams",
          subject: "Your robot project",
          preview: "Becomuna Learning Center",
          time: "Dec 27",
          dateLabel: "Yesterday",
        },
      ];
  return (
    <MessagesPage
      mailboxes={[
        { id: "inbox", label: "Inbox", icon: "communication" },
        { id: "sent", label: "Sent", icon: "send" },
      ]}
      classes={[]}
      family={[
        { id: "mateo", label: "Mateo Torres" },
        { id: "lucia", label: "Lucia Torres" },
      ]}
      view={view}
      onViewChange={(id) => {
        setView(id);
        setSelected("");
      }}
      onCompose={() => undefined}
      list={
        own
          ? { title: "Inbox", rows: { ...wait, value: rows }, empty: { title: "You are all caught up" } }
          : {
              title: `${name}'s messages with staff`,
              description: `You can read these until ${name} is 18. ${name} and staff are told this.`,
              rows: { ...wait, value: empty || view === "lucia" ? [] : rows },
              empty: {
                title: "No conversations yet",
                description: `Private messages between staff and ${name} will appear here.`,
              },
            }
      }
      selected={selected}
      onSelect={setSelected}
      onBack={() => setSelected("")}
      mobileMode={selected ? "detail" : "list"}
      pane={
        selected
          ? {
              kind: "conversation",
              id: selected,
              title: rows[0]?.subject ?? "",
              context: own ? undefined : `${name} and Jordan Williams`,
              notice: reported ? { tone: "info", text: "Reported." } : undefined,
              messages: [
                {
                  id: "one",
                  author: "Jordan Williams",
                  body: own
                    ? "Thanks for letting me know."
                    : "Bring your sketch on Tuesday and we will build the first part.",
                  timeLabel: "Yesterday, 4:15 PM",
                },
              ],
              menu: {
                items: [{ id: "report", label: "Report a message" }],
                onSelect: () => setReported(true),
              },
              composer: own
                ? {
                    label: "Write a reply",
                    audience: "Private to you and Jordan Williams.",
                    sendLabel: "Send to Jordan",
                    value: { subject: "", body: reply },
                    onChange: (draft) => setReply(draft.body),
                    onSend: () => setReply(""),
                    state: { kind: "editing" },
                  }
                : undefined,
              readOnlyReason: `This is between ${name} and Jordan Williams. You can read it, but not reply.`,
            }
          : { kind: "none" }
      }
    />
  );
}

export const Guardian: Story = {
  render: () => <GuardianDemo />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const family = canvas.getByRole("list", { name: "Your children" });
    await expect(within(family).getByRole("button", { name: "Mateo Torres" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(canvas.getByRole("button", { name: /Your robot project/ }));
    await expect(canvas.getByRole("heading", { name: "Your robot project" })).toHaveFocus();
    await expect(canvas.getByText(/You can read it, but not reply/)).toBeVisible();
    await expect(canvas.queryByRole("textbox")).toBeNull();
    await userEvent.click(within(family).getByRole("button", { name: "Lucia Torres" }));
    await expect(canvas.getByText("No conversations yet")).toBeVisible();
    // Their own conversation with staff is an ordinary one.
    await userEvent.click(canvas.getByRole("button", { name: "Inbox" }));
    await userEvent.click(canvas.getByRole("button", { name: /Pickup on Thursday/ }));
    await expect(await canvas.findByRole("textbox", { name: /Write a reply/ })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Send to Jordan" })).toBeVisible();
  },
};

export const GuardianPhone: Story = {
  render: () => (
    <div className="mx-auto max-w-[24rem]">
      <GuardianDemo />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Your children")).toBeVisible();
    await expectCurrentInView(canvas);
  },
};

/** The open class stays in the sideways navigation, and help is offered there too. */
export const ClassChannelPhone: Story = {
  render: () => (
    <div className="mx-auto max-w-[24rem]">
      <Demo viewer="learner" initialView="english" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectCurrentInView(canvas);
    await expect(canvas.getByRole("button", { name: "Get help" })).toBeVisible();
  },
};

/** At twice the text size the actions wrap; the title keeps a readable width. */
export const LargeText: Story = {
  render: () => (
    <div className="mx-auto max-w-[24rem]">
      <Demo initialSelected="alex" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const root = canvasElement.ownerDocument.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = "200%";
    try {
      const title = within(canvasElement).getByRole("heading", { name: "Question about the privacy activity" });
      await expect(title.getBoundingClientRect().width).toBeGreaterThan(150);
    } finally {
      root.style.fontSize = before;
    }
  },
};

export const NotSent: Story = {
  render: () => <Demo initialSelected="alex" failed />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: /try|retry/i })).toBeVisible();
  },
};
export const Empty: Story = {
  render: () => <Demo empty />,
  play: async ({ canvasElement }) => {
    // The empty reading pane keeps its width; it once collapsed to one letter a line.
    const title = await within(canvasElement).findByText("Choose a conversation");
    await expect(title.getBoundingClientRect().width).toBeGreaterThan(150);
  },
};
export const Loading: Story = {
  render: () => <Demo list="loading" />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText("Loading messages…")[0]).toBeInTheDocument();
  },
};
export const Unavailable: Story = {
  render: () => <Demo list="error" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Your messages could not be loaded.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: /try again|retry/i })).toBeVisible();
  },
};

/** A polled message does not interrupt someone reading earlier history. */
export const IncomingWhileReading: Story = {
  render: () => <Demo initialSelected="alex" longHistory />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const history = canvas.getByRole("region", { name: "Conversation content" });
    await expect(history.scrollHeight).toBeGreaterThan(history.clientHeight);
    history.scrollTop = 0;
    history.dispatchEvent(new Event("scroll", { bubbles: true }));
    await userEvent.click(canvas.getByRole("button", { name: "Simulate incoming message" }));
    const jump = await canvas.findByRole("button", { name: "New messages: jump to latest" });
    await expect(history.scrollTop).toBeLessThan(48);
    await userEvent.click(jump);
    await expect(history.scrollHeight - history.clientHeight - history.scrollTop).toBeLessThan(48);
    await expect(canvas.queryByRole("button", { name: "New messages: jump to latest" })).toBeNull();
    await expect(history).toHaveFocus();

    // A fixed-size window drops its oldest message when the next one arrives.
    // Continue reading the same visible message; the new-message action must
    // still appear even though the number of rows does not increase.
    const anchor = history.querySelector<HTMLElement>('[data-conversation-message-id="earlier-20"]');
    if (!anchor) throw new Error("Missing conversation anchor");
    history.scrollTop += anchor.getBoundingClientRect().top - history.getBoundingClientRect().top;
    history.dispatchEvent(new Event("scroll", { bubbles: true }));
    const offset = anchor.getBoundingClientRect().top - history.getBoundingClientRect().top;
    const count = history.querySelectorAll("[data-conversation-message-id]").length;
    await userEvent.click(canvas.getByRole("button", { name: "Simulate incoming message" }));
    await expect(canvas.getByRole("button", { name: "New messages: jump to latest" })).toBeVisible();
    await expect(history.querySelectorAll("[data-conversation-message-id]").length).toBe(count);
    await expect(
      Math.abs(anchor.getBoundingClientRect().top - history.getBoundingClientRect().top - offset),
    ).toBeLessThan(3);
  },
};

/** Someone's own reply comes into view, even when they wrote it while reading earlier messages. */
export const ReplyWhileReading: Story = {
  render: () => <Demo initialSelected="alex" longHistory />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const history = canvas.getByRole("region", { name: "Conversation content" });
    history.scrollTop = 0;
    history.dispatchEvent(new Event("scroll", { bubbles: true }));
    await userEvent.type(canvas.getByRole("textbox", { name: /reply|message/i }), "On my way");
    await userEvent.click(canvas.getByRole("button", { name: /^send/i }));
    await expect(await canvas.findByText("On my way")).toBeVisible();
    await expect(history.scrollHeight - history.clientHeight - history.scrollTop).toBeLessThan(48);
    await expect(canvas.queryByRole("button", { name: "New messages: jump to latest" })).toBeNull();
  },
};
