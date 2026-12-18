import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Breadcrumbs } from "../ui/breadcrumbs";
import { Button } from "../ui/button";
import { Link } from "../ui/link";
import { Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import { ContextualReportPage } from "./contextual-report-page";
import { NotFoundPage } from "./shared-reference-pages";
import { Panel } from "./workspace-panel";

const meta = {
  title: "06 Page archetypes/Contextual report page",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Stands in for a contextual section such as InstructorReviewPage: it renders no frame or heading. */
function ReportSection() {
  return (
    <Panel title="Submission evaluation heads" description="Counts for the selected Class. No learner ranking.">
      <Typography as="p" variant="body">
        12 submissions, 4 awaiting review.
      </Typography>
    </Panel>
  );
}

/** The host Becomuna and the reference application use around the four contextual report sections. */
export const FromReportCenter: Story = {
  render: () => (
    <ContextualReportPage
      frameId="main-content"
      title="Instructor review"
      description="Submission evaluation heads for an assigned teaching Class. No learner ranking."
      parent={{ label: "Report center", href: "#reports" }}
      actions={<Button variant="outline">Refresh</Button>}
      navigation={
        <nav aria-label="Reporting navigation">
          <Inline>
            <Link href="#intelligence">My intelligence</Link>
            <Link href="#reports">My reports</Link>
          </Inline>
        </nav>
      }
    >
      <ReportSection />
    </ContextualReportPage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const main = canvas.getByRole("main");
    await expect(main).toHaveAttribute("id", "main-content");
    await expect(main.querySelector("[data-width]")).toHaveAttribute("data-width", "dashboard");
    const heading = canvas.getByRole("heading", { level: 1, name: "Instructor review" });
    await expect(main).toHaveAccessibleName("Instructor review");
    await expect(heading).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Report center" })).toHaveAttribute("href", "#reports");
    await expect(canvas.getByRole("navigation", { name: "Reporting navigation" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Refresh" })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Submission evaluation heads" })).toBeVisible();
  },
};

/** A caller-built trail takes precedence over `parent`; the width stays caller-chosen. */
export const CustomTrailAndWidth: Story = {
  render: () => (
    <ContextualReportPage
      title="Executive scorecard"
      description="Approved own-organization observations for one UTC calendar month."
      width="wide"
      parent={{ label: "Ignored", href: "#ignored" }}
      breadcrumbs={
        <Breadcrumbs
          items={[
            { id: "home", label: "Home", href: "#home" },
            { id: "reports", label: "My reports", href: "#reports" },
            { id: "report", label: "Executive scorecard", current: true },
          ]}
        />
      }
    >
      <ReportSection />
    </ContextualReportPage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const main = canvas.getByRole("main");
    await expect(main).not.toHaveAttribute("id");
    await expect(main.querySelector("[data-width]")).toHaveAttribute("data-width", "wide");
    await expect(canvas.getByRole("link", { name: "My reports" })).toHaveAttribute("href", "#reports");
    await expect(canvas.queryByRole("link", { name: "Ignored" })).toBeNull();
  },
};

/** Every complete product page accepts `frameId` (PageFrameOptions) as the id of its `<main>`. */
export const PageFrameIdContract: Story = {
  render: () => <NotFoundPage frameId="main-content" message="This page is not available." onReturn={() => {}} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("main")).toHaveAttribute("id", "main-content");
  },
};
