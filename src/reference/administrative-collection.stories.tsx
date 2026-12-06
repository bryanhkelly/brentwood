import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  ContextTray,
  PageFrame,
  PageHeader,
  FilterBar,
  DirectoryTable,
  EmptyState,
  Field,
  Input,
  Select,
  StatusBadge,
  WorkspaceNotice,
  type DirectorySort,
} from "../index";

type Person = { id: string; name: string; team: string; status: "Active" | "Inactive" };
const sample: Person[] = [
  { id: "P-101", name: "Alex Morgan", team: "Instruction", status: "Active" },
  { id: "P-102", name: "Jordan Lee", team: "Operations", status: "Active" },
  { id: "P-103", name: "Sam Rivera", team: "Instruction", status: "Inactive" },
  { id: "P-104", name: "Taylor Brooks", team: "Support", status: "Active" },
];

function CollectionWorkspace() {
  const [records, setRecords] = useState(sample);
  const [query, setQuery] = useState("");
  const [team, setTeam] = useState("");
  const [sort, setSort] = useState<DirectorySort>({ column: "name", direction: "ascending" });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [draft, setDraft] = useState<Person | null>(null);
  const [message, setMessage] = useState("");
  const rows = records
    .filter((r) => (!team || r.team === team) && r.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => {
      const key = sort.column === "team" ? "team" : "name";
      return a[key].localeCompare(b[key]) * (sort.direction === "ascending" ? 1 : -1);
    });
  return (
    <PageFrame width="wide" aria-labelledby="people-title">
      <PageHeader
        titleId="people-title"
        title="People directory"
        eyebrow="Administration"
        subtitle="Manage people across your organization."
        actions={
          <Button onClick={() => setDraft({ id: "", name: "", team: "Instruction", status: "Active" })}>
            Add person
          </Button>
        }
      />
      <FilterBar
        label="People directory"
        query={query}
        onQueryChange={(q) => {
          setQuery(q);
          setSelected(new Set());
        }}
        searchLabel="Search people"
        filters={
          <Field label="Team">
            <Select
              value={team}
              onChange={(e) => {
                setTeam(e.target.value);
                setSelected(new Set());
              }}
            >
              <option value="">All teams</option>
              <option>Instruction</option>
              <option>Operations</option>
              <option>Support</option>
            </Select>
          </Field>
        }
      />
      {message && (
        <WorkspaceNotice tone="success" onDismiss={() => setMessage("")}>
          {message}
        </WorkspaceNotice>
      )}
      <DirectoryTable
        label="People"
        caption={rows.length + " matching people"}
        rows={rows}
        rowKey={(r) => r.id}
        sort={sort}
        onSort={setSort}
        selectedKeys={selected}
        onSelectionChange={setSelected}
        columns={[
          { id: "name", title: "Name", sortable: true, render: (r) => r.name },
          { id: "team", title: "Team", sortable: true, render: (r) => r.team },
          {
            id: "status",
            title: "Status",
            render: (r) => <StatusBadge tone={r.status === "Active" ? "success" : "neutral"}>{r.status}</StatusBadge>,
          },
        ]}
        rowActions={[
          { id: "edit", label: (r) => "Edit " + r.name, allowed: () => true, onClick: (r) => setDraft({ ...r }) },
        ]}
        bulkActions={[
          {
            id: "activate",
            label: "Mark active",
            onClick: (keys) => {
              setRecords((prev) => prev.map((r) => (keys.has(r.id) ? { ...r, status: "Active" } : r)));
              setSelected(new Set());
              setMessage("Selected people marked active.");
            },
          },
        ]}
        empty={
          <EmptyState
            kind="matches"
            title="No matching people"
            actions={
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setTeam("");
                }}
              >
                Clear filters
              </Button>
            }
          />
        }
      />
      <ContextTray
        title={draft?.id ? "Edit person" : "Add person"}
        open={draft !== null}
        onClose={() => setDraft(null)}
      >
        {draft && (
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              const name = draft.name.trim();
              if (!name) return;
              const item = { ...draft, name, id: draft.id || "P-" + crypto.randomUUID() };
              setRecords((prev) => (draft.id ? prev.map((r) => (r.id === draft.id ? item : r)) : [...prev, item]));
              setDraft(null);
              setMessage("Person saved.");
            }}
          >
            <Field label="Full name" required>
              <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </Field>
            <Field label="Team">
              <Select value={draft.team} onChange={(e) => setDraft({ ...draft, team: e.target.value })}>
                <option>Instruction</option>
                <option>Operations</option>
                <option>Support</option>
              </Select>
            </Field>
            <Field label="Status">
              <Select
                value={draft.status}
                onChange={(e) => setDraft({ ...draft, status: e.target.value as Person["status"] })}
              >
                <option>Active</option>
                <option>Inactive</option>
              </Select>
            </Field>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => setDraft(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!draft.name.trim()}>
                Save changes
              </Button>
            </div>
          </form>
        )}
      </ContextTray>
    </PageFrame>
  );
}
const meta = {
  id: "09-reference-experiences-administrative-collection",
  title: "07 Reference experiences/Administrative collection",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {
  render: () => <CollectionWorkspace />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("main")).toHaveLength(1);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("People directory");
    await expect(canvas.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search people" }), "Jordan");
    await expect(canvas.getByRole("cell", { name: "Jordan Lee" })).toBeVisible();
    await expect(canvas.queryByRole("cell", { name: "Alex Morgan" })).not.toBeInTheDocument();
    await userEvent.clear(canvas.getByRole("searchbox", { name: "Search people" }));
    await userEvent.click(canvas.getByRole("button", { name: "Edit Jordan Lee" }));
    const dialog = within(canvas.getByRole("dialog", { name: "Edit person" }));
    const name = dialog.getByRole("textbox", { name: /Full name/ });
    await userEvent.clear(name);
    await userEvent.type(name, "Jordan Morgan");
    await userEvent.click(dialog.getByRole("button", { name: "Save changes" }));
    await expect(canvas.getByRole("cell", { name: "Jordan Morgan" })).toBeVisible();
  },
};

/** The same reference, without scripted mutations during visual review. */
export const VisualReview: Story = { render: () => <CollectionWorkspace /> };
