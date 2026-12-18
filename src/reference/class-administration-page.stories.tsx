import { useState } from "react";
import { exampleClassArtwork } from "./fixtures/example-record-images";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, Drawer, ClassAdministrationPage, Notice } from "../index";

const meta = {
  title: "07 Product pages/Administration/Class administration",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [tab, setTab] = useState("overview");
  const [opened, setOpened] = useState<string>();
  return (
    <>
      <ClassAdministrationPage
        state={{
          kind: "ready",
          record: {
            name: "AI & Digital Skills",
            imageSrc: exampleClassArtwork,
            summary: [
              { id: "capacity", label: "Occupied seats", value: "12 / 20" },
              { id: "sessions", label: "Sessions", value: "4" },
            ],
            subtitle: "Winter digital skills · Central Learning Center",
            status: { label: "Scheduled", tone: "info" },
            facts: [
              { label: "Registration", value: "Open" },
              { label: "Audience", value: "Community learners" },
              { label: "Delivery mode", value: "Facilitated" },
              { label: "Capacity", value: "20 seats" },
              { label: "Occupied", value: "12 seats" },
              { label: "Sessions", value: "4" },
            ],
            curriculum: {
              rows: [
                {
                  id: "curriculum-1",
                  name: "Practical digital skills",
                  version: "Version 2",
                  adoption: "Adopted",
                  status: { label: "Pinned", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Practical digital skills"),
            },
            roster: {
              rows: [
                {
                  id: "roster-1",
                  name: "Alex Morgan",
                  mode: "Noncredit",
                  status: { label: "Enrolled", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Alex Morgan"),
            },
            schedule: {
              rows: [
                {
                  id: "schedule-1",
                  name: "Working with AI",
                  planned: "Dec 7 · 10:00 AM",
                  actual: "Not recorded",
                  status: { label: "Scheduled", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Working with AI"),
            },
            tracks: {
              rows: [
                {
                  id: "tracks-1",
                  name: "Digital essentials",
                  version: "Version 2",
                  choice: "Optional",
                  switching: "Allowed",
                  status: { label: "Available", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Digital essentials"),
            },
            staff: {
              rows: [
                {
                  id: "staff-1",
                  name: "Jordan Williams",
                  role: "Instructor",
                  interval: "Dec 7–21",
                  status: { label: "Active", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Jordan Williams"),
            },
          },
        }}
        selectedTab={tab}
        onTabChange={setTab}
      />
      <Drawer title={opened ?? "Details"} open={!!opened} onClose={() => setOpened(undefined)}>
        <p>Authorized record preview.</p>
      </Drawer>
    </>
  );
}
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("AI & Digital Skills");
    await userEvent.click(canvas.getByRole("tab", { name: "Curriculum" }));
    await userEvent.click(canvas.getByRole("button", { name: "Practical digital skills" }));
    await expect(canvas.getByRole("dialog", { name: "Practical digital skills" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "Practical digital skills" })).toHaveFocus();
  },
};
export const VisualReview: Story = { render: () => <Example /> };
export const Restricted: Story = {
  render: () => (
    <ClassAdministrationPage
      state={{ kind: "restricted", message: "This record is not available in your current workspace." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
export const Loading: Story = {
  render: () => (
    <ClassAdministrationPage state={{ kind: "loading" }} selectedTab="overview" onTabChange={() => undefined} />
  ),
};
export const Error: Story = {
  render: () => (
    <ClassAdministrationPage
      state={{ kind: "error", message: "The record could not be loaded." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};

function OperationalRecordExample() {
  const [tab, setTab] = useState("overview");
  const [submitted, setSubmitted] = useState<string>();
  const form = (label: string) => (
    <Button variant="outline" onClick={() => setSubmitted(label)}>
      {label}
    </Button>
  );
  return (
    <ClassAdministrationPage
      selectedTab={tab}
      onTabChange={setTab}
      actions={<Button variant="outline">Back to classes</Button>}
      connections={[
        { label: "Announcements", href: "#classes/class-1/announcements" },
        { label: "Teaching workspace", href: "#teaching/classes/class-1" },
      ]}
      relatedReports={[{ label: "Class attendance", href: "#reports/class-attendance" }]}
      registrationLink={
        <Notice tone="info">
          {submitted ? submitted + " submitted." : "The registration link is shared by the application."}
        </Notice>
      }
      agePolicy={<Notice tone="info">Age designation: All ages. Learners may leave alone.</Notice>}
      management={{
        registrationWindow: { form: form("Save registration window") },
        staffAssignment: { form: form("Assign staff") },
        sessionScheduling: {
          form: form("Schedule occurrence"),
          notices: ["Only part of the shared meeting catalog was loaded."],
        },
        cancellation: { form: form("Cancel occurrence") },
      }}
      state={{
        kind: "ready",
        record: {
          name: "AI & Digital Skills",
          subtitle: "Curriculum, registration, roster and staffing for this class.",
          status: { label: "Open", tone: "info" },
          facts: [
            { label: "Window state", value: "Open" },
            { label: "Capacity", value: "20" },
          ],
          pinnedCurriculum: [
            { label: "Course", value: "Practical digital skills" },
            { label: "State", value: "Pinned" },
          ],
          roster: {
            rows: [],
            restricted: "Your access does not include this Class's learner roster.",
          },
          schedule: {
            description: "Planned and actual Class-session records in this browser's local time.",
            partial: "More sessions may exist beyond this bounded schedule.",
            rows: [
              {
                id: "occurrence-1",
                name: "Working with AI",
                planned: "Dec 7, 10:00 AM to 11:00 AM",
                actual: "Not started",
                occurrence: "occurrence-1",
                launch: <Button size="sm">Join meeting</Button>,
                status: { label: "Scheduled", tone: "neutral" },
              },
            ],
          },
        },
      }}
    />
  );
}

/** Related destinations, caller-owned policy and commands framed in the rail, and restricted collections. */
export const OperationalRecord: Story = {
  render: () => <OperationalRecordExample />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("navigation", { name: "Related class records" })).toBeVisible();
    await expect(c.getByRole("navigation", { name: "Related reports" })).toBeVisible();
    await expect(c.getByRole("heading", { name: "Pinned curriculum" })).toBeVisible();
    await expect(c.getByRole("heading", { name: "Assign instructional staff" })).toBeVisible();
    await expect(c.getByText("Only part of the shared meeting catalog was loaded.")).toBeVisible();
    await expect(c.queryByRole("heading", { name: "Reserve instruction room" })).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Assign staff" }));
    await expect(c.getByText("Assign staff submitted.")).toBeVisible();
    await userEvent.click(c.getByRole("tab", { name: "Roster" }));
    await expect(c.getByText("Your access does not include this Class's learner roster.")).toBeVisible();
    await userEvent.click(c.getByRole("tab", { name: "Schedule" }));
    await expect(c.getByRole("columnheader", { name: "Occurrence" })).toBeVisible();
    await expect(c.getByRole("button", { name: "Join meeting" })).toBeVisible();
    await expect(c.getByText("More sessions may exist beyond this bounded schedule.")).toBeVisible();
  },
};
