import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  Drawer,
  DashboardLayout,
  DashboardPanel,
  DashboardProgress,
  DashboardTimeline,
  Grid,
  Inline,
  PageFrame,
  PageHeader,
  ProductContextSwitcher,
  ProductIcon,
  ProductShell,
  RecordFacts,
  Stack,
  MetricCard,
  StatusBadge,
  Surface,
  Typography,
  Notice,
} from "../index";
const meta = {
  title: "07 Product pages/Administration/Site leader dashboard",
  id: "07-reference-experiences-site-leader-command-center",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const sites = [
  {
    id: "north",
    label: "North community center",
    detail: "Site operations",
    learners: 86,
    prior: 78,
    programs: 4,
    sessions: 3,
    attendance: 28,
    expected: 30,
    readiness: 3,
    total: 4,
    next: "Digital information skills",
    room: "Room A",
    exception: "Staff readiness review",
    published: true,
    enrollment: true,
  },
  {
    id: "west",
    label: "West community center",
    detail: "Site preparation",
    learners: 0,
    prior: 0,
    programs: 2,
    sessions: 0,
    attendance: 0,
    expected: 0,
    readiness: 2,
    total: 4,
    next: "No sessions scheduled",
    room: "",
    exception: "Facility readiness review",
    published: false,
    enrollment: false,
  },
];
function SiteLeaderHome() {
  const [siteId, setSiteId] = useState("north"),
    [opened, setOpened] = useState(false);
  const [reviewed, setReviewed] = useState<ReadonlySet<string>>(new Set()),
    [notice, setNotice] = useState("");
  const site = sites.find((s) => s.id === siteId)!;
  const reviewRecorded = reviewed.has(site.id);
  const readiness = site.readiness + (reviewRecorded ? 1 : 0);
  return (
    <ProductShell
      groups={[
        {
          id: "site",
          label: "Site operations",
          items: [
            {
              id: "overview",
              label: "Overview",
              href: "#site-overview",
              current: true,
              icon: <ProductIcon name="overview" />,
            },
            { id: "readiness", label: "Readiness", href: "#readiness", icon: <ProductIcon name="evidence" /> },
            { id: "delivery", label: "Delivery", href: "#delivery", icon: <ProductIcon name="session" /> },
            { id: "status", label: "Site status", href: "#site-status", icon: <ProductIcon name="site" /> },
          ],
        },
      ]}
      context={
        <ProductContextSwitcher
          label="Switch site"
          options={sites}
          value={siteId}
          onChange={(id) => {
            setSiteId(id);
            setNotice("");
            setOpened(false);
          }}
        />
      }
    >
      <PageFrame id="site-overview" width="wide" aria-labelledby="site-title">
        <PageHeader
          titleId="site-title"
          title="Site leader command center"
          subtitle={site.label + " · Example reporting snapshot · December 2, 2026"}
          actions={
            <StatusBadge tone={site.enrollment ? "success" : "neutral"}>
              {site.enrollment ? "Enrollment open" : "Preparing to open"}
            </StatusBadge>
          }
        />
        <DashboardLayout
          wallpaper={
            <Surface tone="panel" padding="relaxed">
              <Stack>
                <Inline justify="between">
                  <Typography as="h2" variant="section">
                    Operational readiness
                  </Typography>
                  <StatusBadge tone={readiness === site.total ? "success" : "neutral"}>
                    {readiness} of {site.total} recorded
                  </StatusBadge>
                </Inline>
                <Typography as="p" variant="body" tone="muted">
                  Recorded milestones are not an operational approval or publication decision.
                </Typography>
                <div className="max-w-xl">
                  <DashboardProgress label="Readiness milestones" value={readiness} max={site.total} />
                </div>
                {readiness < site.total && (
                  <Inline>
                    <Button onClick={() => setOpened(true)}>Review readiness</Button>
                  </Inline>
                )}
              </Stack>
            </Surface>
          }
          primary={
            <Stack gap="relaxed">
              {notice && (
                <Notice tone="success" onDismiss={() => setNotice("")}>
                  {notice}
                </Notice>
              )}
              <Grid columns={3}>
                <MetricCard
                  surface="plain"
                  emphasis="hero"
                  label="Active learners"
                  value={site.learners}
                  comparison={
                    site.prior > 0 ? { label: "+" + (site.learners - site.prior) + " vs prior snapshot" } : undefined
                  }
                />
                <MetricCard surface="plain" label="Programs configured" value={site.programs} />
                <MetricCard surface="plain" label="Today's sessions" value={site.sessions} />
              </Grid>
              <DashboardPanel id="readiness" title="Attention and readiness">
                <Stack>
                  <Inline justify="between">
                    <div className="min-w-0">
                      <Typography as="h3" variant="subheading">
                        {site.exception}
                      </Typography>
                      <Typography as="p" variant="body" tone="muted">
                        Record the outcome of the example review.
                      </Typography>
                    </div>
                    <StatusBadge tone={reviewRecorded ? "success" : "attention"}>
                      {reviewRecorded ? "Review recorded" : "Review required"}
                    </StatusBadge>
                    <Button variant="outline" onClick={() => setOpened(true)}>
                      View readiness details
                    </Button>
                  </Inline>
                </Stack>
              </DashboardPanel>
              <DashboardPanel id="delivery" title="Learning delivery">
                <Stack>
                  {site.expected > 0 ? (
                    <DashboardProgress
                      label="Attendance records submitted"
                      value={site.attendance}
                      max={site.expected}
                      description={site.attendance + " of " + site.expected + " expected records"}
                    />
                  ) : (
                    <Typography as="p" variant="body" tone="muted">
                      No attendance records expected today.
                    </Typography>
                  )}
                  <Typography as="p" variant="body" tone="muted">
                    Attendance record coverage is separate from learner attendance rates.
                  </Typography>
                </Stack>
              </DashboardPanel>
              <DashboardPanel id="site-status" title="Site status">
                <RecordFacts
                  items={[
                    {
                      label: "Website",
                      value: (
                        <StatusBadge tone={site.published ? "success" : "neutral"}>
                          {site.published ? "Published" : "Not published"}
                        </StatusBadge>
                      ),
                    },
                    {
                      label: "Enrollment",
                      value: (
                        <StatusBadge tone={site.enrollment ? "success" : "neutral"}>
                          {site.enrollment ? "Enabled" : "Not enabled"}
                        </StatusBadge>
                      ),
                    },
                  ]}
                />
              </DashboardPanel>
            </Stack>
          }
          rail={
            <DashboardPanel title="Today's schedule">
              <DashboardTimeline
                entries={
                  site.sessions > 0
                    ? [
                        { id: "next", time: "9:00 AM", title: site.next, description: site.room + " · Instructor-led" },
                        {
                          id: "second",
                          time: "11:00 AM",
                          title: "Creative problem solving",
                          description: "Room B · Facilitated",
                        },
                        {
                          id: "third",
                          time: "2:00 PM",
                          title: "Career exploration",
                          description: "Room A · Instructor-led",
                        },
                      ]
                    : []
                }
              />
            </DashboardPanel>
          }
        />
        <Drawer title="Readiness details" open={opened} onClose={() => setOpened(false)}>
          <Stack gap="relaxed">
            <Typography as="p" variant="body">
              {site.label}
            </Typography>
            <Typography as="h3" variant="subheading">
              {site.exception}
            </Typography>
            <Typography as="p" variant="body">
              Example review evidence is available for this milestone. Recording the review does not publish the site,
              enable enrollment or establish compliance.
            </Typography>
            <StatusBadge tone={reviewRecorded ? "success" : "neutral"}>
              {reviewRecorded ? "Review recorded" : "Not yet recorded"}
            </StatusBadge>
            <Button
              disabled={reviewRecorded}
              onClick={() => {
                setReviewed((prev) => new Set([...prev, site.id]));
                setOpened(false);
                setNotice("Example readiness review recorded.");
              }}
            >
              Record readiness review
            </Button>
          </Stack>
        </Drawer>
        <Typography as="p" variant="caption" tone="muted" className="mt-6">
          Fictional scoped records. Actual site access, readiness policy, metrics and persistence belong to the
          application.
        </Typography>
      </PageFrame>
    </ProductShell>
  );
}
export const Interactive: Story = {
  render: () => <SiteLeaderHome />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Site leader command center");
    const progress = () => canvas.getByRole("progressbar", { name: "Readiness milestones" });
    await expect(progress()).toHaveAttribute("aria-valuenow", "3");
    await userEvent.click(canvas.getByRole("button", { name: "Review readiness" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Readiness details" })).getByRole("button", {
        name: "Record readiness review",
      }),
    );
    await expect(progress()).toHaveAttribute("aria-valuenow", "4");
    await expect(canvas.getByText("Example readiness review recorded.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Switch site: North community center/ }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Switch site" })).getByRole("button", {
        name: /West community center/,
      }),
    );
    await expect(progress()).toHaveAttribute("aria-valuenow", "2");
    await expect(canvas.getByText("No attendance records expected today.")).toBeVisible();
    await expect(canvas.getByText("Not published", { exact: true })).toBeVisible();
    await expect(canvas.getByText("Not enabled", { exact: true })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Switch site: West community center/ }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Switch site" })).getByRole("button", {
        name: /North community center/,
      }),
    );
    await expect(progress()).toHaveAttribute("aria-valuenow", "4");
  },
};
export const VisualReview: Story = { render: () => <SiteLeaderHome /> };
