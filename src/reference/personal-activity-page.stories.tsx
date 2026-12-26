import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  AccountSettingsPage,
  PersonalActivityContent,
  PersonalActivityPage,
  ProductIcon,
  type PageCommandState,
  type PersonalClassPlacement,
  type PersonalRecordedActivity,
} from "../index";

const meta = { title: "07 Product pages/Shared/My activity", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = {
  render: () => (
    <PersonalActivityPage
      offering="Example class"
      items={[{ id: "intro", title: "Introduction", complete: true }]}
      completionConfirmed={false}
      onReturn={() => {}}
    />
  ),
};

const placementPages: PersonalClassPlacement[][] = [
  [
    {
      id: "digital",
      title: "AI and Digital Skills",
      href: "#classes/digital",
      stateLabel: "active",
      modeLabel: "Non-credit · Online",
      startsAt: { dateTime: "2026-09-08", label: "Sep 8, 2026" },
      endsAt: { dateTime: "2026-12-15", label: "Dec 15, 2026" },
    },
  ],
  [
    {
      id: "garden",
      title: "Community Gardening",
      href: "#classes/garden",
      stateLabel: "completed",
      modeLabel: "Non-credit · In person",
      startsAt: { dateTime: "2026-04-02", label: "Apr 2, 2026" },
    },
  ],
];

const recorded: PersonalRecordedActivity[] = [
  {
    id: "open-calendar",
    label: "Opened My Calendar",
    recordedAt: { dateTime: "2026-12-18T15:04:00Z", label: "Dec 18, 2026 · 3:04 PM" },
  },
  {
    id: "open-activity",
    label: "Opened My Activity",
    recordedAt: { dateTime: "2026-12-18T15:06:00Z", label: "Dec 18, 2026 · 3:06 PM" },
  },
];

function HistoryExample() {
  const [page, setPage] = useState(0);
  const [items, setItems] = useState(recorded);
  const [confirming, setConfirming] = useState(false);
  const [clear, setClear] = useState<PageCommandState>({ kind: "idle" });
  const [downloaded, setDownloaded] = useState(false);
  return (
    <>
      <PersonalActivityPage
        title="My Activity"
        subtitle="Your participation history, independent of institutional roles."
        classHistory={{
          state: { kind: "ready" },
          items: placementPages[page] ?? [],
          supportHref: "#learning/support",
          paging: {
            hasPrevious: page > 0,
            hasNext: page < placementPages.length - 1,
            onPrevious: () => setPage((current) => current - 1),
            onNext: () => setPage((current) => current + 1),
            pageLabel: "Page " + (page + 1),
          },
        }}
        eventHistory={<p>Event registrations appear here.</p>}
        sessionActivity={{
          state: { kind: "ready", isEmpty: items.length === 0 },
          items,
          onRefresh: () => {},
          onDownload: () => setDownloaded(true),
          clear: {
            command: clear,
            confirming,
            onRequest: () => setConfirming(true),
            onCancel: () => setConfirming(false),
            onConfirm: () => {
              setConfirming(false);
              setClear({ kind: "accepted", detail: `Cleared ${items.length} recorded entries.` });
              setItems([]);
            },
          },
        }}
      />
      {downloaded && <p>Activity file downloaded.</p>}
    </>
  );
}

/** The person's participation history: classes with paging, events, and this sign-in's recorded activity. */
export const ParticipationHistory: Story = {
  render: () => <HistoryExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "My Activity", level: 1 })).toBeVisible();
    await expect(canvas.getByRole("region", { name: "Classes" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Support and safety reporting" })).toHaveAttribute(
      "href",
      "#learning/support",
    );
    await expect(canvas.getByRole("button", { name: "Previous" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByText("Community Gardening")).toBeVisible();
    await expect(canvas.getByText("Page 2")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Next" })).toHaveAttribute(
      "data-activity-action",
      "me.activity.next",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Download my activity" }));
    await expect(canvas.getByText("Activity file downloaded.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Clear my activity" }));
    const dialog = within(await within(document.body).findByRole("dialog", { name: "Clear your recorded activity?" }));
    await userEvent.click(dialog.getByRole("button", { name: "Clear activity" }));
    await expect(await canvas.findByText("Cleared 2 recorded entries.")).toBeVisible();
    await expect(canvas.getByText("Nothing recorded in this session yet")).toBeVisible();
  },
};

/** Outside the person's own context the history is withheld. */
export const OtherContext: Story = {
  render: () => (
    <PersonalActivityPage
      title="My Activity"
      subtitle="Your participation history, independent of institutional roles."
      restriction="Switch to your own account context to see your personal history."
      sessionActivity={{ state: { kind: "ready" }, items: recorded }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Switch to your own account context to see your personal history.")).toBeVisible();
    await expect(canvas.queryByRole("region", { name: "This session" })).not.toBeInTheDocument();
  },
};

/** The same history hosted in the My activity section of account settings, without its own page header. */
export const InAccountSettings: Story = {
  render: () => (
    <AccountSettingsPage
      title="My activity"
      subtitle="Your classes, events and what you did this sign-in."
      currentId="activity"
      overviewHref="#settings"
      workspaceHref="#"
      query=""
      onQueryChange={() => {}}
      groups={[
        {
          title: "Privacy & data",
          description: "Your history and your data",
          items: [
            {
              id: "activity",
              label: "My activity",
              description: "Your classes, events and what you did this sign-in.",
              href: "#settings/activity",
              icon: <ProductIcon name="security" />,
            },
          ],
        },
      ]}
    >
      <PersonalActivityContent
        classHistory={{ state: { kind: "ready" }, items: placementPages[0] ?? [] }}
        eventHistory={<p>Event registrations appear here.</p>}
        sessionActivity={{ state: { kind: "ready" }, items: recorded }}
      />
    </AccountSettingsPage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    await expect(canvas.getByRole("region", { name: "Classes" })).toBeVisible();
    await expect(canvas.getByText("AI and Digital Skills")).toBeVisible();
    await expect(canvas.getByRole("region", { name: "This session" })).toBeVisible();
  },
};
