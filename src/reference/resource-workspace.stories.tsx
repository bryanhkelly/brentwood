import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  ContextTray,
  DirectoryTable,
  EmptyState,
  FilterBar,
  PageFrame,
  PageHeader,
  RecordFacts,
  Stack,
  StatusBadge,
  Surface,
  Typography,
} from "../index";

const meta = { title: "06 Page archetypes/Resource workspace", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const resources = [
  {
    id: "checklist",
    title: "Source evaluation checklist",
    type: "Guide",
    updated: "December 1, 2026",
    body: "Identify the publisher, check the date, and compare supporting evidence before sharing information.",
  },
  {
    id: "activity",
    title: "Practice activity instructions",
    type: "Activity",
    updated: "November 28, 2026",
    body: "Choose a sample claim. Identify its source and explain how you would verify the evidence.",
  },
  {
    id: "notes",
    title: "Facilitator notes",
    type: "Guide",
    updated: "November 25, 2026",
    body: "Invite participants to discuss the difference between an opinion and a verifiable claim.",
  },
];
function ResourceExample() {
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState<string | null>(null);
  const selected = resources.find((item) => item.id === opened);
  const visible = resources.filter((item) =>
    (item.title + " " + item.type).toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <PageFrame width="wide" aria-labelledby="resources-title">
      <PageHeader
        titleId="resources-title"
        title="Learning resources"
        eyebrow="Example resource library"
        subtitle="Find and preview supplied learning materials."
      />
      <Stack gap="relaxed">
        <FilterBar label="Learning resources" searchLabel="Search resources" query={query} onQueryChange={setQuery} />
        <DirectoryTable
          label="Learning resources"
          caption="Example materials"
          rows={visible}
          rowKey={(row) => row.id}
          columns={[
            { id: "title", title: "Title", render: (row) => row.title },
            { id: "type", title: "Type", render: (row) => <StatusBadge>{row.type}</StatusBadge> },
            { id: "updated", title: "Updated", render: (row) => row.updated },
          ]}
          rowActions={[
            {
              id: "preview",
              label: (row) => "Preview " + row.title,
              allowed: () => true,
              onClick: (row) => setOpened(row.id),
            },
          ]}
          empty={
            <EmptyState
              kind="matches"
              actions={
                <Button variant="outline" onClick={() => setQuery("")}>
                  Clear search
                </Button>
              }
            />
          }
        />
      </Stack>
      <ContextTray title={selected?.title ?? "Resource preview"} open={!!selected} onClose={() => setOpened(null)}>
        {selected && (
          <Stack gap="relaxed">
            <RecordFacts
              label="Resource information"
              items={[
                { label: "Type", value: selected.type },
                { label: "Updated", value: selected.updated },
              ]}
            />
            <Surface tone="panel" padding="relaxed">
              <Stack>
                <Typography as="h3" variant="subheading">
                  Preview
                </Typography>
                <Typography as="p" variant="reading">
                  {selected.body}
                </Typography>
              </Stack>
            </Surface>
            <Typography as="p" variant="caption" tone="muted">
              Fictional text preview. File access and downloads belong to the application.
            </Typography>
          </Stack>
        )}
      </ContextTray>
    </PageFrame>
  );
}
export const Interactive: Story = {
  render: () => <ResourceExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = canvas.getByRole("searchbox", { name: "Search resources" });
    await userEvent.type(search, "checklist");
    const table = within(canvas.getByRole("table", { name: "Learning resources" }));
    await expect(table.getByRole("cell", { name: /^Source evaluation checklist$/ })).toBeVisible();
    await expect(table.queryByRole("cell", { name: /^Facilitator notes$/ })).not.toBeInTheDocument();
    const trigger = table.getByRole("button", { name: "Preview Source evaluation checklist" });
    await userEvent.click(trigger);
    const dialog = within(canvas.getByRole("dialog", { name: "Source evaluation checklist" }));
    await expect(dialog.getByText(/Identify the publisher/)).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveFocus();
    await userEvent.clear(search);
    await userEvent.type(search, "nothing matches");
    await expect(canvas.getByRole("button", { name: "Clear search" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
    await expect(canvas.getByRole("cell", { name: /^Facilitator notes$/ })).toBeVisible();
  },
};
export const VisualReview: Story = { render: () => <ResourceExample /> };
