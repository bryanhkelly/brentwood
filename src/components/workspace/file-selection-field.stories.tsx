import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { FileSelectionField, Stack, Button, WorkspaceNotice } from "../../index";

const meta = { title: "03 Components/File selection", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [file, setFile] = useState<File | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const error = file && file.type !== "application/pdf" ? "Choose a PDF document." : undefined;
  return (
    <Stack className="max-w-lg">
      <FileSelectionField
        label="Evidence document"
        accept=".pdf,application/pdf"
        file={file}
        onChange={(value) => {
          setFile(value);
          setConfirmed(false);
        }}
        error={error}
        description="Choose one PDF. This example does not upload the file."
      />
      <Button className="self-start" disabled={!file || !!error} onClick={() => setConfirmed(true)}>
        Confirm selection
      </Button>
      {confirmed && <WorkspaceNotice tone="success">File selection confirmed locally.</WorkspaceNotice>}
    </Stack>
  );
}
export const SelectAndClear: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const picker = canvas.getByLabelText("Evidence document") as HTMLInputElement;
    await expect(canvas.getByRole("button", { name: "Confirm selection" })).toBeDisabled();
    const file = new File(["%PDF-1.4"], "example-evidence.pdf", { type: "application/pdf" });
    await userEvent.upload(picker, file);
    await expect(picker.files?.[0]?.name).toBe("example-evidence.pdf");
    await expect(canvas.getByText("Selected: example-evidence.pdf")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Confirm selection" }));
    await expect(canvas.getByText("File selection confirmed locally.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Clear file" }));
    await expect(picker).toHaveFocus();
    await expect(picker.files?.length).toBe(0);
    await expect(canvas.getByRole("button", { name: "Confirm selection" })).toBeDisabled();
    await userEvent.upload(picker, file);
    await expect(canvas.getByRole("button", { name: "Confirm selection" })).toBeEnabled();
  },
};
