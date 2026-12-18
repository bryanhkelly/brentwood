import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  Drawer,
  EmptyState,
  Field,
  Select,
  DeploymentDirectoryPage,
  type DeploymentDirectoryRow,
  type DirectorySort,
} from "../index";
import { useStoryCommand } from "./fixtures/administration-command";

const meta = {
  title: "07 Product pages/Administration/Deployments",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const records: DeploymentDirectoryRow[] = [
  {
    id: "1",
    name: "Winter digital skills",
    detail: "Central Learning Center",
    offering: "Digital skills · v2",
    operation: "Central operation",
    classes: "3",
    status: { label: "Active", tone: "success" },
    openAllowed: true,
  },
  {
    id: "2",
    name: "Spring career exploration",
    detail: "North Learning Center",
    offering: "Career exploration · v1",
    operation: "North operation",
    classes: "1",
    status: { label: "Draft", tone: "info" },
    openAllowed: true,
  },
  {
    id: "3",
    name: "Community AI workshop",
    detail: "West Learning Center",
    offering: "Introduction to AI · v1",
    operation: "West operation",
    classes: "2",
    status: { label: "Closed", tone: "neutral" },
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
    <DeploymentDirectoryPage
      subtitle="Manage approved local deployments of published offerings."
      query={query}
      onQueryChange={(value) => {
        setQuery(value);
        setSelected(new Set());
      }}
      searchLabel="Search deployments"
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
            <option>Draft</option>
            <option>Closed</option>
          </Select>
        </Field>
      }
      onOpen={setOpen}
      table={{
        label: "Deployments",
        caption: rows.length + " matching records",
        rows,
        sort,
        onSort: setSort,
        state:
          state === "loading"
            ? { kind: "loading", message: "Loading deployments…", skeleton: "table" }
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
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Deployments");
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search deployments" }), "Winter digital skills");
    await expect(canvas.getByRole("button", { name: /^Winter digital skills$/ })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /^Spring career exploration$/ })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Actions for Winter digital skills" }));
    await userEvent.click(canvas.getByRole("menuitem", { name: "View details" }));
    await expect(canvas.getByRole("dialog", { name: "Winter digital skills" })).toBeVisible();
  },
};
export const VisualReview: Story = { render: () => <Example /> };
export const Empty: Story = { render: () => <Example state="empty" /> };
export const Loading: Story = { render: () => <Example state="loading" /> };
export const Error: Story = { render: () => <Example state="error" /> };

function DeployExample({ operationSelected = true }: { operationSelected?: boolean }) {
  const deploy = useStoryCommand(
    { offeringVersionId: "", authorizationId: "", name: "", startsAt: "", endsAt: "" },
    {
      required: ["offeringVersionId", "name", "startsAt", "endsAt"],
      accepted: (draft) => `${draft.name} deployed.`,
      refuse: (draft) =>
        draft.endsAt <= draft.startsAt ? "Changes were not saved. End time must follow start time." : undefined,
    },
  );
  return (
    <DeploymentDirectoryPage
      title="Institutional deployments"
      subtitle="Local operating authority is a separate fact from publication, qualification, entitlement, or site discovery."
      recordHref={(id) => "#deployment-" + id}
      table={{
        label: "Deployment directory",
        caption: "Offerings deployed for the current institutional operation.",
        rows: records.map((row) => ({
          ...row,
          classesHref: "#classes?deployment=" + row.id,
          classes: "Open directory",
        })),
        state: { kind: "ready" },
      }}
      paging={{ onNextPage: () => undefined, previousLabel: "First page", nextLabel: "Next page" }}
      deploy={{
        ...deploy,
        offerings: { kind: "ready" },
        offeringOptions: [{ value: "ov-1", label: "Digital Skills (revision 2)" }],
        operationSelected,
        offeringPaging: { onNextPage: () => undefined },
      }}
    />
  );
}

/** A title from the host, linked classes, cursor pages and the deploy command with its outcomes. */
export const DeployOffering: Story = {
  render: () => <DeployExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Institutional deployments" })).toBeVisible();
    await expect(canvas.getAllByRole("link", { name: "Open directory" }).length).toBeGreaterThan(0);
    await expect(canvas.getByRole("button", { name: "First offerings page" })).toBeDisabled();
    const form = canvas.getByRole("form", { name: "Deploy an offering" });
    await userEvent.selectOptions(within(form).getByLabelText(/^Published offering version/), "ov-1");
    await userEvent.type(within(form).getByLabelText(/^Deployment name/), "Spring cohort");
    await userEvent.type(within(form).getByLabelText(/^Starts at/), "2027-02-01T09:00");
    await userEvent.type(within(form).getByLabelText(/^Ends at/), "2027-01-01T09:00");
    await userEvent.click(within(form).getByRole("button", { name: "Deploy offering" }));
    await expect(within(form).getByText(/End time must follow start time/)).toBeVisible();
    await userEvent.clear(within(form).getByLabelText(/^Ends at/));
    await userEvent.type(within(form).getByLabelText(/^Ends at/), "2027-06-01T09:00");
    await userEvent.click(within(form).getByRole("button", { name: "Deploy offering" }));
    await expect(within(form).getByText("Spring cohort deployed.")).toBeVisible();
  },
};

export const DeployWithoutOperation: Story = { render: () => <DeployExample operationSelected={false} /> };
