import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { NotificationsPage, type NotificationItem, type PageCommandState, type QueryViewState } from "../index";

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
    body: "Your next session is scheduled for Dec 7.",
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

const laterPage: NotificationItem[] = [
  {
    id: "older",
    title: "Enrollment confirmed",
    body: "You are enrolled in Community Gardening.",
    occurredAt: "2026-11-20T15:00:00Z",
    status: "read",
  },
];

function ApplicationExample() {
  const [pages, setPages] = useState([initial, laterPage]);
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const items = pages[page] ?? [];
  return (
    <NotificationsPage
      subtitle={null}
      feedPanel={{ title: "Notifications", description: "Marking as read does not mean it was sent outside the app." }}
      command={command}
      paging={{
        hasEarlierPages: page > 0,
        hasNextPage: page < pages.length - 1,
        onFirstPage: () => setPage(0),
        onNextPage: () => setPage((current) => current + 1),
      }}
      feed={{
        items,
        filter,
        onFilterChange: (next) => {
          setFilter(next);
          setPage(0);
        },
        canChangeStatus: (item, next) => item.status === "unread" && next === "read",
        onStatusChange: (id, status) => {
          setPages((previous) =>
            previous.map((list) => list.map((item) => (item.id === id ? { ...item, status } : item))),
          );
          setCommand({ kind: "accepted", detail: "Notification marked as read." });
        },
      }}
    />
  );
}

/** A host's feed in a titled panel, with read confirmation and first-page and next-page controls. */
export const ApplicationFeed: Story = {
  render: () => <ApplicationExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Review updates and find your next action.")).not.toBeInTheDocument();
    await expect(canvas.getByRole("heading", { name: "Notifications", level: 2 })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "First page" })).toBeDisabled();
    await userEvent.click(await canvas.findByRole("button", { name: "Actions: Class materials available" }));
    await userEvent.click(canvas.getByRole("menuitem", { name: /^Mark as read$/ }));
    await expect(canvas.getByText("Notification marked as read.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(await canvas.findByText("Enrollment confirmed")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Next page" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "First page" }));
    await expect(await canvas.findByText("Class materials available")).toBeVisible();
  },
};
