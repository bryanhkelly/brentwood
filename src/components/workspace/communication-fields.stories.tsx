import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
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
const meta = { title: "03 Components/Communications", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Example() {
  const [draft, setDraft] = useState<MessageDraft>({ subject: "", body: "" });
  const [state, setState] = useState<MessageComposerState>({ kind: "editing" });
  const [failNext, setFailNext] = useState(true);
  const [messages, setMessages] = useState<ConversationMessage[]>([
    { id: "1", author: "Jordan Lee", body: "The workshop materials are ready.", timeLabel: "December 4, 9:00 AM" },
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
      <ConversationThread messages={messages} />
      <MessageComposer
        value={draft}
        onChange={setDraft}
        state={state}
        showSubject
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
                  state: rejection ? { kind: "rejected", detail: rejection } : { kind: "selected" },
                  actions: { remove: true },
                })),
              ])
            }
            actions={{ onRemove: (id) => setAttachments((previous) => previous.filter((item) => item.id !== id)) }}
          />
        }
        onSend={() => {
          if (failNext) {
            setFailNext(false);
            setState({ kind: "failed", message: "Example send failed; draft retained." });
            return;
          }
          setMessages((previous) => [
            ...previous,
            {
              id: crypto.randomUUID(),
              author: "You",
              body: draft.body,
              subject: draft.subject,
              timeLabel: "December 4, 9:15 AM",
              own: true,
              delivery: "accepted",
            },
          ]);
          setDraft({ subject: "", body: "" });
          setAttachments([]);
          setState({ kind: "editing" });
        }}
      />
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Example /> };
export const SendRecovery: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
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
    publishAt: "",
  });
  return (
    <Stack>
      <AnnouncementFields value={value} onChange={setValue} timezone="Pacific time" />
      <AnnouncementBanner title={value.title || "Untitled announcement"}>{value.body}</AnnouncementBanner>
    </Stack>
  );
}
export const AnnouncementPreview: Story = {
  render: () => <Announcement />,
  play: async ({ canvasElement }) => {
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
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Accepted for delivery")).toBeVisible();
    await expect(canvas.getByText("Delivered", { exact: true })).toBeVisible();
    await expect(canvas.getByText("Delivery failed")).toBeVisible();
  },
};
