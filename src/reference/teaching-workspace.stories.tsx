import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  ActionFooter,
  Button,
  ContextTray,
  DashboardLayout,
  DashboardPanel,
  DashboardProgress,
  DashboardTimeline,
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
  StatCard,
  StatusBadge,
  Surface,
  Typography,
  WorkspaceNotice,
  WorkspacePanel,
  type InstructionalMediaState,
} from "../index";
import { exampleRecording } from "./fixtures/example-media";

const meta = {
  title: "07 Reference experiences/Teaching and facilitation",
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
  const homeTitle = facilitator ? "Facilitator command center" : "Teaching command center";
  const sessionLabel = session === "scheduled" ? "Scheduled" : session === "open" ? "Session open" : "Session closed";
  const reviewTray = (
    <ContextTray title="Submitted work" open={review} onClose={() => setReview(false)}>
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
    </ContextTray>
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
      <PageFrame ref={frame} id="staff-home" width="wide" aria-labelledby="staff-home-title">
        <PageHeader
          titleId="staff-home-title"
          title={homeTitle}
          subtitle="Monday, December 7 · Pacific time · Example assignments"
        />
        <DashboardLayout
          wallpaper={
            <Surface tone="panel" padding="relaxed">
              <Stack gap="standard">
                <Inline justify="between">
                  <Typography as="p" variant="caption" tone="muted">
                    {session === "closed" ? "TODAY'S SESSION" : "YOUR NEXT SESSION"}
                  </Typography>
                  <StatusBadge tone={session === "open" ? "info" : session === "closed" ? "success" : "neutral"}>
                    {sessionLabel}
                  </StatusBadge>
                </Inline>
                <Typography as="h2" variant="section">
                  Digital information skills
                </Typography>
                <Typography as="p" variant="reading">
                  9:00–10:00 AM · Room A · {facilitator ? "Facilitated learning" : "Instructor-led learning"}
                </Typography>
                <Typography as="p" variant="body" tone="muted">
                  Evaluate information sources
                </Typography>
                <Inline>
                  <Button size="lg" onClick={() => navigate("delivery")}>
                    {session === "closed"
                      ? "View session record"
                      : session === "open"
                        ? "Return to session"
                        : "Prepare session"}
                    <ProductIcon name="session" />
                  </Button>
                </Inline>
              </Stack>
            </Surface>
          }
          primary={
            <Stack gap="relaxed">
              {notice && (
                <WorkspaceNotice tone="success" onDismiss={() => setNotice("")}>
                  {notice}
                </WorkspaceNotice>
              )}
              <Grid columns={3}>
                <StatCard surface="plain" label="Assigned participants" value={roster.length} />
                <StatCard surface="plain" label="Attendance recorded" value={recorded + " of " + roster.length} />
                <StatCard
                  surface="plain"
                  label={facilitator ? "Remaining sessions" : "Work awaiting review"}
                  value={facilitator ? (session === "closed" ? 0 : 1) : reviewed ? 0 : 1}
                />
              </Grid>
              <DashboardPanel title={facilitator ? "Room responsibilities" : "Work requiring attention"}>
                <Stack gap="standard">
                  <Inline justify="between">
                    <div className="min-w-0">
                      <Typography as="h3" variant="subheading">
                        Session attendance
                      </Typography>
                      <Typography as="p" variant="body" tone="muted">
                        Record individual attendance separately from playback.
                      </Typography>
                    </div>
                    <StatusBadge tone={recorded === roster.length ? "success" : "neutral"}>
                      {recorded} of {roster.length} recorded
                    </StatusBadge>
                  </Inline>
                  <DashboardProgress label="Attendance recording progress" value={recorded} max={roster.length} />
                  <Inline>
                    <Button variant="outline" onClick={() => navigate("delivery")}>
                      View attendance
                    </Button>
                  </Inline>
                  {!facilitator && (
                    <div className="border-t border-border pt-4">
                      <Inline justify="between">
                        <div className="min-w-0">
                          <Typography as="h3" variant="subheading">
                            Evaluate a claim
                          </Typography>
                          <Typography as="p" variant="body" tone="muted">
                            Alex Morgan · Submitted reflection
                          </Typography>
                        </div>
                        <StatusBadge tone={reviewed ? "success" : "neutral"}>
                          {reviewed ? "Reviewed" : "Awaiting review"}
                        </StatusBadge>
                        <Button variant="outline" onClick={() => setReview(true)}>
                          Review submitted work
                        </Button>
                      </Inline>
                    </div>
                  )}
                  {facilitator && (
                    <div className="border-t border-border pt-4">
                      <Typography as="h3" variant="subheading">
                        Shared-screen instruction
                      </Typography>
                      <Typography as="p" variant="body" tone="muted">
                        Open the assigned session to access instructional media and the room roster.
                      </Typography>
                    </div>
                  )}
                </Stack>
              </DashboardPanel>
            </Stack>
          }
          rail={
            <DashboardPanel title="Today's schedule">
              <DashboardTimeline
                entries={[
                  {
                    id: "session1",
                    time: "9:00 AM",
                    title: "Digital information skills",
                    description: "Room A · 60 minutes",
                    status: (
                      <StatusBadge tone={session === "open" ? "info" : session === "closed" ? "success" : "neutral"}>
                        {sessionLabel}
                      </StatusBadge>
                    ),
                  },
                ]}
              />
            </DashboardPanel>
          }
        />
        {reviewTray}
        <Typography as="p" variant="caption" tone="muted" className="mt-6">
          Fictional local reference. The application owns assignments, permissions and persistence.
        </Typography>
      </PageFrame>,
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
        eyebrow="Example class operations"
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
          <WorkspaceNotice tone="success" onDismiss={() => setNotice("")}>
            {notice}
          </WorkspaceNotice>
        )}
        <Grid columns={3}>
          <StatCard label="Participants" value={roster.length} />
          <StatCard label="Attendance recorded" value={Object.values(saved).filter(Boolean).length} />
          <StatCard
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
        <WorkspacePanel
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
        </WorkspacePanel>
        <WorkspacePanel title={facilitator ? "Shared-screen instruction" : "Instructional material"}>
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
        </WorkspacePanel>
        <WorkspacePanel title="Session attendance">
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
        </WorkspacePanel>
        {!facilitator && (
          <WorkspacePanel title="Review queue" description="Instructor review is separate from session delivery.">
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
          </WorkspacePanel>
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
