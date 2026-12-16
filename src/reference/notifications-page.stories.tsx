import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { NotificationsPage, type NotificationItem, type QueryViewState } from "../index";

const meta = { title: "07 Product pages/Shared/Notifications", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const initial: NotificationItem[] = [
  {
    id: "class",
    title: "Class materials available",
    body: "Your AI and Digital Skills session guide is ready.",
    occurredAt: "2026-12-01T17:00:00Z",
    status: "unread",
  },
  {
    id: "event",
    title: "Community workshop reminder",
    body: "Your next session is scheduled for December 7.",
    occurredAt: "2026-12-01T19:00:00Z",
    status: "read",
  },
];
function Example({ empty = false, state }: { empty?: boolean; state?: QueryViewState }) {
  const [items, setItems] = useState(empty ? [] : initial);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  return (
    <NotificationsPage
      state={state}
      feed={{
        items,
        filter,
        onFilterChange: setFilter,
        canChangeStatus: (item, next) => item.status === "unread" && next === "read",
        onStatusChange: (id, status) => {
          if (status === "read") {
            setItems((previous) => previous.map((item) => (item.id === id ? { ...item, status } : item)));
          }
        },
      }}
    />
  );
}
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Notifications");
    await expect(canvas.queryByRole("button", { name: "Mark all as read" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("menuitem", { name: "Dismiss" })).not.toBeInTheDocument();
    await userEvent.click(await canvas.findByRole("button", { name: "Actions: Class materials available" }));
    await userEvent.click(canvas.getByRole("menuitem", { name: /^Mark as read$/ }));
    await expect(canvas.getByText("0 unread updates")).toBeVisible();
    const unread = canvas.getByRole("radio", { name: "Unread" });
    await userEvent.click(unread);
    await expect(unread).toBeChecked();
    await expect(canvas.queryByRole("heading", { name: /Class materials available/ })).not.toBeInTheDocument();
  },
};
export const VisualReview: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByRole("region", { name: "Activity feed" });
  },
};
export const Empty: Story = {
  render: () => <Example empty />,
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByText("No notifications");
  },
};
export const Loading: Story = {
  render: () => <Example state={{ kind: "loading", message: "Loading notifications…", skeleton: "list" }} />,
};
export const Error: Story = {
  render: () => <Example state={{ kind: "error", message: "Notifications could not be loaded." }} />,
};
