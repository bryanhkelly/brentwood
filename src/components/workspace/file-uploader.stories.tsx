import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";
import { FileUploader, AttachmentCollection, type AttachmentItem, type FileSelectionResult } from "../../index";
import { deferredContentLoaded } from "../../testing/deferred-content";

const meta = { title: "03 Components/File uploader", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Example({ multiple = true }: { multiple?: boolean }) {
  const [items, setItems] = useState<AttachmentItem[]>([]);
  const [sequence, setSequence] = useState(0);
  function select(results: readonly FileSelectionResult[]) {
    setItems((previous) => [
      ...previous,
      ...results.map(({ file, rejection }, index): AttachmentItem => ({
        id: String(sequence + index),
        name: file.name,
        size: file.size,
        mimeType: file.type,
        state: rejection ? { kind: "rejected", detail: rejection } : { kind: "selected" },
        actions: { remove: true, cancel: true },
      })),
    ]);
    setSequence((previous) => previous + results.length);
  }
  return (
    <FileUploader
      label="Evidence files"
      multiple={multiple}
      items={items}
      constraints={{ accept: ".pdf,application/pdf", maxBytes: 16, maxFiles: multiple ? 2 : 1 }}
      onSelectFiles={select}
      actions={{
        onRemove: (id) => setItems((previous) => previous.filter((item) => item.id !== id)),
        onCancel: (id) =>
          setItems((previous) =>
            previous.map((item) => (item.id === id ? { ...item, state: { kind: "cancelled" } } : item)),
          ),
      }}
    />
  );
}
export const SelectionAndRejection: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const picker = canvas.getByLabelText("Evidence files") as HTMLInputElement;
    await userEvent.upload(picker, [
      new File(["a"], "evidence.pdf", { type: "application/pdf" }),
      new File(["a".repeat(17)], "large.pdf", { type: "application/pdf" }),
    ]);
    await expect(canvas.getByText("evidence.pdf", { exact: true })).toBeVisible();
    await expect(canvas.getByText("File exceeds the size limit.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel evidence.pdf" }));
    await expect(canvas.getByText("Cancelled", { exact: true })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove evidence.pdf" }));
    await userEvent.upload(picker, new File(["a"], "evidence.pdf", { type: "application/pdf" }));
    await expect(canvas.getByRole("button", { name: "Cancel evidence.pdf" })).toBeVisible();
  },
};
export const DropAndLimit: Story = {
  render: () => <Example multiple={false} />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const picker = canvas.getByLabelText("Evidence files");
    const transfer = new DataTransfer();
    for (const file of [
      new File(["a"], "wrong.txt", { type: "text/plain" }),
      new File(["b"], "first.pdf", { type: "application/pdf" }),
      new File(["c"], "second.pdf", { type: "application/pdf" }),
    ])
      transfer.items.add(file);
    const drop = canvas.getByRole("group", { name: "Evidence files drop area" });
    await expect(transfer.files.length).toBe(3);
    drop.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: transfer }));
    drop.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: transfer }));
    await waitFor(() => expect(canvas.getByText("File type is not allowed.")).toBeVisible());
    await expect(canvas.getByText("File count limit reached.")).toBeVisible();
    await expect(picker).toBeDisabled();
  },
};
const examples: AttachmentItem[] = [
  {
    id: "1",
    name: "community-learning-participation-evidence-with-an-intentionally-long-file-name.pdf",
    mimeType: "application/pdf",
    size: 20480,
    state: { kind: "complete" },
    actions: { preview: true, download: true, replace: true, downloadVersion: true },
    versions: [{ id: "v1", label: "Version 1", dateLabel: "Nov 30, 2026" }],
  },
  {
    id: "2",
    name: "class-recording.mp4",
    mimeType: "video/mp4",
    state: { kind: "uploading", progress: 42 },
    actions: { cancel: true },
  },
  {
    id: "3",
    name: "attendance.pdf",
    state: { kind: "failed", detail: "Connection interrupted. Retry when available." },
    actions: { retry: true },
  },
  { id: "4", name: "photo.jpg", state: { kind: "processing" } },
  { id: "5", name: "certificate.pdf", state: { kind: "queued" } },
  { id: "6", name: "application.pdf", state: { kind: "validating" } },
  { id: "7", name: "rejected.pdf", state: { kind: "rejected", detail: "File type is not allowed." } },
  { id: "8", name: "cancelled.pdf", state: { kind: "cancelled" } },
  { id: "9", name: "selected.pdf", state: { kind: "selected" } },
];
function Lifecycle() {
  const [items, setItems] = useState(examples);
  const [message, setMessage] = useState("");
  return (
    <div className="max-w-2xl space-y-3">
      <h2 className="text-lg font-semibold">File management</h2>
      <FileUploader
        label="Add supporting files"
        items={items}
        multiple
        onSelectFiles={(results) => setMessage(results.map((x) => x.file.name).join(", "))}
        actions={{
          onPreview: (id) => setMessage("Preview " + id),
          onDownload: (id) => setMessage("Download " + id),
          onReplace: (id) => setMessage("Replace " + id),
          onDownloadVersion: (id, version) => setMessage(id + " " + version),
          onRetry: (id) =>
            setItems((previous) =>
              previous.map((item) => (item.id === id ? { ...item, state: { kind: "queued" } } : item)),
            ),
          onCancel: (id) =>
            setItems((previous) =>
              previous.map((item) => (item.id === id ? { ...item, state: { kind: "cancelled" } } : item)),
            ),
        }}
      />
      <p role="status">{message}</p>
    </div>
  );
}
export const VisualReview: Story = { render: () => <Lifecycle /> };
export const LifecycleActions: Story = {
  render: () => <Lifecycle />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("progressbar")).toHaveAttribute("value", "42");
    await userEvent.click(canvas.getByRole("button", { name: "Retry attendance.pdf" }));
    await expect(canvas.queryByRole("button", { name: "Retry attendance.pdf" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel class-recording.mp4" }));
    await expect(canvas.queryByRole("progressbar")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByText("Version history (1)"));
    await userEvent.click(canvas.getByRole("button", { name: /Download .* Version 1/ }));
    await expect(canvas.getByText("1 v1")).toBeVisible();
  },
};
export const ReadOnly: Story = {
  render: () => (
    <AttachmentCollection
      items={examples.slice(0, 1)}
      readOnly
      actions={{ onPreview: () => {}, onDownload: () => {}, onReplace: () => {} }}
    />
  ),
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: /Preview / })).toBeEnabled();
    await expect(canvas.queryByRole("button", { name: /Replace / })).not.toBeInTheDocument();
  },
};

function ReplaceExample() {
  const [result, setResult] = useState("");
  return (
    <div className="max-w-xl space-y-3">
      <FileUploader
        label="Evidence"
        items={[{ id: "old", name: "original.pdf", state: { kind: "complete" }, actions: { replace: true } }]}
        constraints={{ accept: ".pdf", maxBytes: 4, maxFiles: 1 }}
        onSelectFiles={() => {}}
        onSelectReplacement={(id, selection) => setResult(selection.rejection ?? id + ": " + selection.file.name)}
      />
      <p role="status">{result}</p>
    </div>
  );
}
export const ReplacementAtCapacity: Story = {
  render: () => <ReplaceExample />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await expect(c.getByLabelText("Evidence")).toBeDisabled();
    await userEvent.click(c.getByRole("button", { name: "Replace original.pdf" }));
    const input = c.getByLabelText("Replacement for original.pdf");
    await userEvent.upload(input, new File(["12345"], "too-large.pdf", { type: "application/pdf" }));
    await expect(c.getByText("File exceeds the size limit.")).toBeVisible();
    await userEvent.upload(input, new File(["123"], "replacement.pdf", { type: "application/pdf" }));
    await expect(c.getByText("old: replacement.pdf")).toBeVisible();
    await expect(c.queryByLabelText("Replacement for original.pdf")).not.toBeInTheDocument();
    await expect(c.getByText("original.pdf", { exact: true })).toBeVisible();
  },
};
function FolderSelection() {
  const [items, setItems] = useState<AttachmentItem[]>([]);
  return (
    <FileUploader
      label="Media files"
      items={items}
      multiple
      allowFolder
      constraints={{ maxFiles: 2 }}
      onSelectFiles={(results) =>
        setItems(
          results.map(({ file, relativePath, rejection }, index) => ({
            id: String(index),
            name: file.name,
            relativePath,
            state: rejection ? { kind: "rejected", detail: rejection } : { kind: "selected" },
          })),
        )
      }
    />
  );
}
export const FolderPaths: Story = {
  render: () => <FolderSelection />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement),
      picker = c.getByLabelText("Choose folder for Media files") as HTMLInputElement;
    await expect(picker).toHaveAttribute("webkitdirectory");
    const file = new File(["photo"], "photo.jpg", { type: "image/jpeg" });
    Object.defineProperty(file, "webkitRelativePath", { value: "example/nested/photo.jpg" });
    await userEvent.upload(picker, file);
    await expect(c.getByText("example/nested/photo.jpg")).toBeVisible();
  },
};
