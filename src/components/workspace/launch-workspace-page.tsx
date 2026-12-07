import { useId, useState, type ReactNode } from "react";
import { ActionDialog } from "./action-dialog";
import { SaveStatus, AsyncOperationStatus, type OperationState } from "./action-state";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Grid, Stack } from "../ui/layout";
import { Input } from "../ui/input";
import { PageFrame, PageHeader } from "./page-frame";
import { RecordFacts } from "./record-layout";
import { StatusBadge, Panel } from "./workspace-panel";
import { Typography } from "../ui/typography";

const stages = ["Overview", "Establish", "Introduce", "Prepare", "Open"] as const;
export type LaunchStage = (typeof stages)[number];

export type LaunchWorkspacePageProps = {
  stage: LaunchStage;
  onStageChange: (stage: LaunchStage) => void;
  name: string;
  onNameChange: (value: string) => void;
  savedName: string;
  outreach: boolean;
  review: boolean;
  enrollment: boolean;
  published: boolean;
  generation: OperationState;
  prepared: boolean;
  canPublish: boolean;
  canEnroll: boolean;
  canSaveProfile: boolean;
  canRecordOutreach: boolean;
  canRequestGeneration: boolean;
  canRecordReview: boolean;
  onSaveProfile: () => void;
  onRecordOutreach: () => void;
  onRequestGeneration: () => void;
  onObserveProcessing: () => void;
  onObserveResult: () => void;
  onRefreshGeneration: () => void;
  onRecordReview: () => void;
  onPublish: () => void;
  onEnroll: () => void;
  onOpenWebsite?: () => void;
  stageContent?: Partial<Record<LaunchStage, ReactNode>>;
  footnote?: string;
};

/** Controlled launch presentation. Readiness, persistence and permission decisions belong to the caller. */
export function LaunchWorkspacePage({
  stage,
  onStageChange,
  name,
  onNameChange,
  savedName,
  outreach,
  review,
  enrollment,
  published,
  generation,
  prepared,
  canPublish,
  canEnroll,
  canSaveProfile,
  canRecordOutreach,
  canRequestGeneration,
  canRecordReview,
  onSaveProfile,
  onRecordOutreach,
  onRequestGeneration,
  onObserveProcessing,
  onObserveResult,
  onRefreshGeneration,
  onRecordReview,
  onPublish,
  onEnroll,
  onOpenWebsite,
  stageContent,
  footnote,
}: LaunchWorkspacePageProps) {
  const titleId = useId();
  const [confirm, setConfirm] = useState<"publish" | "enroll" | null>(null);
  const stageState = [
    { label: "Establish", detail: "Site profile and program intent", done: !!savedName },
    { label: "Introduce", detail: "Outreach preparation", done: outreach },
    { label: "Prepare", detail: "Readiness and generated content", done: prepared },
    { label: "Open", detail: "Publication and enrollment", done: published && enrollment },
  ];
  return (
    <PageFrame width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Launch Studio"
        eyebrow="Site operations"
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
              onClick={() => onStageChange(item)}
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
                        onClick={() => onStageChange(item.label as LaunchStage)}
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
                <Input value={name} onChange={(e) => onNameChange(e.target.value)} />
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
                disabled={!canSaveProfile}
                onClick={onSaveProfile}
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
              <Button className="self-start" disabled={!canRecordOutreach} onClick={onRecordOutreach}>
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
                      <Button variant="outline" onClick={onRefreshGeneration}>
                        Refresh operation status
                      </Button>
                    ) : undefined
                  }
                />
                {generation.kind === "idle" && (
                  <Button className="self-start" disabled={!canRequestGeneration} onClick={onRequestGeneration}>
                    Request content preparation
                  </Button>
                )}
                {generation.kind === "queued" && (
                  <Button className="self-start" variant="outline" onClick={onObserveProcessing}>
                    Observe example processing
                  </Button>
                )}
                {generation.kind === "running" && (
                  <Button
                    className="self-start"
                    variant="outline"
                    onClick={onObserveResult}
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
                  disabled={!canRecordReview}
                  onClick={onRecordReview}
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
                  disabled={!canEnroll}
                  onClick={() => setConfirm("enroll")}
                >
                  Enable enrollment
                </Button>
              </Stack>
            </Panel>
          </Stack>
        )}
        {stageContent?.[stage]}
        {footnote && (
          <Typography as="p" variant="caption" tone="muted">
            {footnote}
          </Typography>
        )}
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
          if (confirm === "publish" && canPublish) onPublish();
          if (confirm === "enroll" && canEnroll) onEnroll();
          setConfirm(null);
        }}
      />
    </PageFrame>
  );
}
