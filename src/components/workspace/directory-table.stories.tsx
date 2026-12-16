import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "../ui/button";
import { LayoutGrid, List } from "lucide-react";
import { DirectoryPage, DirectoryTable, type DirectorySort } from "./directory-table";
import { FilterBar } from "./filter-bar";
import { Field } from "../ui/field";
import { Select } from "../ui/select";
import { EmptyState } from "./empty-state";
import { StatusBadge } from "./workspace-panel";
import { CreateAction } from "./create-action";
import { PreviousNextNavigation } from "./page-navigation";

const meta = {
  id: "foundations-directory-table",
  title: "04 Composites/Directory table",
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const fixtures = [
  { id: "a", name: "Alexandra Morgan — North Valley Community School", students: 12 },
  { id: "b", name: "Jordan Lee", students: 24 },
  { id: "c", name: "Morgan Avery", students: 18 },
];
function Example({
  loading = false,
  error = "",
  empty = false,
}: {
  loading?: boolean;
  error?: string;
  empty?: boolean;
}) {
  const [sort, setSort] = useState<DirectorySort>({ column: "name", direction: "ascending" });
  const [page, setPage] = useState(0);
  const [failed, setFailed] = useState(Boolean(error));
  const rows = [...fixtures]
    .sort((a, b) => {
      const result = sort.column === "name" ? a.name.localeCompare(b.name) : a.students - b.students;
      return sort.direction === "ascending" ? result : -result;
    })
    .slice(page * 2, page * 2 + 2);
  return (
    <div className="min-w-0 bg-background p-6 text-foreground">
      <DirectoryTable
        label="Teacher directory"
        caption="Isolated example records. Use the scroll area on narrow screens."
        rows={empty ? [] : rows}
        rowKey={(row) => row.id}
        sort={sort}
        onSort={(next) => {
          setSort(next);
          setPage(0);
        }}
        state={
          loading
            ? { kind: "loading", message: "Loading directory...", skeleton: "table" }
            : failed
              ? { kind: "error", message: error }
              : { kind: "ready" }
        }
        onRetry={() => setFailed(false)}
        columns={[
          { id: "name", title: "Teacher", sortable: true, render: (row) => row.name },
          { id: "students", title: "Students", sortable: true, render: (row) => row.students },
        ]}
        pagination={
          <PreviousNextNavigation
            label="Directory pages"
            showUnavailable
            previous={
              page > 0 && (
                <Button variant="outline" onClick={() => setPage(page - 1)}>
                  Previous page
                </Button>
              )
            }
            next={
              page < 1 && (
                <Button variant="outline" onClick={() => setPage(page + 1)}>
                  Next page
                </Button>
              )
            }
          >
            <span>Page {page + 1} of 2</span>
          </PreviousNextNavigation>
        }
      />
    </div>
  );
}
export const SortingAndPaging: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("columnheader", { name: "Teacher" })).toHaveAttribute("aria-sort", "ascending");
    await expect(canvas.getByRole("columnheader", { name: "Students" })).not.toHaveAttribute("aria-sort");
    await userEvent.click(canvas.getByRole("button", { name: "Students" }));
    await expect(canvas.getByRole("columnheader", { name: "Students" })).toHaveAttribute("aria-sort", "ascending");
    await expect(canvas.getByRole("columnheader", { name: "Teacher" })).not.toHaveAttribute("aria-sort");
    await expect(canvasElement.querySelectorAll("[aria-sort]")).toHaveLength(1);
    await userEvent.click(canvas.getByRole("button", { name: "Students" }));
    await expect(canvas.getByRole("columnheader", { name: "Students" })).toHaveAttribute("aria-sort", "descending");
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(canvas.getByText("Page 2 of 2")).toBeVisible();
    await expect(canvas.getByText("Next page")).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Previous page" }));
    await expect(canvas.getByText("Page 1 of 2")).toBeVisible();
  },
};
export const Loading: Story = { render: () => <Example loading /> };
export const Empty: Story = { render: () => <Example empty /> };
export const ErrorWithRetry: Story = {
  render: () => <Example error="Directory unavailable. Retry loading authorized records." />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("table")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Retry" }));
    await expect(canvas.getByRole("table")).toBeVisible();
  },
};

function PageExample() {
  const [query, setQuery] = useState("");
  const [view, setView] = useState("table");
  const [filter, setFilter] = useState("all");
  const rows = fixtures.filter(
    (row) => row.name.toLowerCase().includes(query.toLowerCase()) && (filter === "all" || row.students >= 20),
  );
  const empty = (
    <EmptyState
      kind="matches"
      actions={
        <Button
          variant="outline"
          onClick={() => {
            setQuery("");
            setFilter("all");
          }}
        >
          Clear filters
        </Button>
      }
    />
  );
  return (
    <DirectoryPage
      title="Teacher directory"
      query={query}
      onQueryChange={setQuery}
      actions={
        <CreateAction>
          <a href="#invite">Invite teacher</a>
        </CreateAction>
      }
      filters={
        <Field label="Roster size">
          <Select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">All rosters</option>
            <option value="large">20 or more students</option>
          </Select>
        </Field>
      }
      view={view}
      onViewChange={setView}
      views={[
        { value: "table", label: "Table view", icon: <List /> },
        { value: "grid", label: "Grid view", icon: <LayoutGrid /> },
      ]}
    >
      {view === "table" ? (
        <DirectoryTable
          label="Teachers"
          caption="Isolated example records."
          rows={rows}
          rowKey={(row) => row.id}
          empty={empty}
          columns={[
            { id: "name", title: "Teacher", render: (row) => row.name },
            { id: "students", title: "Students", render: (row) => row.students },
          ]}
        />
      ) : rows.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {rows.map((row) => (
            <article key={row.id} className="min-w-0 border p-4">
              <h2>{row.name}</h2>
              <p>{row.students} students</p>
            </article>
          ))}
        </div>
      ) : (
        empty
      )}
    </DirectoryPage>
  );
}
export const DirectoryComposition: Story = { render: () => <PageExample /> };
export const NoRecords: Story = {
  render: () => <EmptyState kind="records" actions={<Button variant="outline">Create first record</Button>} />,
};
export const NoMatches: Story = {
  render: () => <EmptyState kind="matches" actions={<Button variant="outline">Clear filters</Button>} />,
};

function FilterBarExample() {
  const [query, setQuery] = useState("");
  const [view, setView] = useState("list");
  return (
    <div className="bg-background p-6">
      <FilterBar
        label="Class roster"
        query={query}
        onQueryChange={setQuery}
        searchLabel="Search participants"
        searchPlaceholder="Name or email"
        view={view}
        onViewChange={setView}
        views={[
          { value: "list", label: "List view", icon: <List /> },
          { value: "grid", label: "Grid view", icon: <LayoutGrid /> },
        ]}
      />
      <output aria-live="polite">
        {query || "No query"} / {view}
      </output>
    </div>
  );
}
export const ReusableFilterBar: Story = {
  render: () => <FilterBarExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search participants" }), "Jordan");
    await expect(canvas.getByText("Jordan / list")).toBeVisible();
    // Exclusive view choice: native radios with icon cells, labels as accessible names.
    const views = canvas.getByRole("group", { name: "Directory view" });
    const grid = within(views).getByRole("radio", { name: "Grid view" });
    await expect(within(views).getByRole("radio", { name: "List view" })).toBeChecked();
    await expect(canvas.queryByRole("button", { name: "Grid view" })).not.toBeInTheDocument();
    const cell = within(views).getByTitle("Grid view");
    const probe = document.createElement("span");
    probe.style.width = "var(--control-height-comfortable)";
    views.append(probe);
    try {
      const expected = parseFloat(getComputedStyle(probe).width);
      const box = cell.getBoundingClientRect();
      await expect(Math.round(box.width)).toBe(Math.round(expected));
      await expect(Math.round(box.height)).toBe(Math.round(expected));
    } finally {
      probe.remove();
    }
    await userEvent.click(cell);
    await expect(grid).toBeChecked();
    await expect(canvas.getByText("Jordan / grid")).toBeVisible();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByText("Jordan / list")).toBeVisible();
  },
};

/** Selection remains stable until a caller-owned bulk command completes. */
function BulkSelectionExample() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["a"]));
  const [pending, setPending] = useState(false);
  return (
    <>
      <DirectoryTable
        label="Teachers"
        caption="Example teachers"
        rows={fixtures}
        rowKey={(row) => row.id}
        rowLabel={(row) => row.name}
        selectedKeys={selected}
        onSelectionChange={setSelected}
        bulkPending={pending}
        columns={[{ id: "name", title: "Teacher", render: (row) => row.name }]}
        bulkActions={[{ id: "update", label: "Update selected", onClick: () => setPending(true) }]}
      />
      {pending && <Button onClick={() => setPending(false)}>Complete example update</Button>}
    </>
  );
}
/** A comparison table keeps its columns in a narrow container and scrolls. Status words stay intact. */
export const NarrowReadableColumns: Story = {
  render: () => (
    <div className="w-80 max-w-full bg-background p-4 text-foreground">
      <DirectoryTable
        narrow="scroll"
        label="People"
        caption="Narrow example"
        rows={[{ id: "p", name: "Jordan Lee", status: "Active" }]}
        rowKey={(row) => row.id}
        columns={[
          { id: "name", title: "Name", render: (row) => row.name },
          { id: "status", title: "Status", render: (row) => <StatusBadge tone="success">{row.status}</StatusBadge> },
        ]}
        rowActions={[{ id: "edit", label: "Edit Jordan Lee", allowed: () => true, onClick: () => undefined }]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "People scroll area" });
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
    await expect(region).toHaveAttribute("data-overflow-x", "end");
    const status = canvas.getByText("Active");
    const range = status.ownerDocument.createRange();
    range.selectNodeContents(status);
    await expect([...range.getClientRects()]).toHaveLength(1);
    const action = canvas.getByRole("button", { name: "Edit Jordan Lee" });
    const actionRange = action.ownerDocument.createRange();
    actionRange.selectNodeContents(action);
    await expect([...actionRange.getClientRects()]).toHaveLength(1);
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth + 1);
  },
};

export const PendingBulkSelection: Story = {
  render: () => <BulkSelectionExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = canvas.getByRole("checkbox", { name: "Select all on this page" });
    const jordan = canvas.getByRole("checkbox", { name: "Select Jordan Lee" });
    await expect(page).toBePartiallyChecked();
    const update = canvas.getByRole("button", { name: "Update selected" });
    const clear = canvas.getByRole("button", { name: "Clear selection" });
    const group = update.closest("[data-bulk-actions]")!;
    await expect(group).toHaveAttribute("data-justify", "end");
    await expect(clear.parentElement).toBe(group);
    await expect(group.lastElementChild).toBe(update);
    const edge = group.getBoundingClientRect();
    const action = update.getBoundingClientRect();
    const rtl = getComputedStyle(group).direction === "rtl";
    await expect(Math.abs(rtl ? action.left - edge.left : action.right - edge.right)).toBeLessThan(2);
    await userEvent.click(update);
    for (const control of [page, jordan, update, clear]) await expect(control).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Complete example update" }));
    await expect(jordan).toBeEnabled();
    await userEvent.click(jordan);
    await expect(jordan).toBeChecked();
    await expect(canvas.getByText("2 records selected")).toBeVisible();
  },
};

/** Menu actions use the same explicit row authorization as inline actions. */
export const PermissionGatedRowMenu: Story = {
  render: () => (
    <DirectoryTable
      label="People"
      caption="Authorized row commands"
      rows={fixtures}
      rowKey={(row) => row.id}
      columns={[{ id: "name", title: "Name", render: (row) => row.name }]}
      rowActionsPresentation="menu"
      rowLabel={(row) => row.name}
      rowActions={[
        { id: "view", label: "View profile", allowed: (row) => row.id !== "c", onClick: () => undefined },
        {
          id: "edit",
          label: "Edit details",
          allowed: (row) => row.id === "b",
          disabled: () => true,
          onClick: () => undefined,
        },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Actions for Morgan Avery" })).not.toBeInTheDocument();
    const trigger = canvas.getByRole("button", { name: "Actions for Jordan Lee" });
    await userEvent.click(trigger);
    await expect(canvas.getByRole("menuitem", { name: "View profile" })).toBeVisible();
    await expect(canvas.getByRole("menuitem", { name: "Edit details" })).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveFocus();
  },
};

function AdvancedDirectory() {
  const [sortOrder, setSortOrder] = useState<readonly DirectorySort[]>([]);
  return (
    <DirectoryTable
      label="Configured directory"
      caption="Ordered sort and controlled column presentation"
      rows={fixtures}
      rowKey={(row) => row.id}
      columns={[
        { id: "name", title: "Teacher", sortable: true, render: (row) => row.name },
        { id: "students", title: "Students", sortable: true, render: (row) => row.students },
      ]}
      visibleColumns={["students", "name"]}
      columnWidths={{ name: "wide" }}
      sortOrder={sortOrder}
      onSortOrderChange={setSortOrder}
    />
  );
}
export const AdvancedConfiguration: Story = {
  render: () => <AdvancedDirectory />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Students" }));
    await userEvent.click(canvas.getByRole("button", { name: "Multi-column sort" }));
    await userEvent.click(canvas.getByRole("button", { name: "Teacher" }));
    await expect(canvas.getByRole("button", { name: /Students.*1/ })).toBeVisible();
    await expect(canvas.getByRole("button", { name: /Teacher.*2/ })).toBeVisible();
    await expect(canvas.getByRole("columnheader", { name: /Students.*1/ })).toHaveAttribute("aria-sort", "ascending");
    await expect(canvas.getByRole("columnheader", { name: /Teacher.*2/ })).not.toHaveAttribute("aria-sort");
  },
};
