import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionFooter,
  Button,
  Field,
  MasterDetailListItem,
  MasterDetailWorkspace,
  PageFrame,
  PageHeader,
  Stack,
  Surface,
  Textarea,
  Typography,
  WorkspaceNotice,
} from "../index";

const meta = { title: "06 Page archetypes/Conversation", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const threads = [
  { id: "class", title: "Digital skills class" },
  { id: "team", title: "Facilitator team" },
];
type Message = { id: string; author: string; body: string };
const initial: Record<string, Message[]> = {
  class: [{ id: "m1", author: "Alex Morgan", body: "The class materials are ready for review." }],
  team: [{ id: "m2", author: "Jordan Lee", body: "Please review the next workshop agenda." }],
};
function ConversationExample() {
  const [selected, setSelected] = useState("class");
  const [mode, setMode] = useState<"list" | "detail">("list");
  const [messages, setMessages] = useState(initial);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState("");
  const [failNext, setFailNext] = useState(true);
  const queueRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const intent = useRef<"list" | "detail" | null>(null);
  const thread = threads.find((item) => item.id === selected)!;
  const draft = drafts[selected] ?? "";
  useEffect(() => {
    if (intent.current === "detail") detailRef.current?.querySelector<HTMLElement>("[data-thread-heading]")?.focus();
    if (intent.current === "list") queueRef.current?.querySelector<HTMLElement>('button[aria-pressed="true"]')?.focus();
    intent.current = null;
  }, [selected, mode]);
  function choose(id: string) {
    setFailed(false);
    setNotice("");
    if (id === selected && mode === "detail") {
      detailRef.current?.querySelector<HTMLElement>("[data-thread-heading]")?.focus();
      return;
    }
    intent.current = "detail";
    setSelected(id);
    setMode("detail");
  }
  function send() {
    if (!draft.trim()) return;
    if (failNext) {
      setFailed(true);
      setFailNext(false);
      return;
    }
    setMessages((previous) => ({
      ...previous,
      [selected]: [
        ...previous[selected]!,
        { id: "local-" + previous[selected]!.length, author: "You", body: draft.trim() },
      ],
    }));
    setDrafts((previous) => ({ ...previous, [selected]: "" }));
    setFailed(false);
    setNotice("Example message sent.");
  }
  return (
    <PageFrame width="wide" aria-labelledby="conversation-title">
      <PageHeader
        titleId="conversation-title"
        title="Messages"
        eyebrow="Example communications"
        subtitle="Review conversations and compose a message. No real message is transmitted."
      />
      <MasterDetailWorkspace
        className="mt-6"
        title="Conversations"
        mobileMode={mode}
        list={
          <div ref={queueRef}>
            <ul>
              {threads.map((item) => (
                <li key={item.id}>
                  <MasterDetailListItem
                    title={item.title}
                    description="Example conversation"
                    selected={selected === item.id}
                    onSelect={() => choose(item.id)}
                  />
                </li>
              ))}
            </ul>
          </div>
        }
        detail={
          <div ref={detailRef} className="p-4 sm:p-5">
            <Stack gap="relaxed">
              <Button
                variant="outline"
                className="self-start md:hidden"
                onClick={() => {
                  intent.current = "list";
                  setMode("list");
                }}
              >
                Back to conversations
              </Button>
              <Typography as="h3" variant="section" tabIndex={-1} data-thread-heading="">
                {thread.title}
              </Typography>
              <ol aria-label="Message history" className="space-y-3">
                {messages[selected]!.map((message) => (
                  <li key={message.id}>
                    <Surface tone="subtle" padding="standard">
                      <Stack gap="compact">
                        <Typography as="p" variant="subheading">
                          {message.author}
                        </Typography>
                        <Typography as="p" variant="body">
                          {message.body}
                        </Typography>
                      </Stack>
                    </Surface>
                  </li>
                ))}
              </ol>
              {failed && (
                <WorkspaceNotice tone="danger">
                  Example delivery failed. Your draft is retained; use Retry send.
                </WorkspaceNotice>
              )}
              {notice && <WorkspaceNotice tone="success">{notice}</WorkspaceNotice>}
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  send();
                }}
              >
                <Field label="Message">
                  <Textarea
                    value={draft}
                    onChange={(event) => {
                      setDrafts((previous) => ({ ...previous, [selected]: event.target.value }));
                      setNotice("");
                    }}
                  />
                </Field>
                <ActionFooter>
                  <Button type="submit" disabled={!draft.trim()}>
                    {failed ? "Retry send" : "Send message"}
                  </Button>
                </ActionFooter>
              </form>
              <Typography as="p" variant="caption" tone="muted">
                The first example send simulates a delivery failure to demonstrate recovery.
              </Typography>
            </Stack>
          </div>
        }
      />
    </PageFrame>
  );
}
export const Interactive: Story = {
  render: () => <ConversationExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Digital skills class/ }));
    const detail = within(canvas.getByRole("region", { name: "Selected record details" }));
    await expect(detail.getByRole("heading", { name: "Digital skills class" })).toHaveFocus();
    const composer = detail.getByRole("textbox", { name: "Message" });
    await userEvent.type(composer, "Thank you for the update.");
    await userEvent.click(detail.getByRole("button", { name: "Send message" }));
    await expect(detail.getByRole("alert")).toHaveTextContent("Example delivery failed");
    await expect(composer).toHaveValue("Thank you for the update.");
    await userEvent.click(detail.getByRole("button", { name: "Retry send" }));
    await expect(detail.getByRole("status")).toHaveTextContent("Example message sent.");
    await expect(composer).toHaveValue("");
    await expect(detail.getByRole("list", { name: "Message history" })).toHaveTextContent("Thank you for the update.");
    const back = detail.queryByRole("button", { name: "Back to conversations" });
    if (back) await userEvent.click(back);
    await userEvent.click(canvas.getByRole("button", { name: /Facilitator team/ }));
    await expect(detail.getByRole("list", { name: "Message history" })).not.toHaveTextContent(
      "Thank you for the update.",
    );
  },
};
export const VisualReview: Story = { render: () => <ConversationExample /> };
