import { useId, useState, type ReactNode } from "react";
import { SelectionCard } from "./selection-card";
import { PageSection } from "./page-section";
import { ContentTabs } from "./content-tabs";
import { Textarea } from "../ui/textarea";
import { Select } from "../ui/select";
import { ActionDialog } from "./action-dialog";
import { DeferredContent } from "./deferred-feature-boundary";
import { SaveStatus, AsyncOperationStatus, type OperationState } from "./action-state";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Grid, Inline, Stack } from "../ui/layout";
import { Input } from "../ui/input";
import { Link } from "../ui/link";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { CardCollection, EntityCard, RecordFacts } from "./record-layout";
import { StatusBadge, Panel } from "./workspace-panel";
import { Typography } from "../ui/typography";

// Keep shared controls in the initial consumer graph; deferred chunks contain only feature composition.
const planningControls = {
  Button,
  Field,
  Grid,
  Stack,
  Input,
  Select,
  Textarea,
  SelectionCard,
  Panel,
  StatusBadge,
};

const loadEstablishment = () =>
  import("./launch-planning-content").then((module) => ({ default: module.Establishment }));
const loadFacilities = () =>
  import("./launch-planning-content").then((module) => ({ default: module.FacilityPlanning }));

const stages = ["Overview", "Establish", "Introduce", "Prepare", "Open"] as const;
export type LaunchStage = (typeof stages)[number];

export type LaunchSiteInformation = {
  siteType: string;
  faithOrientation: string;
  faithTradition: string;
  host: string;
  delivery: string;
  affiliation: string;
  purpose: string;
  contentReuseConsent?: boolean;
};

export type LaunchProgramIntent = {
  interests: readonly string[];
  audiences: string;
  timing: readonly string[];
  experiences: string;
};

export type LaunchPlanning = {
  site: LaunchSiteInformation;
  program: LaunchProgramIntent;
};

type PlanningOption = { id: string; label: string };

type EstablishmentProps = {
  draft: LaunchPlanning;
  onSiteChange: (site: LaunchSiteInformation) => void;
  onProgramChange: (program: LaunchProgramIntent) => void;
  siteTypes: readonly PlanningOption[];
  faithTraditions: readonly PlanningOption[];
  interests: readonly PlanningOption[];
  timing: readonly PlanningOption[];
  canSaveSite: boolean;
  canSaveProgram: boolean;
  siteSaved: boolean;
  programSaved: boolean;
  onSaveSite: () => void;
  onSaveProgram: () => void;
};

type FacilityPlanningValues = {
  room: string;
  occupancy: string;
  internet: string;
  wifi: string;
  downloadMbps: string;
  devices: string;
  stepFree: string;
  accessibleRestroom: string;
  equipment: string;
  notes: string;
  connectivityNotes?: string;
  accessibilityNotes?: string;
  deviceCategories?: { category: string; quantity: string }[];
};

type FacilityPlanningProps = {
  roomSelection?: ReactNode;
  draft: FacilityPlanningValues;
  onChange: (draft: FacilityPlanningValues) => void;
  onSave: () => void;
  saved: boolean;
  canSave: boolean;
};

export type LaunchReadinessItem = {
  id: string;
  title: string;
  evidence: string;
  status: "pending" | "reviewed" | "blocked";
  href?: string;
  onReview?: () => void;
};

function LaunchReadiness({ items, opening }: { items: readonly LaunchReadinessItem[]; opening: boolean }) {
  const reviewed = items.filter((item) => item.status === "reviewed").length;
  return (
    <Panel
      title={opening ? "Opening checklist" : "Operational preparation"}
      description={
        reviewed + " of " + items.length + " checks reviewed. These are planning checks, not legal approval."
      }
    >
      <Stack gap="relaxed">
        {items.map((item) => (
          <PageSection
            title={item.title}
            key={item.id}
            gap="compact"
            headingLevel="h3"
            actions={
              <StatusBadge tone={item.status === "reviewed" ? "success" : "attention"}>
                {item.status === "reviewed" ? "Reviewed" : item.status === "blocked" ? "Blocked" : "Review required"}
              </StatusBadge>
            }
          >
            <Typography as="p" tone="muted">
              {item.evidence}
            </Typography>
            <Inline>
              {item.href && <Link href={item.href}>Open {item.title}</Link>}
              {!opening && item.onReview && (
                <Button variant="outline" size="sm" disabled={item.status !== "pending"} onClick={item.onReview}>
                  Review {item.title}
                </Button>
              )}
            </Inline>
          </PageSection>
        ))}
      </Stack>
    </Panel>
  );
}

export type LaunchWorkspacePageProps = PageFrameOptions & {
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
  onPauseEnrollment?: () => void;
  onOpenWebsite?: () => void;
  establishment?: EstablishmentProps;
  facilities?: FacilityPlanningProps;
  readiness?: readonly LaunchReadinessItem[];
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
  onPauseEnrollment,
  onOpenWebsite,
  establishment,
  facilities,
  readiness,
  stageContent,
  footnote,
  frameId,
}: LaunchWorkspacePageProps) {
  const titleId = useId();
  const [confirm, setConfirm] = useState<"publish" | "enroll" | "pause" | null>(null);
  const stageState = [
    {
      label: "Establish",
      detail: "Site profile and program intent",
      done: !!savedName && (!establishment || (establishment.siteSaved && establishment.programSaved)),
    },
    { label: "Introduce", detail: "Outreach preparation", done: outreach },
    { label: "Prepare", detail: "Readiness and generated content", done: prepared },
    { label: "Open", detail: "Publication and enrollment", done: published && enrollment },
  ];
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Launch Studio"
        subtitle="Establish your site, introduce your programs, prepare to deliver and open enrollment."
        actions={
          <StatusBadge tone={enrollment ? "success" : "neutral"}>
            {enrollment ? "Enrollment open" : published ? "Website published" : "Preparing"}
          </StatusBadge>
        }
      />
      <Stack gap="relaxed" className="mt-[var(--space-section)]">
        <ContentTabs
          label="Launch stages"
          selected={stage}
          onChange={(id) => {
            const next = stages.find((item) => item === id);
            if (next) onStageChange(next);
          }}
          tabs={stages.map((item) => ({
            id: item,
            label: item,
            // Only the selected stage renders, so deferred stage content still loads on demand.
            content:
              item === stage ? (
                <Stack gap="relaxed">
                  {stage === "Overview" && (
                    <Stack gap="relaxed">
                      <Panel
                        title="Your path to launch"
                        description="Saved milestones do not constitute operational approval."
                      >
                        <CardCollection arrangement="fill" size="lg" label="Launch milestones">
                          {stageState.map((item) => (
                            <EntityCard
                              key={item.label}
                              title={item.label}
                              subtitle={item.detail}
                              status={
                                <StatusBadge tone={item.done ? "success" : "neutral"}>
                                  {item.done ? "Recorded complete" : "Not complete"}
                                </StatusBadge>
                              }
                              actions={
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => onStageChange(item.label as LaunchStage)}
                                >
                                  Review {item.label}
                                </Button>
                              }
                            />
                          ))}
                        </CardCollection>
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
                        <Button className="self-start" disabled={!canSaveProfile} onClick={onSaveProfile}>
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
                            <Button
                              className="self-start"
                              disabled={!canRequestGeneration}
                              onClick={onRequestGeneration}
                            >
                              Request content preparation
                            </Button>
                          )}
                          {generation.kind === "queued" && (
                            <Button className="self-start" variant="outline" onClick={onObserveProcessing}>
                              Observe example processing
                            </Button>
                          )}
                          {generation.kind === "running" && (
                            <Button className="self-start" variant="outline" onClick={onObserveResult}>
                              Observe example result
                            </Button>
                          )}
                        </Stack>
                      </Panel>
                      <Panel
                        title="Readiness review"
                        description="The owning feature supplies recorded readiness results."
                      >
                        <Stack>
                          <StatusBadge tone={review ? "success" : "attention"}>
                            {review ? "Example review recorded" : "Review required"}
                          </StatusBadge>
                          <Button className="self-start" disabled={!canRecordReview} onClick={onRecordReview}>
                            Record example review
                          </Button>
                        </Stack>
                      </Panel>
                    </Stack>
                  )}
                  {stage === "Open" && (
                    <Stack gap="relaxed">
                      <Panel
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
                          <Button className="self-start" disabled={!canEnroll} onClick={() => setConfirm("enroll")}>
                            Enable enrollment
                          </Button>
                          {enrollment && onPauseEnrollment && (
                            <Button className="self-start" variant="outline" onClick={() => setConfirm("pause")}>
                              Pause enrollment
                            </Button>
                          )}
                        </Stack>
                      </Panel>
                    </Stack>
                  )}
                  {stage === "Establish" && establishment && (
                    <DeferredContent
                      load={loadEstablishment}
                      props={{ ...establishment, controls: planningControls }}
                    />
                  )}
                  {facilities && stage === "Prepare" && (
                    <DeferredContent load={loadFacilities} props={{ ...facilities, controls: planningControls }} />
                  )}
                  {stage === "Prepare" && stageContent?.Prepare}
                  {readiness && stage === "Prepare" && <LaunchReadiness items={readiness} opening={false} />}
                  {readiness && stage === "Open" && <LaunchReadiness items={readiness} opening />}
                  {stage !== "Prepare" && stageContent?.[stage]}
                </Stack>
              ) : null,
          }))}
        />
        {footnote && (
          <Typography as="p" variant="caption" tone="muted">
            {footnote}
          </Typography>
        )}
      </Stack>
      <ActionDialog
        open={confirm !== null}
        title={confirm === "pause" ? "Pause enrollment" : confirm === "enroll" ? "Enable enrollment" : "Publish site"}
        description={
          confirm === "pause"
            ? "Stop accepting new registrations. Existing learner records and website publication remain unchanged."
            : confirm === "enroll"
              ? "Confirm the separate example enrollment action."
              : "Confirm website publication. Enrollment remains unchanged."
        }
        confirmLabel={
          confirm === "pause"
            ? "Confirm enrollment pause"
            : confirm === "enroll"
              ? "Confirm enrollment activation"
              : "Confirm publication"
        }
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm === "publish" && canPublish) onPublish();
          if (confirm === "enroll" && canEnroll) onEnroll();
          if (confirm === "pause" && enrollment) onPauseEnrollment?.();
          setConfirm(null);
        }}
      />
    </PageFrame>
  );
}
