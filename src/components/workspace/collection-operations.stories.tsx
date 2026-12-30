import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  SavedViewPicker,
  ColumnConfiguration,
  CollectionOperationResults,
  ImportColumnMapping,
  CollectionExportFields,
  DirectoryTable,
  Stack,
  Button,
  type CollectionExportDraft,
  type CollectionOperationItem,
} from "../../index";
import { deferredContentLoaded } from "../../testing/deferred-content";
const meta = { title: "03 Components/Collection operations", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const columns = [
  { id: "name", label: "Name", required: true },
  { id: "site", label: "Site" },
  { id: "email", label: "Email", disabled: true },
];
function Views() {
  const [view, setView] = useState(""),
    [visible, setVisible] = useState<readonly string[]>(["name", "site"]);
  const [notice, setNotice] = useState("");
  return (
    <Stack className="max-w-2xl">
      <h2 className="text-lg font-semibold">Collection configuration</h2>
      <SavedViewPicker
        views={[
          { id: "1", label: "Active learners", editable: true },
          { id: "2", label: "All learners" },
        ]}
        value={view}
        onChange={setView}
        onSave={() => setNotice("Save requested")}
        onEdit={() => setNotice("Edit requested")}
      />
      <ColumnConfiguration columns={columns} visible={visible} onChange={setVisible} />
      <DirectoryTable<{ id: string; name: string; site: string; email: string }>
        label="Learners"
        caption="Example collection"
        rows={[{ id: "1", name: "Jordan Lee", site: "North site", email: "jordan@example.org" }]}
        rowKey={(row) => row.id}
        columns={visible.map((id) => ({
          id,
          title: columns.find((column) => column.id === id)?.label ?? id,
          render: (row) => row[id as "name" | "site" | "email"],
        }))}
      />
      {notice && <p role="status">{notice}</p>}
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Views /> };
export const ConfigureView: Story = {
  render: () => <Views />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByLabelText("Saved view"), "1");
    await userEvent.click(canvas.getByRole("button", { name: "Edit saved view" }));
    await expect(canvas.getByText("Edit requested")).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: "Name (required)" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Move up Site" }));
    const table = within(canvas.getByRole("table", { name: "Learners" }));
    await expect(table.getAllByRole("columnheader")[0]).toHaveTextContent("Site");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Site" }));
    await expect(table.queryByRole("columnheader", { name: "Site" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("checkbox", { name: "Email (unavailable)" })).toBeDisabled();
  },
};
function Results() {
  const [items, setItems] = useState<CollectionOperationItem[]>([
    { id: "1", label: "Jordan Lee", state: "succeeded" },
    { id: "2", label: "Alex Morgan", state: "failed", detail: "Temporary error", retryAllowed: true },
    { id: "3", label: "Restricted record", state: "failed", detail: "Not eligible", retryAllowed: false },
  ]);
  return (
    <CollectionOperationResults
      items={items}
      onRetry={(ids) =>
        setItems((previous) =>
          previous.map((item) =>
            ids.includes(item.id) ? { ...item, state: "pending", detail: "Retry requested" } : item,
          ),
        )
      }
    />
  );
}
export const PartialFailure: Story = {
  render: () => <Results />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("1 succeeded, 2 failed");
    await userEvent.click(canvas.getByRole("button", { name: "Retry eligible failures (1)" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("1 succeeded, 1 failed, 1 pending");
    await expect(canvas.getByText("Not eligible")).toBeVisible();
  },
};
function ImportExample() {
  const [mapping, setMapping] = useState<Record<string, string>>({});
  return (
    <Stack>
      <ImportColumnMapping
        fields={[
          { id: "name", label: "Learner name", required: true },
          { id: "site", label: "Site" },
        ]}
        sourceColumns={[
          { id: "a", label: "Full name" },
          { id: "b", label: "Campus" },
        ]}
        mapping={mapping}
        onChange={setMapping}
      />
      <Button disabled={!mapping.name}>Review mapping</Button>
    </Stack>
  );
}
export const MapImport: Story = {
  render: () => <ImportExample />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Review mapping" })).toBeDisabled();
    await userEvent.selectOptions(canvas.getByLabelText(/Learner name/), "a");
    await expect(canvas.getByRole("button", { name: "Review mapping" })).toBeEnabled();
  },
};
function ExportExample() {
  const [value, setValue] = useState<CollectionExportDraft>({
    format: "",
    scope: "filtered",
    columns: ["name", "site"],
  });
  return (
    <Stack>
      <CollectionExportFields
        value={value}
        onChange={setValue}
        formats={[
          { id: "csv", label: "CSV" },
          { id: "xlsx", label: "Excel" },
        ]}
        columns={columns}
        allowedScopes={["filtered", "selected"]}
        scopeDetails={{ filtered: "12 matching records" }}
      />
      <Button disabled={!value.format}>Request export</Button>
    </Stack>
  );
}
export const ExportScope: Story = {
  render: () => <ExportExample />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("option", { name: "All records you can see" })).toBeDisabled();
    await expect(canvas.getByText("12 matching records")).toBeVisible();
    await userEvent.selectOptions(canvas.getByLabelText("Export format"), "csv");
    await userEvent.selectOptions(canvas.getByLabelText("Export scope"), "selected");
    await expect(canvas.getByRole("button", { name: "Request export" })).toBeEnabled();
  },
};
