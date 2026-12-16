import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, EmptyState, QueryState, Stack, StatusBadge, Notice } from "../../index";

const meta = {
  id: "04-application-patterns-feedback-and-recovery",
  title: "05 Interaction patterns/Feedback and recovery",
  parameters: { layout: "padded" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function RecoveryExample() {
  const [state, setState] = useState<"error" | "retrying" | "ready">("error");
  return (
    <Stack>
      <QueryState
        state={state === "ready" ? { kind: "ready" } : { kind: "error", message: "The records could not be loaded." }}
        retrying={state === "retrying"}
        retryLabel="Retry loading records"
        retryingLabel="Loading records…"
        onRetry={() => setState("retrying")}
      >
        <p>Records loaded.</p>
      </QueryState>
      {state === "retrying" && <Button onClick={() => setState("ready")}>Complete example request</Button>}
    </Stack>
  );
}
export const Recovery: Story = {
  render: () => <RecoveryExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toHaveTextContent("The records could not be loaded.");
    await userEvent.click(canvas.getByRole("button", { name: "Retry loading records" }));
    const pending = canvas.getByRole("button", { name: "Loading records…" });
    await expect(pending).toBeDisabled();
    await expect(pending).toHaveAttribute("aria-busy", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Complete example request" }));
    await expect(canvas.getByText("Records loaded.")).toBeVisible();
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
  },
};
export const DefaultAndEmpty: Story = {
  render: () => (
    <Stack>
      <QueryState state={{ kind: "loading", skeleton: "list" }}>
        <p>Not displayed</p>
      </QueryState>
      <QueryState state={{ kind: "error", message: "The records could not be loaded." }} />
      <QueryState state={{ kind: "ready", isEmpty: true }} />
      <EmptyState
        kind="matches"
        description="Try changing the filters."
        actions={<Button variant="outline">Clear filters</Button>}
      />
      <Notice tone="attention" announcement="off">
        Review the instructions before continuing.
      </Notice>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const view = canvasElement.ownerDocument.defaultView!;
    const loading = canvas.getByRole("status", { name: "Loading…" });
    await expect(loading).toHaveAttribute("data-skeleton-kind", "list");
    await expect(loading).toHaveAttribute("aria-busy", "true");
    await expect(loading.querySelector('[aria-hidden="true"]')).not.toBeNull();
    await expect(loading.querySelector("svg")).not.toBeInTheDocument();
    await expect(view.getComputedStyle(loading).borderTopWidth).toBe("0px");
    await expect(canvas.getByRole("alert")).toHaveTextContent("The records could not be loaded.");
    await expect(canvas.getByText("No records yet")).toBeVisible();
    const empty = canvasElement.querySelector('[data-empty-kind="records"]')!;
    await expect(view.getComputedStyle(empty).borderTopWidth).toBe("0px");
    await expect(canvas.getByText("No matching records")).toBeVisible();
    await expect(canvas.queryByText("Not displayed")).not.toBeInTheDocument();
  },
};

/** Review the same vocabulary in compact records and full-width feedback. */
export const SemanticColorFamilies: Story = {
  render: () => (
    <Stack gap="relaxed">
      <h1 className="font-serif text-3xl">Semantic color families</h1>
      <div className="flex flex-wrap gap-2">
        <StatusBadge>Draft</StatusBadge>
        <StatusBadge tone="info">In progress</StatusBadge>
        <StatusBadge tone="success">Verified</StatusBadge>
        <StatusBadge tone="attention">Overdue</StatusBadge>
        <StatusBadge tone="danger">Failed</StatusBadge>
      </div>
      <Notice tone="info" announcement="off">
        Your next session is scheduled.
      </Notice>
      <Notice tone="success" announcement="off">
        The attendance record is verified.
      </Notice>
      <Notice tone="attention" announcement="off">
        Three enrollment records require attention.
      </Notice>
      <Notice tone="danger" announcement="off">
        The changes could not be saved.
      </Notice>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      view = canvasElement.ownerDocument.defaultView!;
    const badge = canvas.getByText("Overdue").parentElement!;
    const notice = canvas.getByText("Three enrollment records require attention.").parentElement!;
    const probe = canvasElement.ownerDocument.createElement("span");
    probe.style.backgroundColor = "var(--status-warning-background)";
    probe.style.color = "var(--status-warning-foreground)";
    canvasElement.append(probe);
    try {
      await expect(view.getComputedStyle(badge).backgroundColor).toBe(view.getComputedStyle(probe).backgroundColor);
      await expect(view.getComputedStyle(notice).backgroundColor).toBe(view.getComputedStyle(probe).backgroundColor);
      await expect(view.getComputedStyle(notice).color).toBe(view.getComputedStyle(probe).color);
      await expect(badge.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    } finally {
      probe.remove();
    }
  },
};
