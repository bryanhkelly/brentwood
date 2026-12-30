import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";
import { TextAnnotationPanel, Button, Stack, type TextAnnotation, type TextAnnotationDraft } from "../../index";
import { deferredContentLoaded } from "../../testing/deferred-content";
const meta = { title: "03 Components/Text annotations", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Example() {
  const [text, setText] = useState("Compare two sources before drawing a conclusion."),
    [items, setItems] = useState<TextAnnotation[]>([]),
    [draft, setDraft] = useState<TextAnnotationDraft>({ range: null, comment: "" }),
    [allowed, setAllowed] = useState(true);
  return (
    <Stack>
      <TextAnnotationPanel
        text={text}
        items={items}
        value={draft}
        onChange={setDraft}
        canAnnotate={allowed}
        onSave={() => {
          if (draft.range) {
            setItems((previous) => [
              ...previous,
              {
                id: "a" + previous.length,
                range: draft.range!,
                comment: draft.comment,
                authorLabel: "Example reviewer",
              },
            ]);
            setDraft({ range: null, comment: "" });
          }
        }}
      />
      <Button onClick={() => setText("Revised response.")}>Change revision</Button>
      <Button onClick={() => setAllowed(false)}>Withdraw edit access</Button>
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Example /> };
export const SelectAndReview: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement),
      text = c.getByRole("textbox", { name: "Submitted text" }) as HTMLTextAreaElement;
    text.focus();
    // Set a real native range, then let React commit the selection event before querying the UI.
    HTMLTextAreaElement.prototype.setSelectionRange.call(text, 0, 7);
    await expect(text.selectionStart).toBe(0);
    await expect(text.selectionEnd).toBe(7);
    text.dispatchEvent(new KeyboardEvent("keyup", { key: "ArrowRight", shiftKey: true, bubbles: true }));
    await waitFor(() => expect(c.getByText("Compare", { exact: true })).toBeVisible());
    await userEvent.type(c.getByRole("textbox", { name: /^Annotation comment/ }), "Explain the comparison.");
    await expect(c.getByRole("button", { name: "Save annotation" })).toBeEnabled();
    await userEvent.click(c.getByRole("button", { name: "Save annotation" }));
    await expect(c.getByText("Explain the comparison.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Withdraw edit access" }));
    await expect(c.queryByRole("button", { name: "Save annotation" })).not.toBeInTheDocument();
  },
};
export const StalePassage: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement),
      text = c.getByRole("textbox", { name: "Submitted text" }) as HTMLTextAreaElement;
    text.focus();
    // Set a real native range, then let React commit the selection event before querying the UI.
    HTMLTextAreaElement.prototype.setSelectionRange.call(text, 0, 7);
    await expect(text.selectionStart).toBe(0);
    await expect(text.selectionEnd).toBe(7);
    text.dispatchEvent(new KeyboardEvent("keyup", { key: "ArrowRight", shiftKey: true, bubbles: true }));
    await waitFor(() => expect(c.getByText("Compare", { exact: true })).toBeVisible());
    await userEvent.type(c.getByRole("textbox", { name: /^Annotation comment/ }), "Check this.");
    await userEvent.click(c.getByRole("button", { name: "Change revision" }));
    await expect(c.getByText("This text has changed since you selected it. Select it again.")).toBeVisible();
    // Save stays available and explains the stale selection on the passage field.
    await userEvent.click(c.getByRole("button", { name: "Save annotation" }));
    await expect(text).toHaveFocus();
    await expect(text).toHaveAttribute("aria-invalid", "true");
  },
};
