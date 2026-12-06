import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  DashboardLayout,
  DashboardPanel,
  DashboardProgress,
  DashboardTimeline,
  Grid,
  Inline,
  PageFrame,
  PageHeader,
  ProductIcon,
  ProductShell,
  ProductContextSwitcher,
  Stack,
  StatusBadge,
  MetricCard,
  Surface,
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
      <PageFrame width="wide" aria-labelledby="guardian-title" id="overview">
        <PageHeader
          titleId="guardian-title"
          title="Family overview"
          subtitle="See learning progress, upcoming activities and updates for your selected learner."
        />
        <DashboardLayout
          wallpaper={
            <Surface tone="editorial" padding="relaxed">
              <Stack gap="standard">
                <Typography as="h2" variant="section">
                  {learner.label}
                </Typography>
                <Typography as="p" variant="reading">
                  {learner.note}
                </Typography>
                <Inline>
                  <StatusBadge tone={learner.status === "Complete" ? "success" : "info"}>{learner.status}</StatusBadge>
                  <Button variant="outline" size="lg" onClick={() => setDetail(true)}>
                    View learning details
                  </Button>
                </Inline>
              </Stack>
            </Surface>
          }
          primary={
            <Stack gap="relaxed">
              <Grid columns={3}>
                <MetricCard surface="plain" label="Active classes" value={learner.classes} />
                <MetricCard
                  surface="plain"
                  label="Lessons completed"
                  value={learner.completed + " of " + learner.total}
                />
                <MetricCard
                  surface="plain"
                  label="Attendance recorded"
                  value={learner.attendance}
                  hint="Scheduled sessions attended"
                />
              </Grid>
              <DashboardPanel id="learning" title="Learning progress">
                <Stack gap="standard">
                  <Typography as="p" variant="body">
                    {learner.next}
                  </Typography>
                  <DashboardProgress
                    label="Learner lesson progress"
                    value={learner.completed}
                    max={learner.total}
                    description="Assigned lessons completed"
                  />
                </Stack>
              </DashboardPanel>
              <DashboardPanel id="updates" title="Latest learning update">
                <Typography as="p" variant="reading">
                  {learner.note}
                </Typography>
              </DashboardPanel>
            </Stack>
          }
          rail={
            <DashboardPanel id="schedule" title="Upcoming session">
              <DashboardTimeline
                entries={[
                  {
                    id: "next",
                    time: learner.meeting.split(" · ")[0]!,
                    title: learner.next,
                    description: learner.meeting.split(" · ")[1],
                  },
                ]}
              />
            </DashboardPanel>
          }
        />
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
      </PageFrame>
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
