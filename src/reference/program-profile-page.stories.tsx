import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, Drawer, Grid, MetricCard, Panel, ProgramProfilePage, ReportChart, Stack } from "../index";
import { exampleClassArtwork, examplePortrait } from "./fixtures/example-record-images";

const meta = {
  title: "07 Product pages/Administration/Program profile",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Fictional measures for the Intelligence tab, composed from the public analytics exports. */
function ProgramIntelligence() {
  return (
    <Stack gap="relaxed">
      <Grid columns={4}>
        <MetricCard
          label="Seats filled"
          value="53%"
          hint="17 of 32 seats across 2 Classes"
          comparison={{ current: 53, prior: 47, basis: "previous term", format: "percent", tone: "success" }}
        />
        <MetricCard
          label="Attendance"
          value="88%"
          hint="Recorded sessions, current Classes"
          comparison={{ current: 88, prior: 86, basis: "previous term", format: "percent", tone: "success" }}
        />
        <MetricCard label="Completion" value="76%" hint="Completed Classes, last 12 months" />
        <MetricCard
          label="New enrollments"
          value="9"
          hint="Last 30 days"
          trend={{
            label: "Weekly enrollments",
            points: [
              { label: "Nov 23", value: 1 },
              { label: "Nov 30", value: 2 },
              { label: "Dec 7", value: 4 },
              { label: "Dec 14", value: 2 },
            ],
          }}
        />
      </Grid>
      <ReportChart
        headingLevel="h2"
        spec={{
          kind: "comparison",
          title: "Attendance by session",
          description: "Share of enrolled learners recorded present, past Classes.",
          valueLabel: "Attendance",
          format: "percent",
          points: [
            { id: "s1", label: "1 · Your device", value: 94 },
            { id: "s2", label: "2 · Email and video", value: 90 },
            { id: "s3", label: "3 · Reliable information", value: 86 },
            { id: "s4", label: "4 · Scams and safety", value: 92 },
            { id: "s5", label: "5 · Everyday AI tools", value: 81 },
            { id: "s6", label: "6 · Next steps", value: 79 },
          ],
        }}
      />
    </Stack>
  );
}

function Example({ manage = true }: { manage?: boolean }) {
  const [tab, setTab] = useState("overview");
  const [opened, setOpened] = useState<string>();
  return (
    <>
      <ProgramProfilePage
        state={{
          kind: "ready",
          record: {
            name: "Community Digital Skills",
            imageSrc: exampleClassArtwork,
            subtitle: "Central Community Learning · Adult education",
            description:
              "Practical digital literacy and AI learning through instructor-led workshops and guided activities.",
            status: { label: "Active", tone: "success" },
            attention: manage
              ? [
                  {
                    id: "lead",
                    title: "No program lead",
                    detail: "Learners and instructors have no one to contact.",
                    action: { label: "Assign lead", onSelect: () => setOpened("Assign lead") },
                  },
                ]
              : undefined,
            summary: [
              { id: "metric-0", label: "Offering versions", value: "3", detail: "Example scoped snapshot" },
              { id: "metric-1", label: "Active deployments", value: "2", detail: "Example scoped snapshot" },
              { id: "metric-2", label: "Active Classes", value: "5", detail: "Example scoped snapshot" },
            ],
            facts: [
              { label: "Publisher", value: "Central Community Learning" },
              { label: "Audience", value: "Adults and community learners" },
              { label: "Participation", value: "Noncredit" },
              { label: "Delivery", value: "Blended" },
            ],
            offerings: {
              rows: [
                {
                  id: "offerings-1",
                  name: "AI & Digital Skills",
                  version: "Version 2",
                  participation: "Noncredit",
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("AI & Digital Skills"),
            },
            classes: {
              rows: [
                {
                  id: "classes-1",
                  name: "Winter 2027 · Weekday mornings",
                  schedule: "Tuesdays, Jan 12 – Feb 16 · 10:00–11:30 AM",
                  location: "Community Learning Center, Room 2",
                  enrollment: "14 of 16",
                  status: { label: "Enrolling", tone: "success" },
                  openAllowed: true,
                },
                {
                  id: "classes-2",
                  name: "Spring 2027 · Evenings",
                  schedule: "Wednesdays, Apr 7 – May 12 · 6:00–7:30 PM",
                  location: "Community Learning Center, Lab",
                  enrollment: "3 of 16",
                  status: { label: "Scheduled", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: (id) =>
                setOpened(id === "classes-1" ? "Winter 2027 · Weekday mornings" : "Spring 2027 · Evenings"),
            },
            learners: manage
              ? {
                  rows: [
                    { id: "learner-1", name: "Rosa Delgado", className: "Winter 2027", enrollment: "Active" },
                    { id: "learner-2", name: "Harold Kim", className: "Winter 2027", enrollment: "Active" },
                    { id: "learner-3", name: "Mae Thompson", className: "Spring 2027", enrollment: "Pending" },
                  ],
                }
              : undefined,
            intelligence: <ProgramIntelligence />,
            deployments: {
              rows: [
                {
                  id: "deployments-1",
                  name: "Winter digital skills",
                  operation: "Central operation",
                  version: "Version 2",
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Winter digital skills"),
            },
            faculty: manage
              ? {
                  rows: [
                    {
                      id: "faculty-1",
                      name: "Jordan Williams",
                      photoSrc: examplePortrait,
                      role: "Lead instructor",
                      openAllowed: true,
                    },
                  ],
                  onOpen: () => setOpened("Jordan Williams"),
                }
              : undefined,
            outcomes: (
              <Panel title="Outcomes">
                <p>Example authorized outcomes content.</p>
              </Panel>
            ),
            versionImpact: manage ? (
              <Panel title="Version impact">
                <p>Example authorized version impact content.</p>
              </Panel>
            ) : undefined,
          },
        }}
        selectedTab={tab}
        onTabChange={setTab}
        actions={manage && <Button onClick={() => setOpened("Manage program")}>Manage program</Button>}
        overviewContent={
          <Panel title="Explore offerings">
            <Button variant="outline" onClick={() => setTab("offerings")}>
              View offerings
            </Button>
          </Panel>
        }
      />
      <Drawer title={opened ?? "Details"} open={!!opened} onClose={() => setOpened(undefined)}>
        <p>Fictional record preview. No command is persisted.</p>
      </Drawer>
    </>
  );
}

export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Community Digital Skills");
    await userEvent.click(canvas.getByRole("button", { name: "View offerings" }));
    await userEvent.click(canvas.getByRole("button", { name: "AI & Digital Skills" }));
    await expect(canvas.getByRole("dialog", { name: "AI & Digital Skills" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
  },
};
export const VisualReview: Story = { render: () => <Example /> };
export const ReadOnly: Story = {
  render: () => <Example manage={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Manage program" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("tab", { name: "Version impact" })).not.toBeInTheDocument();
  },
};
export const Restricted: Story = {
  render: () => (
    <ProgramProfilePage
      state={{ kind: "restricted", message: "This record is unavailable in your workspace." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
export const Loading: Story = {
  render: () => <ProgramProfilePage state={{ kind: "loading" }} selectedTab="overview" onTabChange={() => undefined} />,
};
export const Error: Story = {
  render: () => (
    <ProgramProfilePage
      state={{ kind: "error", message: "This record could not be loaded." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
export const Intelligence: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("region", { name: "Program needs attention" })).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Intelligence" }));
    await expect(canvas.getByText("Seats filled")).toBeVisible();
    await expect(canvas.queryByRole("region", { name: "Program needs attention" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("tab", { name: "Classes" }));
    await expect(canvas.getByRole("button", { name: "Winter 2027 · Weekday mornings" })).toBeVisible();
  },
};

function DraftExample() {
  const [tab, setTab] = useState("overview");
  const [opened, setOpened] = useState<string>();
  return (
    <>
      <ProgramProfilePage
        state={{
          kind: "ready",
          record: {
            name: "Community Health Education",
            imageSrc: exampleClassArtwork,
            subtitle: "Central Community Learning · Community series",
            description: "General community health education; no medical records.",
            status: { label: "Draft", tone: "neutral" },
            facts: [
              { label: "Format", value: "Community series" },
              { label: "Delivery", value: "Facilitated" },
              { label: "Home location", value: "Community University" },
            ],
            readiness: {
              title: "Before you publish",
              description: "Learners can't see this program until it is published.",
              items: [
                { id: "details", label: "Title and description", state: "ready" },
                { id: "location", label: "Home location", state: "ready" },
                {
                  id: "offering",
                  label: "At least one offering",
                  state: "blocked",
                  detail: "Add an offering so learners have something to enroll in.",
                  reviewAllowed: true,
                },
                { id: "lead", label: "Program lead", state: "pending", reviewAllowed: true },
              ],
              onReview: (id) => setOpened(id === "offering" ? "Add offering" : "Assign lead"),
            },
            offerings: { rows: [] },
          },
        }}
        selectedTab={tab}
        onTabChange={setTab}
        actions={<Button disabled>Publish program</Button>}
      />
      <Drawer title={opened ?? "Details"} open={!!opened} onClose={() => setOpened(undefined)}>
        <p>Fictional record preview. No command is persisted.</p>
      </Drawer>
    </>
  );
}

export const Draft: Story = {
  render: () => <DraftExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Before you publish" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /At least one offering/ }));
    await expect(canvas.getByRole("dialog", { name: "Add offering" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
  },
};
