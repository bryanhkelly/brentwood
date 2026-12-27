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
type RetainedStage = "loading" | "ready" | "refreshing" | "stale" | "offline" | "partial" | "error" | "empty-stale";
function Retained() {
  const [state, setState] = useState<RetainedStage>("loading");
  return (
    <Stack>
      <QueryState
        state={
          state === "loading"
            ? { kind: "loading", skeleton: "list" }
            : {
                kind: "ready",
                isEmpty: state === "empty-stale",
                retained:
                  state === "ready"
                    ? undefined
                    : {
                        kind: state === "empty-stale" ? "stale" : state,
                        detail: "Showing the last authorized record window.",
                        lastUpdatedLabel: "December 4, 9:00 AM",
                      },
              }
        }
        onRetry={() => setState("refreshing")}
        empty={<p>No records in the last successful response.</p>}
      >
        <div>
          <h2>Previously loaded records</h2>
          <p>Jordan Lee</p>
          <LocalDraft />
        </div>
      </QueryState>
      {state === "loading" ? (
        <Button variant="outline" onClick={() => setState("ready")}>
          Complete initial load
        </Button>
      ) : (
        <>
          <Button variant="outline" onClick={() => setState("refreshing")}>
            Start refresh
          </Button>
          <Button variant="outline" onClick={() => setState("stale")}>
            Observe stale content
          </Button>
          <Button variant="outline" onClick={() => setState("offline")}>
            Observe offline content
          </Button>
          <Button variant="outline" onClick={() => setState("partial")}>
            Observe partial response
          </Button>
          <Button variant="outline" onClick={() => setState("error")}>
            Observe retained failure
          </Button>
          <Button variant="outline" onClick={() => setState("empty-stale")}>
            Observe retained empty result
          </Button>
          <Button variant="outline" onClick={() => setState("ready")}>
            Observe completed refresh
          </Button>
        </>
      )}
    </Stack>
  );
}
export const RetainedInformation: Story = {
  render: () => <Retained />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status", { name: "Loading…" })).toHaveAttribute("aria-busy", "true");
    await expect(canvas.queryByText("Jordan Lee")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Complete initial load" }));
    await expect(canvas.getByText("Jordan Lee")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Local draft" }), "Retain this edit");
    await userEvent.click(canvas.getByRole("button", { name: "Start refresh" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Refreshing");
    await expect(canvas.getByText("Jordan Lee")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Observe stale content" }));
    await expect(canvas.getByText("Previously loaded information")).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Local draft" })).toHaveValue("Retain this edit");
    await userEvent.click(canvas.getByRole("button", { name: "Observe offline content" }));
    await expect(canvas.getByText("Offline", { exact: true })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Observe partial response" }));
    await expect(canvas.getByText("Some information unavailable")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Observe retained failure" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("Refresh failed");
    await expect(canvas.getByText("Jordan Lee")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Retry" }));
    await expect(canvas.getByText("Refreshing", { exact: true })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Observe completed refresh" }));
    await expect(canvas.queryByText("Last updated: December 4, 9:00 AM")).not.toBeInTheDocument();
    await expect(canvas.getByRole("textbox", { name: "Local draft" })).toHaveValue("Retain this edit");
    await expect(canvas.getByText("Jordan Lee")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Observe retained empty result" }));
    await expect(canvas.getByText("Previously loaded information")).toBeVisible();
    await expect(canvas.getByText("No records in the last successful response.")).toBeVisible();
    await expect(canvas.queryByText("Jordan Lee")).not.toBeInTheDocument();
  },
};
function IndependentDashboardRecovery() {
  const [section, setSection] = useState<"error" | "retrying" | "ready">("error");
  const [draft, setDraft] = useState("");
  return (
    <Stack className="max-w-sm">
      <section aria-label="Attendance summary">
        <QueryState
          state={{
            kind: "ready",
            retained:
              section === "ready"
                ? undefined
                : {
                    kind: section === "error" ? "error" : "refreshing",
                    detail: "Attendance could not be refreshed. The last confirmed summary remains available.",
                  },
          }}
          onRetry={() => setSection("retrying")}
        >
          <p>Attendance: 96%</p>
        </QueryState>
      </section>
      <section aria-label="Schedule summary">
        <QueryState state={{ kind: "ready" }}>
          <p>Next class: Design studio</p>
        </QueryState>
      </section>
      <label>
        Unsaved dashboard note
        <input value={draft} onChange={(event) => setDraft(event.target.value)} />
      </label>
      {section === "retrying" && (
        <Button variant="outline" onClick={() => setSection("ready")}>
          Complete section retry
        </Button>
      )}
    </Stack>
  );
}
export const IndependentSectionRecovery: Story = {
  render: () => <IndependentDashboardRecovery />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const attendance = within(canvas.getByRole("region", { name: "Attendance summary" }));
    await expect(attendance.getByRole("alert")).toHaveAttribute("aria-live", "assertive");
    await expect(attendance.getByText("Attendance: 96%")).toBeVisible();
    await expect(canvas.getByText("Next class: Design studio")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Unsaved dashboard note" }), "Keep this note");
    attendance.getByRole("button", { name: "Retry" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(attendance.getByRole("status")).toHaveTextContent("Refreshing");
    await expect(attendance.getByText("Attendance: 96%")).toBeVisible();
    await expect(canvas.getByText("Next class: Design studio")).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Unsaved dashboard note" })).toHaveValue("Keep this note");
    await userEvent.click(canvas.getByRole("button", { name: "Complete section retry" }));
    await expect(attendance.queryByRole("alert")).not.toBeInTheDocument();
    await expect(canvas.getByText("Next class: Design studio")).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Unsaved dashboard note" })).toHaveValue("Keep this note");
  },
};
export const EmptyOperations: Story = {
  render: () => <BackgroundOperationList items={[]} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No background operations")).toBeVisible();
  },
};
