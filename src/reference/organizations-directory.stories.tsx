import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  Drawer,
  EmptyState,
  Field,
  Select,
  OrganizationDirectoryPage,
  type OrganizationDirectoryRow,
  type DirectorySort,
  type PageCommandState,
} from "../index";

const meta = {
  title: "07 Product pages/Administration/Organizations",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const records: OrganizationDirectoryRow[] = [
  {
    id: "1",
    name: "Central Community Learning",
    detail: "Community network",
    legalName: "Central Community Learning Association",
    status: { label: "Active", tone: "success" },
    openAllowed: true,
  },
  {
    id: "2",
    name: "North Learning Center",
    detail: "Independent operator",
    legalName: "North Learning Center",
    status: { label: "Active", tone: "info" },
    openAllowed: true,
  },
  {
    id: "3",
    name: "West Community Education",
    detail: "Education partner",
    legalName: "West Community Education",
    status: { label: "Inactive", tone: "neutral" },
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
    <OrganizationDirectoryPage
      subtitle="Find and open organizations you are authorized to manage."
      query={query}
      onQueryChange={(value) => {
        setQuery(value);
        setSelected(new Set());
      }}
      searchLabel="Search organizations"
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
            <option>Active</option>
            <option>Inactive</option>
          </Select>
        </Field>
      }
      onOpen={setOpen}
      table={{
        label: "Organizations",
        caption: rows.length + " matching records",
        rows,
        sort,
        onSort: setSort,
        state:
          state === "loading"
            ? { kind: "loading", message: "Loading organizations…", skeleton: "table" }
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
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Organizations");
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search organizations" }), "Central Community Learning");
    await expect(canvas.getByRole("button", { name: /^Central Community Learning$/ })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /^North Learning Center$/ })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Actions for Central Community Learning" }));
    await userEvent.click(canvas.getByRole("menuitem", { name: "View details" }));
    await expect(canvas.getByRole("dialog", { name: "Central Community Learning" })).toBeVisible();
  },
};
export const VisualReview: Story = { render: () => <Example /> };
export const Empty: Story = { render: () => <Example state="empty" /> };
export const Loading: Story = { render: () => <Example state="loading" /> };
export const Error: Story = { render: () => <Example state="error" /> };

function CreationExample() {
  const [rows, setRows] = useState<OrganizationDirectoryRow[]>(
    records.map((row) => ({ ...row, reference: "ref-" + row.id, status: { label: "active", tone: "neutral" } })),
  );
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ name: "", legalName: "" });
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  return (
    <OrganizationDirectoryPage
      subtitle="Authorized organizations for the current workspace."
      detailColumns={["reference"]}
      recordHref={(id) => "#organization-" + id}
      table={{
        label: "Organizations",
        caption: "Authorized organization records in deterministic order.",
        rows,
        state: { kind: "ready" },
        empty: <EmptyState title="No organizations found" kind="records" />,
      }}
      paging={{ onNextPage: () => undefined }}
      create={{
        open,
        onOpenChange: (next) => {
          setOpen(next);
          if (next) setCommand({ kind: "idle" });
        },
        draft,
        onDraftChange: setDraft,
        command,
        onSubmit: () => {
          if (rows.some((row) => row.name === draft.name.trim())) {
            setCommand({ kind: "failed", detail: "An organization with this name already exists." });
            return;
          }
          setRows([...rows, { id: "4", name: draft.name.trim(), reference: "ref-4", openAllowed: true }]);
          setCommand({ kind: "accepted", detail: `${draft.name.trim()} was created.` });
          setDraft({ name: "", legalName: "" });
          setOpen(false);
        },
      }}
    />
  );
}

/** No search, a reference column, cursor pages and the create command with its outcomes. */
export const CreateOrganization: Story = {
  render: () => <CreationExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await expect(canvas.queryByRole("searchbox")).not.toBeInTheDocument();
    await expect(canvas.getByRole("columnheader", { name: "Reference" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Previous" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Create organization" }));
    const dialog = body.getByRole("dialog", { name: "Create organization" });
    await userEvent.type(within(dialog).getByLabelText(/^Name/), "North Learning Center");
    await userEvent.click(within(dialog).getByRole("button", { name: "Create organization" }));
    await expect(within(dialog).getByText("An organization with this name already exists.")).toBeVisible();
    await userEvent.clear(within(dialog).getByLabelText(/^Name/));
    await userEvent.type(within(dialog).getByLabelText(/^Name/), "South Learning Center");
    await userEvent.click(within(dialog).getByRole("button", { name: "Create organization" }));
    await expect(canvas.getByText("South Learning Center was created.")).toBeVisible();
  },
};

/** The workspace may not administer organizations. */
export const Restricted: Story = {
  render: () => (
    <OrganizationDirectoryPage
      table={{
        label: "Organizations",
        caption: "Authorized organization records in deterministic order.",
        rows: [],
        state: {
          kind: "restricted",
          message: "Your current workspace does not authorize organization administration.",
        },
      }}
    />
  ),
};
