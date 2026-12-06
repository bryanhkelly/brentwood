import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  ContextTray,
  DirectoryTable,
  EmptyState,
  Field,
  FilterBar,
  Grid,
  Inline,
  PageFrame,
  PageHeader,
  ProductIcon,
  ProductShell,
  RecordFacts,
  Select,
  Stack,
  StatCard,
  StatusBadge,
  Typography,
  WorkspaceNotice,
  type DirectorySort,
} from "../index";

const meta = {
  title: "07 Reference experiences/Registrar command center",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
type Application = {
  id: string;
  name: string;
  program: string;
  received: string;
  status: "Awaiting review" | "Missing documents" | "Reviewed";
  detail: string;
};
const initial: Application[] = [
  {
    id: "A-101",
    name: "Alex Morgan",
    program: "Digital skills",
    received: "Dec 1",
    status: "Awaiting review",
    detail: "Required enrollment documents received.",
  },
  {
    id: "A-102",
    name: "Jordan Lee",
    program: "Creative problem solving",
    received: "Nov 29",
    status: "Missing documents",
    detail: "Required consent document is missing.",
  },
  {
    id: "A-103",
    name: "Maya Bennett",
    program: "Digital skills",
    received: "Nov 28",
    status: "Reviewed",
    detail: "Document review recorded; enrollment decision is separate.",
  },
  {
    id: "A-104",
    name: "Sam Rivera",
    program: "Career exploration",
    received: "Dec 2",
    status: "Awaiting review",
    detail: "Required enrollment documents received.",
  },
];
function RegistrarHome() {
  const [records, setRecords] = useState(initial),
    [filter, setFilter] = useState("all"),
    [query, setQuery] = useState("");
  const [sort, setSort] = useState<DirectorySort>({ column: "name", direction: "ascending" });
  const [opened, setOpened] = useState<string | null>(null),
    [notice, setNotice] = useState("");
  const record = records.find((r) => r.id === opened);
  const awaiting = records.filter((r) => r.status === "Awaiting review").length,
    missing = records.filter((r) => r.status === "Missing documents").length;
  const rows = records
    .filter(
      (r) =>
        (filter === "all" || r.status === filter) &&
        [r.name, r.program, r.id].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        (sort.column === "program" ? a.program.localeCompare(b.program) : a.name.localeCompare(b.name)) *
        (sort.direction === "ascending" ? 1 : -1),
    );
  return (
    <ProductShell
      groups={[
        {
          id: "records",
          label: "Registration",
          items: [
            {
              id: "overview",
              label: "Overview",
              href: "#registrar-overview",
              current: true,
              icon: <ProductIcon name="overview" />,
            },
            {
              id: "applications",
              label: "Applications",
              href: "#application-queue",
              icon: <ProductIcon name="evidence" />,
            },
          ],
        },
      ]}
      context={
        <div>
          <Typography as="div" variant="body">
            Community learning center
          </Typography>
          <Typography as="div" variant="caption" tone="muted">
            Registrar workspace
          </Typography>
        </div>
      }
    >
      <PageFrame id="registrar-overview" width="wide" aria-labelledby="registrar-title">
        <PageHeader
          titleId="registrar-title"
          title="Registrar command center"
          subtitle="Enrollment records, document review and operational exceptions."
        />
        <Stack gap="relaxed">
          {notice && (
            <WorkspaceNotice tone="success" onDismiss={() => setNotice("")}>
              {notice}
            </WorkspaceNotice>
          )}
          <Grid columns={3}>
            <StatCard surface="plain" label="Applications received" value={records.length} />
            <StatCard surface="plain" label="Awaiting review" value={awaiting} />
            <StatCard surface="plain" label="Missing documents" value={missing} />
          </Grid>
          <section id="application-queue" aria-labelledby="queue-title">
            <Inline justify="between">
              <Typography as="h2" id="queue-title" variant="section">
                Enrollment work queue
              </Typography>
              <Inline>
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    setFilter("Missing documents");
                  }}
                >
                  View missing documents
                </Button>
                <Button
                  onClick={() => {
                    setQuery("");
                    setFilter("Awaiting review");
                  }}
                >
                  Review applications
                </Button>
              </Inline>
            </Inline>
            <FilterBar
              label="Applications"
              searchLabel="Search applications"
              query={query}
              onQueryChange={setQuery}
              filters={
                <Field label="Review status">
                  <Select value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option value="all">All applications</option>
                    <option>Awaiting review</option>
                    <option>Missing documents</option>
                    <option>Reviewed</option>
                  </Select>
                </Field>
              }
            />
            <DirectoryTable
              density="compact"
              label="Enrollment applications"
              caption={rows.length + " matching applications"}
              rows={rows}
              rowKey={(r) => r.id}
              sort={sort}
              onSort={setSort}
              columns={[
                {
                  id: "name",
                  title: "Applicant",
                  sortable: true,
                  render: (r) => (
                    <Stack gap="none">
                      <span className="font-medium">{r.name}</span>
                      <Typography variant="caption" tone="muted">
                        {r.id}
                      </Typography>
                    </Stack>
                  ),
                },
                { id: "program", title: "Program", sortable: true, render: (r) => r.program },
                { id: "received", title: "Received", render: (r) => r.received },
                {
                  id: "status",
                  title: "Review status",
                  render: (r) => (
                    <StatusBadge
                      tone={
                        r.status === "Missing documents" ? "attention" : r.status === "Reviewed" ? "success" : "neutral"
                      }
                    >
                      {r.status}
                    </StatusBadge>
                  ),
                },
              ]}
              rowActions={[
                { id: "open", label: (r) => "Open " + r.name, allowed: () => true, onClick: (r) => setOpened(r.id) },
              ]}
              empty={
                <EmptyState
                  kind="matches"
                  title="No matching applications"
                  actions={
                    <Button
                      variant="outline"
                      onClick={() => {
                        setQuery("");
                        setFilter("all");
                      }}
                    >
                      Clear filters
                    </Button>
                  }
                />
              }
            />
          </section>
          <ContextTray open={!!record} title={record?.name ?? "Application details"} onClose={() => setOpened(null)}>
            {record && (
              <Stack gap="relaxed">
                <RecordFacts
                  items={[
                    { label: "Application", value: record.id },
                    { label: "Program", value: record.program },
                    { label: "Received", value: record.received },
                    { label: "Review status", value: record.status },
                  ]}
                />
                <Typography as="h3" variant="subheading">
                  Document review
                </Typography>
                <Typography as="p" variant="body">
                  {record.detail}
                </Typography>
                {record.status === "Awaiting review" && (
                  <Button
                    onClick={() => {
                      setRecords((prev) =>
                        prev.map((r) =>
                          r.id === record.id
                            ? {
                                ...r,
                                status: "Reviewed",
                                detail: "Document review recorded; enrollment decision is separate.",
                              }
                            : r,
                        ),
                      );
                      setOpened(null);
                      setFilter("all");
                      setNotice("Example document review recorded.");
                    }}
                  >
                    Record document review
                  </Button>
                )}
                {record.status === "Missing documents" && (
                  <WorkspaceNotice tone="attention">
                    Resolve the missing document before recording review.
                  </WorkspaceNotice>
                )}
                <Typography as="p" variant="caption" tone="muted">
                  Document review does not approve or enroll an applicant.
                </Typography>
              </Stack>
            )}
          </ContextTray>
          <Typography as="p" variant="caption" tone="muted">
            Fictional local records. Application policy and persistence remain outside the design system.
          </Typography>
        </Stack>
      </PageFrame>
    </ProductShell>
  );
}
export const Interactive: Story = {
  render: () => <RegistrarHome />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Registrar command center");
    const table = () => within(canvas.getByRole("table", { name: "Enrollment applications" }));
    await userEvent.click(canvas.getByRole("button", { name: "View missing documents" }));
    await expect(table().getByText("Jordan Lee")).toBeVisible();
    await expect(table().queryByText("Alex Morgan")).not.toBeInTheDocument();
    await userEvent.click(table().getByRole("button", { name: "Open Jordan Lee" }));
    await expect(
      within(canvas.getByRole("dialog", { name: "Jordan Lee" })).queryByRole("button", {
        name: "Record document review",
      }),
    ).not.toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvas.getByRole("button", { name: "Review applications" }));
    await userEvent.click(table().getByRole("button", { name: "Open Alex Morgan" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Alex Morgan" })).getByRole("button", {
        name: "Record document review",
      }),
    );
    await expect(canvas.getByText("Example document review recorded.")).toBeVisible();
    const row = table().getByRole("row", { name: /Alex Morgan/ });
    await expect(within(row).getByText("Reviewed", { exact: true })).toBeVisible();
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search applications" }), "no match");
    await expect(canvas.getByText("No matching applications")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Clear filters" }));
    await expect(table().getByText("Alex Morgan")).toBeVisible();
  },
};
export const VisualReview: Story = { render: () => <RegistrarHome /> };
