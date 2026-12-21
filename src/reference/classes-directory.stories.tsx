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
  ClassInspector,
  RailNavigation,
  type ClassDirectoryRow,
  type DirectorySort,
  type RailNavigationGroup,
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

type AdministeredClass = ClassDirectoryRow & {
  program: string;
  dates: string;
  views: readonly string[];
  lists: readonly string[];
  roster: readonly string[];
};

const classTags = [
  { id: "evening", label: "Evening" },
  { id: "weekend", label: "Weekend" },
  { id: "bilingual", label: "Bilingual support" },
  { id: "childcare", label: "Childcare available" },
  { id: "volunteers", label: "Needs volunteers" },
];

const programs = [
  ["english", "Adult English"],
  ["adulted", "Adult education"],
  ["digital", "Digital literacy"],
  ["youth", "Youth programs"],
] as const;

function administered(
  id: string,
  name: string,
  program: string,
  schedule: string,
  location: string,
  instructor: string,
  occupied: number,
  capacity: number,
  status: { label: string; tone: "success" | "attention" | "info" | "neutral" },
  extra: Partial<AdministeredClass> = {},
): AdministeredClass {
  return {
    id,
    name,
    detail: programs.find(([key]) => key === program)?.[1],
    program,
    schedule,
    location,
    instructor,
    instructorHref: "#people/" + instructor.toLowerCase().replace(/\s+/g, "-"),
    enrollment: { occupied, capacity },
    status,
    delivery: "On-site",
    sessions: "24",
    capacity: String(capacity),
    deployment: "Community Learning Center",
    openAllowed: true,
    dates: "Jan 13 – Apr 30",
    views: [],
    lists: [],
    roster: ["Alex Morgan", "Elena Ruiz", "Jordan Lee", "Taylor Kim"].slice(0, Math.min(4, occupied)),
    tags: [],
    ...extra,
  };
}

const administeredClasses: AdministeredClass[] = [
  administered(
    "c1",
    "ESL Level 2",
    "english",
    "Tue and Thu, 6–8 pm",
    "Room 104",
    "Dana Okafor",
    14,
    16,
    { label: "Open", tone: "success" },
    { tags: [classTags[0], classTags[2], classTags[3]], views: ["favorites"], lists: ["Spring 2027 catalog"] },
  ),
  administered(
    "c2",
    "GED Math Prep",
    "adulted",
    "Mon and Wed, 6–7:30 pm",
    "Room 201",
    "Kai Nakamura",
    11,
    14,
    { label: "Open", tone: "success" },
    { tags: [classTags[0]], lists: ["Spring 2027 catalog"] },
  ),
  administered(
    "c3",
    "Digital Skills Basics",
    "digital",
    "Sat, 10 am–12 pm",
    "Computer lab",
    "Jordan Williams",
    12,
    12,
    { label: "Full", tone: "attention" },
    {
      enrollment: { occupied: 12, capacity: 12, waitlisted: 3 },
      tags: [classTags[1], classTags[4]],
      views: ["favorites", "waitlisted"],
    },
  ),
  administered("c4", "Youth STEM Club", "youth", "Wed, 3:30–5 pm", "Makerspace", "Jamie Chen", 18, 20, {
    label: "Open",
    tone: "success",
  }),
  administered(
    "c5",
    "Adult Literacy Evenings",
    "adulted",
    "Tue, 6–7:30 pm",
    "Library",
    "Dana Okafor",
    9,
    15,
    { label: "Open", tone: "success" },
    { tags: [classTags[0]] },
  ),
  administered(
    "c6",
    "Citizenship Test Prep",
    "english",
    "Thu, 5–6:30 pm",
    "Room 104",
    "Kai Nakamura",
    0,
    20,
    { label: "Draft", tone: "neutral" },
    { tags: [classTags[2]], views: ["drafts"], dates: "Starts Feb 5" },
  ),
  administered(
    "c7",
    "Family Reading Night",
    "youth",
    "First Friday, 6 pm",
    "Library",
    "Morgan Brooks",
    30,
    30,
    { label: "Full", tone: "attention" },
    {
      enrollment: { occupied: 30, capacity: 30, waitlisted: 6 },
      tags: [classTags[3], classTags[4]],
      views: ["waitlisted"],
    },
  ),
];

function ClassAdministrationExample() {
  const [records, setRecords] = useState(administeredClasses);
  const [view, setView] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [openId, setOpenId] = useState<string>();
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({
    deploymentId: "",
    title: "",
    deliveryMode: "onsite",
    capacity: "",
    sessionCount: "1",
    startsAt: "",
    endsAt: "",
  });
  const [created, setCreated] = useState(false);
  const inView = (row: AdministeredClass, id: string) =>
    id === "all" ||
    row.views.includes(id) ||
    row.program === id ||
    row.lists.includes(id) ||
    !!row.tags?.some((tag) => "tag-" + tag.id === id);
  const count = (id: string) => records.filter((row) => inView(row, id)).length;
  const item = (id: string, label: string) => ({ id, label, count: count(id) });
  const groups: RailNavigationGroup[] = [
    {
      id: "views",
      items: [
        item("all", "All classes"),
        item("favorites", "Favorites"),
        item("waitlisted", "Waitlisted"),
        item("drafts", "Drafts"),
      ],
    },
    { id: "programs", title: "By program", items: programs.map(([id, label]) => item(id, label)) },
    { id: "tags", title: "Tags", items: classTags.map((tag) => item("tag-" + tag.id, tag.label)) },
    {
      id: "lists",
      title: "Your lists",
      items: [item("Spring 2027 catalog", "Spring 2027 catalog")],
      action: (
        <Button variant="ghost" size="sm">
          New list
        </Button>
      ),
    },
  ];
  const current = groups.flatMap((group) => group.items).find((entry) => entry.id === view);
  const rows = records.filter(
    (row) => inView(row, view) && (row.name + " " + row.instructor).toLowerCase().includes(query.toLowerCase()),
  );
  const open = records.find((row) => row.id === openId);
  const favorite = !!open?.views.includes("favorites");
  return (
    <ClassDirectoryPage
      title="Class administration"
      subtitle="Every class at Community Learning Center, who teaches it and how full it is."
      query={query}
      onQueryChange={setQuery}
      searchLabel="Search classes"
      searchPlaceholder="Search classes or instructors"
      navigation={<RailNavigation label="Class views" groups={groups} current={view} onSelect={setView} />}
      navigationSummary={current?.label}
      detailColumns={["instructor", "enrollment", "tags"]}
      onOpen={setOpenId}
      table={{
        label: "Classes",
        caption: (current?.label ?? "Classes") + ": " + rows.length,
        rows,
        currentKey: openId,
        selectedKeys: selected,
        onSelectionChange: setSelected,
        bulkActions: [
          { id: "message", label: "Message learners", onClick: () => undefined },
          { id: "list", label: "Add to list", onClick: () => undefined },
          {
            id: "end",
            label: "End class",
            onClick: (keys) => {
              setRecords(
                records.map((row) =>
                  keys.has(row.id) ? { ...row, status: { label: "Ended", tone: "neutral" } } : row,
                ),
              );
              setSelected(new Set());
            },
          },
        ],
        empty: <EmptyState title="No classes in this view" kind="matches" />,
      }}
      create={{
        presentation: "drawer",
        open: creating,
        onOpenChange: setCreating,
        draft,
        onDraftChange: setDraft,
        command: created ? { kind: "accepted", detail: "Class saved as a draft." } : { kind: "idle" },
        onSubmit: () => setCreated(true),
        deploymentOptions: [{ value: "d1", label: "Community Learning Center · Spring 2027" }],
        deliveryOptions: [
          { value: "onsite", label: "On-site" },
          { value: "online_live", label: "Online live" },
        ],
      }}
      overlays={
        <Drawer title="Class summary" open={!!open} onClose={() => setOpenId(undefined)}>
          {open && (
            <ClassInspector
              headingLevel="h3"
              name={open.name}
              secondary={programs.find(([key]) => key === open.program)?.[1] + " · Community Learning Center"}
              status={open.status}
              actions={[
                { id: "message", label: "Message learners", icon: "communication", href: "#message-" + open.id },
                { id: "attendance", label: "Take attendance", icon: "check", href: "#attendance-" + open.id },
                {
                  id: "favorite",
                  label: favorite ? "Favorited" : "Favorite",
                  icon: favorite ? "favorited" : "favorite",
                  pressed: favorite,
                  onClick: () =>
                    setRecords(
                      records.map((row) =>
                        row.id === open.id
                          ? {
                              ...row,
                              views: favorite
                                ? row.views.filter((v) => v !== "favorites")
                                : [...row.views, "favorites"],
                            }
                          : row,
                      ),
                    ),
                },
              ]}
              facts={[
                { label: "Schedule", value: open.schedule },
                { label: "Dates", value: open.dates },
                { label: "Location", value: open.location },
                { label: "Instructor", value: open.instructor },
              ]}
              enrollment={open.enrollment}
              roster={{
                people: open.roster.map((name) => ({ id: name, name })),
                total: open.enrollment?.occupied,
                href: "#roster-" + open.id,
              }}
              tags={open.tags ?? []}
              lists={open.lists.map((label) => ({ id: label, label }))}
              recordHref={"#classes/" + open.id}
            />
          )}
        </Drawer>
      }
    />
  );
}

/**
 * Class administration for site leaders and registrars managing many classes: views, programs,
 * tags and lists in the start rail; schedule, instructor, enrollment and tags in the table; the
 * class summary in a drawer; and New class in the header. Learners browse classes as cards.
 */
export const Administration: Story = {
  render: () => <ClassAdministrationExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Class administration", level: 1 })).toBeVisible();
    const nav = within(canvas.getByRole("navigation", { name: "Class views" }));
    await expect(nav.getByRole("button", { name: /All classes/ })).toHaveAttribute("aria-current", "true");
    await expect(canvas.getByRole("columnheader", { name: /Enrollment/ })).toBeVisible();
    await expect(canvas.getByRole("progressbar", { name: "Enrollment: ESL Level 2" })).toBeInTheDocument();
    await userEvent.click(nav.getByRole("button", { name: /Waitlisted/ }));
    await expect(canvas.queryByRole("button", { name: /^ESL Level 2$/ })).not.toBeInTheDocument();
    await expect(canvas.getByText("6 on the waitlist")).toBeVisible();
    await userEvent.click(nav.getByRole("button", { name: /All classes/ }));
    await userEvent.click(canvas.getByRole("button", { name: /^ESL Level 2$/ }));
    const drawer = within(canvas.getByRole("dialog", { name: "Class summary" }));
    await expect(drawer.getByRole("heading", { name: "ESL Level 2" })).toBeVisible();
    await expect(drawer.getByRole("link", { name: "View full roster (14)" })).toBeVisible();
    await userEvent.click(drawer.getByRole("button", { name: "Favorited" }));
    await expect(nav.getByRole("button", { name: /Favorites/ })).toHaveTextContent("1");
    await userEvent.click(drawer.getByRole("button", { name: /Close/ }));
    await userEvent.click(canvas.getByRole("button", { name: "New class" }));
    await expect(canvas.getByRole("dialog", { name: "New class" })).toBeVisible();
  },
};
