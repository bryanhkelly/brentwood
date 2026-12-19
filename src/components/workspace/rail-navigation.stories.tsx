import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, ProductIcon, RailNavigation, type RailNavigationGroup } from "../../index";

const meta = {
  title: "03 Components/Rail navigation",
  component: RailNavigation,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div style={{ maxWidth: "16rem" }}>{Story()}</div>],
} satisfies Meta<typeof RailNavigation>;
export default meta;
type Story = StoryObj<typeof meta>;

const groups: RailNavigationGroup[] = [
  {
    id: "everyday",
    items: [
      { id: "all", label: "All people", count: 214 },
      { id: "staff", label: "Staff", count: 38 },
      { id: "learners", label: "Learners", count: 162 },
      { id: "guardians", label: "Guardians", count: 140 },
    ],
  },
  {
    id: "lists",
    title: "My lists",
    action: (
      <Button variant="ghost" size="icon" aria-label="New list">
        <ProductIcon name="add" size="compact" />
      </Button>
    ),
    items: [
      { id: "favorites", label: "Favorites", count: 6 },
      { id: "advisees", label: "My advisees", count: 12 },
    ],
  },
  {
    id: "tags",
    title: "Tags",
    items: [
      { id: "coach", label: "Coach", count: 4 },
      { id: "first-aid", label: "First-aid certified", count: 9 },
    ],
  },
];

/** Buttons: the caller keeps the current view in state. */
export const Default: Story = {
  args: { label: "People views", groups, current: "all" },
  render: function Render(args) {
    const [current, setCurrent] = useState(args.current);
    return <RailNavigation {...args} current={current} onSelect={setCurrent} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = within(canvas.getByRole("navigation", { name: "People views" }));
    await expect(nav.getByRole("button", { name: /All people/ })).toHaveAttribute("aria-current", "true");
    await userEvent.click(nav.getByRole("button", { name: /My advisees/ }));
    await expect(nav.getByRole("button", { name: /My advisees/ })).toHaveAttribute("aria-current", "true");
    await expect(nav.getByRole("button", { name: /All people/ })).not.toHaveAttribute("aria-current");
    await expect(nav.getByRole("region", { name: "Tags" })).toBeVisible();
  },
};

/** Links: each view has its own address, and the current one is the page. */
export const Links: Story = {
  args: {
    label: "Calendar views",
    current: "class",
    groups: [
      {
        id: "calendars",
        title: "Calendars",
        items: [
          { id: "class", label: "Class calendar", href: "#class" },
          { id: "site", label: "Site calendar", href: "#site" },
          { id: "family", label: "Family calendar", href: "#family" },
        ],
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Class calendar" })).toHaveAttribute("aria-current", "page");
  },
};

/** A group per child, with an empty message when a group holds no views. */
export const GroupedWithEmpty: Story = {
  args: {
    label: "Family views",
    current: "maya-teachers",
    groups: [
      {
        id: "maya",
        title: "Maya",
        items: [
          { id: "maya-teachers", label: "Teachers", count: 5 },
          { id: "maya-classmates", label: "Classmates who share", count: 8 },
        ],
      },
      { id: "leo", title: "Leo", items: [], empty: "No one has shared with Leo's classes yet." },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No one has shared with Leo's classes yet.")).toBeVisible();
  },
};

/** Long names truncate; counts stay aligned at the end. */
export const LongLabels: Story = {
  args: {
    label: "Circles",
    current: "a",
    groups: [
      {
        id: "classes",
        title: "My classes",
        items: [
          { id: "a", label: "Grade 7 Integrated Science and Engineering Practices", count: 28 },
          { id: "b", label: "After-school Robotics and Competitive Programming Club", count: 1204 },
        ],
      },
    ],
  },
};
