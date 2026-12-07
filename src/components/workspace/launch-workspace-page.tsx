import { useId, useState, type ReactNode } from "react";
import { ActionDialog } from "./action-dialog";
import { SaveStatus, AsyncOperationStatus, type OperationState } from "./action-state";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Grid, Inline, Stack } from "../ui/layout";
import { Input } from "../ui/input";
import { Link } from "../ui/link";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { SelectionCard } from "./selection-card";
import { PageFrame, PageHeader } from "./page-frame";
import { RecordFacts } from "./record-layout";
import { StatusBadge, Panel } from "./workspace-panel";
import { Typography } from "../ui/typography";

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

function Establishment({
  draft,
  onSiteChange,
  onProgramChange,
  siteTypes,
  faithTraditions,
  interests,
  timing,
  canSaveSite,
  canSaveProgram,
  siteSaved,
  programSaved,
  onSaveSite,
  onSaveProgram,
}: EstablishmentProps) {
  const { site, program } = draft;
  function toggle(values: readonly string[], value: string, checked: boolean) {
    return checked ? [...new Set([...values, value])] : values.filter((item) => item !== value);
  }
  return (
    <Stack gap="relaxed">
      <Panel title="Site Information" description="Describe the host, participation model, network and purpose.">
        <Stack>
          <Grid columns={2}>
            <Field label="Site type" required>
              <Select value={site.siteType} onChange={(e) => onSiteChange({ ...site, siteType: e.target.value })}>
                <option value="">Select site type</option>
                {siteTypes.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Faith orientation" required>
              <Select
                value={site.faithOrientation}
                onChange={(e) => onSiteChange({ ...site, faithOrientation: e.target.value })}
              >
                <option value="undecided">Undecided</option>
                <option value="faith_based">Faith-based</option>
                <option value="not_faith_based">Not faith-based</option>
              </Select>
            </Field>
            {site.faithOrientation === "faith_based" && (
              <Field label="Faith tradition (optional)">
                <Select
                  value={site.faithTradition}
                  onChange={(e) => onSiteChange({ ...site, faithTradition: e.target.value })}
                >
                  <option value="">Not specified</option>
                  {faithTraditions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
            <Field label="Hosting organization" required>
              <Input
                value={site.host}
                maxLength={160}
                onChange={(e) => onSiteChange({ ...site, host: e.target.value })}
              />
            </Field>
            <Field label="Delivery preference" required>
              <Select value={site.delivery} onChange={(e) => onSiteChange({ ...site, delivery: e.target.value })}>
                <option value="">Select delivery preference</option>
                <option value="physical">In person</option>
                <option value="digital">Online</option>
                <option value="both">Both</option>
              </Select>
            </Field>
            <Field label="Network affiliation">
              <Select value={site.affiliation} onChange={(e) => onSiteChange({ ...site, affiliation: e.target.value })}>
                <option value="">Not decided</option>
                <option value="independent">Continue independently</option>
                <option value="explore">Explore affiliation</option>
              </Select>
            </Field>
          </Grid>
          <Field
            label="Purpose and site story"
            description="Describe the community need, without private participant data."
          >
            <Textarea
              value={site.purpose}
              rows={4}
              maxLength={2000}
              onChange={(e) => onSiteChange({ ...site, purpose: e.target.value })}
            />
          </Field>
          <SelectionCard
            kind="checkbox"
            title="Allow website copy suggestions from this Site Story"
            detail="Optional. Suggestions remain private until explicitly applied and published. Removing consent stops future suggestions; review previously published copy separately."
            checked={site.contentReuseConsent === true}
            onChange={(checked) => onSiteChange({ ...site, contentReuseConsent: checked })}
          />
          <StatusBadge tone={siteSaved ? "success" : "neutral"}>
            {siteSaved ? "Site information saved" : "Unsaved site information"}
          </StatusBadge>
          <Button className="self-start" disabled={!canSaveSite} onClick={onSaveSite}>
            Save site information
          </Button>
        </Stack>
      </Panel>
      <Panel
        title="Programs & Audiences"
        description="Capture planning interests, not approved offerings or enrollments."
      >
        <Stack>
          <fieldset>
            <legend>Program interests</legend>
            <Grid columns={2} gap="compact">
              {interests.map((option) => (
                <SelectionCard
                  key={option.id}
                  kind="checkbox"
                  compact
                  title={option.label}
                  checked={program.interests.includes(option.id)}
                  onChange={(checked) =>
                    onProgramChange({ ...program, interests: toggle(program.interests, option.id, checked) })
                  }
                />
              ))}
            </Grid>
          </fieldset>
          <Field label="Intended audiences" description="Who do you hope to serve?">
            <Textarea
              value={program.audiences}
              rows={3}
              maxLength={1000}
              onChange={(e) => onProgramChange({ ...program, audiences: e.target.value })}
            />
          </Field>
          <fieldset>
            <legend>Preferred days and times</legend>
            <Grid columns={2} gap="compact">
              {timing.map((option) => (
                <SelectionCard
                  key={option.id}
                  kind="checkbox"
                  compact
                  title={option.label}
                  checked={program.timing.includes(option.id)}
                  onChange={(checked) =>
                    onProgramChange({ ...program, timing: toggle(program.timing, option.id, checked) })
                  }
                />
              ))}
            </Grid>
          </fieldset>
          <Field label="Experience ideas">
            <Textarea
              value={program.experiences}
              rows={3}
              maxLength={1000}
              onChange={(e) => onProgramChange({ ...program, experiences: e.target.value })}
            />
          </Field>
          <StatusBadge tone={programSaved ? "success" : "neutral"}>
            {programSaved ? "Program intent saved" : "Unsaved program intent"}
          </StatusBadge>
          <Button className="self-start" disabled={!canSaveProgram} onClick={onSaveProgram}>
            Save program intent
          </Button>
        </Stack>
      </Panel>
    </Stack>
  );
}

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

function FacilityPlanning({ roomSelection, draft, onChange, onSave, saved, canSave }: FacilityPlanningProps) {
  const choice = (key: "internet" | "wifi" | "stepFree" | "accessibleRestroom", label: string) => (
    <Field label={label} required>
      <Select value={draft[key]} onChange={(event) => onChange({ ...draft, [key]: event.target.value })}>
        <option value="">Select an answer</option>
        <option value="yes">Yes</option>
        <option value="no">No</option>
        <option value="unknown">Not yet assessed</option>
      </Select>
    </Field>
  );
  return (
    <Panel
      title="Facilities & Resources planning"
      description="Record the room and self-reported resources. This is not an inspection, qualification or permission to operate."
    >
      <Stack>
        {roomSelection}
        <Grid columns={2}>
          <Field label="Room or learning space" required>
            <Input
              value={draft.room}
              maxLength={120}
              onChange={(event) => onChange({ ...draft, room: event.target.value })}
            />
          </Field>
          <Field label="Maximum occupancy" required>
            <Input
              type="number"
              min={1}
              max={1000}
              value={draft.occupancy}
              onChange={(event) => onChange({ ...draft, occupancy: event.target.value })}
            />
          </Field>
          {choice("internet", "Internet access")}
          {choice("wifi", "Wi-Fi access")}
          <Field label="Measured download speed (Mbps)">
            <Input
              type="number"
              min={0}
              max={100000}
              step="any"
              value={draft.downloadMbps}
              onChange={(event) => onChange({ ...draft, downloadMbps: event.target.value })}
            />
          </Field>
          <Field label="Available learner devices" required>
            <Input
              type="number"
              min={0}
              max={10000}
              value={draft.devices}
              onChange={(event) => onChange({ ...draft, devices: event.target.value })}
            />
          </Field>
          {choice("stepFree", "Step-free access")}
          {choice("accessibleRestroom", "Accessible restroom")}
        </Grid>
        <Field label="Connectivity notes">
          <Textarea
            rows={2}
            maxLength={1000}
            value={draft.connectivityNotes ?? ""}
            onChange={(event) => onChange({ ...draft, connectivityNotes: event.target.value })}
          />
        </Field>
        <Panel
          title="Learner device inventory"
          description="Optional breakdown of the total device count. Categories must be unique and their quantities must match the total."
        >
          <Stack gap="compact">
            {(draft.deviceCategories ?? []).map((item, index) => (
              <Stack key={index} gap="compact">
                <Grid columns={2}>
                  <Field label={"Device category " + (index + 1)}>
                    <Input
                      value={item.category}
                      maxLength={64}
                      placeholder="Laptop, tablet or Chromebook"
                      onChange={(event) =>
                        onChange({
                          ...draft,
                          deviceCategories: draft.deviceCategories!.map((entry, position) =>
                            position === index ? { ...entry, category: event.target.value } : entry,
                          ),
                        })
                      }
                    />
                  </Field>
                  <Field label={"Device quantity " + (index + 1)}>
                    <Input
                      type="number"
                      min={0}
                      max={10000}
                      value={item.quantity}
                      onChange={(event) =>
                        onChange({
                          ...draft,
                          deviceCategories: draft.deviceCategories!.map((entry, position) =>
                            position === index ? { ...entry, quantity: event.target.value } : entry,
                          ),
                        })
                      }
                    />
                  </Field>
                </Grid>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onChange({
                      ...draft,
                      deviceCategories: draft.deviceCategories!.filter((_, position) => position !== index),
                    })
                  }
                >
                  Remove device category {index + 1}
                </Button>
              </Stack>
            ))}
            <Button
              variant="outline"
              disabled={(draft.deviceCategories?.length ?? 0) >= 30}
              onClick={() =>
                onChange({
                  ...draft,
                  deviceCategories: [...(draft.deviceCategories ?? []), { category: "", quantity: "0" }],
                })
              }
            >
              Add device category
            </Button>
          </Stack>
        </Panel>
        <Field label="Accessibility and accommodation notes">
          <Textarea
            rows={2}
            maxLength={1000}
            value={draft.accessibilityNotes ?? ""}
            onChange={(event) => onChange({ ...draft, accessibilityNotes: event.target.value })}
          />
        </Field>
        <Field label="Available equipment" description="List the display, audio, furniture and other resources.">
          <Textarea
            rows={3}
            maxLength={1000}
            value={draft.equipment}
            onChange={(event) => onChange({ ...draft, equipment: event.target.value })}
          />
        </Field>
        <Field
          label="Facility planning notes"
          description="Record gaps and follow-up actions; do not include private participant information."
        >
          <Textarea
            rows={3}
            maxLength={2000}
            value={draft.notes}
            onChange={(event) => onChange({ ...draft, notes: event.target.value })}
          />
        </Field>
        <StatusBadge tone={saved ? "success" : "neutral"}>
          {saved ? "Facility plan saved" : "Facility plan not saved"}
        </StatusBadge>
        <Button className="self-start" disabled={!canSave} onClick={onSave}>
          Save facility plan
        </Button>
      </Stack>
    </Panel>
  );
}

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
          <Stack key={item.id} gap="compact">
            <Inline justify="between">
              <Typography as="h3" variant="subheading">
                {item.title}
              </Typography>
              <StatusBadge tone={item.status === "reviewed" ? "success" : "attention"}>
                {item.status === "reviewed" ? "Reviewed" : item.status === "blocked" ? "Blocked" : "Review required"}
              </StatusBadge>
            </Inline>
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
          </Stack>
        ))}
      </Stack>
    </Panel>
  );
}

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
                  <Button className="self-start" variant="outline" onClick={onObserveResult}>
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
                <Button className="self-start" disabled={!canRecordReview} onClick={onRecordReview}>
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
        {stage === "Establish" && establishment && <Establishment {...establishment} />}
        {facilities && stage === "Prepare" && <FacilityPlanning {...facilities} />}
        {stage === "Prepare" && stageContent?.Prepare}
        {readiness && stage === "Prepare" && <LaunchReadiness items={readiness} opening={false} />}
        {readiness && stage === "Open" && <LaunchReadiness items={readiness} opening />}
        {stage !== "Prepare" && stageContent?.[stage]}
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
