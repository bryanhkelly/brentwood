import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  Drawer,
  PeopleDirectoryPage,
  PersonInspector,
  ProductIcon,
  RailNavigation,
  TagPicker,
  type PeopleDirectoryRow,
  type PersonInspectorAction,
  type RailNavigationGroup,
} from "../index";

/**
 * One People page for every viewer: everyone works with a set of people. Administrators browse the
 * organization; instructors their classes; learners and guardians the teachers, responsible adults
 * and classmates who chose to share. The rail holds the viewer's circles, lists and tags; the
 * inspector shows only what the viewer may see and counts protected profile sections.
 */
type Viewer = "administrator" | "siteStaff" | "instructor" | "learner" | "guardian";

type Person = PeopleDirectoryRow & { circles: readonly string[]; lists?: readonly string[] };

const tagOptions = [
  { id: "coach", label: "Coach" },
  { id: "first-aid", label: "First-aid certified" },
  { id: "mentor", label: "Mentor" },
  { id: "new-family", label: "New family" },
];

const people: Person[] = [
  {
    id: "P-101",
    name: "Alex Morgan",
    secondary: "Science teacher",
    role: "Instructor",
    scope: "North campus",
    status: { label: "Active", tone: "success" },
    contact: { email: "alex.morgan@example.org", phone: "+1 555 0101" },
    tags: [tagOptions[0], tagOptions[1]],
    roles: [{ id: "r1", role: "Instructor", scope: "Grade 7 Science" }],
    circles: ["all", "staff", "teachers", "c-science", "maya-teachers"],
    lists: ["Science department"],
  },
  {
    id: "P-102",
    name: "Jordan Lee",
    secondary: "Site administrator",
    role: "Site administrator",
    scope: "North campus",
    status: { label: "Active", tone: "success" },
    contact: { email: "jordan.lee@example.org" },
    tags: [tagOptions[2]],
    roles: [{ id: "r2", role: "Site administrator", scope: "North campus" }],
    circles: ["all", "staff", "responsible", "maya-responsible", "leo-responsible"],
  },
  {
    id: "P-103",
    name: "Priya Nair",
    secondary: "Grade 7",
    role: "Learner",
    scope: "Grade 7 Science",
    status: { label: "Active", tone: "success" },
    contact: { note: "Contact through their guardian" },
    tags: [],
    roles: [{ id: "r3", role: "Learner", scope: "Grade 7 Science" }],
    circles: ["all", "learners", "c-science", "classmates", "study", "maya-classmates"],
  },
  {
    id: "P-104",
    name: "Sam Rivera",
    secondary: "Robotics coach",
    role: "Instructor",
    scope: "Robotics club",
    status: { label: "Invited", tone: "attention" },
    contact: { email: "sam.rivera@example.org" },
    tags: [tagOptions[0]],
    roles: [{ id: "r4", role: "Instructor", scope: "Robotics club", state: "invited" }],
    circles: ["all", "staff", "teachers", "c-robotics", "leo-teachers"],
  },
  {
    id: "P-105",
    name: "Taylor Brooks",
    secondary: "Guardian of Priya Nair",
    role: "Guardian",
    scope: "North campus",
    status: { label: "Active", tone: "success" },
    contact: { email: "taylor.brooks@example.org", phone: "+1 555 0105" },
    tags: [tagOptions[3]],
    roles: [{ id: "r5", role: "Guardian", scope: "Priya Nair" }],
    circles: ["all", "guardians"],
  },
];

type ViewerSetup = {
  title: string;
  groups: (count: (circle: string) => number) => RailNavigationGroup[];
  initial: string;
  tags: boolean;
  contact: boolean;
  deactivate: boolean;
  protectedSections: number;
  actions: (person: Person, favorite: boolean, toggleFavorite: () => void) => PersonInspectorAction[];
};

const message = (person: Person): PersonInspectorAction => ({
  id: "message",
  label: "Message",
  icon: "communication",
  href: "#message-" + person.id,
});
const staffActions = (person: Person, favorite: boolean, toggleFavorite: () => void) =>
  [
    message(person),
    person.contact?.email && {
      id: "email",
      label: "Email",
      icon: "communication" as const,
      href: "mailto:" + person.contact.email,
    },
    person.contact?.phone && { id: "call", label: "Call", icon: "user" as const, href: "tel:" + person.contact.phone },
    {
      id: "favorite",
      label: favorite ? "Favorited" : "Favorite",
      icon: favorite ? ("favorited" as const) : ("favorite" as const),
      pressed: favorite,
      onClick: toggleFavorite,
    },
  ].filter(Boolean) as PersonInspectorAction[];

const items = (count: (circle: string) => number, entries: readonly [string, string][]) =>
  entries.map(([id, label]) => ({ id, label, count: count(id) }));

const viewers: Record<Viewer, ViewerSetup> = {
  administrator: {
    title: "People",
    initial: "all",
    tags: true,
    contact: true,
    deactivate: true,
    protectedSections: 3,
    actions: staffActions,
    groups: (count) => [
      {
        id: "everyday",
        items: items(count, [
          ["all", "All people"],
          ["staff", "Staff"],
          ["learners", "Learners"],
          ["guardians", "Guardians"],
        ]),
      },
      {
        id: "lists",
        title: "My lists",
        action: (
          <Button variant="ghost" size="icon" aria-label="New list">
            <ProductIcon name="add" size="compact" />
          </Button>
        ),
        items: [{ id: "favorites", label: "Favorites", count: count("favorites") }],
      },
      {
        id: "tags",
        title: "Tags",
        items: tagOptions.map((tag) => ({ id: "tag-" + tag.id, label: tag.label, count: count("tag-" + tag.id) })),
      },
    ],
  },
  siteStaff: {
    title: "People",
    initial: "staff",
    tags: true,
    contact: true,
    deactivate: false,
    protectedSections: 1,
    actions: staffActions,
    groups: (count) => [
      {
        id: "site",
        title: "North campus",
        items: items(count, [
          ["staff", "Staff"],
          ["learners", "Learners"],
          ["guardians", "Guardians"],
        ]),
      },
    ],
  },
  instructor: {
    title: "People",
    initial: "c-science",
    tags: false,
    contact: true,
    deactivate: false,
    protectedSections: 1,
    actions: (person) => [message(person)],
    groups: (count) => [
      {
        id: "classes",
        title: "My classes",
        items: items(count, [
          ["c-science", "Grade 7 Science"],
          ["c-robotics", "Robotics club"],
        ]),
      },
      { id: "colleagues", title: "Colleagues", items: items(count, [["teachers", "Teachers"]]) },
    ],
  },
  learner: {
    title: "My people",
    initial: "teachers",
    tags: false,
    contact: false,
    deactivate: false,
    protectedSections: 0,
    actions: (person) => [message(person)],
    groups: (count) => [
      {
        id: "school",
        items: items(count, [
          ["teachers", "My teachers"],
          ["responsible", "Responsible adults"],
        ]),
      },
      {
        id: "peers",
        title: "Classmates who share",
        items: items(count, [
          ["classmates", "Classmates"],
          ["study", "Study group"],
        ]),
      },
    ],
  },
  guardian: {
    title: "My family's people",
    initial: "maya-teachers",
    tags: false,
    contact: true,
    deactivate: false,
    protectedSections: 0,
    actions: (person) => [message(person)],
    groups: (count) => [
      {
        id: "maya",
        title: "Maya",
        items: items(count, [
          ["maya-teachers", "Teachers"],
          ["maya-responsible", "Responsible adults"],
          ["maya-classmates", "Classmates who share"],
        ]),
      },
      {
        id: "leo",
        title: "Leo",
        items: items(count, [
          ["leo-teachers", "Teachers"],
          ["leo-responsible", "Responsible adults"],
        ]),
        empty: "No classmates have shared yet.",
      },
    ],
  },
};

function inCircle(person: Person, circle: string, favorites: ReadonlySet<string>) {
  if (circle === "favorites") return favorites.has(person.id);
  if (circle.startsWith("tag-")) return !!person.tags?.some((tag) => "tag-" + tag.id === circle);
  return person.circles.includes(circle);
}

function PeopleCircles({ viewer }: { viewer: Viewer }) {
  const setup = viewers[viewer];
  const [records, setRecords] = useState(people);
  const [circle, setCircle] = useState(setup.initial);
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string>();
  const [editingTags, setEditingTags] = useState(false);
  const [tagQuery, setTagQuery] = useState("");
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(new Set());
  const count = (id: string) => records.filter((person) => inCircle(person, id, favorites)).length;
  const groups = setup.groups(count);
  const current = groups.flatMap((group) => group.items).find((item) => item.id === circle);
  const rows = records.filter(
    (person) => inCircle(person, circle, favorites) && person.name.toLowerCase().includes(query.toLowerCase()),
  );
  const open = records.find((person) => person.id === openId);
  const close = () => {
    setOpenId(undefined);
    setEditingTags(false);
  };
  return (
    <PeopleDirectoryPage
      title={setup.title}
      query={query}
      onQueryChange={setQuery}
      searchLabel="Search people"
      navigation={<RailNavigation label="People views" groups={groups} current={circle} onSelect={setCircle} />}
      navigationSummary={current?.label}
      rolePresentation="assignments"
      detailColumns={[...(setup.contact ? ["contact" as const] : []), ...(setup.tags ? ["tags" as const] : [])]}
      onOpenPerson={(row) => {
        setOpenId(row.id);
        setEditingTags(false);
      }}
      currentPersonId={openId}
      table={{
        label: "People",
        caption: (current?.label ?? "People") + ": " + rows.length,
        rows: setup.contact ? rows : rows.map((row) => ({ ...row, contact: undefined })),
        empty: "No one in this view yet.",
      }}
      overlays={
        <Drawer title="Person summary" open={!!open} onClose={close}>
          {open && (
            <PersonInspector
              headingLevel="h3"
              name={open.name}
              secondary={open.secondary}
              status={setup.deactivate ? open.status : undefined}
              actions={setup.actions(open, favorites.has(open.id), () => {
                const next = new Set(favorites);
                if (next.has(open.id)) next.delete(open.id);
                else next.add(open.id);
                setFavorites(next);
              })}
              tags={setup.tags ? (open.tags ?? []) : undefined}
              onEditTags={setup.tags ? () => setEditingTags(!editingTags) : undefined}
              tagEditor={
                editingTags ? (
                  <TagPicker
                    label="Choose tags"
                    options={tagOptions.filter((tag) => tag.label.toLowerCase().includes(tagQuery.toLowerCase()))}
                    query={tagQuery}
                    onQueryChange={setTagQuery}
                    selected={(open.tags ?? []).map((tag) => tag.id)}
                    onChange={(ids) =>
                      setRecords(
                        records.map((person) =>
                          person.id === open.id
                            ? { ...person, tags: tagOptions.filter((tag) => ids.includes(tag.id)) }
                            : person,
                        ),
                      )
                    }
                  />
                ) : undefined
              }
              contact={
                setup.contact
                  ? [
                      ...(open.contact?.email ? [{ label: "Email", value: open.contact.email }] : []),
                      ...(open.contact?.phone ? [{ label: "Phone", value: open.contact.phone }] : []),
                      ...(open.contact?.note ? [{ label: "Contact", value: open.contact.note }] : []),
                    ]
                  : undefined
              }
              roles={open.roles}
              lists={viewer === "administrator" ? (open.lists ?? []).map((label) => ({ id: label, label })) : undefined}
              protectedSections={setup.protectedSections}
              profileHref={viewer === "learner" || viewer === "guardian" ? undefined : "#profile-" + open.id}
              onDeactivate={setup.deactivate ? () => undefined : undefined}
            />
          )}
        </Drawer>
      }
    />
  );
}

const meta = {
  id: "09-reference-experiences-people-circles",
  title: "07 Product pages/Administration/People circles",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Administrator: Story = {
  render: () => <PeopleCircles viewer="administrator" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = within(canvas.getByRole("navigation", { name: "People views" }));
    await expect(nav.getByRole("button", { name: /All people/ })).toHaveAttribute("aria-current", "true");
    await userEvent.click(nav.getByRole("button", { name: /^Staff/ }));
    await expect(nav.getByRole("button", { name: /^Staff/ })).toHaveAttribute("aria-current", "true");
    await expect(canvas.queryByText("Priya Nair", { exact: true })).not.toBeInTheDocument();
    await expect(canvas.getByRole("columnheader", { name: "Tags" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Alex Morgan" }));
    const drawer = within(canvas.getByRole("dialog", { name: "Person summary" }));
    await expect(drawer.getByRole("heading", { name: "Alex Morgan" })).toBeVisible();
    await expect(drawer.getByText("3 protected sections on the full profile")).toBeVisible();
    await expect(drawer.getByRole("button", { name: "Deactivate" })).toBeVisible();
    await userEvent.click(drawer.getByRole("button", { name: "Favorite" }));
    await expect(drawer.getByRole("button", { name: "Favorited" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(drawer.getByRole("button", { name: "Edit tags" }));
    await expect(drawer.getByRole("group", { name: "Choose tags" })).toBeVisible();
    await expect(nav.getByRole("button", { name: /Favorites/ })).toHaveTextContent("1");
  },
};

export const SiteStaff: Story = {
  render: () => <PeopleCircles viewer="siteStaff" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Jordan Lee" }));
    const drawer = within(canvas.getByRole("dialog", { name: "Person summary" }));
    await expect(drawer.queryByRole("button", { name: "Deactivate" })).not.toBeInTheDocument();
    await expect(drawer.getByText("1 protected section on the full profile")).toBeVisible();
  },
};

export const Instructor: Story = {
  render: () => <PeopleCircles viewer="instructor" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Contact through their guardian")).toBeVisible();
    await expect(canvas.queryByRole("columnheader", { name: "Tags" })).not.toBeInTheDocument();
  },
};

export const Learner: Story = {
  render: () => <PeopleCircles viewer="learner" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("columnheader", { name: "Contact" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: /^Classmates/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Priya Nair" }));
    const drawer = within(canvas.getByRole("dialog", { name: "Person summary" }));
    await expect(drawer.getByRole("link", { name: "Message" })).toBeVisible();
    await expect(drawer.queryByText(/protected section/)).not.toBeInTheDocument();
    await expect(drawer.queryByRole("link", { name: "Open full profile" })).not.toBeInTheDocument();
  },
};

/** A guardian sees each child's people in their own group. */
export const GuardianOfTwo: Story = {
  render: () => <PeopleCircles viewer="guardian" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = within(canvas.getByRole("navigation", { name: "People views" }));
    await expect(nav.getByRole("heading", { name: "Maya" })).toBeVisible();
    await expect(nav.getByRole("heading", { name: "Leo" })).toBeVisible();
    await userEvent.click(within(nav.getByRole("region", { name: "Leo" })).getByRole("button", { name: /Teachers/ }));
    await expect(canvas.getByRole("button", { name: "Sam Rivera" })).toBeVisible();
  },
};

/** Below the side-by-side width the views fold behind a disclosure above the records. */
export const NarrowViews: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <PeopleCircles viewer="administrator" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("button", { name: /Views/ });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveTextContent("All people");
    await expect(canvas.queryByRole("navigation", { name: "People views" })).not.toBeInTheDocument();
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("navigation", { name: "People views" })).toBeVisible();
  },
};

export const RightToLeft: Story = {
  globals: { direction: "rtl" },
  render: () => <PeopleCircles viewer="administrator" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "People views" }).getBoundingClientRect();
    const table = canvas.getByRole("table", { name: "People" }).getBoundingClientRect();
    // The views lead at the inline start, which is the right edge in RTL.
    await expect(nav.left).toBeGreaterThanOrEqual(table.right - 1);
  },
};

export const Dark: Story = {
  globals: { theme: "dark" },
  render: () => <PeopleCircles viewer="guardian" />,
};
