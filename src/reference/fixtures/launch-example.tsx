import { useState } from "react";
import {
  initialLaunch,
  initialFacilityPlan,
  restoreFacilityPlan,
  validFacilityPlan,
  launchFaithTraditions,
  launchInterests,
  launchSiteTypes,
  launchTiming,
  restorePlanning,
  validLaunchSite,
  type LaunchSnapshot,
} from "./site-launch-state";
import { LaunchWorkspacePage, type LaunchStage, type LaunchWorkspacePageProps, type OperationState } from "../../index";

export function LaunchExample({
  initialStage = "Overview",
  snapshot,
  onSnapshotChange,
  websitePublished,
  onOpenWebsite,
  stageContent,
  readiness,
  onReadinessReview,
  outreachMaterialsReady = true,
}: {
  initialStage?: LaunchStage;
  snapshot?: LaunchSnapshot;
  onSnapshotChange?: (next: LaunchSnapshot) => void;
  websitePublished?: boolean;
  onOpenWebsite?: () => void;
  stageContent?: LaunchWorkspacePageProps["stageContent"];
  readiness?: LaunchWorkspacePageProps["readiness"];
  onReadinessReview?: () => void;
  outreachMaterialsReady?: boolean;
}) {
  const [stage, setStage] = useState<LaunchStage>(initialStage);
  const [local, setLocal] = useState(initialLaunch);
  const current = snapshot ?? local;
  const [planning, setPlanning] = useState(current.planning);
  const [facilityDraft, setFacilityDraft] = useState(current.facilityPlan ?? initialFacilityPlan);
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
  const normalized = restorePlanning(planning);
  const siteSaved =
    validLaunchSite(current.planning.site) && JSON.stringify(planning.site) === JSON.stringify(current.planning.site);
  const programSaved =
    current.planning.program.interests.length > 0 &&
    JSON.stringify(planning.program) === JSON.stringify(current.planning.program);
  const normalizedFacility = restoreFacilityPlan(facilityDraft);
  const facilitySaved =
    !!current.facilityPlan && JSON.stringify(facilityDraft) === JSON.stringify(current.facilityPlan);
  const checksReady = !readiness || readiness.every((item) => item.status === "reviewed");
  const prepared = review && generation.kind === "succeeded" && checksReady;
  const canPublish = !!savedName && outreach && prepared;
  return (
    <LaunchWorkspacePage
      stage={stage}
      onStageChange={setStage}
      name={name}
      onNameChange={setName}
      savedName={savedName}
      outreach={outreach}
      review={review}
      enrollment={enrollment}
      published={published}
      generation={generation}
      prepared={prepared}
      canPublish={canPublish}
      canEnroll={published && prepared && !enrollment}
      canSaveProfile={!!name.trim() && name.trim() !== savedName}
      canRecordOutreach={!!savedName && !outreach && outreachMaterialsReady}
      canRequestGeneration={outreach && outreachMaterialsReady}
      canRecordReview={generation.kind === "succeeded" && checksReady && !review}
      onSaveProfile={() => setSavedName(name.trim())}
      onRecordOutreach={() => setOutreach(true)}
      onRequestGeneration={() => setGeneration({ kind: "queued" })}
      onObserveProcessing={() => setGeneration({ kind: "running" })}
      onObserveResult={() => setGeneration({ kind: "partial" })}
      onRefreshGeneration={() => setGeneration({ kind: "succeeded" })}
      onRecordReview={onReadinessReview ?? (() => setReview(true))}
      onPublish={() => setPublished(true)}
      onEnroll={() => setEnrollment(true)}
      onOpenWebsite={onOpenWebsite}
      establishment={{
        draft: planning,
        onSiteChange: (site) => setPlanning((previous) => ({ ...previous, site })),
        onProgramChange: (program) => setPlanning((previous) => ({ ...previous, program })),
        siteTypes: launchSiteTypes,
        faithTraditions: launchFaithTraditions,
        interests: launchInterests,
        timing: launchTiming,
        siteSaved,
        programSaved,
        canSaveSite: validLaunchSite(normalized.site) && !siteSaved,
        canSaveProgram: normalized.program.interests.length > 0 && !programSaved,
        onSaveSite: () => {
          change({ planning: { ...current.planning, site: normalized.site } });
          setPlanning((previous) => ({ ...previous, site: normalized.site }));
        },
        onSaveProgram: () => {
          change({ planning: { ...current.planning, program: normalized.program } });
          setPlanning((previous) => ({ ...previous, program: normalized.program }));
        },
      }}
      facilities={{
        draft: facilityDraft,
        onChange: setFacilityDraft,
        saved: facilitySaved,
        canSave: validFacilityPlan(normalizedFacility) && !facilitySaved,
        onSave: () => {
          if (!validFacilityPlan(normalizedFacility)) return;
          change({ facilityPlan: normalizedFacility });
          setFacilityDraft(normalizedFacility);
        },
      }}
      readiness={readiness}
      stageContent={stageContent}
      footnote="Illustrative local state only. No site, website, approval or enrollment record is created."
    />
  );
}
