import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { AccountSettingsPage, Panel, ProductIcon } from "../index";

const meta = {
  title: "07 Product pages/Shared/Account settings",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const groups = [
  {
    title: "Preferences",
    description: "Personalize your experience",
    items: [
      {
        id: "communication",
        label: "Communication",
        description: "Channel choices",
        href: "#communication",
        icon: <ProductIcon name="settings" />,
      },
      {
        id: "appearance",
        label: "Appearance",
        description: "Display preferences",
        href: "#appearance",
        icon: <ProductIcon name="appearance" />,
      },
    ],
  },
];

function Example({ detail = false }: { detail?: boolean }) {
  const [query, setQuery] = useState("");
  const visible = groups.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      [item.label, item.description].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
    ),
  }));
  return (
    <AccountSettingsPage
      title={detail ? "Communication" : "Settings"}
      subtitle="Personalize your account."
      currentId={detail ? "communication" : "overview"}
      groups={visible}
      query={query}
      onQueryChange={setQuery}
      workspaceHref="#workspace"
      overviewHref={detail ? "#settings" : undefined}
      frameId="account-main"
    >
      {detail ? <Panel title="Communication preferences">Authorized settings content</Panel> : undefined}
    </AccountSettingsPage>
  );
}

export const Directory: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = canvas.getByRole("searchbox", { name: "Find a setting" });
    await expect(canvas.getByRole("heading", { name: "Settings", level: 1 })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Communication" })).toHaveAttribute("href", "#communication");
    // Rows sit inside the group's padding, below its heading, never against its border.
    const group = canvas.getByRole("region", { name: "Preferences" });
    const frame = group.getBoundingClientRect();
    const heading = within(group).getByRole("heading", { name: "Preferences" }).getBoundingClientRect();
    const row = group.querySelector("[data-record-row]")!.getBoundingClientRect();
    // The heading sits at the group's inline start, which is the right edge in RTL.
    const inset = Math.min(heading.left - frame.left, frame.right - heading.right);
    await expect(row.left - frame.left).toBeGreaterThanOrEqual(inset);
    await expect(frame.right - row.right).toBeGreaterThanOrEqual(inset);
    await expect(row.top - heading.bottom).toBeGreaterThan(16);
    await userEvent.type(search, "channel");
    await expect(canvas.getByRole("link", { name: "Communication" })).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "Appearance" })).not.toBeInTheDocument();
    await userEvent.clear(search);
    await userEvent.type(search, "not present");
    await expect(canvas.getByText("No settings match your search.")).toBeVisible();
  },
};

export const Section: Story = {
  render: () => <Example detail />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Communication" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: "Settings" })).toHaveAttribute("href", "#settings");
    await expect(canvas.getByText("Authorized settings content")).toBeVisible();
  },
};
