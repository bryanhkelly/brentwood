import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ArtifactPreview, UserFlowMap, Stack, Button, type ArtifactPreviewState } from "../../index";
const meta = { title: "03 Components/Artifact and workflow preview", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Example() {
  const [state, setState] = useState<ArtifactPreviewState>({ kind: "ready", revisionLabel: "Draft 2" }),
    [message, setMessage] = useState("");
  return (
    <Stack>
      <ArtifactPreview
        title="Marketing artifact preview"
        state={state}
        onRefresh={() => setState({ kind: "loading" })}
        downloadAllowed
        onDownload={() => setMessage("Download requested")}
      >
        <p>Authorized preview content</p>
      </ArtifactPreview>
      <Button onClick={() => setState({ kind: "blocked", detail: "Claims review required." })}>
        Observe blocked preview
      </Button>
      {message && <p>{message}</p>}
      <UserFlowMap
        title="Publication review"
        stages={[
          {
            id: "a",
            title: "Prepare",
            nodes: [{ id: "draft", title: "Draft content", kind: "task", state: "complete" }],
          },
          {
            id: "b",
            title: "Review",
            nodes: [{ id: "decision", title: "Review claims", kind: "decision", state: "blocked" }],
          },
        ]}
        transitions={[{ from: "draft", to: "decision", outcome: "Ready for review", condition: "Draft supplied" }]}
      />
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Example /> };
export const PreviewAccess: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Download artifact" }));
    await expect(c.getByText("Download requested")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Observe blocked preview" }));
    await expect(c.queryByText("Authorized preview content")).not.toBeInTheDocument();
    await expect(c.queryByRole("button", { name: "Download artifact" })).not.toBeInTheDocument();
    await expect(c.getByText("Claims review required.")).toBeVisible();
    await expect(c.getByRole("table", { name: "Workflow transitions" })).toBeVisible();
  },
};
