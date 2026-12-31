import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  PageSection,
  RecordList,
  RecordRow,
  WorkQueuePage,
  type WorkQueueGroup,
  type WorkQueuePageProps,
} from "../index";

const meta = {
  title: "07 Product pages/Shared/Work queue",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const groups: readonly WorkQueueGroup[] = [
  {
    id: "overdue",
    title: "Overdue",
    items: [
      {
        id: "attendance",
        title: "Record attendance for Tuesday's session",
        kind: "Attendance",
        detail: "AI & Digital Skills",
        due: "Was due Wed, Jan 13",
        status: { label: "Overdue", tone: "attention" },
        action: { label: "Record", href: "#sessions/attendance" },
      },
      {
        id: "grade",
        title: "Grade 6 essays",
        kind: "Work to grade",
        detail: "Intergenerational writing workshop",
        due: "Was due Thu, Jan 14",
        status: { label: "Overdue", tone: "attention" },
        action: { label: "Grade", href: "#classes/writing/grades" },
      },
    ],
  },
  {
    id: "today",
    title: "Due today",
    items: [
      {
        id: "application",
        title: "Maya Ortiz applied to Digital confidence",
        kind: "Application",
        detail: "North Learning Center",
        due: "Due today at 5:00 PM",
        action: { label: "Review", href: "#applications/maya" },
      },
    ],
  },
  {
    id: "later",
    title: "Later",
    total: 9,
    items: [
      {
        id: "document",
        title: "Renew the fire inspection certificate",
        kind: "Site document",
        detail: "North Learning Center",
        due: "Expires Jan 29",
        action: { label: "Open", href: "#sites/north/documents" },
      },
      {
        id: "quiz",
        title: "Checking a source",
        kind: "Quiz",
        detail: "AI & Digital Skills, as a learner",
        due: "Due Fri, Jan 22 · 11:59 PM",
        action: { label: "Start", href: "#learning/quiz" },
      },
    ],
  },
];

const kinds = [
  { id: "attendance", label: "Attendance", count: 1 },
  { id: "grade", label: "Work to grade", count: 1 },
  { id: "application", label: "Application", count: 1 },
  { id: "document", label: "Site document", count: 4 },
  { id: "quiz", label: "Quiz", count: 5 },
];

function Example(props: Partial<WorkQueuePageProps>) {
  const [kind, setKind] = useState("");
  return (
    <WorkQueuePage
      summary={[
        { id: "overdue", label: "overdue", value: 2, tone: "attention" },
        { id: "today", label: "due today", value: 1, tone: "info" },
        { id: "later", label: "later", value: 9 },
      ]}
      kinds={kinds}
      kind={kind}
      onKindChange={setKind}
      groups={groups.map((group) =>
        kind ? { ...group, total: undefined, items: group.items.filter((item) => item.id === kind) } : group,
      )}
      state={{ kind: "ready" }}
      more={kind ? undefined : { shown: 5, total: 12, onMore: () => undefined }}
      {...props}
    />
  );
}

export const VisualReview: Story = { render: () => <Example /> };

export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Work queue");
    await expect(canvas.getByRole("heading", { name: "Later (9)" })).toBeVisible();
    await expect(canvas.getByText("Showing 5 of 12")).toBeVisible();
    await expect(canvas.getByRole("link", { name: /^Grade.*Grade 6 essays/ })).toHaveAttribute(
      "href",
      "#classes/writing/grades",
    );
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Show" }), "application");
    await expect(canvas.getByRole("link", { name: /^Review/ })).toBeVisible();
    // Urgencies without work of the chosen kind leave no empty heading behind.
    await expect(canvas.queryByRole("heading", { name: /^Overdue/ })).not.toBeInTheDocument();
  },
};

/** Some of the work could not be read: what is known stays, and the page says the list is not complete. */
export const PartlyLoaded: Story = {
  render: () => (
    <Example
      state={{
        kind: "ready",
        retained: { kind: "partial", detail: "Applications could not be loaded, so this list is not complete." },
      }}
      onRetry={() => undefined}
      summary={undefined}
      groups={groups.slice(0, 1)}
      more={undefined}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/this list is not complete/)).toBeVisible();
    await expect(canvas.getByRole("link", { name: /^Record/ })).toBeVisible();
  },
};

export const NothingWaiting: Story = {
  render: () => <Example groups={[]} summary={undefined} kinds={[]} more={undefined} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Nothing is waiting for you")).toBeVisible();
    await expect(canvas.queryByRole("combobox")).not.toBeInTheDocument();
  },
};

/** A section of the caller's own after the queue. */
export const WithRelatedSection: Story = {
  render: () => (
    <Example
      groups={groups.slice(0, 1)}
      more={undefined}
      related={
        <PageSection title="Class gradebooks">
          <RecordList label="Class gradebooks">
            <RecordRow title="Intergenerational writing workshop" href="#gradebook" detail="Hybrid" />
          </RecordList>
        </PageSection>
      }
    />
  ),
};

export const Loading: Story = {
  render: () => (
    <Example
      state={{ kind: "loading", message: "Checking what is waiting.", skeleton: "list" }}
      groups={[]}
      summary={undefined}
      kinds={[]}
      more={undefined}
    />
  ),
};

export const LoadFailed: Story = {
  render: () => (
    <Example
      state={{ kind: "error", message: "What is waiting for you could not be loaded." }}
      onRetry={() => undefined}
      groups={[]}
      summary={undefined}
      kinds={[]}
      more={undefined}
    />
  ),
};
