import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, CopyLinkButton, QRCodePanel, Stack, type QRCodeState } from "../../index";
import { deferredContentLoaded } from "../../testing/deferred-content";
const meta = { title: "03 Components/Link sharing", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Example() {
  const [url, setUrl] = useState("https://example.org/join"),
    [allowed, setAllowed] = useState(true),
    [failure, setFailure] = useState(true);
  return (
    <Stack>
      <h2>Link sharing</h2>
      <CopyLinkButton
        url={url}
        allowed={allowed}
        accessLabel="Sign-in required."
        writeText={async () => {
          if (failure) throw Error("Clipboard unavailable");
        }}
      />
      <Button onClick={() => setFailure(false)}>Allow example clipboard</Button>
      <Button onClick={() => setUrl("https://example.org/new")}>Change destination</Button>
      <Button onClick={() => setAllowed(false)}>Withdraw sharing permission</Button>
    </Stack>
  );
}
export const CopyRecovery: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Copy link" }));
    await expect(c.getByRole("textbox", { name: "Link to copy manually" })).toHaveValue("https://example.org/join");
    await userEvent.click(c.getByRole("button", { name: "Allow example clipboard" }));
    await userEvent.click(c.getByRole("button", { name: "Copy link" }));
    await expect(c.getByRole("button", { name: "Copied" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Change destination" }));
    await expect(c.getByRole("button", { name: "Copy link" })).toBeEnabled();
    await userEvent.click(c.getByRole("button", { name: "Withdraw sharing permission" }));
    await expect(c.getByRole("button", { name: "Copy link" })).toBeDisabled();
  },
};
function QRExample() {
  const [state, setState] = useState<QRCodeState>({ kind: "idle" });
  return (
    <Stack>
      <h2>QR sharing example</h2>
      <QRCodePanel
        title="Registration QR"
        allowed
        state={state}
        onGenerate={() => setState({ kind: "failed", detail: "Local QR generation failed." })}
        onRetry={() => setState({ kind: "loading" })}
        alternative={<CopyLinkButton url="https://example.org/register" allowed />}
      />
      <QRCodePanel title="Restricted QR" state={{ kind: "ready", imageSrc: "https://example.org/private.png" }} />
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <QRExample /> };
export const QRRecovery: Story = {
  render: () => <QRExample />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Show QR code" }));
    await expect(c.getByText("Local QR generation failed.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Retry" }));
    await expect(c.getByRole("status", { name: "Preparing QR code…" })).toBeVisible();
    await expect(c.getByText("QR code unavailable for this destination.")).toBeVisible();
    await expect(c.queryByRole("img")).not.toBeInTheDocument();
  },
};

// Locally generated, real PNG encoding https://example.org/register. Fictional destination.
const qrFixture =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAG8AAABvAQAAAADKvqPNAAABUElEQVR4nNVUMU7EMBAcXyKZ6iJKJEu+Z5gq1/EPPkDCA+4uD0DwA95xXU5CSskLEJbCA+wuJ3IeCpqjQOsStlt5bO/OzqwizoIL/Ii/mYIBaLTlMAM2SXcV5yUQW2yZ8dFhpeLL0+sqXmRVFS+uu97ntqA/7ta/n56ntccRz/tVNclgqlIN5lajUzJ1JIObNyBJgTow0sB5OI9a4hlM9Rg0SS8PBeTg2x4VsaUMDhiTLnZA42RwnEyDItUFJ7nB5ArStzQ5NafaLMGgbdIZDbLoOG8cqkkCl8Dh6rQ+wBXh6AUPgkEzOcthRgYbpK8GLPVcDRng3sZp3GFWYs1gqH3jxuSQow2SwaGljVnjRqNtnEwj8vzt7uPbw7rooiz+2JtGQ/WQqVsAQNXb0w0fey+8XAIAjqfLffm5sO857sZwXxu4zF1XkAZO0rP6h8v8C+W+wRs9JjLDAAAAAElFTkSuQmCC";
function ReadyQR() {
  const [allowed, setAllowed] = useState(true);
  return (
    <Stack>
      <QRCodePanel
        title="Example registration"
        allowed={allowed}
        state={{ kind: "ready", imageSrc: qrFixture }}
        downloadName="example-registration.png"
      />
      <Button onClick={() => setAllowed(false)}>Withdraw QR access</Button>
    </Stack>
  );
}
export const ReadyAndRevokedQR: Story = {
  render: () => <ReadyQR />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    const image = c.getByRole("img", { name: "QR code for Example registration" }) as HTMLImageElement;
    await image.decode();
    await expect(image.naturalWidth).toBeGreaterThan(0);
    await expect(c.getByRole("link", { name: "Download PNG" })).toHaveAttribute("download", "example-registration.png");
    await userEvent.click(c.getByRole("button", { name: "Withdraw QR access" }));
    await expect(c.queryByRole("img")).not.toBeInTheDocument();
    await expect(c.queryByRole("link", { name: "Download PNG" })).not.toBeInTheDocument();
  },
};
