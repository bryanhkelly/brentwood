import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { NotificationFeed, type NotificationItem } from "./notification-feed";

const meta = { title: "03 Components/Notification feed" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const seed: NotificationItem[] = [
  {
    id: "n1",
    title: "Attendance reminder",
    body: "Record attendance for Digital information skills.",
    occurredAt: "2026-12-01T16:00:00Z",
    status: "unread",
    category: "Operations",
    context: "Community Learning Center",
    priority: "action-required",
  },
  {
    id: "n2",
    title: "Program draft saved",
    body: "December independent learning remains a draft.",
    occurredAt: "2026-11-30T12:00:00Z",
    status: "read",
    category: "Learning",
    context: "Independent educator practice",
  },
];

function Example() {
  const [items, setItems] = useState(seed);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  return (
    <div className="max-w-xl bg-background p-4 text-foreground">
      <NotificationFeed
        items={items}
        filter={filter}
        includeDismissed
        onFilterChange={setFilter}
        onReadAll={() =>
          setItems((prev) => prev.map((item) => (item.status === "unread" ? { ...item, status: "read" } : item)))
        }
        onBulkStatusChange={(ids, status) =>
          setItems((prev) => prev.map((item) => (ids.includes(item.id) ? { ...item, status } : item)))
        }
        onStatusChange={(id, status) =>
          setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)))
        }
      />
    </div>
  );
}

export const ReadAndDismiss: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("1 unread update")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Actions: Attendance reminder" }));
    await userEvent.click(canvas.getByRole("menuitem", { name: /^Mark as read$/ }));
    await expect(canvas.getByText("0 unread updates")).toBeVisible();
    const unread = canvas.getByRole("radio", { name: "Unread" });
    await userEvent.click(unread);
    await expect(unread).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "All updates" })).not.toBeChecked();
    await expect(canvas.getByText("No unread updates")).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "All updates" }));
    await userEvent.click(canvas.getByRole("button", { name: "Actions: Attendance reminder" }));
    await userEvent.click(canvas.getByRole("menuitem", { name: /^Dismiss$/ }));
    await expect(canvas.queryByText("Attendance reminder")).not.toBeInTheDocument();
    await expect(canvas.getByRole("radio", { name: "All updates" })).toHaveFocus();
    await userEvent.click(canvas.getByRole("radio", { name: "Archived & snoozed" }));
    await expect(canvas.getByRole("radio", { name: "Archived & snoozed" })).toBeChecked();
    await expect(canvas.getByText("Attendance reminder", { exact: true })).toBeVisible();
    await userEvent.keyboard("{ArrowUp}");
    await expect(unread).toBeChecked();
    await expect(canvas.queryByText("Attendance reminder")).not.toBeInTheDocument();
  },
};

const conversation: NotificationItem[] = [
  { id: "c1", title: "Mina Okafor: “See you at three”", occurredAt: "2026-12-01T16:20:00Z", status: "unread" as const },
  { id: "c2", title: "Mina Okafor: “Bring the red clay”", occurredAt: "2026-12-01T16:05:00Z", status: "read" as const },
].map((item) => ({
  ...item,
  body: "Conversation: Kiln",
  category: "Communications" as const,
  sender: { name: "Mina Okafor" },
  groupKey: "conversation:kiln",
}));

/** A collapsed group shows who it is from and whether anything in it is unread. */
export const GroupedConversation: Story = {
  render: () => (
    <div className="max-w-xl bg-background p-4 text-foreground">
      <NotificationFeed items={conversation} filter="all" onFilterChange={() => {}} onStatusChange={() => {}} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByText(/2 related updates/);
    const summary = canvasElement.querySelector("summary");
    await expect(summary).toHaveTextContent("2 related updates · Mina Okafor");
    await expect(summary).toHaveTextContent("MO");
    await expect(summary).toHaveTextContent("Unread");
  },
};
