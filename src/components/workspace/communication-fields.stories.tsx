import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  Button,
  MessageComposer,
  ConversationThread,
  NotificationPreferenceFields,
  AnnouncementFields,
  AnnouncementBanner,
  DeliveryStatus,
  EntityPicker,
  SelectedEntityCollection,
  FileUploader,
  Stack,
  type AttachmentItem,
  type MessageComposerState,
  type MessageDraft,
  type ConversationMessage,
  type NotificationPreference,
  type AnnouncementDraft,
} from "../../index";
import { deferredContentLoaded } from "../../testing/deferred-content";
const meta = { title: "03 Components/Communications", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Example({ formatted = false }: { formatted?: boolean }) {
  const [draft, setDraft] = useState<MessageDraft>({ subject: "", body: "" });
  const [state, setState] = useState<MessageComposerState>({ kind: "editing" });
  const [failNext, setFailNext] = useState(true);
  const [editingId, setEditingId] = useState<string>();
  const [messages, setMessages] = useState<ConversationMessage[]>([
    { id: "1", author: "Jordan Lee", body: "The workshop materials are ready.", timeLabel: "Dec 4 · 9:00 AM" },
  ]);
  const [query, setQuery] = useState(""),
    [selected, setSelected] = useState<readonly string[]>([]);
  const people = [
    { id: "1", label: "Jordan Lee" },
    { id: "2", label: "Alex Morgan" },
  ];
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  return (
    <Stack className="max-w-2xl">
      <h2 className="text-lg font-semibold">Communications workspace</h2>
      <ConversationThread
        messages={messages.map((message) => ({
          ...message,
          dateLabel: "Dec 4",
          actions: (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingId(message.id);
                setDraft({ subject: message.subject ?? "", body: message.body, content: message.content });
                setState({ kind: "editing" });
              }}
            >
              Edit
            </Button>
          ),
        }))}
      />
      <MessageComposer
        value={draft}
        onChange={setDraft}
        state={state}
        showSubject
        composition={formatted ? "formatted" : "plain"}
        features={["headings", "quotes"]}
        mentions={people}
        sendLabel={editingId ? "Save edit" : undefined}
        context={
          editingId && (
            <div className="flex flex-wrap items-center gap-[var(--space-compact)]">
              <span>Editing the original message.</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditingId(undefined);
                  setDraft({ subject: "", body: "" });
                }}
              >
                Cancel edit
              </Button>
            </div>
          )
        }
        canSend={selected.length > 0}
        recipients={
          <Stack>
            <EntityPicker
              label="Recipients"
              options={people.filter((p) => p.label.toLowerCase().includes(query.toLowerCase()))}
              query={query}
              onQueryChange={setQuery}
              selected={selected}
              onChange={setSelected}
              multiple
            />
            <SelectedEntityCollection
              label="Chosen recipients"
              items={people.filter((p) => selected.includes(p.id)).map((p) => ({ ...p, removable: true }))}
              onRemove={(id) => setSelected((previous) => previous.filter((value) => value !== id))}
            />
          </Stack>
        }
        attachments={
          <FileUploader
            label="Message attachments"
            items={attachments}
            multiple
            constraints={{ maxFiles: 3 }}
            onSelectFiles={(results) =>
              setAttachments((previous) => [
                ...previous,
                ...results.map(({ file, rejection }): AttachmentItem => ({
                  id: crypto.randomUUID(),
                  name: file.name,
                  size: file.size,
                  state: rejection
                    ? { kind: "rejected", detail: rejection }
                    : file.name.includes("fail")
                      ? { kind: "failed", detail: "Example upload failed; retry is available." }
                      : { kind: "selected" },
                  actions: { remove: true, retry: true },
                })),
              ])
            }
            actions={{
              onRemove: (id) => setAttachments((previous) => previous.filter((item) => item.id !== id)),
              onRetry: (id) =>
                setAttachments((previous) =>
                  previous.map((item) => (item.id === id ? { ...item, state: { kind: "selected" } } : item)),
                ),
            }}
          />
        }
        onSend={() => {
          if (failNext) {
            setFailNext(false);
            setState({ kind: "failed", message: "Example send failed; draft retained." });
            return;
          }
          setMessages((previous) =>
            editingId
              ? previous.map((message) =>
                  message.id === editingId
                    ? {
                        ...message,
                        body: draft.body,
                        content: draft.content,
                        subject: draft.subject,
                        editedLabel: "Edited",
                      }
                    : message,
                )
              : [
                  ...previous,
                  {
                    id: crypto.randomUUID(),
                    author: "You",
                    body: draft.body,
                    ...(draft.content ? { content: draft.content } : {}),
                    subject: draft.subject,
                    parentId: formatted ? "1" : undefined,
                    timeLabel: "Dec 4 · 9:15 AM",
                    own: true,
                    delivery: "accepted",
                  },
                ],
          );
          setEditingId(undefined);
          setDraft({ subject: "", body: "" });
          setAttachments([]);
          setState({ kind: "editing" });
        }}
      />
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Example /> };
export const FormattedVisualReview: Story = { render: () => <Example formatted /> };
export const FormattedInteraction: Story = {
  render: () => <Example formatted />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await canvas.findByRole("textbox", { name: /^Message/ });
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Person to mention" }), "1");
    await userEvent.click(canvas.getByRole("button", { name: "Insert mention" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Jordan Lee" }));
    await userEvent.click(canvas.getByRole("button", { name: "Send message" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("Example send failed");
    await userEvent.click(canvas.getByRole("button", { name: "Retry send" }));
    await waitFor(() => expect(canvas.getByText("@Jordan Lee")).toBeVisible());
    await expect(canvas.getByText("Accepted for delivery")).toBeVisible();
  },
};
export const SendRecovery: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const body = canvas.getByRole("textbox", { name: /^Message/ });
    const send = canvas.getByRole("button", { name: "Send message" });
    await expect(send.closest("[data-action-footer]")).toHaveAttribute("data-action-footer", "form");
    await userEvent.type(body, "Thanks for the update.");
    await expect(canvas.getByRole("button", { name: "Send message" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Jordan Lee" }));
    await userEvent.upload(
      canvas.getByLabelText("Message attachments"),
      new File(["example"], "notes.txt", { type: "text/plain" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Send message" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("Example send failed");
    await expect(body).toHaveValue("Thanks for the update.");
    await expect(canvas.getByText("notes.txt")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Retry send" }));
    await expect(canvas.getByText("Accepted for delivery")).toBeVisible();
    await expect(body).toHaveValue("");
    await expect(canvas.queryByText("notes.txt")).not.toBeInTheDocument();
  },
};
export const AttachmentRecovery: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await userEvent.upload(
      canvas.getByLabelText("Message attachments"),
      new File(["example"], "fail.txt", { type: "text/plain" }),
    );
    await expect(canvas.getByText("Example upload failed; retry is available.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Retry fail.txt" }));
    await expect(canvas.queryByText("Example upload failed; retry is available.")).not.toBeInTheDocument();
    await expect(canvas.getByText("fail.txt")).toBeVisible();
  },
};
const initial: NotificationPreference[] = [
  {
    id: "learning",
    label: "Learning updates",
    enabled: ["email", "app"],
    channels: [
      { id: "email", label: "Email" },
      { id: "app", label: "In-app", mandatory: true },
      { id: "sms", label: "SMS", disabled: true },
    ],
  },
];
function PreferenceExample() {
  const [items, setItems] = useState(initial);
  return (
    <NotificationPreferenceFields
      items={items}
      onChange={(id, enabled) =>
        setItems((previous) => previous.map((item) => (item.id === id ? { ...item, enabled } : item)))
      }
    />
  );
}
export const Preferences: Story = {
  render: () => <PreferenceExample />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("checkbox", { name: "In-app (required)" })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "In-app (required)" })).toBeDisabled();
    await expect(canvas.getByRole("checkbox", { name: "SMS (unavailable)" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Email" }));
    await expect(canvas.getByRole("checkbox", { name: "Email" })).not.toBeChecked();
  },
};
function Announcement() {
  const [value, setValue] = useState<AnnouncementDraft>({
    title: "Workshop update",
    body: "New learning materials are available.",
    content: [{ id: "announcement-1", kind: "paragraph", text: "New learning materials are available." }],
    publishAt: "",
  });
  return (
    <Stack>
      <AnnouncementFields
        value={value}
        onChange={setValue}
        timezone="Pacific time"
        composition="formatted"
        features={["headings", "quotes"]}
        mentions={[{ id: "jordan", label: "Jordan Lee" }]}
      />
      <AnnouncementBanner title={value.title || "Untitled announcement"}>{value.body}</AnnouncementBanner>
    </Stack>
  );
}
export const AnnouncementPreview: Story = {
  render: () => <Announcement />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const title = canvas.getByRole("textbox", { name: /Announcement title/ });
    await userEvent.clear(title);
    await userEvent.type(title, "Community update");
    await expect(canvas.getByRole("region", { name: "Community update" })).toBeVisible();
  },
};
export const DeliveryStates: Story = {
  render: () => (
    <Stack>
      {(["draft", "queued", "sending", "accepted", "delivered", "failed", "cancelled"] as const).map((state) => (
        <DeliveryStatus key={state} state={state} />
      ))}
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Accepted for delivery")).toBeVisible();
    await expect(canvas.getByText("Delivered", { exact: true })).toBeVisible();
    await expect(canvas.getByText("Delivery failed")).toBeVisible();
  },
};

function LabelledReply() {
  const [body, setBody] = useState("See you then.");
  const [failed, setFailed] = useState(true);
  const [opened, setOpened] = useState("");
  return (
    <Stack>
      <ConversationThread
        presentation="flat"
        messages={[
          {
            id: "one",
            author: "Alex Morgan",
            body: "I will be late on Tuesday.",
            timeLabel: "9:12 AM",
            onOpenAuthor: () => setOpened("Alex Morgan"),
          },
        ]}
      />
      {opened && <p>About {opened}</p>}
      <MessageComposer
        compact
        submitPresentation="label"
        label="Write a reply"
        sendLabel="Send to Alex"
        value={{ subject: "", body }}
        onChange={(draft) => setBody(draft.body)}
        onSend={() => {
          if (failed) setFailed(false);
          else setBody("");
        }}
        state={failed ? { kind: "failed", message: "Not sent." } : { kind: "editing" }}
      />
    </Stack>
  );
}
/** A reading pane: the button names who receives the reply, also after a failure, and Enter starts a new line. */
export const FlatThreadAndLabelledReply: Story = {
  render: () => <LabelledReply />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const author = canvas.getByRole("button", { name: "Alex Morgan" });
    await expect(author.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
    await userEvent.click(author);
    await expect(canvas.getByText("About Alex Morgan")).toBeVisible();
    const send = canvas.getByRole("button", { name: "Send to Alex" });
    await userEvent.click(send);
    await expect(canvas.queryByText("Not sent.")).toBeNull();
    const reply = canvas.getByRole("textbox", { name: /Write a reply/ });
    await userEvent.click(reply);
    await userEvent.keyboard("{Enter}Bye");
    await expect(reply).toHaveValue("See you then.\nBye");
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    await expect(reply).toHaveValue("");
  },
};
