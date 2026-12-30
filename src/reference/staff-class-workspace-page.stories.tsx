import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  Drawer,
  Notice,
  Panel,
  Stack,
  StaffClassWorkspacePage,
  type AttendanceRecord,
  type ScoreRecord,
} from "../index";
import { DiscussionExample } from "./fixtures/discussion-example";
import { exampleClassArtwork, examplePortrait } from "./fixtures/example-record-images";
import { activities, learners, meetings } from "./fixtures/pilot-teaching";
import { deferredContentLoaded } from "../testing/deferred-content";

const meta = {
  title: "07 Product pages/Instruction/Class workspace",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example({
  initial = "overview",
  facilitator = false,
  initialTopic,
}: {
  initial?: string;
  facilitator?: boolean;
  initialTopic?: string;
}) {
  const [tab, setTab] = useState(initial);
  const [opened, setOpened] = useState<string>();
  const [notice, setNotice] = useState("");
  const [attendance, setAttendance] = useState<Record<string, Record<string, AttendanceRecord>>>(() =>
    Object.fromEntries(
      learners.map((row, index) => [
        row.id,
        {
          m1: { value: index === 2 ? "late" : "present" },
          m2: { value: index === 3 ? "absent" : "present" },
          m3: { value: "", editable: true },
        },
      ]),
    ),
  );
  const [scores, setScores] = useState<Record<string, Record<string, ScoreRecord>>>(() =>
    Object.fromEntries(
      learners.map((row, index) => [
        row.id,
        {
          a1: { value: String(18 - index), state: "released" },
          a2: { value: index === 2 ? "0" : String(9 - index), state: "recorded" },
          a3: { value: "", state: "draft", editable: true },
        },
      ]),
    ),
  );
  return (
    <>
      <StaffClassWorkspacePage
        state={{
          kind: "ready",
          record: {
            name: "Digital information skills",
            imageSrc: exampleClassArtwork,
            subtitle: (facilitator ? "Room facilitator" : "Instructor") + " · Valor Academy · Fall 2026",
            status: { label: "In progress", tone: "info" },
            headerMetadata: [
              { label: "Delivery", value: "Facilitated learning" },
              { label: "Schedule", value: "Mon / Wed · 9:00 AM" },
              { label: "Location", value: "Room A" },
            ],
            summary: [
              { id: "enrolled", label: "Enrolled", value: "4" },
              { id: "sessions", label: "Delivered sessions", value: "2 / 4" },
              { id: "attendance", label: "Prior session records", value: "8 / 8" },
              ...(!facilitator ? [{ id: "review", label: "Awaiting review", value: "2" }] : []),
            ],
            facts: [
              { label: "Instructor", value: "Taylor Brooks" },
              { label: "Course", value: "Practical digital skills · Version 2" },
              { label: "Participation", value: "Credit and noncredit" },
              { label: "Next session", value: "Dec 7 · 9:00 AM" },
            ],
            roster: {
              rows: learners.map((row, index) => ({
                id: row.id,
                name: row.label,
                detail: row.detail,
                photoSrc: index === 0 ? examplePortrait : undefined,
                mode: index === 3 ? "Noncredit" : "Credit",
                status: { label: "Enrolled", tone: "success" as const },
                openAllowed: true,
              })),
              onOpen: (id) => setOpened(learners.find((row) => row.id === id)?.label),
            },
            schedule: {
              rows: meetings.map((meeting, index) => ({
                id: meeting.id,
                name: meeting.detail,
                planned: meeting.label + " · 9:00 AM",
                actual: index < 2 ? meeting.label + " · 9:02 AM" : "Not recorded",
                status: { label: index < 2 ? "Delivered" : "Scheduled", tone: "neutral" as const },
              })),
            },
          },
        }}
        selectedTab={tab}
        onTabChange={setTab}
        actions={<Button onClick={() => setOpened("Digital evidence")}>Prepare session</Button>}
        overviewContent={
          <Panel title="Next session" description="Mon, Dec 7 · Room A">
            <Stack>
              <p>Digital evidence: compare independent sources and explain the reliability of a claim.</p>
              <Button variant="outline" onClick={() => setTab("attendance")}>
                Open attendance
              </Button>
              {!facilitator && (
                <Button variant="outline" onClick={() => setTab("submissions")}>
                  Review submitted work
                </Button>
              )}
            </Stack>
          </Panel>
        }
        attendance={{
          matrix: {
            learners,
            meetings,
            records: attendance,
            options: [
              { id: "present", label: "Present" },
              { id: "late", label: "Late" },
              { id: "absent", label: "Absent" },
            ],
            onChange: (learner, meeting, value) => {
              setAttendance((previous) => ({
                ...previous,
                [learner]: { ...previous[learner], [meeting]: { value, editable: true } },
              }));
              setNotice("");
            },
          },
          actions: <Button onClick={() => setNotice("Example attendance saved.")}>Save attendance</Button>,
          notice: notice && <Notice tone="success">{notice}</Notice>,
        }}
        gradebook={
          facilitator
            ? undefined
            : {
                matrix: {
                  learners,
                  activities,
                  records: scores,
                  keyboardNavigation: true,
                  onChange: (learner, activity, value) => {
                    setScores((previous) => ({
                      ...previous,
                      [learner]: { ...previous[learner], [activity]: { value, state: "draft", editable: true } },
                    }));
                    setNotice("");
                  },
                },
                actions: <Button onClick={() => setNotice("Example grading draft saved.")}>Save grading draft</Button>,
                notice: notice && <Notice tone="success">{notice}</Notice>,
              }
        }
        discussions={facilitator ? undefined : <DiscussionExample moderator initialTopic={initialTopic} />}
        submissions={
          facilitator
            ? undefined
            : {
                state: {
                  kind: "ready",
                  rows: [
                    {
                      id: "s1",
                      learner: "Alex Morgan",
                      photoSrc: examplePortrait,
                      activity: "Evidence reflection",
                      submitted: "Dec 4 · 3:42 PM",
                      status: { label: "Awaiting review", tone: "attention" },
                      reviewAllowed: true,
                    },
                    {
                      id: "s2",
                      learner: "Sam Rivera",
                      activity: "Evidence reflection",
                      submitted: "Dec 5 · 10:15 AM",
                      status: { label: "Awaiting review", tone: "attention" },
                      reviewAllowed: true,
                    },
                  ],
                },
                onReview: (id) =>
                  setOpened(id === "s1" ? "Alex Morgan — Evidence reflection" : "Sam Rivera — Evidence reflection"),
              }
        }
      />
      <Drawer open={!!opened} title={opened ?? "Record"} onClose={() => setOpened(undefined)}>
        <p>Example record navigation.</p>
      </Drawer>
    </>
  );
}
export const VisualReview: Story = { render: () => <Example /> };
export const RosterVisualReview: Story = { render: () => <Example initial="roster" /> };
export const AttendanceVisualReview: Story = { render: () => <Example initial="attendance" /> };
export const GradebookVisualReview: Story = { render: () => <Example initial="gradebook" /> };
export const SubmissionsVisualReview: Story = { render: () => <Example initial="submissions" /> };
export const Facilitator: Story = {
  render: () => <Example facilitator />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("tab", { name: "Gradebook" })).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("tab", { name: "Attendance" }));
    await userEvent.click(
      within(c.getByRole("group", { name: "Alex Morgan — Dec 7" })).getByRole("radio", { name: "Present" }),
    );
    await userEvent.click(c.getByRole("button", { name: "Save attendance" }));
    await expect(c.getByText("Example attendance saved.")).toBeVisible();
  },
};
export const Restricted: Story = {
  render: () => (
    <StaffClassWorkspacePage
      state={{ kind: "restricted", message: "This Class is not available." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};

export const DiscussionsVisualReview: Story = { render: () => <Example initial="discussions" /> };
export const DiscussionModeration: Story = {
  render: () => <Example initial="discussions" />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Evaluating information online" }));
    await userEvent.click(c.getByRole("button", { name: "Lock discussion" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Lock discussion" })).getByRole("button", { name: "Confirm" }),
    );
    await expect(c.queryByRole("button", { name: "Post reply" })).not.toBeInTheDocument();
    await expect(c.getByRole("button", { name: "Unlock discussion" })).toBeVisible();
  },
};

export const DiscussionDetailVisualReview: Story = { render: () => <Example initial="discussions" initialTopic="a" /> };

function OperationalWorkspaceExample() {
  const [tab, setTab] = useState("overview");
  const [query, setQuery] = useState("");
  const [release, setRelease] = useState<"all" | "released" | "unreleased">("all");
  const grades = [
    {
      id: "g1",
      title: "Reflection 1",
      learner: "Alex Morgan",
      points: "8 / 10",
      detail: "Released · scored · revision 2",
    },
    {
      id: "g2",
      title: "Reflection 1",
      learner: "Jordan Lee",
      points: "No points",
      detail: "Not released · draft · revision 1",
    },
  ].filter(
    (row) =>
      (row.title + " " + row.learner).toLowerCase().includes(query.toLowerCase()) &&
      (release === "all" || (release === "released") === row.detail.startsWith("Released")),
  );
  return (
    <StaffClassWorkspacePage
      selectedTab={tab}
      onTabChange={setTab}
      connections={[{ label: "Announcements", href: "#classes/class-1/announcements" }]}
      relatedReports={[{ label: "Instructor review", href: "#reports/instructor-review" }]}
      state={{
        kind: "ready",
        record: {
          name: "AI & Digital Skills",
          subtitle: "Curriculum, schedule, roster, assignments and grading.",
          description: "This class serves both credit and noncredit learners.",
          facts: [{ label: "Curriculum", value: "Practical digital skills" }],
          curriculum: {
            rows: [{ id: "course", name: "Replaced by the activity list", version: "2", adoption: "Adopted" }],
          },
          roster: {
            rows: [
              {
                id: "l1",
                name: "Alex Morgan",
                mode: "Noncredit",
                status: { label: "Enrolled", tone: "neutral" },
                recordLinks: [{ label: "Learner record", href: "#people/alex" }],
              },
            ],
            filters: <Notice tone="info">Roster filters are supplied by the application.</Notice>,
            partial: "There may be more learners than are shown here.",
          },
        },
      }}
      curriculumActivities={{
        state: {
          kind: "ready",
          rows: [
            { id: "a1", kind: "Reading", title: "What is AI?", location: "Unit 1 / Lesson 1" },
            { id: "a2", kind: "Practice", title: "Prompting basics", location: "Unit 1 / Lesson 2" },
          ],
        },
      }}
      messages={<Notice tone="info">Class conversation.</Notice>}
      periodGrades={<Notice tone="info">Grading-period grades.</Notice>}
      studyGroups={{
        panel: <Notice tone="info">Study groups.</Notice>,
        partial: "Additional learners may exist beyond the returned roster.",
      }}
      gradeRevisions={{
        state: { kind: "ready", rows: grades },
        query,
        onQueryChange: setQuery,
        release,
        onReleaseChange: setRelease,
        outstanding: <Notice tone="info">2 submissions await review.</Notice>,
      }}
    />
  );
}

/** Messages, period grades, study groups, curriculum activities and filtered gradebook revisions. */
export const OperationalWorkspace: Story = {
  render: () => <OperationalWorkspaceExample />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("navigation", { name: "Related reports" })).toBeVisible();
    await userEvent.click(c.getByRole("tab", { name: "Curriculum" }));
    await expect(await c.findByRole("heading", { name: "Prompting basics" })).toBeVisible();
    await expect(c.queryByText("Replaced by the activity list")).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("tab", { name: "Study groups" }));
    await expect(c.getByText("Additional learners may exist beyond the returned roster.")).toBeVisible();
    await userEvent.click(c.getByRole("tab", { name: "Roster" }));
    await expect(c.getByRole("navigation", { name: "Records for Alex Morgan" })).toBeVisible();
    await userEvent.click(c.getByRole("tab", { name: "Gradebook" }));
    await expect(await c.findByText("2 submissions await review.")).toBeVisible();
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Release status" }), "unreleased");
    await expect(c.queryByRole("row", { name: /Alex Morgan/ })).not.toBeInTheDocument();
    await expect(c.getByRole("row", { name: /Jordan Lee/ })).toBeVisible();
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Release status" }), "all");
    await userEvent.type(c.getByRole("textbox", { name: "Search learner or assignment" }), "nobody");
    await expect(c.getByText("No matching grades")).toBeVisible();
  },
};
