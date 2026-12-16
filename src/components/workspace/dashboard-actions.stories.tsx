import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  DashboardTaskQueue,
  DashboardResumeActivity,
  DashboardLayout,
  AgendaList,
  DashboardPanel,
  EditorialFeature,
  Stack,
} from "../../index";
const meta = { title: "03 Components/Dashboard actions", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Example() {
  const [opened, setOpened] = useState("");
  return (
    <DashboardLayout
      wallpaper={<EditorialFeature items={[{ id: "a", title: "Community learning", href: "#community" }]} />}
      primary={
        <Stack>
          <DashboardResumeActivity
            item={{
              id: "class",
              title: "Digital skills",
              description: "Resume the next activity.",
              progress: { label: "Course progress", value: 0, max: 4 },
              actionLabel: "Continue class",
              actionAllowed: true,
            }}
            onOpen={setOpened}
          />
          <DashboardTaskQueue
            items={[
              {
                id: "review",
                title: "Review submitted work",
                status: "Ready",
                actionAllowed: true,
                actionLabel: "Review",
              },
              { id: "blocked", title: "Restricted record", status: "Unavailable", actionAllowed: false },
            ]}
            onOpen={setOpened}
          />
          {opened && <p role="status">Requested: {opened}</p>}
        </Stack>
      }
      rail={
        <DashboardPanel title="Upcoming activities">
          <AgendaList
            entries={[
              {
                id: "1",
                date: "2026-12-07",
                timeLabel: "9:00 AM",
                title: "Community workshop",
                description: "Online session",
              },
            ]}
          />
        </DashboardPanel>
      }
    />
  );
}
export const VisualReview: Story = { render: () => <Example /> };
export const DashboardActions: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("progressbar", { name: "Course progress" })).toHaveAttribute("aria-valuenow", "0");
    await expect(canvas.queryByRole("button", { name: /Restricted record/ })).not.toBeInTheDocument();
    const review = canvas.getByRole("button", { name: "Review: Review submitted work" });
    const group = review.closest("[data-row-actions]")!;
    const edge = group.getBoundingClientRect();
    const action = review.getBoundingClientRect();
    const rtl = getComputedStyle(group).direction === "rtl";
    await expect(Math.abs(rtl ? action.left - edge.left : action.right - edge.right)).toBeLessThan(2);
    await userEvent.click(review);
    await expect(canvas.getByText("Requested: review")).toBeVisible();
    const resume = canvas.getByRole("button", { name: "Continue class" });
    await expect(resume.parentElement).toHaveAttribute("data-justify", "end");
    await userEvent.click(resume);
    await expect(canvas.getByText("Requested: class")).toBeVisible();
  },
};
function Recovery() {
  const [error, setError] = useState(true);
  return (
    <Stack>
      <DashboardTaskQueue
        items={[]}
        error={error ? "Unable to load tasks." : undefined}
        onRetry={() => setError(false)}
      />
      <DashboardResumeActivity />
    </Stack>
  );
}
export const EmptyAndRecovery: Story = {
  render: () => <Recovery />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toHaveTextContent("Unable to load tasks.");
    await userEvent.click(canvas.getByRole("button", { name: "Retry" }));
    await expect(canvas.getByText("No tasks to show.")).toBeVisible();
    await expect(canvas.getByText("No activity to resume.")).toBeVisible();
  },
};
function WorkQueue() {
  const [result, setResult] = useState("");
  return (
    <Stack>
      <DashboardTaskQueue
        limited
        items={[
          {
            id: "review",
            title: "Review evidence",
            category: "Compliance",
            priority: "high",
            responsibility: "Registrar",
            actionAllowed: true,
            actionLabel: "Open",
            actions: [
              { id: "review", label: "Review", allowed: true },
              { id: "delete", label: "Delete", allowed: false },
            ],
          },
        ]}
        onOpen={(task) => setResult(task + ":open")}
        onAction={(task, action) => setResult(task + ":" + action)}
      />
      {result && <p>Requested: {result}</p>}
    </Stack>
  );
}
export const OperationalQueue: Story = {
  render: () => <WorkQueue />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("High priority")).toBeVisible();
    await expect(c.getByText("Responsible: Registrar")).toBeVisible();
    await expect(c.getByText("1 tasks shown; more may be available.")).toBeVisible();
    await expect(c.queryByRole("button", { name: /Delete/ })).not.toBeInTheDocument();
    const review = c.getByRole("button", { name: "Review: Review evidence" });
    const open = c.getByRole("button", { name: "Open: Review evidence" });
    await expect(review.parentElement).toBe(open.parentElement);
    await expect(open.parentElement?.lastElementChild).toBe(open);
    await userEvent.click(review);
    await expect(c.getByText("Requested: review:review")).toBeVisible();
    await userEvent.click(open);
    await expect(c.getByText("Requested: review:open")).toBeVisible();
  },
};
