import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  AnnouncementBanner,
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
  Stack,
  StatusBadge,
  Surface,
  Typography,
  Drawer,
} from "../index";
const meta = {
  title: "07 Product pages/Learner/Dashboard",
  id: "07-reference-experiences-learner-home",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const classes = [
  {
    id: "digital",
    title: "Digital information skills",
    description: "Independent learning",
    completed: 2,
    total: 4,
    next: "Evaluate information sources",
  },
  {
    id: "creative",
    title: "Creative problem solving",
    description: "Facilitated learning",
    completed: 1,
    total: 3,
    next: "Develop a solution",
  },
];
function LearnerHome() {
  const [opened, setOpened] = useState<string | null>(null);
  const [banner, setBanner] = useState(true);
  const selected = classes.find((c) => c.id === opened);
  return (
    <ProductShell
      groups={[
        {
          id: "learn",
          label: "Learning",
          items: [
            { id: "home", label: "Home", href: "#home", current: true, icon: <ProductIcon name="home" /> },
            { id: "classes", label: "My classes", href: "#classes", icon: <ProductIcon name="class" /> },
            { id: "schedule", label: "Schedule", href: "#schedule", icon: <ProductIcon name="calendar" /> },
            { id: "progress", label: "Progress", href: "#progress", icon: <ProductIcon name="assessment" /> },
          ],
        },
      ]}
      context={
        <div>
          <Typography as="div" variant="body">
            Learning workspace
          </Typography>
          <Typography as="div" variant="caption" tone="muted">
            Alex Morgan
          </Typography>
        </div>
      }
    >
      <PageFrame width="wide" aria-labelledby="learner-home-title" id="home">
        {banner && (
          <div className="mb-6">
            <AnnouncementBanner title="Spring term registration" onDismiss={() => setBanner(false)}>
              Registration for the illustrative spring term closes December 15.
            </AnnouncementBanner>
          </div>
        )}
        <PageHeader
          titleId="learner-home-title"
          title="Your learning"
          subtitle="Make progress at your pace. Find your next step and stay connected."
        />
        <DashboardLayout
          wallpaper={
            <Surface tone="editorial" padding="relaxed">
              <Stack gap="standard">
                <Typography as="p" variant="caption" tone="muted">
                  CONTINUE YOUR CLASS
                </Typography>
                <Typography as="h2" variant="section">
                  Digital information skills
                </Typography>
                <Typography as="p" variant="reading">
                  Next lesson: Evaluate information sources
                </Typography>
                <div className="max-w-md">
                  <DashboardProgress
                    label="Digital information skills progress"
                    value={2}
                    max={4}
                    description="2 of 4 lessons completed"
                  />
                </div>
                <Inline>
                  <Button size="lg" onClick={() => setOpened("digital")}>
                    Continue learning <ProductIcon name="class" />
                  </Button>
                </Inline>
              </Stack>
            </Surface>
          }
          primary={
            <Stack gap="relaxed">
              <section id="classes" aria-labelledby="my-classes-title">
                <Stack>
                  <Typography id="my-classes-title" as="h2" variant="section">
                    My classes
                  </Typography>
                  <Grid columns={2}>
                    {classes.map((c) => (
                      <Surface key={c.id} tone="panel" padding="relaxed">
                        <Stack>
                          <ProductIcon name="class" size="prominent" />
                          <Typography as="h3" variant="subheading">
                            {c.title}
                          </Typography>
                          <Typography as="p" variant="body" tone="muted">
                            {c.description}
                          </Typography>
                          <DashboardProgress
                            label={c.title + " completion"}
                            value={c.completed}
                            max={c.total}
                            description={c.completed + " of " + c.total + " lessons completed"}
                          />
                          <Inline>
                            <Button variant="outline" size="lg" onClick={() => setOpened(c.id)}>
                              View class<span className="sr-only"> {c.title}</span>
                            </Button>
                          </Inline>
                        </Stack>
                      </Surface>
                    ))}
                  </Grid>
                </Stack>
              </section>
              <DashboardPanel title="Your progress" id="progress">
                <Stack>
                  <Typography as="p" variant="body">
                    3 of 7 lessons completed across your active classes.
                  </Typography>
                  <DashboardProgress label="Overall lesson progress" value={3} max={7} />
                  <StatusBadge tone="info">Learning in progress</StatusBadge>
                </Stack>
              </DashboardPanel>
            </Stack>
          }
          rail={
            <DashboardPanel id="schedule" title="Coming up">
              <DashboardTimeline
                entries={[
                  {
                    id: "1",
                    time: "Dec 7",
                    title: "Creative problem solving",
                    description: "10:00 AM · Facilitated session",
                  },
                  { id: "2", time: "Dec 9", title: "Reflection activity", description: "Digital information skills" },
                ]}
              />
            </DashboardPanel>
          }
        />
        <Drawer
          open={selected !== undefined}
          title={selected?.title ?? "Class details"}
          onClose={() => setOpened(null)}
        >
          {selected && (
            <Stack>
              <Typography as="p" variant="reading">
                {selected.description}
              </Typography>
              <DashboardProgress label="Selected class progress" value={selected.completed} max={selected.total} />
              <Typography as="h3" variant="subheading">
                Next lesson
              </Typography>
              <Typography as="p" variant="body">
                {selected.next}
              </Typography>
              <Typography as="p" variant="caption" tone="muted">
                Class details preview. The application owns the actual lesson destination.
              </Typography>
              <Inline>
                <Button variant="outline" onClick={() => setOpened(null)}>
                  Back to my learning
                </Button>
              </Inline>
            </Stack>
          )}
        </Drawer>
      </PageFrame>
    </ProductShell>
  );
}
export const Interactive: Story = {
  render: () => <LearnerHome />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Your learning");
    const next = canvas.getByRole("button", { name: "Continue learning" });
    await expect(canvas.getByRole("progressbar", { name: "Digital information skills progress" })).toHaveAttribute(
      "aria-valuenow",
      "2",
    );
    await userEvent.click(next);
    const detail = within(canvas.getByRole("dialog", { name: "Digital information skills" }));
    await expect(detail.getByText("Evaluate information sources")).toBeVisible();
    await userEvent.click(detail.getByRole("button", { name: "Back to my learning" }));
    await expect(next).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: /View class Creative problem solving/ }));
    await expect(
      within(canvas.getByRole("dialog", { name: "Creative problem solving" })).getByText("Develop a solution"),
    ).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: /View class Creative problem solving/ })).toHaveFocus();
  },
};
export const VisualReview: Story = { render: () => <LearnerHome /> };
