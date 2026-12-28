import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Pagination } from "../ui/pagination";
import { ProductIcon } from "../ui/product-icon";
import { Select } from "../ui/select";
import { Typography } from "../ui/typography";
import { demoPortrait } from "../../reference/fixtures/example-record-images";
import { DirectoryTable, type DirectorySort } from "./directory-table";
import { EntityIdentity, RecordList, RecordRow } from "./record-list";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";

const meta = {
  title: "04 Composites/Record list",
  component: RecordList,
} satisfies Meta<typeof RecordList>;
export default meta;
type Story = StoryObj;

const people = [
  { id: "maya", name: "Maya Thompson", role: "Digital skills instructor", photo: demoPortrait("shcu-maya-thompson") },
  { id: "jordan", name: "Jordan Reed", role: "Career readiness", photo: demoPortrait("cln-jordan-reed") },
  { id: "riley", name: "Riley James", role: "Health and wellness" },
];

function Rows() {
  const [opened, setOpened] = useState("");
  return (
    <div className="grid gap-8 bg-background p-6 text-foreground">
      <RecordList label="Educators" headingLevel="h2">
        {people.map((person) => (
          <RecordRow
            key={person.id}
            title={person.name}
            href={"#" + person.id}
            leading={<Avatar name={person.name} photoSrc={person.photo} />}
            detail={person.role}
          />
        ))}
      </RecordList>
      <RecordList label="Work to review" headingLevel="h2" ordered>
        <RecordRow
          title="Digital skills reflection"
          headingLevel="h3"
          context="Assignment"
          detail="Submitted yesterday"
          leading={<ProductIcon name="assignment" size="emphasis" />}
          status={<StatusBadge tone="attention">Needs review</StatusBadge>}
          actions={
            <Button
              variant="outline"
              size="sm"
              aria-label="Review Digital skills reflection"
              onClick={() => setOpened("reflection")}
            >
              Review
            </Button>
          }
        >
          <Typography as="p">Two of three criteria are scored.</Typography>
        </RecordRow>
        <RecordRow title="Online safety check" headingLevel="h3" onOpen={() => setOpened("safety")} />
      </RecordList>
      <RecordList label="Versions" headingLevel="h2" empty="No versions yet" />
      <output>{opened}</output>
    </div>
  );
}

export const RowAnatomy: Story = {
  render: () => <Rows />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const educators = canvas.getByRole("region", { name: "Educators" });
    await expect(within(educators).getAllByRole("listitem")).toHaveLength(3);
    // One link per record, named by the record; its target covers the whole row.
    const maya = within(educators).getByRole("link", { name: "Maya Thompson" });
    const row = maya.closest("li")!.getBoundingClientRect();
    const hit = document.elementFromPoint(row.left + row.width / 2, row.top + row.height / 2);
    await expect(hit).toBe(maya);

    // Independent commands keep their own target and sit at the trailing edge.
    const review = canvas.getByRole("button", { name: "Review Digital skills reflection" });
    const work = review.closest("li")!;
    const edge = work.getBoundingClientRect();
    const box = review.getBoundingClientRect();
    const rtl = getComputedStyle(work).direction === "rtl";
    await expect(Math.abs(rtl ? box.left - edge.left : edge.right - box.right)).toBeLessThanOrEqual(24);
    await userEvent.click(review);
    await expect(canvas.getByText("reflection")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Online safety check" }));
    await expect(canvas.getByText("safety")).toBeVisible();
    await expect(canvas.getByRole("region", { name: "Versions" })).toHaveTextContent("No versions yet");
  },
};

/** At 320 pixels commands wrap below the text; nothing scrolls sideways. */
export const NarrowRows: Story = {
  render: () => (
    <div className="w-80 max-w-full">
      <Rows />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth + 1);
  },
};

type Participant = {
  id: string;
  name: string;
  email: string;
  photo?: string;
  course: string;
  seats: number;
  section: string;
  status: { label: string; tone: StatusTone };
};
const names = ["Avery Chen", "Blake Ortiz", "Casey Morgan", "Devon Price", "Emery Walsh", "Finley Brooks"];
const roster: Participant[] = Array.from({ length: 48 }, (_, index) => ({
  id: "p" + index,
  name: index < 2 ? people[index]!.name : names[index % names.length] + " " + (index + 1),
  email: "learner" + (index + 1) + "@example.org",
  photo: index < 2 ? people[index]!.photo : undefined,
  course: index % 3 ? "Digital Skills & AI Foundations" : "Wellness 101",
  seats: (index * 7) % 120,
  section: index % 2 ? "A" : "B",
  status: index % 5 ? { label: "Enrolled", tone: "success" } : { label: "Waitlisted", tone: "attention" },
}));

function Roster({ width, narrow }: { width?: string; narrow?: "stack" | "scroll" }) {
  const [sort, setSort] = useState<DirectorySort>({ column: "name", direction: "ascending" });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [sections, setSections] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const ordered = [...roster].sort((a, b) => {
    const result = sort.column === "hours" ? a.seats - b.seats : a.name.localeCompare(b.name);
    return sort.direction === "ascending" ? result : -result;
  });
  return (
    <div style={{ width }} className="max-w-full bg-background p-4 text-foreground">
      <DirectoryTable
        stickyHeader
        narrow={narrow}
        label="Student roster"
        caption="48 authorized participants"
        rows={ordered.slice((page - 1) * 24, page * 24)}
        rowKey={(row) => row.id}
        rowLabel={(row) => row.name}
        sort={sort}
        onSort={setSort}
        selectedKeys={selected}
        onSelectionChange={setSelected}
        bulkActions={[{ id: "message", label: "Message", onClick: () => undefined }]}
        pinnedColumn="name"
        columns={[
          {
            id: "name",
            title: "Participant",
            sortable: true,
            render: (row) => (
              <EntityIdentity
                name={row.name}
                kind="person"
                imageSrc={row.photo}
                detail={row.email}
                href={"#" + row.id}
              />
            ),
          },
          { id: "course", title: "Class", render: (row) => row.course },
          { id: "hours", title: "Hours", align: "end", sortable: true, render: (row) => row.seats },
          {
            id: "section",
            title: "Section",
            render: (row) => (
              <Select
                aria-label={"Section for " + row.name}
                value={sections[row.id] ?? row.section}
                onChange={(event) => setSections({ ...sections, [row.id]: event.target.value })}
              >
                <option>A</option>
                <option>B</option>
              </Select>
            ),
          },
          {
            id: "note",
            title: "Note",
            render: (row) => (
              <Input
                aria-label={"Note for " + row.name}
                value={notes[row.id] ?? ""}
                onChange={(event) => setNotes({ ...notes, [row.id]: event.target.value })}
              />
            ),
          },
          {
            id: "status",
            title: "Status",
            render: (row) => <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
          },
        ]}
        rowActionsPresentation="menu"
        rowActions={[{ id: "view", label: "View record", allowed: () => true, onClick: () => undefined }]}
        pagination={<Pagination page={page} pageCount={2} onPageChange={setPage} label="Roster pages" />}
      />
    </div>
  );
}

/** A long roster: identity, sorting, selection across pages, in-place edits, row menu and headings that stay in view. */
export const LargeRoster: Story = {
  render: () => <Roster />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table", { name: "Student roster" });
    // The first column names the row for assistive technology.
    await expect(within(table).getByRole("rowheader", { name: /Avery Chen 7/ })).toBeVisible();

    const page = canvas.getByRole("checkbox", { name: "Select all on this page" });
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select Avery Chen 7" }));
    await expect(page).toBePartiallyChecked();
    await userEvent.click(page);
    await expect(canvas.getByText("24 records selected")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    // The selection survives paging, and says none of it is on this page.
    await expect(canvas.getByText("24 selected across pages (0 on this page)")).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: "Select all on this page" })).not.toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Clear selection" }));

    // Editing in place keeps the row and its focus.
    const note = canvas.getAllByRole("textbox", { name: /^Note for/ })[0]!;
    await userEvent.type(note, "Needs captions");
    await expect(note).toHaveValue("Needs captions");
    await expect(note).toHaveFocus();

    const wide = canvasElement.querySelector(".v7-directory")!.getBoundingClientRect().width >= 640;
    if (!wide) return;
    const region = canvas.getByRole("region", { name: "Student roster scroll area" });
    await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight);
    region.scrollTop = 600;
    const heading = canvas.getByRole("columnheader", { name: "Class" });
    await expect(
      Math.abs(heading.getBoundingClientRect().top - region.getBoundingClientRect().top),
    ).toBeLessThanOrEqual(1);
    region.scrollTop = 0;
    await expect(getComputedStyle(canvas.getByRole("columnheader", { name: /Hours/ })).textAlign).toBe("end");
  },
};

/** Where columns do not fit, every record stacks with its labels. Sorting, selection and editing still work. */
export const StackedRoster: Story = {
  render: () => <Roster width="20rem" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Student roster scroll area" });
    await expect(region.scrollWidth).toBeLessThanOrEqual(region.clientWidth + 1);
    const row = canvas.getByRole("row", { name: /Avery Chen 7/ });
    await expect(within(row).getAllByRole("cell").length).toBeGreaterThan(4);
    const cell = within(row).getByText("Enrolled").closest("td")!;
    await expect(getComputedStyle(cell, "::before").content).toContain("Status");
    const menu = within(row).getByRole("button", { name: "Actions for Avery Chen 7" }).getBoundingClientRect();
    const name = within(row).getByRole("link", { name: "Avery Chen 7" }).getBoundingClientRect();
    await expect(menu.top).toBeLessThan(name.bottom);
    await userEvent.click(canvas.getByRole("button", { name: "Hours" }));
    await expect(canvas.getByRole("columnheader", { name: "Hours" })).toHaveAttribute("aria-sort", "ascending");
    await userEvent.click(within(row).getByRole("checkbox"));
    await expect(canvas.getByText("1 record selected")).toBeVisible();
  },
};

/** Comparison tables keep their columns and scroll; the identity and selection columns stay in view. */
export const ComparisonScroll: Story = {
  render: () => (
    <Stack>
      <Roster width="48rem" narrow="scroll" />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Student roster scroll area" });
    if (window.innerWidth < 768) return;
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
    const rtl = getComputedStyle(region).direction === "rtl";
    region.scrollLeft = rtl ? -400 : 400;
    const header = within(region)
      .getByRole("rowheader", { name: /Avery Chen 7/ })
      .getBoundingClientRect();
    const view = region.getBoundingClientRect();
    await expect(rtl ? view.right - header.right : header.left - view.left).toBeLessThanOrEqual(50);
    region.scrollLeft = 0;
  },
};
