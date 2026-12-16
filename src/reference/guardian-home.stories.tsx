import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  GuardianDashboardPage,
  Inline,
  ProductIcon,
  ProductShell,
  ProductContextSwitcher,
  Stack,
  Typography,
  Drawer,
} from "../index";
const meta = {
  title: "07 Product pages/Guardian/Dashboard",
  id: "07-reference-experiences-guardian-home",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const learners = [
  {
    id: "alex",
    label: "Alex Morgan",
    detail: "Learner",
    classes: 2,
    completed: 3,
    total: 7,
    attendance: "5 of 6",
    next: "Digital information skills",
    meeting: "December 7 · 10:00 AM",
    note: "Reflection activity is ready to review.",
    status: "In progress" as const,
  },
  {
    id: "maya",
    label: "Maya Morgan",
    detail: "Learner",
    classes: 1,
    completed: 4,
    total: 4,
    attendance: "4 of 4",
    next: "Creative problem solving",
    meeting: "December 9 · 2:00 PM",
    note: "All assigned lessons are complete.",
    status: "Complete" as const,
  },
];
function GuardianHome() {
  const [learnerId, setLearnerId] = useState("alex"),
    [detail, setDetail] = useState(false);
  const learner = learners.find((l) => l.id === learnerId)!;
  return (
    <ProductShell
      groups={[
        {
          id: "family",
          label: "Family",
          items: [
            {
              id: "overview",
              label: "Overview",
              href: "#overview",
              current: true,
              icon: <ProductIcon name="overview" />,
            },
            { id: "learning", label: "Learning", href: "#learning", icon: <ProductIcon name="class" /> },
            { id: "schedule", label: "Schedule", href: "#schedule", icon: <ProductIcon name="calendar" /> },
            { id: "updates", label: "Updates", href: "#updates", icon: <ProductIcon name="notifications" /> },
          ],
        },
      ]}
      context={
        <ProductContextSwitcher label="Switch learner" options={learners} value={learnerId} onChange={setLearnerId} />
      }
    >
      <GuardianDashboardPage
        state={{
          kind: "ready",
          learner: {
            name: learner.label,
            update: learner.note,
            classes: learner.classes,
            progress: { value: learner.completed, max: learner.total, description: "Assigned lessons completed" },
            attendance: learner.attendance,
            currentLearning: learner.next,
            status: { label: learner.status, tone: learner.status === "Complete" ? "success" : "info" },
            upcoming: [
              {
                id: "next",
                date: "2026-12-07",
                timeLabel: learner.meeting.split(" · ")[0]!,
                title: learner.next,
                description: learner.meeting.split(" · ")[1],
              },
            ],
          },
        }}
        onViewDetails={() => setDetail(true)}
        overlays={
          <Drawer open={detail} title="Learning details" onClose={() => setDetail(false)}>
            <Stack>
              <Typography as="p" variant="reading">
                {learner.label}
              </Typography>
              <Typography as="p" variant="body">
                {learner.completed} of {learner.total} assigned lessons completed.
              </Typography>
              <Typography as="p" variant="body">
                {learner.attendance} scheduled sessions attended.
              </Typography>
              <Typography as="p" variant="caption" tone="muted">
                Illustrative authorized learner summary. Scores and attendance are not inferred from playback.
              </Typography>
              <Inline>
                <Button variant="outline" onClick={() => setDetail(false)}>
                  Close details
                </Button>
              </Inline>
            </Stack>
          </Drawer>
        }
      />
    </ProductShell>
  );
}
export const Interactive: Story = {
  render: () => <GuardianHome />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Family overview");
    await expect(canvas.getByRole("progressbar", { name: "Learner lesson progress" })).toHaveAttribute(
      "aria-valuenow",
      "3",
    );
    await userEvent.click(canvas.getByRole("button", { name: /Switch learner: Alex Morgan/ }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Switch learner" })).getByRole("button", { name: /Maya Morgan/ }),
    );
    await expect(canvas.getByRole("progressbar", { name: "Learner lesson progress" })).toHaveAttribute(
      "aria-valuenow",
      "4",
    );
    await expect(canvas.getByRole("progressbar", { name: "Learner lesson progress" })).toHaveAttribute(
      "aria-valuemax",
      "4",
    );
    await expect(canvas.queryByText("Reflection activity is ready to review.")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "View learning details" }));
    await expect(
      within(canvas.getByRole("dialog", { name: "Learning details" })).getByText("4 of 4 assigned lessons completed."),
    ).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "View learning details" })).toHaveFocus();
  },
};
export const VisualReview: Story = { render: () => <GuardianHome /> };

export const Restricted: Story = {
  render: () => <GuardianDashboardPage state={{ kind: "restricted", message: "No authorized learner context." }} />,
};
export const Loading: Story = { render: () => <GuardianDashboardPage state={{ kind: "loading" }} /> };

export const StudentCards: Story = {
  render: () => (
    <GuardianDashboardPage
      directory
      heading="My Family"
      state={{ kind: "ready", learner: { name: "Alex Morgan", upcoming: [] } }}
      learners={learners.map((student) => ({
        id: student.id,
        href: "#student-" + student.id,
        name: student.label,
        currentLearning: student.next,
        classes: student.classes,
        progress: { value: student.completed, max: student.total },
        attendance: student.attendance,
        upcoming: [{ id: student.id + "-next", date: "2026-12-07", timeLabel: student.meeting, title: student.next }],
      }))}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const students = within(canvas.getByRole("region", { name: "Your students" }));
    await expect(students.getByRole("link", { name: /Alex Morgan/ })).toHaveAttribute("href", "#student-alex");
    await expect(students.getByRole("link", { name: /Maya Morgan/ })).toHaveAttribute("href", "#student-maya");
  },
};

export const StudentProfile: Story = {
  render: () => (
    <GuardianDashboardPage
      profile
      state={{
        kind: "ready",
        learner: {
          name: "Alex Morgan",
          currentLearning: "Digital information skills",
          classes: 2,
          attendance: "5 of 6",
          upcoming: [],
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Alex Morgan");
    await expect(canvas.getByRole("heading", { name: "Alex Morgan", level: 1 })).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: "Family overview" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("region", { name: "Student intelligence" })).toBeVisible();
  },
};
