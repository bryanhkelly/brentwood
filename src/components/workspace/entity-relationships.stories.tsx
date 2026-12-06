import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  SelectedEntityCollection,
  HierarchicalEntityPicker,
  Stack,
  type SelectedEntity,
} from "../../index";
import { PeopleAndTags, Relationship } from "../../reference/fixtures/relationship-example";

const meta = { title: "03 Components/Entity relationships", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const people: SelectedEntity[] = [
  { id: "1", label: "Jordan Lee", detail: "Teacher", kind: "person", removable: true },
  { id: "2", label: "Alex Morgan", detail: "Registrar", kind: "person", removable: true },
  { id: "3", label: "Sam Rivera", detail: "Restricted record", kind: "person", removable: false },
];
export const VisualReview: Story = { render: () => <PeopleAndTags /> };
export const RetainedSelection: Story = {
  render: () => <PeopleAndTags />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = canvas.getByRole("searchbox", { name: "Search people" });
    await userEvent.type(search, "Alex");
    const summary = within(canvas.getByRole("region", { name: "Selected people" }));
    await expect(summary.getByText("Jordan Lee")).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Alex Morgan" }));
    await expect(summary.getByText("Alex Morgan")).toBeVisible();
    await userEvent.click(summary.getByRole("button", { name: "Remove Jordan Lee" }));
    await expect(summary.queryByText("Jordan Lee")).not.toBeInTheDocument();
    await userEvent.clear(search);
    await expect(canvas.getByRole("checkbox", { name: "Jordan Lee" })).not.toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Sam Rivera" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Community learning" }));
    await expect(
      within(canvas.getByRole("region", { name: "Assigned tags" })).getByText("Community learning"),
    ).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: "Restricted tag" })).toBeDisabled();
  },
};
function Hierarchy() {
  const [org, setOrg] = useState<readonly string[]>([]),
    [site, setSite] = useState<readonly string[]>([]);
  const [queries, setQueries] = useState<Record<string, string>>({});
  const orgs = [
    { id: "north", label: "North organization" },
    { id: "south", label: "South organization" },
  ];
  const sites =
    org[0] === "north"
      ? [{ id: "n1", label: "North learning center" }]
      : org[0] === "south"
        ? [{ id: "s1", label: "South learning center" }]
        : [];
  return (
    <HierarchicalEntityPicker
      label="Institution hierarchy"
      levels={[
        {
          id: "org",
          label: "Organization",
          options: orgs.filter((x) => x.label.toLowerCase().includes((queries.org ?? "").toLowerCase())),
          query: queries.org ?? "",
          selected: org,
        },
        {
          id: "site",
          label: "Site",
          options: sites.filter((x) => x.label.toLowerCase().includes((queries.site ?? "").toLowerCase())),
          query: queries.site ?? "",
          selected: site,
        },
      ]}
      onQueryChange={(id, query) => setQueries((previous) => ({ ...previous, [id]: query }))}
      onChange={(id, ids) => {
        if (id === "org") {
          setOrg(ids);
          setSite([]);
        } else setSite(ids);
      }}
    />
  );
}
export const HierarchySelection: Story = {
  render: () => <Hierarchy />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("searchbox", { name: "Search site" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("radio", { name: "North organization" }));
    await userEvent.click(canvas.getByRole("radio", { name: "North learning center" }));
    await expect(canvas.getByRole("radio", { name: "North learning center" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "South organization" }));
    await expect(canvas.getByRole("radio", { name: "South learning center" })).not.toBeChecked();
  },
};
export const RelationshipSelection: Story = {
  render: () => <Relationship />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Jordan Lee" })).toBeDisabled();
    await userEvent.selectOptions(canvas.getByLabelText("Relationship type"), "mentor");
    await userEvent.click(canvas.getByRole("radio", { name: "Jordan Lee" }));
    await expect(canvas.getByRole("radio", { name: "Jordan Lee" })).toBeChecked();
    await expect(canvas.getByRole("option", { name: "Reviewer" })).toBeDisabled();
  },
};
export const RestrictedAndReadOnly: Story = {
  render: () => (
    <Stack>
      <SelectedEntityCollection items={people} onRemove={() => {}} />
      <SelectedEntityCollection label="Recorded relationships" items={people} readOnly onRemove={() => {}} />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Remove Sam Rivera" })).not.toBeInTheDocument();
    await expect(
      within(canvas.getByRole("region", { name: "Recorded relationships" })).queryByRole("button"),
    ).not.toBeInTheDocument();
  },
};
