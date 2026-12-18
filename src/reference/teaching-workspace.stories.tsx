import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  ActionFooter,
  Button,
  TeachingDashboardPage,
  Drawer,
  Grid,
  Inline,
  InstructionalMedia,
  PageFrame,
  PageHeader,
  ProductIcon,
  ProductShell,
  RecordFacts,
  RecordMatrix,
  Select,
  Stack,
  MetricCard,
  StatusBadge,
  Typography,
  Notice,
  Panel,
  type InstructionalMediaState,
} from "../index";
import { exampleRecording } from "./fixtures/example-media";

const meta = {
  title: "07 Product pages/Instruction/Teaching and facilitation",
  id: "07-reference-experiences-teaching-and-facilitation",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const roster = [
  { id: "alex", label: "Alex Morgan" },
  { id: "jordan", label: "Jordan Lee" },
  { id: "maya", label: "Maya Bennett" },
];
type Attendance = Record<string, string>;
function DeliveryWorkspace({
  facilitator = false,
  commandCenter = false,
}: {
  facilitator?: boolean;
  commandCenter?: boolean;
}) {
  const [session, setSession] = useState<"scheduled" | "open" | "closed">("scheduled");
  const [media, setMedia] = useState<InstructionalMediaState>({ kind: "idle" });
  const [attendance, setAttendance] = useState<Attendance>({});
  const [saved, setSaved] = useState<Attendance>({});
  const [confirm, setConfirm] = useState(false);
  const [review, setReview] = useState(false);
  const [notice, setNotice] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [view, setView] = useState<"home" | "delivery">(commandCenter ? "home" : "delivery");
  const frame = useRef<HTMLElement>(null);
  const routeChanged = useRef(false);
  useEffect(() => {
    if (routeChanged.current) {
      frame.current?.focus();
      frame.current?.scrollIntoView({ block: "start" });
    }
  }, [view]);
  function navigate(next: "home" | "delivery") {
    routeChanged.current = true;
    setView(next);
  }
  const recorded = Object.values(saved).filter(Boolean).length;
  const dirty = roster.some((person) => (attendance[person.id] ?? "") !== (saved[person.id] ?? ""));
  const title = facilitator ? "Room facilitator workspace" : "Teaching workspace";
  const sessionLabel = session === "scheduled" ? "Scheduled" : session === "open" ? "Session open" : "Session closed";
  const reviewTray = (
    <Drawer title="Submitted work" open={review} onClose={() => setReview(false)}>
      <Stack>
        <Typography as="p" variant="reading">
          I would compare independent evidence and check the publisher.
        </Typography>
        <Typography as="p" variant="caption" tone="muted">
          This example records review only, not a grade or released feedback.
        </Typography>
        <Button
          disabled={reviewed}
          onClick={() => {
            setReviewed(true);
            setReview(false);
            setNotice("Example submission reviewed.");
          }}
        >
          Mark reviewed
        </Button>
      </Stack>
    </Drawer>
  );
  function shell(content: ReactNode) {
    return commandCenter ? (
      <ProductShell
        groups={[
          {
            id: "work",
            label: facilitator ? "Facilitation" : "Teaching",
            items: [
              {
                id: "home",
                label: "Overview",
                href: "#staff-home",
                current: view === "home",
                icon: <ProductIcon name="overview" />,
              },
              {
                id: "delivery",
                label: "Class session",
                href: "#staff-delivery",
                current: view === "delivery",
                icon: <ProductIcon name="session" />,
              },
            ],
          },
        ]}
        onNavigate={(item) => navigate(item.id === "delivery" ? "delivery" : "home")}
        context={
          <div>
            <Typography as="div" variant="body">
              Community learning center
            </Typography>
            <Typography as="div" variant="caption" tone="muted">
              {facilitator ? "Room facilitator" : "Instructor"}
            </Typography>
          </div>
        }
      >
        {content}
      </ProductShell>
    ) : (
      content
    );
  }
  if (commandCenter && view === "home")
    return shell(
      <TeachingDashboardPage
        frameRef={frame}
        mode={facilitator ? "facilitator" : "instructor"}
        subtitle="Monday, December 7 · Pacific time · Example assignments"
        session={{
          title: "Digital information skills",
          detail: "9:00–10:00 AM · Room A · " + (facilitator ? "Facilitated learning" : "Instructor-led learning"),
          objective: "Evaluate information sources",
          heading: session === "closed" ? "TODAY'S SESSION" : "YOUR NEXT SESSION",
          status: {
            label: sessionLabel,
            tone: session === "open" ? "info" : session === "closed" ? "success" : "neutral",
          },
          actionLabel:
            session === "closed" ? "View session record" : session === "open" ? "Return to session" : "Prepare session",
        }}
        metrics={[
          { label: "Assigned participants", value: roster.length },
          { label: "Attendance recorded", value: recorded + " of " + roster.length },
          {
            label: facilitator ? "Remaining sessions" : "Work awaiting review",
            value: facilitator ? (session === "closed" ? 0 : 1) : reviewed ? 0 : 1,
          },
        ]}
        attendance={{
          value: recorded,
          max: roster.length,
          status: {
            label: recorded + " of " + roster.length + " recorded",
            tone: recorded === roster.length ? "success" : "neutral",
          },
        }}
        review={
          facilitator
            ? undefined
            : {
                title: "Evaluate a claim",
                detail: "Alex Morgan · Submitted reflection",
                status: { label: reviewed ? "Reviewed" : "Awaiting review", tone: reviewed ? "success" : "neutral" },
              }
        }
        schedule={[
          {
            id: "session1",
            date: "2026-12-07",
            timeLabel: "9:00 AM",
            title: "Digital information skills",
            description: "Room A · 60 minutes",
            status: (
              <StatusBadge tone={session === "open" ? "info" : session === "closed" ? "success" : "neutral"}>
                {sessionLabel}
              </StatusBadge>
            ),
          },
        ]}
        onOpenSession={() => navigate("delivery")}
        onOpenAttendance={() => navigate("delivery")}
        onReview={facilitator ? undefined : () => setReview(true)}
        notice={
          notice && (
            <Notice tone="success" onDismiss={() => setNotice("")}>
              {notice}
            </Notice>
          )
        }
        overlays={reviewTray}
      />,
    );

  return shell(
    <PageFrame
      ref={frame}
      id={commandCenter ? "staff-delivery" : undefined}
      width="wide"
      aria-labelledby="delivery-title"
    >
      <PageHeader
        titleId="delivery-title"
        title={title}
        subtitle="Digital information skills · Monday, December 7 · 9:00 AM Pacific"
        actions={
          <>
            {commandCenter && (
              <Button variant="outline" onClick={() => navigate("home")}>
                Back to overview
              </Button>
            )}
            <StatusBadge tone={session === "open" ? "info" : session === "closed" ? "success" : "neutral"}>
              {sessionLabel}
            </StatusBadge>
          </>
        }
      />
      <Stack gap="relaxed" className="mt-6">
        {notice && (
          <Notice tone="success" onDismiss={() => setNotice("")}>
            {notice}
          </Notice>
        )}
        <Grid columns={3}>
          <MetricCard label="Participants" value={roster.length} />
          <MetricCard label="Attendance recorded" value={Object.values(saved).filter(Boolean).length} />
          <MetricCard
            label={facilitator ? "Session state" : "Work awaiting review"}
            value={
              facilitator
                ? session === "scheduled"
                  ? "Scheduled"
                  : session === "open"
                    ? "Open"
                    : "Closed"
                : reviewed
                  ? 0
                  : 1
            }
          />
        </Grid>
        <Panel
          title="Assigned class session"
          description="Room A · Digital skills · Session 1"
          actions={
            session === "scheduled" ? (
              <Button
                onClick={() => {
                  setSession("open");
                  setNotice("Example session opened.");
                }}
              >
                Open session
              </Button>
            ) : session === "open" ? (
              <Button variant="outline" disabled={dirty} onClick={() => setConfirm(true)}>
                Close session
              </Button>
            ) : undefined
          }
        >
          <Stack>
            <RecordFacts
              items={[
                { label: "Delivery", value: facilitator ? "Facilitated learning" : "Instructor-led learning" },
                { label: "Learning objective", value: "Evaluate information sources" },
                { label: "Scheduled time", value: "9:00–10:00 AM Pacific" },
              ]}
            />
            <Typography as="p" variant="body" tone="muted">
              Class sessions, individual attendance, playback and learner completion are separate records.
            </Typography>
          </Stack>
        </Panel>
        <Panel title={facilitator ? "Shared-screen instruction" : "Instructional material"}>
          <Stack>
            <InstructionalMedia
              title="Source evaluation recording"
              state={
                session === "open"
                  ? media
                  : { kind: "unavailable", message: "Open the example session to access its recording." }
              }
              onActivate={() => setMedia(exampleRecording)}
              onError={() => setMedia({ kind: "error", message: "Recording could not be played." })}
            />
            <Typography as="p" variant="caption" tone="muted">
              Playback does not automatically mark any participant present or complete.
            </Typography>
          </Stack>
        </Panel>
        <Panel title="Session attendance">
          <Stack>
            <RecordMatrix
              label="Session attendance"
              caption="Example assigned participants"
              rowLabel="Participant"
              rows={roster}
              columns={[{ id: "status", label: "Attendance" }]}
              renderCell={(row) => (
                <Select
                  aria-label={row.label + " attendance"}
                  disabled={session !== "open"}
                  value={attendance[row.id] ?? ""}
                  onChange={(event) => {
                    setAttendance((previous) => ({ ...previous, [row.id]: event.target.value }));
                    setNotice("");
                  }}
                >
                  <option value="">Not recorded</option>
                  <option>Present</option>
                  <option>Absent</option>
                  <option>Excused</option>
                </Select>
              )}
            />
            {session === "open" && (
              <ActionFooter layout="inline">
                <Button
                  disabled={!dirty}
                  onClick={() => {
                    setSaved({ ...attendance });
                    setNotice("Example attendance saved.");
                  }}
                >
                  Save attendance
                </Button>
                <Button variant="outline" disabled={!dirty} onClick={() => setAttendance({ ...saved })}>
                  Discard attendance changes
                </Button>
              </ActionFooter>
            )}
          </Stack>
        </Panel>
        {!facilitator && (
          <Panel title="Review queue" description="Instructor review is separate from session delivery.">
            <Inline justify="between">
              <Stack gap="compact">
                <Typography as="p" variant="subheading">
                  Evaluate a claim · Alex Morgan
                </Typography>
                <StatusBadge tone={reviewed ? "success" : "neutral"}>
                  {reviewed ? "Reviewed" : "Awaiting review"}
                </StatusBadge>
              </Stack>
              <Button variant="outline" onClick={() => setReview(true)}>
                Open submission
              </Button>
            </Inline>
          </Panel>
        )}
        {reviewTray}
        <ActionDialog
          open={confirm}
          title="Close class session"
          description="Close the example delivery session. Previously saved attendance remains unchanged."
          confirmLabel="Close session"
          onClose={() => setConfirm(false)}
          onConfirm={() => {
            setConfirm(false);
            setSession("closed");
            setMedia({ kind: "idle" });
            setNotice("Example session closed.");
          }}
        />
        <Typography as="p" variant="caption" tone="muted">
          Fictional local example. Role-specific actions and permissions must be supplied by the application.
        </Typography>
      </Stack>
    </PageFrame>,
  );
}
async function exerciseSession(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  const participant = canvas.getByRole("combobox", { name: "Alex Morgan attendance" });
  await expect(participant).toBeDisabled();
  await userEvent.click(canvas.getByRole("button", { name: "Open session" }));
  await expect(participant).toBeEnabled();
  await userEvent.click(canvas.getByRole("button", { name: "Open recording" }));
  await expect(canvasElement.querySelector("video")).toBeInTheDocument();
  await expect(participant).toHaveValue("");
  await userEvent.selectOptions(participant, "Present");
  await expect(canvas.getByRole("button", { name: "Close session" })).toBeDisabled();
  await userEvent.click(canvas.getByRole("button", { name: "Save attendance" }));
  await expect(canvas.getByText("Example attendance saved.")).toBeVisible();
  await userEvent.click(canvas.getByRole("button", { name: "Close session" }));
  await userEvent.click(
    within(canvas.getByRole("dialog", { name: "Close class session" })).getByRole("button", { name: "Close session" }),
  );
  await expect(participant).toBeDisabled();
  await expect(participant).toHaveValue("Present");
  await expect(canvasElement.querySelector("video")).toBeNull();
  await expect(canvas.getByText("Example session closed.")).toBeVisible();
}
export const Teacher: Story = {
  render: () => <DeliveryWorkspace />,
  play: async ({ canvasElement }) => {
    await exerciseSession(canvasElement);
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open submission" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Submitted work" })).getByRole("button", { name: "Mark reviewed" }),
    );
    await expect(canvas.getByText("Example submission reviewed.")).toBeVisible();
  },
};
export const Facilitator: Story = {
  render: () => <DeliveryWorkspace facilitator />,
  play: async ({ canvasElement }) => {
    await exerciseSession(canvasElement);
    await expect(within(canvasElement).queryByRole("button", { name: "Open submission" })).not.toBeInTheDocument();
  },
};
export const TeacherVisualReview: Story = { render: () => <DeliveryWorkspace /> };

export const TeacherCommandCenter: Story = {
  render: () => <DeliveryWorkspace commandCenter />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Teaching command center");
    await userEvent.click(canvas.getByRole("button", { name: "Review submitted work" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Submitted work" })).getByRole("button", { name: "Mark reviewed" }),
    );
    await expect(canvas.getByText("Reviewed", { exact: true })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Prepare session" }));
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Teaching workspace");
    await exerciseSession(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Back to overview" }));
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Teaching command center");
    await expect(canvas.getByRole("progressbar", { name: "Attendance recording progress" })).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    await expect(canvas.getByRole("button", { name: "View session record" })).toBeVisible();
    await expect(canvas.getByText("Reviewed", { exact: true })).toBeVisible();
  },
};
export const FacilitatorCommandCenter: Story = {
  render: () => <DeliveryWorkspace commandCenter facilitator />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Facilitator command center");
    await expect(canvas.queryByRole("button", { name: "Review submitted work" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Prepare session" }));
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Room facilitator workspace");
    await exerciseSession(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Back to overview" }));
    await expect(canvas.getByRole("progressbar", { name: "Attendance recording progress" })).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    await expect(canvas.queryByRole("button", { name: "Review submitted work" })).not.toBeInTheDocument();
  },
};
export const TeacherCommandCenterVisualReview: Story = { render: () => <DeliveryWorkspace commandCenter /> };

/** The teaching day as assignment collections: sessions, room duties, grading queue, classes and highlights. */
export const TeachingAssignments: Story = {
  render: () => (
    <TeachingDashboardPage
      mode="instructor"
      title="Jordan's teaching day"
      subtitle="Teaching, facilitation, scoring context and room coverage assigned to you."
      metrics={[]}
      facilitatedSessions={{
        scope: "today",
        state: {
          kind: "ready",
          rows: [
            {
              id: "s1",
              title: "Working with AI",
              href: "#sessions/s1",
              status: { label: "Scheduled", tone: "neutral" },
              when: "10:00 AM – 11:00 AM",
              scheduleHref: "#teaching/classes/c1?view=schedule",
            },
          ],
        },
      }}
      supervisionDuties={{ scope: "today", state: { kind: "ready", rows: [] } }}
      gradingQueue={{
        state: {
          kind: "ready",
          rows: [
            { id: "c1", title: "AI & Digital Skills", queue: <Notice tone="info">2 submissions await review.</Notice> },
          ],
        },
      }}
      teachingClasses={{
        state: {
          kind: "ready",
          partial: "Additional records may exist beyond these results.",
          rows: [
            {
              id: "c1",
              title: "AI & Digital Skills",
              href: "#teaching/classes/c1",
              status: { label: "Active", tone: "success" },
              delivery: "Facilitated",
              starts: "Dec 7, 2026",
              links: [
                { label: "Assignments and submissions", href: "#teaching/classes/c1?view=assignments" },
                { label: "Roster", href: "#teaching/classes/c1?view=roster" },
              ],
            },
          ],
        },
      }}
      highlights={{ state: { kind: "error", message: "Highlights could not be loaded." }, onRetry: () => undefined }}
      allSessionsHref="#facilitation"
      professionalProfileHref="#me/professional-profile"
      relatedReports={[{ label: "Teaching assignments", href: "#reports/teaching-assignments" }]}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { name: "Jordan's teaching day", level: 1 })).toBeVisible();
    await expect(c.getByRole("heading", { name: "Today's facilitated sessions" })).toBeVisible();
    await expect(c.getByRole("link", { name: "Working with AI" })).toHaveAttribute("href", "#sessions/s1");
    await expect(c.getByText("No supervision assignments today")).toBeVisible();
    await expect(c.getByText("Additional records may exist beyond these results.")).toBeVisible();
    await expect(c.getByText("Highlights could not be loaded.")).toBeVisible();
    await expect(c.getByRole("link", { name: "View all sessions and room duties" })).toBeVisible();
    await expect(c.getByRole("navigation", { name: "Related reports" })).toBeVisible();
    await expect(c.queryByRole("heading", { name: "Today's schedule" })).not.toBeInTheDocument();
  },
};
