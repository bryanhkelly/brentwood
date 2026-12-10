import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { NotificationFeed, PageFrame, PageHeader, Stack, type NotificationItem } from "../index";
const meta = { title: "06 Page archetypes/Notification center", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const initial: NotificationItem[] = [
  {
    id: "class",
    title: "Class materials available",
    body: "The example digital skills lesson is ready.",
    occurredAt: "2026-12-01T17:00:00Z",
    status: "unread",
  },
  {
    id: "review",
    title: "Review requested",
    body: "Review a submitted reflection.",
    occurredAt: "2026-12-01T18:00:00Z",
    status: "unread",
  },
  {
    id: "event",
    title: "Conference reminder",
    body: "A family conference is scheduled.",
    occurredAt: "2026-12-01T19:00:00Z",
    status: "read",
  },
];
function Example() {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  return (
    <PageFrame width="reading" aria-labelledby="notice-title">
      <PageHeader
        titleId="notice-title"
        title="Notifications"
        eyebrow="Example communications"
        subtitle="Review updates and manage your activity feed."
      />
      <Stack className="mt-6">
        <NotificationFeed
          items={items}
          filter={filter}
          onFilterChange={setFilter}
          onStatusChange={(id, status) =>
            setItems((previous) => previous.map((item) => (item.id === id ? { ...item, status } : item)))
          }
          onReadAll={() =>
            setItems((previous) =>
              previous.map((item) => (item.status === "unread" ? { ...item, status: "read" } : item)),
            )
          }
        />
      </Stack>
    </PageFrame>
  );
}
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("2 unread updates")).toBeVisible();
    await userEvent.click(await canvas.findByRole("button", { name: "Actions: Class materials available" }));
    await userEvent.click(canvas.getByRole("menuitem", { name: /^Mark as read$/ }));
    await expect(await canvas.findByText("1 unread update")).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "Unread" }));
    await expect(canvas.queryByRole("heading", { name: /Class materials available/ })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Mark all as read" }));
    await expect(canvas.getByText("No unread updates")).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Unread" })).toHaveFocus();
    await userEvent.click(canvas.getByRole("radio", { name: "All updates" }));
    await userEvent.click(canvas.getByRole("button", { name: "Actions: Class materials available" }));
    await userEvent.click(canvas.getByRole("menuitem", { name: /^Mark unread$/ }));
    await expect(await canvas.findByText("1 unread update")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Actions: Conference reminder" }));
    await userEvent.click(canvas.getByRole("menuitem", { name: /^Dismiss$/ }));
    await expect(canvas.queryByRole("heading", { name: /Conference reminder/ })).not.toBeInTheDocument();
  },
};
export const VisualReview: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByRole("region", { name: "Activity feed" });
  },
};
