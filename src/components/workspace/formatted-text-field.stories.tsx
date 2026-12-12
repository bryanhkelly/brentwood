import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  FormattedTextField,
  RichContentViewer,
  Stack,
  Typography,
  type FormattedContentBlock,
  type FormattedTextFieldProps,
} from "../../index";

const meta = { title: "03 Components/Formatted text field", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const formatted: FormattedContentBlock[] = [
  { id: "1", kind: "heading", text: "What I checked" },
  {
    id: "2",
    kind: "paragraph",
    text: "I compared the claim with an independent source.",
    marks: [
      { start: 26, end: 47, quote: "an independent source", kind: "link", href: "https://example.org/source" },
      { start: 29, end: 40, quote: "independent", kind: "strong" },
    ],
  },
  { id: "3", kind: "bulletList", text: "Publisher\nDate\nSupporting evidence" },
  { id: "4", kind: "numberedList", text: "Find the original\nCompare it" },
];

function Example({ initial = [], ...props }: { initial?: FormattedContentBlock[] } & Partial<FormattedTextFieldProps>) {
  const [blocks, setBlocks] = useState<FormattedContentBlock[]>(initial);
  return (
    <Stack className="max-w-2xl">
      <Typography as="h2" id="response-title" variant="subheading">
        Your response
      </Typography>
      <FormattedTextField
        labelledBy="response-title"
        placeholder="Write your response here"
        blocks={blocks}
        onChange={setBlocks}
        {...props}
      />
      <RichContentViewer blocks={blocks} label="Saved response" />
    </Stack>
  );
}

export const VisualReview: Story = { render: () => <Example initial={formatted} /> };
export const Empty: Story = { render: () => <Example /> };
export const Disabled: Story = { render: () => <Example initial={formatted} disabled /> };
export const Invalid: Story = { render: () => <Example initial={formatted} invalid /> };

/** Place the caret as a person would: at the end of the writing area. */
async function write(editor: HTMLElement, text: string) {
  editor.focus();
  const selection = document.getSelection()!;
  selection.selectAllChildren(editor);
  selection.collapseToEnd();
  document.execCommand("insertText", false, text);
  await waitFor(() => expect(editor).toHaveTextContent(text));
}

function select(editor: HTMLElement, text: string) {
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const start = walker.currentNode.textContent!.indexOf(text);
    if (start < 0) continue;
    const range = document.createRange();
    range.setStart(walker.currentNode, start);
    range.setEnd(walker.currentNode, start + text.length);
    const selection = document.getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
    return;
  }
  throw Error("Text not found: " + text);
}

export const FormatsSelectedText: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = await canvas.findByRole("textbox", { name: "Your response" });
    const saved = canvas.getByRole("region", { name: "Saved response" });
    await write(editor, "Check the original source");
    select(editor, "original");
    const bold = canvas.getByRole("button", { name: "Bold" });
    await userEvent.click(bold);
    await waitFor(() => expect(saved.querySelector("strong")).toHaveTextContent(/^original$/));
    await waitFor(() => expect(bold).toHaveAttribute("aria-pressed", "true"));
    await userEvent.click(bold);
    await waitFor(() => expect(saved.querySelector("strong")).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Bulleted list" }));
    await waitFor(() => expect(within(saved).getByRole("listitem")).toHaveTextContent("Check the original source"));
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(within(saved).queryByRole("listitem")).not.toBeInTheDocument());
  },
};

export const QuotesAndMentions: Story = {
  render: () => (
    <Example
      features={["headings", "quotes"]}
      mentions={[
        { id: "jordan", label: "Jordan Lee" },
        { id: "alex", label: "Alex Morgan" },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = await canvas.findByRole("textbox", { name: "Your response" });
    const saved = canvas.getByRole("region", { name: "Saved response" });
    await write(editor, "Check the evidence");
    await userEvent.click(canvas.getByRole("button", { name: "Quote" }));
    await waitFor(() => expect(within(saved).getByRole("blockquote")).toHaveTextContent("Check the evidence"));
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Person to mention" }), "jordan");
    await userEvent.click(canvas.getByRole("button", { name: "Insert mention" }));
    await waitFor(() => expect(editor.innerHTML).toContain('data-mention-id="jordan"'));
    await waitFor(() => expect(within(saved).getByText("@Jordan Lee")).toHaveAttribute("data-mention-id", "jordan"));
  },
};

export const LinksSelectedText: Story = {
  render: () => <Example initial={[{ id: "1", kind: "paragraph", text: "Read the guide first" }]} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = await canvas.findByRole("textbox", { name: "Your response" });
    const saved = canvas.getByRole("region", { name: "Saved response" });
    editor.focus();
    select(editor, "guide");
    await userEvent.click(canvas.getByRole("button", { name: "Link" }));
    const address = canvas.getByRole("textbox", { name: "Link address" });
    await expect(address).toHaveFocus();
    await userEvent.clear(address);
    await userEvent.type(address, "javascript:alert(1)");
    await expect(canvas.getByRole("button", { name: "Add link" })).toBeDisabled();
    await userEvent.clear(address);
    await userEvent.type(address, "https://example.org/guide[Enter]");
    await waitFor(() =>
      expect(within(saved).getByRole("link", { name: "guide" })).toHaveAttribute("href", "https://example.org/guide"),
    );
    await expect(editor).toHaveFocus();
  },
};

export const PastesTextOnly: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = await canvas.findByRole("textbox", { name: "Your response" });
    await write(editor, "Note:");
    const clipboard = new DataTransfer();
    clipboard.setData("text/html", '<img src="x" onerror="alert(1)"><b style="color:red">copied</b>');
    clipboard.setData("text/plain", " copied <b>text</b>");
    // Firefox empties the clipboard data of a ClipboardEvent built by a page; userEvent supplies it readable.
    await userEvent.paste(clipboard);
    await waitFor(() => expect(editor).toHaveTextContent("Note: copied <b>text</b>"));
    await expect(editor.querySelector("img,b,[style]")).toBeNull();
  },
};
