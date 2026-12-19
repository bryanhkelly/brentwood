import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { PersonInspector, TagPicker } from "../../index";

const meta = {
  title: "03 Components/Person inspector",
  component: PersonInspector,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div style={{ maxWidth: "28rem" }}>{Story()}</div>],
} satisfies Meta<typeof PersonInspector>;
export default meta;
type Story = StoryObj<typeof meta>;

const tagOptions = [
  { id: "coach", label: "Coach" },
  { id: "first-aid", label: "First-aid certified" },
  { id: "mentor", label: "Mentor" },
];

/** An administrator's view: every section, status, tags and Deactivate. */
export const Administrator: Story = {
  args: {
    name: "Alex Morgan",
    secondary: "Science teacher · North campus",
    status: { label: "Active", tone: "success" },
    actions: [
      { id: "message", label: "Message", icon: "communication", href: "#message" },
      { id: "email", label: "Email", icon: "communication", href: "mailto:alex.morgan@example.org" },
      { id: "call", label: "Call", icon: "user", href: "tel:+15550101" },
    ],
    tags: [tagOptions[0], tagOptions[1]],
    contact: [
      { label: "Email", value: "alex.morgan@example.org" },
      { label: "Phone", value: "+1 555 0101" },
    ],
    roles: [
      { id: "r1", role: "Instructor", scope: "Grade 7 Science", scopeHref: "#class" },
      { id: "r2", role: "Coach", scope: "Robotics club", state: "invited" },
    ],
    lists: [{ id: "science", label: "Science department" }],
    protectedSections: 3,
    profileHref: "#profile",
    onDeactivate: () => undefined,
  },
  render: function Render(args) {
    const [favorite, setFavorite] = useState(false);
    const [editing, setEditing] = useState(false);
    const [tags, setTags] = useState(args.tags ?? []);
    const [query, setQuery] = useState("");
    return (
      <PersonInspector
        {...args}
        actions={[
          ...(args.actions ?? []),
          {
            id: "favorite",
            label: favorite ? "Favorited" : "Favorite",
            icon: favorite ? "favorited" : "favorite",
            pressed: favorite,
            onClick: () => setFavorite(!favorite),
          },
        ]}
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
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 2, name: "Alex Morgan" })).toBeVisible();
    await expect(canvas.getByText("3 protected sections on the full profile")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Favorite" }));
    await expect(canvas.getByRole("button", { name: "Favorited" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Edit tags" }));
    await userEvent.click(canvas.getByText("Mentor"));
    await userEvent.click(canvas.getByRole("button", { name: "Edit tags" }));
    await expect(canvas.getByRole("region", { name: "Tags" })).toHaveTextContent("Mentor");
  },
};

/** A learner viewing a classmate who shared nothing: identity and Message only. */
export const Minimal: Story = {
  args: {
    name: "Priya Nair",
    secondary: "Classmate · Grade 7 Science",
    actions: [{ id: "message", label: "Message", icon: "communication", href: "#message" }],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Message" })).toBeVisible();
    await expect(canvas.queryByRole("region", { name: "Tags" })).not.toBeInTheDocument();
    await expect(canvas.queryByText(/protected section/)).not.toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: "Deactivate" })).not.toBeInTheDocument();
  },
};

/** A guardian's view of a learner's teacher: contact through the class, no tags, no profile link. */
export const GuardianContact: Story = {
  args: {
    name: "Sam Rivera",
    secondary: "Leo's robotics coach",
    actions: [{ id: "message", label: "Message", icon: "communication", href: "#message" }],
    contact: [{ label: "Email", value: "sam.rivera@example.org" }],
    roles: [{ id: "r1", role: "Instructor", scope: "Robotics club" }],
  },
};

/** Inside a titled drawer the name is an h3 and sections are h4. */
export const NestedHeading: Story = {
  args: { ...Administrator.args, name: "Alex Morgan", headingLevel: "h3" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 3, name: "Alex Morgan" })).toBeVisible();
    await expect(canvas.getByRole("heading", { level: 4, name: "Contact" })).toBeVisible();
  },
};
