import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  Drawer,
  EmptyState,
  Field,
  Select,
  ClassDirectoryPage,
  type ClassDirectoryRow,
  type DirectorySort,
} from "../index";

const meta = { title: "07 Product pages/Administration/Classes", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const records: ClassDirectoryRow[] = [
  {
    id: "1",
    name: "AI & Digital Skills",
    detail: "Winter learning program",
    delivery: "Facilitated",
    sessions: "4",
    capacity: "20",
    deployment: "Central Learning Center",
    status: { label: "Scheduled", tone: "success" },
    openAllowed: true,
  },
  {
    id: "2",
    name: "Introduction to AI",
    detail: "Community workshop",
    delivery: "Online live",
    sessions: "1",
    capacity: "30",
    deployment: "North Learning Center",
    status: { label: "Open", tone: "info" },
    openAllowed: true,
  },
  {
    id: "3",
    name: "Career exploration",
    detail: "Spring learning program",
    delivery: "On-site",
    sessions: "6",
    capacity: "16",
    deployment: "Central Learning Center",
    status: { label: "Draft", tone: "neutral" },
    openAllowed: true,
  },
];

function Example({ state = "ready" }: { state?: "ready" | "empty" | "loading" | "error" }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState<DirectorySort>({ column: "name", direction: "ascending" });
  const [open, setOpen] = useState<string>();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [failed, setFailed] = useState(state === "error");
  const rows = (state === "empty" ? [] : records)
    .filter(
      (row) =>
        (!status || row.status?.label === status) &&
        Object.values(row).some(
          (value) => typeof value === "string" && value.toLowerCase().includes(query.toLowerCase()),
        ),
    )
    .sort((a, b) => a.name.localeCompare(b.name) * (sort.direction === "ascending" ? 1 : -1));
  const record = records.find((row) => row.id === open);
  function clearFilters() {
    setQuery("");
    setStatus("");
    setSelected(new Set());
  }
  return (
    <ClassDirectoryPage
      subtitle="Manage scheduled and self-paced classes across your workspace."
      query={query}
      onQueryChange={(value) => {
        setQuery(value);
        setSelected(new Set());
      }}
      searchLabel="Search classes"
      filters={
        <Field label="Status">
          <Select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setSelected(new Set());
            }}
          >
            <option value="">All statuses</option>
            <option>Scheduled</option>
            <option>Open</option>
            <option>Draft</option>
          </Select>
        </Field>
      }
      onOpen={setOpen}
      table={{
        label: "Classes",
        caption: rows.length + " matching records",
        rows,
        sort,
        onSort: setSort,
        state:
          state === "loading"
            ? { kind: "loading", message: "Loading classes…", skeleton: "table" }
            : failed
              ? { kind: "error", message: "Could not load records." }
              : { kind: "ready" },
        onRetry: () => setFailed(false),
        selectedKeys: selected,
        onSelectionChange: setSelected,
        rowActions: [
          { id: "open", label: "View details", allowed: (row) => !!row.openAllowed, onClick: (row) => setOpen(row.id) },
        ],
        empty: (
          <EmptyState
            title="No matching records"
            kind="matches"
            actions={
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ),
      }}
      overlays={
        <Drawer title={record?.name ?? "Details"} open={!!record} onClose={() => setOpen(undefined)}>
          {record && <p>{record.detail}</p>}
        </Drawer>
      }
    />
  );
}
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Classes");
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search classes" }), "AI & Digital Skills");
    await expect(canvas.getByRole("button", { name: /^AI & Digital Skills$/ })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /^Introduction to AI$/ })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Actions for AI & Digital Skills" }));
    await userEvent.click(canvas.getByRole("menuitem", { name: "View details" }));
    await expect(canvas.getByRole("dialog", { name: "AI & Digital Skills" })).toBeVisible();
  },
};
export const VisualReview: Story = { render: () => <Example /> };
export const Empty: Story = { render: () => <Example state="empty" /> };
export const Loading: Story = { render: () => <Example state="loading" /> };
export const Error: Story = { render: () => <Example state="error" /> };

function CreationExample() {
  const empty = {
    deploymentId: "",
    title: "",
    deliveryMode: "onsite",
    capacity: "",
    sessionCount: "1",
    startsAt: "",
    endsAt: "",
  };
  const [draft, setDraft] = useState(empty);
  const [created, setCreated] = useState(false);
  return (
    <ClassDirectoryPage
      title="Class directory"
      subtitle="Credit and noncredit classes across your programs."
      summary="2 authorized Classes"
      table={{
        label: "Class directory",
        caption: "Classes in your program deployments.",
        rows: records.slice(0, 2).map((row, index) => ({
          ...row,
          policy: index ? "Noncredit" : "Credit eligible",
          deploymentHref: "#deployments/" + row.id,
          messagesHref: "#messages?classId=" + row.id,
        })),
      }}
      create={{
        draft,
        onDraftChange: setDraft,
        command: created ? { kind: "accepted", detail: "Class created." } : { kind: "idle" },
        onSubmit: () => setCreated(true),
        deploymentOptions: [{ value: "d1", label: "Central Learning Center · Winter" }],
        deliveryOptions: [
          { value: "onsite", label: "On-site" },
          { value: "facilitated", label: "Facilitated" },
        ],
        nextActions: created
          ? [
              { label: "Open the new class", href: "#classes/new" },
              { label: "Enroll learners", href: "#enrollments?classId=new" },
            ]
          : undefined,
      }}
    />
  );
}

/** Policy, deployment and messages links, and the class creation form with its next steps. */
export const Creation: Story = {
  render: () => <CreationExample />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { name: "Class directory", level: 1 })).toBeVisible();
    await expect(c.getByRole("columnheader", { name: "Policy" })).toBeVisible();
    await expect(c.getByRole("link", { name: "Messages for AI & Digital Skills" })).toBeVisible();
    await userEvent.selectOptions(c.getByRole("combobox", { name: /Program offering/ }), "d1");
    await userEvent.type(c.getByRole("textbox", { name: /Class title/ }), "Spring robotics");
    await userEvent.click(c.getByRole("button", { name: "Create class" }));
    await expect(c.getByText("Class created.")).toBeVisible();
    await expect(c.getByRole("link", { name: "Open the new class" })).toBeVisible();
  },
};
