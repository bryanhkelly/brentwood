import { Suspense, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";
import {
  RichContentEditor,
  RichContentViewer,
  DocumentRevisionComparison,
  Stack,
  type ContentBlock,
} from "../../index";
import { QueryState } from "./query-state";
import { DeferredFeatureBoundary, useRetryableLazy } from "./deferred-feature-boundary";
const meta = { title: "03 Components/Rich content", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const initial: ContentBlock[] = [
  { id: "1", kind: "paragraph", text: "Compare supporting evidence." },
  { id: "2", kind: "quote", text: "Check the source before sharing." },
];
function Example() {
  const [blocks, setBlocks] = useState(initial);
  return (
    <Stack className="max-w-2xl">
      <RichContentEditor blocks={blocks} onChange={setBlocks} createId={() => crypto.randomUUID()} />
      <RichContentViewer blocks={blocks} label="Learner preview" />
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Example /> };
export const EditAndReorder: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Add content block" }));
    await userEvent.selectOptions(canvas.getByLabelText("Block 3 type"), "heading");
    await userEvent.type(canvas.getByLabelText("Block 3 text"), "Review sources");
    await userEvent.click(
      within(canvas.getByRole("group", { name: "Block 3 formatting" })).getByRole("button", { name: "Bold" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Move up block 3" }));
    const preview = within(canvas.getByRole("region", { name: "Learner preview" }));
    await expect(preview.getByRole("heading", { name: "Review sources" })).toBeVisible();
    await expect(canvas.getByLabelText("Block 2 text")).toHaveValue("Review sources");
    await userEvent.click(canvas.getByRole("button", { name: "Remove block 2" }));
    await expect(preview.queryByRole("heading", { name: "Review sources" })).not.toBeInTheDocument();
  },
};
export const SafeRendering: Story = {
  render: () => (
    <RichContentViewer
      blocks={[
        { id: "1", kind: "paragraph", text: "<script>alert(1)</script>" },
        { id: "2", kind: "link", text: "Unsafe link", href: "javascript:alert(1)" },
        { id: "3", kind: "link", text: "Safe reference", href: "https://example.org" },
        { id: "4", kind: "disclosure", title: "More information", text: "Supporting evidence" },
        { id: "5", kind: "numberedList", text: "First step\nSecond step" },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("<script>alert(1)</script>")).toBeVisible();
    await expect(canvasElement.querySelector("script")).toBeNull();
    await expect(canvas.queryByRole("link", { name: "Unsafe link" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: "Safe reference" })).toHaveAttribute("href", "https://example.org/");
    await userEvent.click(canvas.getByText("More information"));
    await expect(canvas.getByText("Supporting evidence")).toBeVisible();
  },
};
export const OverlappingPassages: Story = {
  render: () => (
    <RichContentViewer
      blocks={[
        {
          id: "1",
          kind: "paragraph",
          text: "Compare an independent source",
          marks: [
            { start: 8, end: 29, quote: "an independent source", kind: "link", href: "https://example.org/a" },
            { start: 11, end: 22, quote: "independent", kind: "strong" },
            { start: 0, end: 7, quote: "Compare", kind: "link", href: "javascript:alert(1)" },
          ],
        },
        {
          id: "2",
          kind: "bulletList",
          text: "Publisher\nDate",
          marks: [{ start: 10, end: 14, quote: "Date", kind: "underline" }],
        },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const links = canvas.getAllByRole("link");
    await expect(links.map((link) => link.textContent).join("")).toBe("an independent source");
    await expect(canvasElement.querySelector("a strong")).toHaveTextContent("independent");
    await expect(canvasElement.querySelector("li u")).toHaveTextContent("Date");
  },
};
export const RevisionComparison: Story = {
  render: () => (
    <DocumentRevisionComparison
      before={{ id: "1", label: "Version 1", status: "superseded", blocks: initial }}
      after={{
        id: "2",
        label: "Version 2",
        status: "published",
        blocks: [{ id: "1", kind: "paragraph", text: "Compare multiple independent sources." }],
      }}
    />
  ),
};
export const ReadOnly: Story = {
  render: () => <RichContentEditor blocks={initial} onChange={() => {}} createId={() => "unused"} readOnly />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Add content block" })).not.toBeInTheDocument();
    await expect(canvas.getByText("Compare supporting evidence.")).toBeVisible();
  },
};
export const KeyboardDeletion: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    (await c.findByRole("button", { name: "Remove block 1" })).focus();
    await userEvent.keyboard("{Enter}");
    await expect(c.getByRole("button", { name: "Remove block 1" })).toHaveFocus();
    await expect(c.getByLabelText("Block 1 text")).toHaveValue("Check the source before sharing.");
    await userEvent.keyboard("{Enter}");
    await expect(c.getByRole("button", { name: "Add content block" })).toHaveFocus();
    await expect(c.queryByRole("button", { name: "Remove block 1" })).not.toBeInTheDocument();
  },
};
function InlineFormatting() {
  const [blocks, setBlocks] = useState<ContentBlock[]>([
    { id: "p", kind: "paragraph", text: "Read the evidence." },
    { id: "r", kind: "resource", text: "Supporting resource" },
  ]);
  const renderResource = (id: string) => (id === "resource-a" ? <p>Authorized example resource</p> : null);
  return (
    <Stack>
      <RichContentEditor
        blocks={blocks}
        onChange={setBlocks}
        createId={() => crypto.randomUUID()}
        resources={[
          { id: "resource-a", label: "Evidence guide" },
          { id: "blocked", label: "Unavailable guide", disabled: true },
        ]}
        renderResource={renderResource}
      />
      <RichContentViewer blocks={blocks} renderResource={renderResource} label="Formatted preview" />
    </Stack>
  );
}
export const PassageFormatting: Story = {
  render: () => <InlineFormatting />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement),
      field = (await c.findByLabelText("Block 1 text")) as HTMLTextAreaElement;
    field.focus();
    HTMLTextAreaElement.prototype.setSelectionRange.call(field, 0, 4);
    await expect(field.selectionStart).toBe(0);
    await expect(field.selectionEnd).toBe(4);
    field.dispatchEvent(new KeyboardEvent("keyup", { key: "ArrowRight", shiftKey: true, bubbles: true }));
    await waitFor(() => expect(c.getByRole("button", { name: "Bold selection" })).toBeEnabled());
    await userEvent.click(c.getByRole("button", { name: "Bold selection" }));
    const preview = within(c.getByRole("region", { name: "Formatted preview" }));
    await expect(preview.getByText("Read").tagName).toBe("STRONG");
    await userEvent.type(field, " Carefully.", {
      initialSelectionStart: field.value.length,
      initialSelectionEnd: field.value.length,
    });
    await expect(preview.getByText("Read").tagName).toBe("STRONG");
    await expect(field).toHaveValue("Read the evidence. Carefully.");
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Block 2 resource" }), "resource-a");
    await expect(preview.getByText("Authorized example resource")).toBeVisible();
    await userEvent.clear(field);
    await userEvent.type(field, "Revised text.");
    await expect(preview.getByText("Revised text.")).toBeVisible();
  },
};

// Deferred editing surfaces recover from a failed download without a page reload.
function flakyLoader() {
  let attempts = 0;
  return () => {
    attempts += 1;
    return attempts === 1
      ? Promise.reject(new TypeError("Failed to fetch dynamically imported module: /editor-fields.js"))
      : Promise.resolve({ default: () => <p>Editor ready</p> });
  };
}
function DeferredRecovery() {
  const [load] = useState(flakyLoader);
  const [Feature, reload] = useRetryableLazy(load);
  return (
    <DeferredFeatureBoundary
      onRetry={reload}
      fallback={(retry) => <QueryState state={{ kind: "error", message: "Unable to load content." }} onRetry={retry} />}
    >
      <Suspense fallback={<QueryState state={{ kind: "loading", message: "Loading" }} />}>
        <Feature />
      </Suspense>
    </DeferredFeatureBoundary>
  );
}
export const DeferredLoadRecovery: Story = {
  render: () => <DeferredRecovery />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("Unable to load content.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /retry/i }));
    await expect(await canvas.findByText("Editor ready")).toBeVisible();
  },
};
