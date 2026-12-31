import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  DocumentsPage,
  SavedViewPicker,
  type DocumentListItem,
  type DocumentsPageProps,
  type PageCommandState,
} from "../index";

const meta = {
  title: "07 Product pages/Shared/Documents",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const groups = [
  { id: "", label: "All documents" },
  { id: "mine", label: "My documents" },
  { id: "shared", label: "Shared with me" },
  { id: "classes", label: "Class files" },
  { id: "organization", label: "Organization documents" },
];

type Example = Omit<DocumentListItem, "open" | "commands"> & { group: string; versions?: number; saved?: boolean };
const files: readonly Example[] = [
  {
    id: "certificate",
    group: "mine",
    title: "Certificate of completion, Digital confidence",
    source: "Certificate",
    record: { label: "Digital confidence", href: "#credentials/digital" },
    file: "PDF, 240 KB",
    updated: "Jan 12, 2027",
    saved: true,
  },
  {
    id: "transcript",
    group: "shared",
    title: "Fall transcript",
    fileName: "transcript-fall-2026.pdf",
    source: "Copy released to you",
    record: { label: "North Learning Center" },
    personName: "Maya Ortiz",
    file: "PDF, 180 KB",
    updated: "Jan 8, 2027",
    status: { label: "Available until Feb 7", tone: "attention" },
    saved: true,
  },
  {
    id: "essay",
    group: "mine",
    title: "My community story",
    fileName: "community-story-v2.docx",
    source: "Work you handed in",
    record: { label: "Intergenerational writing workshop", href: "#classes/writing" },
    file: "Word document, 64 KB",
    updated: "Jan 6, 2027",
    versions: 2,
  },
  {
    id: "handout",
    group: "classes",
    title: "Session 3 handout",
    source: "Class material",
    record: { label: "AI & Digital Skills", href: "#classes/ai" },
    file: "PDF, 1.2 MB",
    updated: "Jan 5, 2027",
  },
  {
    id: "insurance",
    group: "organization",
    title: "Liability insurance",
    fileName: "insurance-2027.pdf",
    source: "Site document",
    record: { label: "North Learning Center", href: "#sites/north" },
    file: "PDF, 900 KB",
    updated: "Dec 18, 2026",
    status: { label: "Being checked", tone: "info" },
    versions: 3,
  },
];

function Example(props: Partial<DocumentsPageProps>) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [view, setView] = useState("");
  const [selected, setSelected] = useState<string>();
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const toItem = ({ versions, saved, group: _group, ...file }: Example): DocumentListItem => ({
    ...file,
    open: {
      label: saved ? "Download" : "Open file",
      disabled: file.status?.label === "Being checked",
      onOpen: () => setCommand({ kind: "accepted", detail: `${file.title} opened (example).` }),
    },
    commands: versions
      ? [
          {
            id: "version",
            label: "Add a new version",
            onSelect: () => setCommand({ kind: "accepted", detail: `A new version of ${file.title} was added.` }),
          },
        ]
      : [],
  });
  const shown = files.filter(
    (file) =>
      (!group || file.group === group) &&
      `${file.title} ${file.record?.label} ${file.personName ?? ""}`.toLowerCase().includes(query.toLowerCase()),
  );
  const open = files.find((file) => file.id === selected);
  return (
    <DocumentsPage
      actions={<Button type="button">Upload a document</Button>}
      query={query}
      onQueryChange={setQuery}
      groups={groups}
      group={group}
      onGroupChange={setGroup}
      savedViews={
        <SavedViewPicker
          views={[{ id: "certificates", label: "My certificates" }]}
          value={view}
          onChange={setView}
          onSave={() => undefined}
        />
      }
      requests={[
        {
          id: "residency",
          title: "Proof of residency",
          detail: "For your application to Digital confidence · North Learning Center · By Jan 15, 2027",
          status: { label: "Not received", tone: "attention" },
          action: { label: "Add document", href: "#applications/digital" },
        },
      ]}
      notice="A school can see when you open a copy it released to you."
      command={command}
      documents={shown.map(toItem)}
      state={{ kind: "ready" }}
      onSelect={setSelected}
      more={group || query ? undefined : { onMore: () => undefined }}
      detail={
        open && {
          document: toItem(open),
          facts: [
            { label: "From", value: open.source },
            { label: "Belongs to", value: open.record?.label ?? "" },
            { label: "File", value: open.file },
            { label: "Updated", value: open.updated },
            { label: "Added by", value: "Alex Morgan" },
          ],
          versions: open.versions
            ? Array.from({ length: open.versions }, (_, index) => ({
                id: String(index),
                label: `Version ${open.versions! - index}`,
                detail: index ? "Replaced · Dec 2026" : open.updated,
                current: index === 0,
                open: { label: "Open", onOpen: () => undefined },
              }))
            : undefined,
          onClose: () => setSelected(undefined),
        }
      }
      {...props}
    />
  );
}

export const VisualReview: Story = { render: () => <Example /> };

export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Documents");
    await expect(canvas.getByRole("link", { name: /^Add document.*Proof of residency/ })).toBeVisible();
    // A record the reader has no page for is named, not linked.
    await expect(canvas.queryByRole("link", { name: "North Learning Center" })).toBeInTheDocument();
    await expect(
      within(canvas.getByRole("row", { name: /Fall transcript/ })).queryByRole("link", {
        name: "North Learning Center",
      }),
    ).not.toBeInTheDocument();
    await userEvent.type(canvas.getByRole("searchbox", { name: "Find a document" }), "story");
    await expect(canvas.queryByText("Session 3 handout")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "My community story" }));
    const drawer = await body.findByRole("dialog", { name: "My community story" });
    await expect(within(drawer).getByRole("heading", { name: "Versions" })).toBeVisible();
    await expect(within(drawer).getByText("Current")).toBeVisible();
    await userEvent.click(within(drawer).getByRole("button", { name: "Open file" }));
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByText("My community story opened (example).")).toBeVisible();
    await userEvent.clear(canvas.getByRole("searchbox", { name: "Find a document" }));
    // Only the commands a document's own source allows are offered.
    await userEvent.click(
      canvas.getByRole("button", { name: /Session 3 handout.*actions|Actions.*Session 3 handout/i }),
    );
    await expect(await body.findByRole("menuitem", { name: "Open file" })).toBeVisible();
    await expect(body.queryByRole("menuitem", { name: "Add a new version" })).not.toBeInTheDocument();
  },
};

/** The details of one document, with its versions. */
export const DetailVisualReview: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "My community story" }));
    await expect(await within(document.body).findByRole("dialog", { name: "My community story" })).toBeVisible();
  },
};

export const Empty: Story = {
  render: () => (
    <Example documents={[]} requests={undefined} notice={undefined} more={undefined} savedViews={undefined} />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No documents here yet")).toBeVisible();
  },
};

export const NoMatches: Story = {
  render: () => <Example query="tax" documents={[]} requests={undefined} notice={undefined} more={undefined} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No documents match")).toBeVisible();
  },
};

export const Loading: Story = {
  render: () => (
    <Example
      state={{ kind: "loading", message: "Loading your documents.", skeleton: "table" }}
      documents={[]}
      requests={undefined}
      more={undefined}
    />
  ),
};

export const LoadFailed: Story = {
  render: () => (
    <Example
      state={{ kind: "error", message: "Your documents could not be loaded." }}
      onRetry={() => undefined}
      documents={[]}
      requests={undefined}
      more={undefined}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Your documents could not be loaded.")).toBeVisible();
    await expect(canvas.queryByRole("table")).not.toBeInTheDocument();
  },
};
