import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ManagedGoLinksPage,
  type ManagedGoLinkAction,
  type ManagedGoLinkDraft,
  type ManagedGoLinkRow,
  type PageCommandState,
} from "../index";
import { useExampleOperationForm } from "./fixtures/operation-form-example";

const meta = {
  title: "07 Product pages/Administration/Managed Go Links",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <ManagedGoLinksPage
      site="Example site"
      alias="community-center"
      published
      active={flag}
      onToggle={() => setFlag(!flag)}
      onOpen={() => {}}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };

const stateLabels = { active: "Active", paused: "Paused", revoked: "Revoked" } as const;
type LinkState = keyof typeof stateLabels;
const actionsFor = (state: LinkState): ManagedGoLinkAction[] =>
  state === "active" ? ["pause", "revoke"] : state === "paused" ? ["resume", "revoke"] : [];

const seeded: { id: string; title: string; code: string; target: ManagedGoLinkRow["target"]; state: LinkState }[] = [
  {
    id: "center",
    title: "Community center",
    code: "community-center",
    target: { label: "Site", href: "#site" },
    state: "active",
  },
  {
    id: "digital",
    title: "AI & Digital Skills registration",
    code: "digital-skills",
    target: { label: "Class", href: "#class" },
    state: "paused",
  },
];

const emptyDraft: ManagedGoLinkDraft = {
  code: "",
  title: "",
  kind: "site",
  siteId: "",
  classId: "",
  startsAt: "2027-01-04T09:00",
  expiresAt: "",
};

function Directory({ canManage = true, initialCommand }: { canManage?: boolean; initialCommand?: PageCommandState }) {
  const [links, setLinks] = useState(seeded);
  const [query, setQuery] = useState("");
  const [command, setCommand] = useState<PageCommandState>(initialCommand ?? { kind: "idle" });
  const createForm = useExampleOperationForm(emptyDraft, {
    required: ["code", "title", "kind", "startsAt"],
    accepted: "Go Link created.",
    onSubmit: (draft) => {
      setLinks((current) => [
        ...current,
        { id: draft.code, title: draft.title, code: draft.code, target: { label: "Site" }, state: "active" },
      ]);
    },
  });
  const shown = links.filter((link) =>
    (link.code + " " + link.title).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <ManagedGoLinksPage
      directory={{
        organizationSettingsHref: "#organization-settings",
        canManage,
        query,
        onQueryChange: setQuery,
        links: { kind: "ready", isEmpty: shown.length === 0 },
        items: shown.map((link) => ({
          ...link,
          href: "/go/" + link.code,
          state: stateLabels[link.state],
          window: "Jan 4, 2027 · 9:00 AM to no end",
          actions: actionsFor(link.state),
        })),
        onAction: (id, action) => {
          setLinks((current) =>
            current.map((link) =>
              link.id === id
                ? { ...link, state: action === "pause" ? "paused" : action === "resume" ? "active" : "revoked" }
                : link,
            ),
          );
          setCommand({ kind: "accepted", detail: "Go Link updated." });
        },
        command,
        createForm,
      }}
    />
  );
}

export const OrganizationDirectory: Story = {
  render: () => <Directory />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Go Links" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Pause Community center" }));
    await expect(canvas.getByText("Go Link updated.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Resume Community center" })).toBeVisible();
    await userEvent.type(canvas.getByLabelText("Search by code or title"), "nothing");
    await expect(canvas.getByText("No matching Go Links")).toBeVisible();
    await userEvent.clear(canvas.getByLabelText("Search by code or title"));
    await userEvent.type(canvas.getByLabelText(/^Code/), "spring-open-house");
    await userEvent.type(canvas.getByLabelText(/^Title/), "Spring open house");
    await userEvent.click(canvas.getByRole("button", { name: "Create Go Link" }));
    await expect(canvas.getByText("Go Link created.")).toBeVisible();
    await expect(canvas.getByText("Spring open house")).toBeVisible();
  },
};

export const PendingChange: Story = {
  render: () => <Directory initialCommand={{ kind: "pending" }} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Pause Community center" })).toBeDisabled();
  },
};

export const WithoutManagementAccess: Story = {
  render: () => <Directory canManage={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Managing Go Links needs organization management access/)).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
  },
};
