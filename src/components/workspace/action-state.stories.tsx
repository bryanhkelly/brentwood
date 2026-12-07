import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  SaveStatus,
  QueryState,
  AsyncOperationStatus,
  Button,
  Field,
  Grid,
  Input,
  SaveButton,
  Stack,
  Typography,
  type SaveState,
  type OperationState,
} from "../../index";

const meta = {
  title: "05 Interaction patterns/Action and operation states",
  parameters: { layout: "padded" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const examples: SaveState[] = [
  { kind: "unchanged" },
  { kind: "ready" },
  { kind: "saving" },
  { kind: "saved" },
  { kind: "blocked", detail: "A required value is missing." },
  { kind: "failed", detail: "The command did not commit." },
  { kind: "conflict", detail: "Refresh the newer version before editing." },
  { kind: "partial", detail: "Saved, but the updated record could not be loaded." },
];
const operations: OperationState[] = [
  { kind: "idle" },
  { kind: "queued" },
  { kind: "running" },
  { kind: "succeeded" },
  { kind: "failed", detail: "The operation did not complete." },
  { kind: "partial", detail: "The result exists; refresh to reconcile." },
  { kind: "unavailable", detail: "The current status could not be retrieved." },
];
export const Gallery: Story = {
  render: () => (
    <Grid columns={2} gap="relaxed">
      <Stack>
        <Typography as="h2" variant="section">
          Save states
        </Typography>
        {examples.map((state) => (
          <SaveStatus key={state.kind} state={state} />
        ))}
      </Stack>
      <Stack>
        <Typography as="h2" variant="section">
          Operation states
        </Typography>
        {operations.map((state) => (
          <AsyncOperationStatus key={state.kind} title="Example operation" state={state} />
        ))}
      </Stack>
    </Grid>
  ),
};

function Recovery() {
  const [name, setName] = useState("Example program");
  const [state, setState] = useState<SaveState>({ kind: "unchanged" });
  const [attempts, setAttempts] = useState(0);
  const [refreshes, setRefreshes] = useState(0);
  return (
    <Stack className="max-w-lg">
      <Field label="Program name">
        <Input
          value={name}
          disabled={state.kind === "saving" || state.kind === "partial"}
          onChange={(event) => {
            setName(event.target.value);
            setState({ kind: "ready" });
          }}
        />
      </Field>
      <SaveButton
        state={state}
        label="Save program"
        onSave={() => {
          setAttempts((n) => n + 1);
          setState({ kind: "saving" });
        }}
        recovery={
          state.kind === "saving" ? (
            <Button
              variant="outline"
              onClick={() =>
                setState(
                  attempts === 1
                    ? { kind: "failed", detail: "The example command did not commit." }
                    : { kind: "partial", detail: "The example saved, but refresh failed." },
                )
              }
            >
              Resolve example save
            </Button>
          ) : state.kind === "partial" ? (
            <Button
              variant="outline"
              onClick={() => {
                setRefreshes((n) => n + 1);
                setState({ kind: "saved" });
              }}
            >
              Refresh saved record
            </Button>
          ) : undefined
        }
      />
      <Typography as="p" variant="caption">
        Save attempts: {attempts}. Refresh attempts: {refreshes}.
      </Typography>
    </Stack>
  );
}
export const SaveRecovery: Story = {
  render: () => <Recovery />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Save program" })).toBeDisabled();
    await userEvent.type(canvas.getByRole("textbox", { name: "Program name" }), " updated");
    await userEvent.click(canvas.getByRole("button", { name: "Save program" }));
    await expect(canvas.getByRole("button", { name: "Saving…" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Resolve example save" }));
    await expect(canvas.getByRole("textbox", { name: "Program name" })).toHaveValue("Example program updated");
    await userEvent.click(canvas.getByRole("button", { name: "Retry save" }));
    await userEvent.click(canvas.getByRole("button", { name: "Resolve example save" }));
    await expect(canvas.getByRole("button", { name: "Save program" })).toBeDisabled();
    await expect(canvas.getByRole("status")).toHaveTextContent("Saved; follow-up required");
    await userEvent.click(canvas.getByRole("button", { name: "Refresh saved record" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Saved");
    await expect(canvas.getByText("Save attempts: 2. Refresh attempts: 1.")).toBeVisible();
  },
};

export const RestrictedState: Story = {
  render: () => (
    <QueryState
      restricted="This record is unavailable in your workspace."
      error="An earlier request failed."
      loading="Refreshing earlier results."
      retained={{ kind: "stale", detail: "Previous results" }}
      onRetry={() => {}}
    >
      <Button>Private record action</Button>
    </QueryState>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("This record is unavailable in your workspace.")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Private record action" })).not.toBeInTheDocument();
    await expect(canvas.queryByText("Previous results")).not.toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: /retry/i })).not.toBeInTheDocument();
  },
};
