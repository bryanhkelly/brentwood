import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ClassAnnouncementsPage, type ClassAnnouncement, type PageCommandState } from "../index";

const meta = {
  title: "07 Product pages/Communications/Class announcements",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const initial: ClassAnnouncement[] = [
  {
    id: "a1",
    title: "Field trip forms due Friday",
    body: "Please return the signed museum field trip form by Friday.",
    detail: "Jordan Lee · Dec 16, 2026 · 9:00 AM",
    withdrawn: false,
    canWithdraw: true,
  },
  {
    id: "a2",
    title: "Room change",
    body: "Thursday's session meets in room 204.",
    detail: "Jordan Lee · Dec 12, 2026 · 3:15 PM",
    withdrawn: true,
    canWithdraw: true,
  },
];

function Example({ canPost }: { canPost: boolean }) {
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState({ title: "", body: "" });
  const [post, setPost] = useState<PageCommandState>({ kind: "idle" });
  const [withdrawal, setWithdrawal] = useState<PageCommandState>({ kind: "idle" });
  return (
    <ClassAnnouncementsPage
      classHref="#class"
      canPost={canPost}
      announcements={{ kind: "ready" }}
      items={canPost ? items : items.map((item) => ({ ...item, canWithdraw: false }))}
      draft={draft}
      onDraftChange={setDraft}
      post={post}
      onPost={() => {
        setItems([
          {
            id: "a" + (items.length + 1),
            ...draft,
            detail: "Jordan Lee · Just now",
            withdrawn: false,
            canWithdraw: true,
          },
          ...items,
        ]);
        setDraft({ title: "", body: "" });
        setPost({ kind: "accepted", detail: "Announcement posted." });
      }}
      withdrawal={withdrawal}
      onWithdraw={(id) => {
        setItems(items.map((item) => (item.id === id ? { ...item, withdrawn: true } : item)));
        setWithdrawal({ kind: "accepted", detail: "Announcement withdrawn." });
      }}
    />
  );
}

export const Teacher: Story = {
  render: () => <Example canPost />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: /Title/ }), "Snow day");
    await userEvent.type(canvas.getByRole("textbox", { name: /Message/ }), "Class is remote tomorrow.");
    await userEvent.click(canvas.getByRole("button", { name: "Post announcement" }));
    await expect(canvas.getByText("Announcement posted.")).toBeVisible();
    await userEvent.click(canvas.getAllByRole("button", { name: "Withdraw" })[0]);
    const dialog = within(canvas.getByRole("dialog", { name: "Withdraw announcement?" }));
    await userEvent.click(dialog.getByRole("button", { name: "Withdraw" }));
    await expect(canvas.getByText("Announcement withdrawn.")).toBeVisible();
  },
};

export const Learner: Story = {
  render: () => <Example canPost={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Post announcement" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: "Withdraw" })).not.toBeInTheDocument();
  },
};

export const Loading: Story = {
  render: () => (
    <ClassAnnouncementsPage
      classHref="#class"
      canPost={false}
      announcements={{ kind: "loading", message: "Loading announcements." }}
      items={[]}
      draft={{ title: "", body: "" }}
      onDraftChange={() => {}}
      post={{ kind: "idle" }}
      onPost={() => {}}
      withdrawal={{ kind: "idle" }}
      onWithdraw={() => {}}
    />
  ),
};
