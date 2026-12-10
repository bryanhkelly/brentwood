import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  Drawer,
  PeopleDirectoryPage,
  type PeopleDirectoryRow,
  EmptyState,
  Field,
  Input,
  Select,
  Notice,
  type DirectorySort,
} from "../index";

type Person = { id: string; name: string; team: string; status: "Active" | "Inactive" };
const sample: Person[] = [
  { id: "P-101", name: "Alex Morgan", team: "Instructor", status: "Active" },
  { id: "P-102", name: "Jordan Lee", team: "Site administrator", status: "Active" },
  { id: "P-103", name: "Sam Rivera", team: "Instructor", status: "Inactive" },
  { id: "P-104", name: "Taylor Brooks", team: "Registrar", status: "Active" },
];

function CollectionWorkspace() {
  const [records, setRecords] = useState(sample);
  const [query, setQuery] = useState("");
  const [team, setTeam] = useState("");
  const [status, setStatus] = useState("");
  const [profile, setProfile] = useState<PeopleDirectoryRow | null>(null);
  const [sort, setSort] = useState<DirectorySort>({ column: "name", direction: "ascending" });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [draft, setDraft] = useState<Person | null>(null);
  const [message, setMessage] = useState("");
  const rows: PeopleDirectoryRow[] = records
    .filter(
      (r) =>
        (!team || r.team === team) &&
        (!status || r.status === status) &&
        (r.name + " " + r.name.toLowerCase().replaceAll(" ", ".") + "@example.org")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => {
      const key = sort.column === "role" ? "team" : "name";
      return a[key].localeCompare(b[key]) * (sort.direction === "ascending" ? 1 : -1);
    })
    .map<PeopleDirectoryRow>((person) => ({
      id: person.id,
      name: person.name,
      secondary: person.name.toLowerCase().replaceAll(" ", ".") + "@example.org",
      role: person.team,
      scope: "Central Learning Center",
      status: { label: person.status, tone: person.status === "Active" ? "success" : "neutral" },
    }));
  return (
    <PeopleDirectoryPage
      width="wide"
      title="People directory"
      eyebrow="Administration"
      subtitle="Manage people across your organization."
      actions={
        <Button onClick={() => setDraft({ id: "", name: "", team: "Instructor", status: "Active" })}>Add person</Button>
      }
      query={query}
      onQueryChange={(q) => {
        setQuery(q);
        setSelected(new Set());
      }}
      searchLabel="Search people"
      searchPlaceholder="Name or email"
      filters={
        <>
          <Field label="Role">
            <Select
              value={team}
              onChange={(e) => {
                setTeam(e.target.value);
                setSelected(new Set());
              }}
            >
              <option value="">All roles</option>
              <option>Instructor</option>
              <option>Site administrator</option>
              <option>Registrar</option>
            </Select>
          </Field>
          <Field label="Status">
            <Select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setSelected(new Set());
              }}
            >
              <option value="">All statuses</option>
              <option>Active</option>
              <option>Inactive</option>
            </Select>
          </Field>
        </>
      }
      table={{
        label: "People",
        caption: rows.length + " matching people",
        rows,
        sort,
        onSort: setSort,
        selectedKeys: selected,
        onSelectionChange: setSelected,
        rowActions: [
          { id: "view", label: "View profile", allowed: () => true, onClick: setProfile },
          {
            id: "edit",
            label: "Edit details",
            allowed: () => true,
            onClick: (row) => {
              const person = records.find((item) => item.id === row.id);
              if (person) setDraft({ ...person });
            },
          },
        ],
        bulkActions: [
          {
            id: "activate",
            label: "Mark active",
            onClick: (keys) => {
              setRecords((prev) => prev.map((r) => (keys.has(r.id) ? { ...r, status: "Active" } : r)));
              setSelected(new Set());
              setMessage("Selected people marked active.");
            },
          },
        ],
        empty: (
          <EmptyState
            kind="matches"
            title="No matching people"
            actions={
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setTeam("");
                  setStatus("");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ),
      }}
      overlays={
        <>
          {message && (
            <Notice tone="success" onDismiss={() => setMessage("")}>
              {message}
            </Notice>
          )}
          <Drawer title="Person profile" open={profile !== null} onClose={() => setProfile(null)}>
            {profile && (
              <div className="space-y-3">
                <p className="font-semibold">{profile.name}</p>
                <p>{profile.secondary}</p>
                <p>{profile.role}</p>
                <p>{profile.scope}</p>
                <p>{profile.status?.label}</p>
              </div>
            )}
          </Drawer>
          <Drawer title={draft?.id ? "Edit person" : "Add person"} open={draft !== null} onClose={() => setDraft(null)}>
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
                <Field label="Role">
                  <Select value={draft.team} onChange={(e) => setDraft({ ...draft, team: e.target.value })}>
                    <option>Instructor</option>
                    <option>Site administrator</option>
                    <option>Registrar</option>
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
          </Drawer>
        </>
      }
    />
  );
}
const meta = {
  id: "09-reference-experiences-administrative-collection",
  title: "07 Product pages/Administration/People",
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
    await expect(canvas.getByText("Jordan Lee", { exact: true })).toBeVisible();
    await expect(canvas.queryByText("Alex Morgan", { exact: true })).not.toBeInTheDocument();
    await userEvent.clear(canvas.getByRole("searchbox", { name: "Search people" }));
    const menu = canvas.getByRole("button", { name: "Actions for Jordan Lee" });
    await userEvent.click(menu);
    await userEvent.keyboard("{Escape}");
    await expect(menu).toHaveFocus();
    await userEvent.click(menu);
    await userEvent.click(canvas.getByRole("menuitem", { name: "Edit details" }));
    const dialog = within(canvas.getByRole("dialog", { name: "Edit person" }));
    const name = dialog.getByRole("textbox", { name: /Full name/ });
    await userEvent.clear(name);
    await userEvent.type(name, "Jordan Morgan");
    await userEvent.click(dialog.getByRole("button", { name: "Save changes" }));
    await expect(canvas.getByText("Jordan Morgan", { exact: true })).toBeVisible();
  },
};

/** Browse-only directories may offer cards; the switch is one exclusive view choice. */
export const BrowseCardView: Story = {
  render: () => (
    <PeopleDirectoryPage
      title="People directory"
      query=""
      onQueryChange={() => undefined}
      searchLabel="Search people"
      enableCardView
      table={{
        label: "People",
        caption: sample.length + " people",
        rows: sample.map((person) => ({
          id: person.id,
          name: person.name,
          role: person.team,
          scope: "Central Learning Center",
        })),
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const view = canvas.getByRole("group", { name: "People view" });
    const list = within(view).getByRole("radio", { name: "List view" });
    const cards = within(view).getByRole("radio", { name: "Card view" });
    await expect(list).toBeChecked();
    await expect(canvas.getByRole("table", { name: "People" })).toBeVisible();
    await userEvent.click(within(view).getByText("Card view"));
    await expect(cards).toBeChecked();
    await expect(canvas.queryByRole("table", { name: "People" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("heading", { level: 2, name: "Alex Morgan" })).toBeVisible();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(list).toBeChecked();
    await expect(canvas.getByRole("table", { name: "People" })).toBeVisible();
  },
};

/** The same reference, without scripted mutations during visual review. */
export const VisualReview: Story = { render: () => <CollectionWorkspace /> };
