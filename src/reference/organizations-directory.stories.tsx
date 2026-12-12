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
