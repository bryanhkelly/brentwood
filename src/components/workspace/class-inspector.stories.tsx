import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ClassInspector, TagPicker } from "../../index";

const meta = {
  title: "03 Components/Class inspector",
  component: ClassInspector,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div style={{ maxWidth: "28rem" }}>{Story()}</div>],
} satisfies Meta<typeof ClassInspector>;
export default meta;
type Story = StoryObj<typeof meta>;

const tagOptions = [
  { id: "evening", label: "Evening" },
  { id: "bilingual", label: "Bilingual support" },
  { id: "childcare", label: "Childcare available" },
  { id: "volunteers", label: "Needs volunteers" },
];

const facts = [
  { label: "Schedule", value: "Tue and Thu, 6–8 pm" },
  { label: "Dates", value: "Jan 13 – Apr 30" },
  { label: "Location", value: "Room 104" },
  { label: "Instructor", value: "Dana Okafor" },
];

/** A site administrator's view: commands, facts, enrollment with a roster preview, tags, lists and the record. */
export const Administrator: Story = {
  args: {
    name: "ESL Level 2",
    secondary: "Adult English · Community Learning Center",
    status: { label: "Open", tone: "success" },
    actions: [
      { id: "message", label: "Message learners", icon: "communication", href: "#message" },
      { id: "attendance", label: "Take attendance", icon: "check", href: "#attendance" },
      { id: "favorite", label: "Favorite", icon: "favorite", pressed: false },
    ],
    facts,
    enrollment: { occupied: 14, capacity: 16 },
    roster: {
      people: [
        { id: "1", name: "Alex Morgan", detail: "Noncredit" },
        { id: "2", name: "Elena Ruiz", detail: "Credit" },
        { id: "3", name: "Jordan Lee", detail: "Noncredit" },
        { id: "4", name: "Taylor Kim", detail: "Noncredit" },
      ],
      total: 14,
      href: "#roster",
    },
    tags: [tagOptions[0], tagOptions[1]],
    lists: [{ id: "spring", label: "Spring 2027 catalog" }],
    recordHref: "#class",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "ESL Level 2" })).toBeVisible();
    await expect(canvas.getByRole("group", { name: "Class actions" })).toBeVisible();
    await expect(canvas.getByRole("progressbar", { name: "Enrollment: ESL Level 2" })).toHaveAttribute(
      "aria-valuetext",
      "14 of 16 seats",
    );
    await expect(canvas.getByRole("list", { name: "Roster" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "View full roster (14)" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Open class" })).toBeVisible();
  },
};

/** A full class with a waitlist the projection reported. */
export const Waitlist: Story = {
  args: {
    name: "Digital Skills Basics",
    secondary: "Digital literacy",
    status: { label: "Full", tone: "attention" },
    facts: [{ label: "Schedule", value: "Sat, 10 am–12 pm" }],
    enrollment: { occupied: 12, capacity: 12, waitlisted: 3 },
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("3 on the waitlist")).toBeVisible();
  },
};

/** No capacity limit and no roster permission: seats only, no bar and no roster. */
export const Unlimited: Story = {
  args: {
    name: "Family Reading Night",
    status: { label: "Scheduled", tone: "info" },
    enrollment: { occupied: 30, capacity: null },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("30 enrolled")).toBeVisible();
    await expect(canvas.queryByRole("progressbar")).not.toBeInTheDocument();
    await expect(canvas.queryByRole("list", { name: "Roster" })).not.toBeInTheDocument();
  },
};

function TagEditing() {
  const [tags, setTags] = useState([tagOptions[0]]);
  const [editing, setEditing] = useState(false);
  const [query, setQuery] = useState("");
  return (
    <ClassInspector
      name="GED Math Prep"
      enrollment={{ occupied: 11, capacity: 14 }}
      tags={tags}
      onEditTags={() => setEditing(!editing)}
      tagEditor={
        editing ? (
          <TagPicker
            label="Choose tags"
            options={tagOptions.filter((tag) => tag.label.toLowerCase().includes(query.toLowerCase()))}
            query={query}
            onQueryChange={setQuery}
            selected={tags.map((tag) => tag.id)}
            onChange={(ids) => setTags(tagOptions.filter((tag) => ids.includes(tag.id)))}
          />
        ) : undefined
      }
    />
  );
}

/** Tags edited in place with the caller's TagPicker. */
export const EditTags: Story = {
  args: { name: "GED Math Prep" },
  render: () => <TagEditing />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Edit tags" }));
    await expect(canvas.getByRole("group", { name: "Choose tags" })).toBeVisible();
  },
};
