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
    await userEvent.click(canvas.getByRole("menuitem", { name: "Mark as read", exact: true }));
    await expect(canvas.getByText("0 unread updates")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Unread" }));
    await expect(canvas.getByText("No unread updates")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "All updates" }));
    await userEvent.click(canvas.getByRole("button", { name: "Actions: Attendance reminder" }));
    await userEvent.click(canvas.getByRole("menuitem", { name: "Dismiss", exact: true }));
    await expect(canvas.queryByText("Attendance reminder")).not.toBeInTheDocument();
  },
};
