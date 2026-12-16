import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  SiteLeaderDashboardPage,
  Drawer,
  ProductContextSwitcher,
  ProductIcon,
  ProductShell,
  Stack,
  StatusBadge,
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
      <SiteLeaderDashboardPage
        snapshot={{
          name: site.label,
          snapshotLabel: "Example reporting snapshot · December 2, 2026",
          enrollment: {
            label: site.enrollment ? "Enabled" : "Not enabled",
            tone: site.enrollment ? "success" : "neutral",
          },
          website: {
            label: site.published ? "Published" : "Not published",
            tone: site.published ? "success" : "neutral",
          },
          readiness: { value: readiness, max: site.total },
          review: {
            title: site.exception,
            description: "Record the outcome of the example review.",
            status: {
              label: reviewRecorded ? "Review recorded" : "Review required",
              tone: reviewRecorded ? "success" : "attention",
            },
          },
          learners: site.learners,
          learnerComparison: site.prior > 0 ? "+" + (site.learners - site.prior) + " vs prior snapshot" : undefined,
          programs: site.programs,
          sessions: site.sessions,
          attendanceCoverage:
            site.expected > 0
              ? {
                  value: site.attendance,
                  max: site.expected,
                  description: site.attendance + " of " + site.expected + " expected records",
                }
              : undefined,
          schedule:
            site.sessions > 0
              ? [
                  {
                    id: "next",
                    date: "2026-12-07",
                    timeLabel: "9:00 AM",
                    title: site.next,
                    description: site.room + " · Instructor-led",
                  },
                  {
                    id: "second",
                    date: "2026-12-07",
                    timeLabel: "11:00 AM",
                    title: "Creative problem solving",
                    description: "Room B · Facilitated",
                  },
                  {
                    id: "third",
                    date: "2026-12-07",
                    timeLabel: "2:00 PM",
                    title: "Career exploration",
                    description: "Room A · Instructor-led",
                  },
                ]
              : [],
        }}
        onReview={() => setOpened(true)}
        notice={
          notice && (
            <Notice tone="success" onDismiss={() => setNotice("")}>
              {notice}
            </Notice>
          )
        }
        overlays={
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
        }
      />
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
    await expect(canvas.getByText("No attendance coverage information supplied.")).toBeVisible();
    await expect(canvas.getByText("Not published", { exact: true })).toBeVisible();
    await expect(
      within(canvas.getByRole("region", { name: "Site status" })).getByText("Not enabled", { exact: true }),
    ).toBeVisible();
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
