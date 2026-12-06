import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { BackgroundOperationList, QueryState, Stack, Button, type BackgroundOperation } from "../../index";
const meta = { title: "03 Components/Operation feedback", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const initial: BackgroundOperation[] = [
  { id: "1", title: "Import learners", state: { kind: "running" }, progress: 42, actions: { cancel: true } },
  {
    id: "2",
    title: "Export records",
    state: { kind: "failed", detail: "Temporary service failure." },
    actions: { retry: true },
  },
  {
    id: "3",
    title: "Update enrollments",
    state: { kind: "partial", detail: "Two records require review." },
    actions: { retry: true, review: true },
  },
  { id: "4", title: "Prepare documents", state: { kind: "paused", detail: "Awaiting source files." } },
  {
    id: "5",
    title: "Publish catalog",
    state: { kind: "unavailable", detail: "Outcome not confirmed." },
    actions: { retry: true },
  },
];
function Operations() {
  const [items, setItems] = useState(initial),
    [review, setReview] = useState("");
  return (
    <Stack className="max-w-2xl">
      <BackgroundOperationList
        items={items}
        onCancel={(id) =>
          setItems((previous) =>
            previous.map((item) => (item.id === id ? { ...item, state: { kind: "cancelled" } } : item)),
          )
        }
        onRetry={(id) =>
          setItems((previous) =>
            previous.map((item) => (item.id === id ? { ...item, state: { kind: "queued" } } : item)),
          )
        }
        onReview={setReview}
      />
      {review && <p>Review requested: {review}</p>}
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Operations /> };
export const ExplicitRecovery: Story = {
  render: () => <Operations />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("progressbar", { name: "Import learners progress" })).toHaveValue(42);
    await expect(canvas.queryByRole("button", { name: "Retry Update enrollments" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: "Retry Publish catalog" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Review Update enrollments" }));
    await expect(canvas.getByText("Review requested: 3")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Retry Export records" }));
    await expect(canvas.getByText("Export records: Queued")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel Import learners" }));
    await expect(canvas.getByText("Import learners: Cancelled")).toBeVisible();
    await expect(canvas.queryByRole("progressbar", { name: "Import learners progress" })).not.toBeInTheDocument();
  },
};
function LocalDraft() {
  const [draft, setDraft] = useState("");
  return (
    <label>
      Local draft
      <input value={draft} onChange={(event) => setDraft(event.target.value)} />
    </label>
  );
}
function Retained() {
  const [state, setState] = useState<"offline" | "refreshing" | "stale" | "partial" | "ready">("offline");
  return (
    <Stack>
      <QueryState
        retained={
          state === "ready"
            ? undefined
            : {
                kind: state,
                detail: "Showing the last authorized record window.",
                lastUpdatedLabel: "December 4, 9:00 AM",
              }
        }
        onRetry={() => setState("refreshing")}
      >
        <div>
          <h2>Previously loaded records</h2>
          <p>Jordan Lee</p>
          <LocalDraft />
        </div>
      </QueryState>
      <Button variant="outline" onClick={() => setState("partial")}>
        Observe partial response
      </Button>
      <Button variant="outline" onClick={() => setState("ready")}>
        Observe completed refresh
      </Button>
    </Stack>
  );
}
export const RetainedInformation: Story = {
  render: () => <Retained />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Offline", { exact: true })).toBeVisible();
    await expect(canvas.getByText("Jordan Lee")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Local draft" }), "Retain this edit");
    await userEvent.click(canvas.getByRole("button", { name: "Retry" }));
    await expect(canvas.getByText("Refreshing", { exact: true })).toBeVisible();
    await expect(canvas.getByText("Jordan Lee")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Observe partial response" }));
    await expect(canvas.getByText("Some information unavailable")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Observe completed refresh" }));
    await expect(canvas.queryByText("Last updated: December 4, 9:00 AM")).not.toBeInTheDocument();
    await expect(canvas.getByRole("textbox", { name: "Local draft" })).toHaveValue("Retain this edit");
    await expect(canvas.getByText("Jordan Lee")).toBeVisible();
  },
};
export const EmptyOperations: Story = {
  render: () => <BackgroundOperationList items={[]} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No background operations")).toBeVisible();
  },
};
