import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  OrganizationAlertPage,
  OrganizationAlertsPage,
  type OrganizationAlertDraft,
  type OrganizationAlertSummary,
  type PageCommandState,
} from "../index";

const meta = {
  title: "07 Product pages/Communications/Urgent alerts",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const sites = [
  { id: "site-n", name: "Northside Elementary" },
  { id: "site-r", name: "Riverbend Middle School" },
];

const initial: OrganizationAlertSummary[] = [
  {
    id: "al-1",
    title: "Early dismissal for weather",
    href: "#alerts/al-1",
    sentAt: "Dec 14, 2026 · 11:05 AM",
    siteName: "Northside Elementary",
    recipientCount: 412,
    authorName: "Priya Raman",
  },
  {
    id: "al-2",
    title: "All campuses closed Monday",
    href: "#alerts/al-2",
    sentAt: "Nov 30, 2026 · 6:10 AM",
    siteName: null,
    recipientCount: null,
    authorName: "Priya Raman",
  },
];

const emptyDraft: OrganizationAlertDraft = { siteId: "", title: "", body: "" };

function Example() {
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState(emptyDraft);
  const [send, setSend] = useState<PageCommandState>({ kind: "idle" });
  const [sentHref, setSentHref] = useState<string>();
  return (
    <OrganizationAlertsPage
      organizationHref="#organization"
      alerts={{ kind: "ready" }}
      items={items}
      sites={sites}
      draft={draft}
      onDraftChange={(next) => {
        setDraft(next);
        setSend({ kind: "idle" });
      }}
      dirty={send.kind !== "accepted" && (draft.title !== "" || draft.body !== "")}
      send={send}
      onSend={() => {
        const id = "al-" + (items.length + 1);
        setItems([
          {
            id,
            title: draft.title,
            href: `#alerts/${id}`,
            sentAt: "Just now",
            siteName: sites.find((site) => site.id === draft.siteId)?.name ?? null,
            recipientCount: 1280,
            authorName: "Priya Raman",
          },
          ...items,
        ]);
        setSentHref(`#alerts/${id}`);
        setSend({ kind: "accepted", detail: "Alert sent." });
      }}
      sentAlertHref={sentHref}
    />
  );
}

export const Administrator: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Who receives it/ }), "site-r");
    await userEvent.type(canvas.getByRole("textbox", { name: /Title/ }), "Shelter in place");
    await userEvent.type(canvas.getByRole("textbox", { name: /Message/ }), "Stay indoors until further notice.");
    await userEvent.click(canvas.getByRole("button", { name: "Send alert" }));
    await expect(canvas.getByText("Alert sent.")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "View alert" })).toBeVisible();
  },
};

export const NoneSent: Story = {
  render: () => (
    <OrganizationAlertsPage
      organizationHref="#organization"
      alerts={{ kind: "ready" }}
      items={[]}
      sites={sites}
      draft={emptyDraft}
      onDraftChange={() => {}}
      send={{ kind: "idle" }}
      onSend={() => {}}
    />
  ),
};

export const LoadFailed: Story = {
  render: () => (
    <OrganizationAlertsPage
      organizationHref="#organization"
      alerts={{ kind: "error", message: "Alerts could not be loaded." }}
      items={[]}
      onRetry={() => {}}
      sites={[]}
      draft={emptyDraft}
      onDraftChange={() => {}}
      send={{ kind: "idle" }}
      onSend={() => {}}
    />
  ),
};

export const AlertDetail: Story = {
  render: () => (
    <OrganizationAlertPage
      notificationsHref="#notifications"
      alert={{ kind: "ready" }}
      details={{
        organizationName: "Lakeside Unified",
        title: "Early dismissal for weather",
        siteName: "Northside Elementary",
        sentAt: "Dec 14, 2026 · 11:05 AM",
        body: "Northside dismisses at 12:30 PM today because of the ice storm. Buses run their usual routes.",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Early dismissal for weather" })).toBeVisible();
    await expect(canvas.getByText(/Everyone at Northside Elementary/)).toBeVisible();
  },
};

export const AlertLoading: Story = {
  render: () => (
    <OrganizationAlertPage notificationsHref="#notifications" alert={{ kind: "loading", message: "Loading alert." }} />
  ),
};
