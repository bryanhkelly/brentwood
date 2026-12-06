import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  ActionStateIndicator,
  AsyncOperationStatus,
  Button,
  Field,
  Grid,
  Input,
  PageFrame,
  PageHeader,
  RecordFacts,
  Stack,
  StatusBadge,
  Typography,
  WorkspacePanel,
  type OperationState,
} from "../index";

const meta = { title: "07 Reference experiences/Launch Studio", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const stages = ["Overview", "Establish", "Introduce", "Prepare", "Open"] as const;
type Stage = (typeof stages)[number];

function LaunchExample({ initialStage = "Overview" }: { initialStage?: Stage }) {
  const [stage, setStage] = useState<Stage>(initialStage);
  const [name, setName] = useState("Community Learning Center");
  const [savedName, setSavedName] = useState("");
  const [outreach, setOutreach] = useState(false);
  const [review, setReview] = useState(false);
  const [generation, setGeneration] = useState<OperationState>({ kind: "idle" });
  const [published, setPublished] = useState(false);
  const [enrollment, setEnrollment] = useState(false);
  const [confirm, setConfirm] = useState<"publish" | "enroll" | null>(null);
  const prepared = review && generation.kind === "succeeded";
  const canPublish = !!savedName && outreach && prepared;
  const stageState = [
    { label: "Establish", detail: "Site profile and program intent", done: !!savedName },
    { label: "Introduce", detail: "Outreach preparation", done: outreach },
    { label: "Prepare", detail: "Readiness and generated content", done: prepared },
    { label: "Open", detail: "Publication and enrollment", done: published && enrollment },
  ];
  return (
    <PageFrame width="wide" aria-labelledby="launch-title">
      <PageHeader
        titleId="launch-title"
        title="Launch Studio"
        eyebrow="Example site operations"
        subtitle="Establish your site, introduce your programs, prepare to deliver and open enrollment."
        actions={
          <StatusBadge tone={enrollment ? "success" : "neutral"}>
            {enrollment ? "Enrollment open" : published ? "Website published" : "Preparing"}
          </StatusBadge>
        }
      />
      <Stack gap="relaxed" className="mt-6">
        <nav aria-label="Launch stages" className="flex flex-wrap gap-2 border-b border-border pb-3">
          {stages.map((item) => (
            <Button
              key={item}
              variant={stage === item ? "outline-selected" : "ghost"}
              aria-current={stage === item ? "step" : undefined}
              onClick={() => setStage(item)}
            >
              {item}
            </Button>
          ))}
        </nav>
        {stage === "Overview" && (
          <Stack gap="relaxed">
            <WorkspacePanel
              title="Your path to launch"
              description="Saved milestones do not constitute operational approval."
            >
              <Grid columns={2} gap="standard">
                {stageState.map((item) => (
                  <div key={item.label} className="min-w-0 border border-border bg-card p-4">
                    <Stack gap="compact">
                      <Typography as="h3" variant="subheading">
                        {item.label}
                      </Typography>
                      <Typography as="p" variant="body" tone="muted">
                        {item.detail}
                      </Typography>
                      <StatusBadge tone={item.done ? "success" : "neutral"}>
                        {item.done ? "Recorded complete" : "Not complete"}
                      </StatusBadge>
                      <Button
                        className="self-start"
                        size="sm"
                        variant="outline"
                        onClick={() => setStage(item.label as Stage)}
                      >
                        Review {item.label}
                      </Button>
                    </Stack>
                  </div>
                ))}
              </Grid>
            </WorkspacePanel>
            <WorkspacePanel title="Current site status">
              <RecordFacts
                items={[
                  { label: "Site", value: savedName || "Draft site" },
                  { label: "Website", value: published ? "Published" : "Not published" },
                  { label: "Enrollment", value: enrollment ? "Enabled" : "Not enabled" },
                ]}
              />
            </WorkspacePanel>
          </Stack>
        )}
        {stage === "Establish" && (
          <WorkspacePanel title="Site profile" description="Record the example site identity before outreach.">
            <Stack>
              <Field label="Site name" required>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <ActionStateIndicator
                state={
                  !name.trim()
                    ? { kind: "blocked", detail: "Enter a site name." }
                    : name.trim() === savedName
                      ? { kind: "saved" }
                      : { kind: "ready" }
                }
              />
              <Button
                className="self-start"
                disabled={!name.trim() || name.trim() === savedName}
                onClick={() => setSavedName(name.trim())}
              >
                Save site profile
              </Button>
            </Stack>
          </WorkspacePanel>
        )}
        {stage === "Introduce" && (
          <WorkspacePanel
            title="Outreach preparation"
            description="Prepare an example program introduction and interest materials."
          >
            <Stack>
              <Typography as="p" variant="body">
                Outreach preparation is independent of website publication.
              </Typography>
              <Button className="self-start" disabled={!savedName || outreach} onClick={() => setOutreach(true)}>
                Record outreach preparation
              </Button>
              <StatusBadge tone={outreach ? "success" : "neutral"}>
                {outreach ? "Outreach prepared" : "Not prepared"}
              </StatusBadge>
            </Stack>
          </WorkspacePanel>
        )}
        {stage === "Prepare" && (
          <Stack gap="relaxed">
            <WorkspacePanel
              title="Content preparation"
              description="Example asynchronous request with independent status reconciliation."
            >
              <Stack>
                <AsyncOperationStatus
                  title="Content preparation"
                  state={generation}
                  recovery={
                    generation.kind === "partial" ? (
                      <Button variant="outline" onClick={() => setGeneration({ kind: "succeeded" })}>
                        Refresh operation status
                      </Button>
                    ) : undefined
                  }
                />
                {generation.kind === "idle" && (
                  <Button className="self-start" disabled={!outreach} onClick={() => setGeneration({ kind: "queued" })}>
                    Request content preparation
                  </Button>
                )}
                {generation.kind === "queued" && (
                  <Button className="self-start" variant="outline" onClick={() => setGeneration({ kind: "running" })}>
                    Observe example processing
                  </Button>
                )}
                {generation.kind === "running" && (
                  <Button
                    className="self-start"
                    variant="outline"
                    onClick={() =>
                      setGeneration({
                        kind: "partial",
                        detail: "Content was saved, but the latest result could not be loaded.",
                      })
                    }
                  >
                    Observe example result
                  </Button>
                )}
              </Stack>
            </WorkspacePanel>
            <WorkspacePanel
              title="Readiness review"
              description="The owning feature supplies recorded readiness results."
            >
              <Stack>
                <StatusBadge tone={review ? "success" : "attention"}>
                  {review ? "Example review recorded" : "Review required"}
                </StatusBadge>
                <Button
                  className="self-start"
                  disabled={generation.kind !== "succeeded" || review}
                  onClick={() => setReview(true)}
                >
                  Record example review
                </Button>
              </Stack>
            </WorkspacePanel>
          </Stack>
        )}
        {stage === "Open" && (
          <Stack gap="relaxed">
            <WorkspacePanel
              title="Website publication"
              description="Publishing a website does not enable registration."
            >
              <Stack>
                <StatusBadge tone={published ? "success" : "neutral"}>
                  {published ? "Published" : "Not published"}
                </StatusBadge>
                {!canPublish && (
                  <Typography as="p" variant="body" tone="muted">
                    Recorded profile, outreach and readiness are required in this example.
                  </Typography>
                )}
                <Button
                  className="self-start"
                  disabled={!canPublish || published}
                  onClick={() => setConfirm("publish")}
                >
                  Publish site
                </Button>
              </Stack>
            </WorkspacePanel>
            <WorkspacePanel
              title="Enrollment activation"
              description="An independently confirmed offering may accept participants."
            >
              <Stack>
                <StatusBadge tone={enrollment ? "success" : "neutral"}>
                  {enrollment ? "Enrollment enabled" : "Enrollment not enabled"}
                </StatusBadge>
                <Button
                  className="self-start"
                  disabled={!published || !prepared || enrollment}
                  onClick={() => setConfirm("enroll")}
                >
                  Enable enrollment
                </Button>
              </Stack>
            </WorkspacePanel>
          </Stack>
        )}
        <Typography as="p" variant="caption" tone="muted">
          Illustrative local state only. No site, website, approval or enrollment record is created.
        </Typography>
      </Stack>
      <ActionDialog
        open={confirm !== null}
        title={confirm === "enroll" ? "Enable enrollment" : "Publish site"}
        description={
          confirm === "enroll"
            ? "Confirm the separate example enrollment action."
            : "Confirm website publication. Enrollment remains unchanged."
        }
        confirmLabel={confirm === "enroll" ? "Confirm enrollment activation" : "Confirm publication"}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm === "publish" && canPublish) setPublished(true);
          if (confirm === "enroll" && published && prepared) setEnrollment(true);
          setConfirm(null);
        }}
      />
    </PageFrame>
  );
}
export const Interactive: Story = {
  render: () => <LaunchExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const navigation = within(canvas.getByRole("navigation", { name: "Launch stages" }));
    await userEvent.click(navigation.getByRole("button", { name: "Open" }));
    await expect(canvas.getByRole("button", { name: "Publish site" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Enable enrollment" })).toBeDisabled();
    await userEvent.click(navigation.getByRole("button", { name: "Establish" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save site profile" }));
    await userEvent.click(navigation.getByRole("button", { name: "Introduce" }));
    await userEvent.click(canvas.getByRole("button", { name: "Record outreach preparation" }));
    await userEvent.click(navigation.getByRole("button", { name: "Prepare" }));
    await userEvent.click(canvas.getByRole("button", { name: "Request content preparation" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Queued");
    await userEvent.click(canvas.getByRole("button", { name: "Observe example processing" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Processing");
    await userEvent.click(canvas.getByRole("button", { name: "Observe example result" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Completed with follow-up");
    await expect(canvas.getByRole("button", { name: "Record example review" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Refresh operation status" }));
    await userEvent.click(canvas.getByRole("button", { name: "Record example review" }));
    await userEvent.click(navigation.getByRole("button", { name: "Open" }));
    await userEvent.click(canvas.getByRole("button", { name: "Publish site" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Publish site" })).getByRole("button", { name: "Confirm publication" }),
    );
    await expect(canvas.getByText("Enrollment not enabled")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Enable enrollment" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Enable enrollment" })).getByRole("button", {
        name: "Confirm enrollment activation",
      }),
    );
    await expect(canvas.getByText("Enrollment enabled")).toBeVisible();
  },
};
export const Overview: Story = { render: () => <LaunchExample /> };
export const Prepare: Story = { render: () => <LaunchExample initialStage="Prepare" /> };
