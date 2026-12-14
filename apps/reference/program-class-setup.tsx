import {
  ActionFooter,
  Button,
  Field,
  Grid,
  GuidedSetupShell,
  Link,
  Notice,
  PageFrame,
  PageHeader,
  RecordFacts,
  Select,
  Input,
  Stack,
  Textarea,
  useFormValidation,
  PageSection,
} from "@becomuna/brentwood";
import { isCurriculumWithdrawn } from "../../src/reference/fixtures/curriculum-state";
import {
  configureProgramClass,
  eligibleFaculty,
  enrolledPeople,
  facultyName,
  siteLabel,
  restoreLocalDeploymentPlan,
  saveLocalDeploymentPlan,
  siteProjection,
  type PilotState,
} from "./state";
import { curriculumPath, routes } from "./routes";
import { nextProgramClassId, restoreProgramClassSchedule } from "./program-plan-state";
import { activeSites, findOrganization } from "./institution-state";
import { maximumLocalClassCapacity } from "./deployment-state";
import { executeCommand } from "./interaction-contract";
import { programClassOperations } from "./program-class-operations";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";
import { programRegistrationCount } from "./reference-offerings";

const pilotKey = "siteHome:program-setup:community";
const labels = ["Curriculum", "Delivery and capacity", "Review"] as const;
export function ProgramClassSetup({
  programId,
  classId,
  state,
  update,
  go,
  manages,
}: {
  programId?: string;
  classId?: string;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  /** Whether the acting identity administers an organization; a Program's Class is set up by its own. */
  manages: (organizationId: string) => boolean;
}) {
  const planned = programId ? state.programPlans.find((item) => item.id === programId) : undefined;
  const newClassId = planned && classId === nextProgramClassId(state.programPlans) ? classId : undefined;
  const existingRecord = classId ? planned?.classRecords.find((item) => item.id === classId) : planned?.classRecords[0];
  const selectedClassId =
    existingRecord?.id ?? newClassId ?? (planned && !planned.classRecords.length ? planned.id : undefined);
  const key = planned ? "siteHome:program-setup:" + planned.id + ":" + (selectedClassId ?? "primary") : pilotKey;
  const draft = state.workDrafts[key];
  const courses = [
    ...(!planned || planned.organizationId === "community"
      ? [{ id: "digital", organizationId: "community", title: "AI & Digital Skills", curriculum: state.curriculum }]
      : []),
    ...state.authoredCourses.filter((item) => !planned || item.organizationId === planned.organizationId),
  ];
  const courseId = planned ? (draft?.courseId ?? existingRecord?.courseId ?? courses[0]?.id ?? "") : "digital";
  const course = courses.find((item) => item.id === courseId);
  const curriculum = planned ? course?.curriculum : state.curriculum;
  const version = curriculum?.published ?? null;
  const existingPin = planned ? (existingRecord?.classCurriculumVersion ?? null) : state.classCurriculumVersion;
  const curriculumAvailable =
    version !== null &&
    !!curriculum?.versions.some((item) => item.id === version) &&
    !isCurriculumWithdrawn(curriculum, version) &&
    (existingPin === null || (!!curriculum && !isCurriculumWithdrawn(curriculum, existingPin)));
  const intendedDelivery = planned
    ? { "In person": "physical", Online: "digital", Hybrid: "both" }[planned.delivery]
    : undefined;
  const delivery =
    draft?.delivery ??
    existingRecord?.deployment.delivery ??
    state.deploymentPlan?.delivery ??
    intendedDelivery ??
    state.launch.planning.site.delivery;
  const capacity =
    draft?.capacity ?? String(existingRecord?.deployment.capacity ?? state.deploymentPlan?.capacity ?? 24);
  const notes = draft?.notes ?? existingRecord?.deployment.notes ?? state.deploymentPlan?.notes ?? "";
  const siteChoices = activeSites(state.institutions, planned?.organizationId ?? "community");
  const classSite = planned
    ? draft?.site && siteChoices.some((row) => row.id === draft.site)
      ? draft.site
      : (existingRecord?.deployment.site ?? siteChoices[0]?.id ?? "center")
    : "center";
  const faculty = eligibleFaculty(state, classSite);
  const facultyId = faculty.some((row) => row.id === draft?.facultyId)
    ? draft!.facultyId!
    : faculty.some((row) => row.id === existingRecord?.deployment.facultyId)
      ? existingRecord!.deployment.facultyId
      : (faculty[0]?.id ?? "");
  const classTitle =
    existingRecord?.title ??
    draft?.classTitle ??
    (planned
      ? planned.classRecords.length
        ? planned.title + " · Cohort " + (planned.classRecords.length + 1)
        : planned.title
      : "");
  const firstSchedule = existingRecord?.schedules[0];
  const date = draft?.date ?? firstSchedule?.date ?? "2026-12-19";
  const start = draft?.start ?? firstSchedule?.start ?? "18:00";
  const end = draft?.end ?? firstSchedule?.end ?? "19:30";
  const schedule = restoreProgramClassSchedule({ date, start, end });
  const minimumCapacity = planned
    ? Math.max(1, existingRecord ? programRegistrationCount(state, existingRecord.id) : 0)
    : enrolledPeople(state).length + siteProjection(state).held;
  const plan = restoreLocalDeploymentPlan(
    {
      delivery,
      capacity: Number(capacity),
      facultyId,
      notes,
      ...(planned ? { site: classSite } : {}),
    },
    minimumCapacity,
  );
  const preference = intendedDelivery ?? state.launch.planning.site.delivery;
  const compatible = planned
    ? delivery === preference
    : !preference || preference === "both" || preference === delivery;
  const ready =
    curriculumAvailable &&
    !!plan &&
    !!facultyId &&
    compatible &&
    (!planned || (!!schedule && !!selectedClassId && !!classTitle.trim()));
  const reviewedVersion = draft?.version === (planned ? courseId + ":" + String(version) : String(version));
  const deploymentCheck = useFormValidation([
    ...(!delivery
      ? [{ id: "deployment-delivery", label: "Local delivery method", message: "Select a delivery method." }]
      : compatible
        ? []
        : [
            {
              id: "deployment-delivery",
              label: "Local delivery method",
              message: planned
                ? "Delivery must match the program’s intended delivery."
                : "Delivery must match the site operating plan.",
            },
          ]),
    ...(Number.isSafeInteger(Number(capacity)) &&
    capacity.trim() &&
    Number(capacity) >= Math.max(1, minimumCapacity) &&
    Number(capacity) <= maximumLocalClassCapacity
      ? []
      : [
          {
            id: "deployment-capacity",
            label: "Local class capacity",
            message:
              "Enter a whole number from " + Math.max(1, minimumCapacity) + " to " + maximumLocalClassCapacity + ".",
          },
        ]),
    ...(facultyId
      ? []
      : [
          {
            id: "class-faculty",
            label: "Lead instructor",
            message: "Invite and activate an Instructor at this site before setting up the Class.",
          },
        ]),
    ...(planned && !schedule
      ? [
          {
            id: "program-schedule",
            label: "First session schedule",
            message: "Enter a valid date and an end time after the start time.",
          },
        ]
      : []),
  ]);
  const step =
    !curriculumAvailable || !reviewedVersion
      ? 0
      : draft?.step === "2" && ready
        ? 2
        : draft?.step === "1" || draft?.step === "2"
          ? 1
          : 0;
  const programPath = planned ? routes.programs.path + "?program=" + planned.id : routes.catalog.path;
  function save(fields: Record<string, string>) {
    update({
      ...state,
      workDrafts: writeWorkDraft(state.workDrafts, key, {
        courseId,
        delivery,
        capacity,
        notes,
        site: classSite,
        facultyId,
        classTitle,
        date,
        start,
        end,
        ...fields,
      }),
    });
  }
  function finish() {
    if (!ready || !plan || !reviewedVersion || (planned && !schedule)) return;
    if (planned) {
      const next = configureProgramClass(state, planned.id, courseId, plan, schedule, selectedClassId, classTitle);
      const saved = next.programPlans
        .find((item) => item.id === planned.id)
        ?.classRecords.find((item) => item.id === selectedClassId);
      if (
        !saved ||
        saved.courseId !== courseId ||
        saved.curriculumVersion !== version ||
        JSON.stringify(saved.deployment) !== JSON.stringify(plan) ||
        JSON.stringify(saved.schedules[0]) !== JSON.stringify(schedule)
      )
        return;
      update({ ...next, workDrafts: clearWorkDraft(next.workDrafts, key) });
      go(programPath + (selectedClassId && selectedClassId !== planned.id ? "&class=" + selectedClassId : ""));
      return;
    }
    // Compose canonical transitions without committing any partial setup.
    const adopted = executeCommand(programClassOperations.adoptForDeployment, state, undefined, undefined);
    if (adopted.status === "rejected") return;
    const next = executeCommand(programClassOperations.pinPilotClass, adopted.state, undefined, undefined).state;
    if (next.deploymentCurriculumVersion !== version || next.classCurriculumVersion === null) return;
    const configured = saveLocalDeploymentPlan(next, plan);
    if (JSON.stringify(configured.deploymentPlan) !== JSON.stringify(plan)) return;
    update({ ...configured, workDrafts: clearWorkDraft(configured.workDrafts, key) });
    go(routes.deployment.path);
  }
  const versionLabel = (value: number | null) => (value === null ? "Not published" : "Version " + value);
  if (planned && !manages(planned.organizationId)) {
    return (
      <PageFrame width="reading">
        <PageHeader title="Program unavailable" subtitle="Program and class setup" />
        <Notice tone="attention">
          This Program belongs to an organization your active role grants do not administer.
        </Notice>
      </PageFrame>
    );
  }
  if ((programId && !planned) || (classId && !existingRecord && !newClassId)) {
    return (
      <PageFrame width="reading">
        <PageHeader title="Program not found" subtitle="Program and class setup" />
        <Stack gap="relaxed">
          <Notice tone="attention">The requested planning record does not exist in this browser.</Notice>
          <Link href={"#" + routes.programs.path}>Return to Programs</Link>
        </Stack>
      </PageFrame>
    );
  }
  return (
    <PageFrame width="reading">
      <PageHeader
        title={planned ? "Set up program and class" : "Set up local program and class"}
        subtitle={
          (existingRecord?.title ?? planned?.title ?? "AI & Digital Skills") +
          " · " +
          (state.institutions.organizations.find((item) => item.id === planned?.organizationId)?.name ??
            "Community learning")
        }
      />
      <Stack gap="relaxed">
        <Notice>
          {planned
            ? "Adopt published curriculum, pin it to this program’s Class and save local delivery. Registration and operating authorization remain separate."
            : "Configure the existing reference program and class. Setup does not open registration, authorize operation or create a duplicate class."}
        </Notice>
        <GuidedSetupShell
          title="Program and class setup"
          showHeader={false}
          steps={labels.map((title, index) => ({
            id: String(index),
            title,
            status: index === step ? "current" : index < step ? "complete" : "upcoming",
          }))}
        >
          <PageSection title={labels[step]} gap="relaxed">
            {step === 0 && (
              <Stack>
                {planned && !existingRecord && newClassId && (
                  <Field label="Class name" required>
                    <Input
                      aria-label="Class name"
                      maxLength={160}
                      value={classTitle}
                      onChange={(event) => save({ classTitle: event.target.value })}
                    />
                  </Field>
                )}
                {planned && (
                  <Field label="Curriculum source" required>
                    <Select
                      aria-label="Curriculum source"
                      value={courseId}
                      disabled={!!existingRecord}
                      onChange={(event) => save({ courseId: event.target.value })}
                    >
                      {courses.map((item) => (
                        <option
                          value={item.id}
                          key={item.id}
                          disabled={item.curriculum.published === null && item.id !== courseId}
                        >
                          {item.title}
                          {item.curriculum.published === null ? " · no published version" : ""}
                        </option>
                      ))}
                    </Select>
                  </Field>
                )}
                <RecordFacts
                  items={[
                    { label: "Program", value: planned?.title ?? "AI & Digital Skills" },
                    { label: "Participation", value: planned?.admission ?? "Noncredit" },
                    { label: "Published curriculum to adopt", value: versionLabel(version) },
                    {
                      label: "Existing class pin",
                      value:
                        existingPin === null
                          ? "Will pin the adopted version"
                          : versionLabel(existingPin) + " · retained",
                    },
                  ]}
                />
                {!curriculumAvailable && (
                  <Notice tone="attention">
                    Publish eligible curriculum and resolve any withdrawn class pin before setup.
                  </Notice>
                )}
                <Link
                  href={
                    "#" +
                    curriculumPath(courseId) +
                    (planned && planned.organizationId !== "community" ? "?organization=" + planned.organizationId : "")
                  }
                >
                  Open curriculum
                </Link>
              </Stack>
            )}
            {step === 1 && (
              <Stack>
                <Grid columns={2}>
                  <Field label="Local delivery method" required error={deploymentCheck.error("deployment-delivery")}>
                    <Select
                      id="deployment-delivery"
                      value={delivery}
                      onChange={(event) => save({ delivery: event.target.value })}
                    >
                      <option value="">Select a method</option>
                      <option value="physical">In person</option>
                      <option value="digital">Online</option>
                      <option value="both">Hybrid</option>
                    </Select>
                  </Field>
                  <Field label="Local class capacity" required error={deploymentCheck.error("deployment-capacity")}>
                    <Input
                      id="deployment-capacity"
                      type="number"
                      inputMode="numeric"
                      min={minimumCapacity}
                      max={maximumLocalClassCapacity}
                      value={capacity}
                      onChange={(event) => save({ capacity: event.target.value })}
                    />
                  </Field>
                </Grid>
                {planned && (
                  <Field
                    label="Class site"
                    description={
                      existingRecord?.published
                        ? "A published Class stays at its site."
                        : "Every Class runs at an approved site, including online delivery."
                    }
                  >
                    <Select
                      value={classSite}
                      disabled={!!existingRecord?.published}
                      onChange={(event) => {
                        const site = event.target.value;
                        save({ site, facultyId: eligibleFaculty(state, site)[0]?.id ?? "" });
                      }}
                    >
                      {siteChoices.map((row) => (
                        <option key={row.id} value={row.id}>
                          {siteLabel(state, row.id)}
                          {row.organizationId === "community"
                            ? ""
                            : " · " + (findOrganization(state.institutions, row.organizationId)?.name ?? "")}
                        </option>
                      ))}
                    </Select>
                  </Field>
                )}
                {planned && (
                  <Grid columns={2}>
                    <Field label="First session date" required error={deploymentCheck.error("program-schedule")}>
                      <Input
                        id="program-schedule"
                        type="date"
                        value={date}
                        onChange={(event) => save({ date: event.target.value })}
                      />
                    </Field>
                    <Field label="First session start" required>
                      <Input type="time" value={start} onChange={(event) => save({ start: event.target.value })} />
                    </Field>
                    <Field label="First session end" required>
                      <Input type="time" value={end} onChange={(event) => save({ end: event.target.value })} />
                    </Field>
                  </Grid>
                )}
                {planned ? (
                  <Field
                    label="Lead instructor"
                    required
                    description="Active Instructors at the Class site."
                    error={deploymentCheck.error("class-faculty")}
                  >
                    <Select
                      id="class-faculty"
                      aria-label="Lead instructor"
                      value={facultyId}
                      disabled={!!existingRecord?.published}
                      onChange={(event) => save({ facultyId: event.target.value })}
                    >
                      {!faculty.length && <option value="">No active Instructor at this site</option>}
                      {faculty.map((row) => (
                        <option key={row.id} value={row.id}>
                          {row.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                ) : (
                  <RecordFacts items={[{ label: "Assigned lead instructor", value: facultyName(state, facultyId) }]} />
                )}
                <RecordFacts items={[{ label: "Minimum capacity", value: String(minimumCapacity) }]} />
                <Field label="Local delivery notes">
                  <Textarea
                    rows={3}
                    maxLength={1000}
                    value={notes}
                    onChange={(event) => save({ notes: event.target.value })}
                  />
                </Field>
              </Stack>
            )}
            {step === 2 && (
              <RecordFacts
                items={[
                  { label: "Deployment curriculum", value: versionLabel(version) },
                  { label: "Class curriculum", value: versionLabel(existingPin ?? version) },
                  {
                    label: "Delivery",
                    value: delivery === "physical" ? "In person" : delivery === "digital" ? "Online" : "Hybrid",
                  },
                  ...(planned ? [{ label: "Class site", value: siteLabel(state, classSite) }] : []),
                  { label: "Capacity", value: capacity },
                  ...(planned ? [{ label: "First session", value: date + " · " + start + "–" + end }] : []),
                  { label: "Lead instructor", value: facultyName(state, facultyId) },
                  { label: "Planning notes", value: notes || "None recorded" },
                ]}
              />
            )}
            <ActionFooter
              layout="step"
              leading={
                <Button
                  variant="outline"
                  onClick={() => (step === 0 ? go(programPath) : save({ step: String(step - 1) }))}
                >
                  {step === 0 ? "Save and exit" : "Back"}
                </Button>
              }
            >
              <Button
                disabled={!curriculumAvailable}
                onClick={() => {
                  if (step > 0 && !deploymentCheck.check()) return;
                  if (step === 2) finish();
                  else
                    save({
                      step: String(step + 1),
                      version: planned ? courseId + ":" + String(version) : String(version),
                    });
                }}
              >
                {step === 2
                  ? planned && !existingRecord
                    ? "Create class and save deployment"
                    : "Save local deployment"
                  : "Continue"}
              </Button>
            </ActionFooter>
          </PageSection>
        </GuidedSetupShell>
        <Link href={"#" + programPath}>Return to {planned ? "Programs" : "Program Catalog"}</Link>
      </Stack>
    </PageFrame>
  );
}
