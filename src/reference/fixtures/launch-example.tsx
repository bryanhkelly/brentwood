import { useState } from "react";
import { meetings } from "./pilot-teaching";
import {
  initialLaunch,
  currentOperatingAuthorization,
  grantOperatingAuthorization,
  revokeOperatingAuthorization,
  initialFacilityPlan,
  initialOperationsPlan,
  restoreOperationsPlan,
  launchTeamRoles,
  launchRooms,
  launchSessionTime,
  validLaunchSchedule,
  validSessionTime,
  type LaunchSessionTime,
  saveAdditionalRoom,
  removeAdditionalRoom,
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
import {
  Button,
  Notice,
  RecordFacts,
  Field,
  Grid,
  Input,
  Link,
  Inline,
  Panel,
  Select,
  SelectionCard,
  Stack,
  StatusBadge,
  Textarea,
  LaunchWorkspacePage,
  type LaunchStage,
  type LaunchWorkspacePageProps,
  type OperationState,
} from "../../index";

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
  scheduleSummary,
  instructorName = "Jordan Williams",
  instructorHref,
  classHref,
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
  scheduleSummary?: string;
  instructorName?: string;
  instructorHref?: string;
  classHref?: string;
}) {
  const [authorizationReason, setAuthorizationReason] = useState("");
  const [stage, setStage] = useState<LaunchStage>(initialStage);
  const [local, setLocal] = useState(initialLaunch);
  const current = snapshot ?? local;
  const [planning, setPlanning] = useState(current.planning);
  const [facilityDraft, setFacilityDraft] = useState(current.facilityPlan ?? initialFacilityPlan);
  const [roomId, setRoomId] = useState("room");
  const [operations, setOperations] = useState(current.operationsPlan ?? initialOperationsPlan);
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
  const completeDeviceRows =
    (facilityDraft.deviceCategories?.length ?? 0) === (normalizedFacility.deviceCategories?.length ?? 0);
  const selectedRoom = launchRooms(current).find((room) => room.id === roomId);
  const facilitySaved =
    !!selectedRoom && JSON.stringify(normalizedFacility) === JSON.stringify(restoreFacilityPlan(selectedRoom));
  const duplicateRoom = launchRooms(current).some(
    (room) => room.id !== roomId && room.room.toLowerCase() === normalizedFacility.room.toLowerCase(),
  );
  function selectRoom(id: string) {
    setRoomId(id);
    setFacilityDraft(restoreFacilityPlan(launchRooms(current).find((room) => room.id === id)));
  }
  function editSessionTime(id: string, field: keyof LaunchSessionTime, value: string) {
    setOperations((previous) => ({
      ...previous,
      scheduleConfirmed: false,
      sessionTimes: { ...previous.sessionTimes, [id]: { ...launchSessionTime(previous, id), [field]: value } },
    }));
  }
  const validTimes = meetings.every((meeting) => validSessionTime(launchSessionTime(operations, meeting.id)));
  const scheduleValid = validLaunchSchedule({ ...operations, scheduleConfirmed: true });
  const checksReady = !readiness || readiness.every((item) => item.status === "reviewed");
  const prepared = review && generation.kind === "succeeded" && checksReady;
  const canPublish = !!savedName && outreach && prepared;
  const authorization = currentOperatingAuthorization(current);
  const grant = grantOperatingAuthorization(current, authorizationReason);
  const requireAuthorization = !!readiness;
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
      canEnroll={published && prepared && !enrollment && (!requireAuthorization || !!authorization)}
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
      onPauseEnrollment={() => setEnrollment(false)}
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
        roomSelection: (
          <Stack gap="compact">
            <Field label="Learning space to edit">
              <Select value={roomId} onChange={(event) => selectRoom(event.target.value)}>
                <option value="room">{current.facilityPlan?.room ?? "First learning space"}</option>
                {(current.additionalRooms ?? []).map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.room}
                  </option>
                ))}
                <option value="new">Add another learning space</option>
              </Select>
            </Field>
            {roomId !== "room" && roomId !== "new" && (
              <Button
                variant="outline"
                onClick={() => {
                  const next = removeAdditionalRoom(current, roomId);
                  change({ additionalRooms: next.additionalRooms, operationsPlan: next.operationsPlan });
                  if (next.operationsPlan !== current.operationsPlan)
                    setOperations(next.operationsPlan ?? initialOperationsPlan);
                  selectRoom("room");
                }}
              >
                Remove selected space
              </Button>
            )}
            {duplicateRoom && (
              <StatusBadge tone="attention">A learning space with this name already exists</StatusBadge>
            )}
          </Stack>
        ),
        draft: facilityDraft,
        onChange: setFacilityDraft,
        saved: facilitySaved,
        canSave: completeDeviceRows && validFacilityPlan(normalizedFacility) && !facilitySaved && !duplicateRoom,
        onSave: () => {
          if (!completeDeviceRows || !validFacilityPlan(normalizedFacility) || duplicateRoom) return;
          if (roomId === "room") change({ facilityPlan: normalizedFacility });
          else {
            const next = saveAdditionalRoom(current, normalizedFacility, roomId === "new" ? undefined : roomId);
            if (next === current) return;
            change({ additionalRooms: next.additionalRooms });
            if (roomId === "new") setRoomId(next.additionalRooms!.at(-1)!.id);
          }
          setFacilityDraft(normalizedFacility);
        },
      }}
      readiness={readiness}
      stageContent={{
        ...stageContent,
        Open: (
          <Stack gap="relaxed">
            {requireAuthorization && (
              <Panel
                title="Operating authorization"
                description="Independent fictional authorization based on the current qualification and reviewed evidence."
              >
                <Stack>
                  <RecordFacts
                    items={[
                      {
                        label: "Qualification decision",
                        value: current.qualification?.review?.decision ?? "Not decided",
                      },
                      { label: "Operating authority", value: authorization ? "Authorized" : "Not authorized" },
                      { label: "Qualification revision", value: String(current.qualification?.revision ?? "None") },
                    ]}
                  />
                  <Notice>
                    Publication and readiness review do not grant operating authority. This is a local simulation, not
                    legal authorization.
                  </Notice>
                  <Field label="Authorization reason">
                    <Textarea
                      value={authorizationReason}
                      maxLength={1000}
                      onChange={(event) => setAuthorizationReason(event.target.value)}
                    />
                  </Field>
                  <Button
                    disabled={!prepared || grant === current}
                    onClick={() => {
                      change(grant);
                      setAuthorizationReason("");
                    }}
                  >
                    Grant example operating authorization
                  </Button>
                  {authorization && (
                    <Button
                      variant="outline"
                      disabled={!authorizationReason.trim()}
                      onClick={() => {
                        change(revokeOperatingAuthorization(current, authorizationReason));
                        setAuthorizationReason("");
                      }}
                    >
                      Revoke operating authorization
                    </Button>
                  )}
                  {(current.authorizations ?? []).map((row) => (
                    <RecordFacts
                      key={row.id}
                      items={[
                        { label: "Authorization record", value: String(row.id) },
                        {
                          label: "Status",
                          value: row.revoked
                            ? "Revoked or invalidated"
                            : row.id === authorization?.id
                              ? "Current"
                              : "Historical",
                        },
                        { label: "Reason", value: row.reason },
                      ]}
                    />
                  ))}
                </Stack>
              </Panel>
            )}
            {stageContent?.Open}
          </Stack>
        ),
        Prepare: (
          <Stack gap="relaxed">
            <Panel
              title="Team & Responsibilities"
              description="Assign existing reference roles to the opening team. These are local responsibility confirmations."
            >
              <Stack>
                {instructorHref && (
                  <Inline>
                    <Link variant="entity" href={instructorHref}>
                      {instructorName}
                    </Link>
                  </Inline>
                )}
                {launchTeamRoles.map((role) => (
                  <SelectionCard
                    key={role.id}
                    kind="checkbox"
                    title={role.label}
                    detail={
                      (role.id === "instructor" && !instructorHref ? instructorName + " · " : "") + role.responsibility
                    }
                    checked={operations.team.includes(role.id)}
                    onChange={(checked) =>
                      setOperations((previous) => ({
                        ...previous,
                        team: checked ? [...previous.team, role.id] : previous.team.filter((id) => id !== role.id),
                      }))
                    }
                  />
                ))}
              </Stack>
            </Panel>
            <Panel
              title="Schedules & Capacity"
              description={scheduleSummary ?? "Review the existing class schedule and available seats."}
            >
              {classHref && (
                <Link variant="entity" href={classHref}>
                  AI &amp; Digital Skills
                </Link>
              )}
              <Stack>
                {meetings.map((meeting) => {
                  const time = launchSessionTime(operations, meeting.id);
                  return (
                    <Panel key={meeting.id} title={meeting.detail}>
                      <Grid columns={3}>
                        <Field label={meeting.detail + " date"} required>
                          <Input
                            type="date"
                            value={time.date}
                            onChange={(event) => editSessionTime(meeting.id, "date", event.target.value)}
                          />
                        </Field>
                        <Field label={meeting.detail + " start time"} required>
                          <Input
                            type="time"
                            value={time.start}
                            onChange={(event) => editSessionTime(meeting.id, "start", event.target.value)}
                          />
                        </Field>
                        <Field label={meeting.detail + " end time"} required>
                          <Input
                            type="time"
                            value={time.end}
                            onChange={(event) => editSessionTime(meeting.id, "end", event.target.value)}
                          />
                        </Field>
                      </Grid>
                    </Panel>
                  );
                })}
                {!scheduleValid && (
                  <StatusBadge tone="attention">
                    Enter valid, non-overlapping sessions in chronological order.
                  </StatusBadge>
                )}
                {current.planning.site.delivery !== "digital" && launchRooms(current).length > 0 && (
                  <Grid columns={2}>
                    {meetings.map((meeting) => (
                      <Field key={meeting.id} label={meeting.label + " · " + meeting.detail + " space"}>
                        <Select
                          value={operations.sessionRooms?.[meeting.id] ?? "room"}
                          onChange={(event) =>
                            setOperations({
                              ...operations,
                              scheduleConfirmed: false,
                              sessionRooms: { ...operations.sessionRooms, [meeting.id]: event.target.value },
                            })
                          }
                        >
                          {launchRooms(current).map((room) => (
                            <option key={room.id} value={room.id}>
                              {room.room} · {room.occupancy} seats
                            </option>
                          ))}
                        </Select>
                      </Field>
                    ))}
                  </Grid>
                )}
                <SelectionCard
                  kind="checkbox"
                  title="Confirm existing class dates, time, room and capacity"
                  disabled={!scheduleValid}
                  checked={operations.scheduleConfirmed}
                  onChange={(scheduleConfirmed) => setOperations({ ...operations, scheduleConfirmed })}
                />
                <Field label="Schedule and capacity notes">
                  <Textarea
                    value={operations.scheduleNotes}
                    maxLength={1000}
                    rows={3}
                    onChange={(event) => setOperations({ ...operations, scheduleNotes: event.target.value })}
                  />
                </Field>
              </Stack>
            </Panel>
            <Panel
              title="Funding & Registration"
              description="Plan participation in the existing free noncredit pilot. Paid independent offerings use their own simulated tuition workflow."
            >
              <Stack>
                <Grid columns={2}>
                  <Field label="Pilot funding model" required>
                    <Select
                      value={operations.funding}
                      onChange={(event) =>
                        setOperations({
                          ...operations,
                          funding:
                            event.target.value === "free" || event.target.value === "sponsored"
                              ? event.target.value
                              : "",
                        })
                      }
                    >
                      <option value="">Select funding model</option>
                      <option value="free">Free community program</option>
                      <option value="sponsored">Sponsor-funded participation</option>
                    </Select>
                  </Field>
                  {operations.funding === "sponsored" && (
                    <Field label="Sponsor name" required>
                      <Input
                        value={operations.sponsor}
                        maxLength={1000}
                        onChange={(event) => setOperations({ ...operations, sponsor: event.target.value })}
                      />
                    </Field>
                  )}
                </Grid>
                <Field label="Registration requirements" required>
                  <Textarea
                    value={operations.registrationRequirements}
                    maxLength={1000}
                    rows={3}
                    onChange={(event) => setOperations({ ...operations, registrationRequirements: event.target.value })}
                  />
                </Field>
                <StatusBadge
                  tone={
                    current.operationsPlan &&
                    JSON.stringify(restoreOperationsPlan(operations)) === JSON.stringify(current.operationsPlan)
                      ? "success"
                      : "neutral"
                  }
                >
                  {current.operationsPlan &&
                  JSON.stringify(restoreOperationsPlan(operations)) === JSON.stringify(current.operationsPlan)
                    ? "Operational plan saved"
                    : "Unsaved operational plan"}
                </StatusBadge>
                <Button
                  disabled={
                    !validTimes ||
                    JSON.stringify(restoreOperationsPlan(operations)) === JSON.stringify(current.operationsPlan)
                  }
                  onClick={() => {
                    const operationsPlan = restoreOperationsPlan(operations);
                    change({ operationsPlan });
                    setOperations(operationsPlan);
                  }}
                >
                  Save operational plan
                </Button>
              </Stack>
            </Panel>
            {stageContent?.Prepare}
          </Stack>
        ),
      }}
      footnote="Reference demo only. All site, website, preparation and enrollment records are fictional and browser-local."
    />
  );
}
