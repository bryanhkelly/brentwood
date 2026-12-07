import { useState } from "react";
import { initialLaunch, type LaunchSnapshot } from "./site-launch-state";
import {
  ActionDialog,
  SaveStatus,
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
  Panel,
  type OperationState,
} from "../../index";

const stages = ["Overview", "Establish", "Introduce", "Prepare", "Open"] as const;
type Stage = (typeof stages)[number];

export function LaunchExample({
  initialStage = "Overview",
  snapshot,
  onSnapshotChange,
  websitePublished,
  onOpenWebsite,
}: {
  initialStage?: Stage;
  snapshot?: LaunchSnapshot;
  onSnapshotChange?: (next: LaunchSnapshot) => void;
  websitePublished?: boolean;
  onOpenWebsite?: () => void;
}) {
  const [stage, setStage] = useState<Stage>(initialStage);
  const [local, setLocal] = useState(initialLaunch);
  const current = snapshot ?? local;
  const [name, setName] = useState(current.savedName || "Community Learning Center");
  const [localPublished, setPublished] = useState(false);
  const published = websitePublished ?? localPublished;
  const { savedName, outreach, review, enrollment } = current;
  const generation: OperationState =
    current.generation === "partial"
      ? { kind: "partial", detail: "Content was saved, but the latest result could not be loaded." }
      : { kind: current.generation };
  function change(patch: Partial<LaunchSnapshot>) {
    const next = { ...current, ...patch };
    if (onSnapshotChange) onSnapshotChange(next);
    else setLocal(next);
  }
  const setSavedName = (savedName: string) => change({ savedName });
  const setOutreach = (outreach: boolean) => change({ outreach });
  const setReview = (review: boolean) => change({ review });
  const setEnrollment = (enrollment: boolean) => change({ enrollment });
  const setGeneration = (next: { kind: LaunchSnapshot["generation"]; detail?: string }) =>
    change({ generation: next.kind });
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
            <Panel title="Your path to launch" description="Saved milestones do not constitute operational approval.">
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
            </Panel>
            <Panel title="Current site status">
              <RecordFacts
                items={[
                  { label: "Site", value: savedName || "Draft site" },
                  { label: "Website", value: published ? "Published" : "Not published" },
                  { label: "Enrollment", value: enrollment ? "Enabled" : "Not enabled" },
                ]}
              />
            </Panel>
          </Stack>
        )}
        {stage === "Establish" && (
          <Panel title="Site profile" description="Record the example site identity before outreach.">
            <Stack>
              <Field label="Site name" required>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <SaveStatus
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
          </Panel>
        )}
        {stage === "Introduce" && (
          <Panel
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
          </Panel>
        )}
        {stage === "Prepare" && (
          <Stack gap="relaxed">
            <Panel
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
            </Panel>
            <Panel title="Readiness review" description="The owning feature supplies recorded readiness results.">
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
            </Panel>
          </Stack>
        )}
        {stage === "Open" && (
          <Stack gap="relaxed">
            <Panel title="Website publication" description="Publishing a website does not enable registration.">
              <Stack>
                <StatusBadge tone={published ? "success" : "neutral"}>
                  {published ? "Published" : "Not published"}
                </StatusBadge>
                {!canPublish && (
                  <Typography as="p" variant="body" tone="muted">
                    Recorded profile, outreach and readiness are required in this example.
                  </Typography>
                )}
                {onOpenWebsite ? (
                  <Button className="self-start" disabled={!canPublish} onClick={onOpenWebsite}>
                    Open Website & Brand
                  </Button>
                ) : (
                  <Button
                    className="self-start"
                    disabled={!canPublish || published}
                    onClick={() => setConfirm("publish")}
                  >
                    Publish site
                  </Button>
                )}
              </Stack>
            </Panel>
            <Panel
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
            </Panel>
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
