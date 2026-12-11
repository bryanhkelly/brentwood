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
  Typography,
  useFormValidation,
} from "@becomuna/brentwood";
import { isCurriculumWithdrawn } from "../../src/reference/fixtures/curriculum-state";
import {
  adoptCurriculum,
  enrolledPeople,
  instructorFor,
  pinClassCurriculum,
  restoreLocalDeploymentPlan,
  saveLocalDeploymentPlan,
  siteProjection,
  type PilotState,
} from "./state";
import { routes } from "./routes";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";

const key = "siteHome:program-setup:community";
const labels = ["Curriculum", "Delivery and capacity", "Review"] as const;
export function ProgramClassSetup({
  state,
  update,
  go,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const draft = state.workDrafts[key];
  const version = state.curriculum.published;
  const existingPin = state.classCurriculumVersion;
  const curriculumAvailable =
    version !== null &&
    state.curriculum.versions.some((item) => item.id === version) &&
    !isCurriculumWithdrawn(state.curriculum, version) &&
    (existingPin === null || !isCurriculumWithdrawn(state.curriculum, existingPin));
  const delivery = draft?.delivery ?? state.deploymentPlan?.delivery ?? state.launch.planning.site.delivery;
  const capacity = draft?.capacity ?? String(state.deploymentPlan?.capacity ?? 24);
  const notes = draft?.notes ?? state.deploymentPlan?.notes ?? "";
  const minimumCapacity = enrolledPeople(state).length + siteProjection(state).held;
  const plan = restoreLocalDeploymentPlan(
    { delivery, capacity: Number(capacity), facultyId: "teacher", notes },
    minimumCapacity,
  );
  const preference = state.launch.planning.site.delivery;
  const compatible = !preference || preference === "both" || preference === delivery;
  const ready = curriculumAvailable && !!plan && compatible;
  const reviewedVersion = draft?.version === String(version);
  const deploymentCheck = useFormValidation([
    ...(!delivery
      ? [{ id: "deployment-delivery", label: "Local delivery method", message: "Select a delivery method." }]
      : compatible
        ? []
        : [
            {
              id: "deployment-delivery",
              label: "Local delivery method",
              message: "Delivery must match the site operating plan.",
            },
          ]),
    ...(Number.isSafeInteger(Number(capacity)) &&
    capacity.trim() &&
    Number(capacity) >= Math.max(1, minimumCapacity) &&
    Number(capacity) <= 24
      ? []
      : [
          {
            id: "deployment-capacity",
            label: "Local class capacity",
            message: "Enter a whole number from " + Math.max(1, minimumCapacity) + " to 24.",
          },
        ]),
  ]);
  const step =
    !curriculumAvailable || !reviewedVersion
      ? 0
      : draft?.step === "2" && ready
        ? 2
        : draft?.step === "1" || draft?.step === "2"
          ? 1
          : 0;
  function save(fields: Record<string, string>) {
    update({ ...state, workDrafts: writeWorkDraft(state.workDrafts, key, { delivery, capacity, notes, ...fields }) });
  }
  function finish() {
    if (!ready || !plan || !reviewedVersion) return;
    // Compose canonical transitions without committing any partial setup.
    const next = pinClassCurriculum(adoptCurriculum(state));
    if (next.deploymentCurriculumVersion !== version || next.classCurriculumVersion === null) return;
    const configured = saveLocalDeploymentPlan(next, plan);
    if (JSON.stringify(configured.deploymentPlan) !== JSON.stringify(plan)) return;
    update({ ...configured, workDrafts: clearWorkDraft(configured.workDrafts, key) });
    go(routes.deployment.path);
  }
  const versionLabel = (value: number | null) => (value === null ? "Not published" : "Version " + value);
  return (
    <PageFrame width="reading">
      <PageHeader title="Set up local program and class" subtitle="AI & Digital Skills · Community learning" />
      <Stack gap="relaxed">
        <Notice>
          Configure the existing reference program and class. Setup does not open registration, authorize operation or
          create a duplicate class.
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
          <Stack gap="relaxed">
            <Typography as="h2" variant="section">
              {labels[step]}
            </Typography>
            {step === 0 && (
              <Stack>
                <RecordFacts
                  items={[
                    { label: "Program", value: "AI & Digital Skills" },
                    { label: "Participation", value: "Noncredit" },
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
                <Link href="#/curriculum/digital">Open curriculum</Link>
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
                      max={24}
                      value={capacity}
                      onChange={(event) => save({ capacity: event.target.value })}
                    />
                  </Field>
                </Grid>
                <RecordFacts
                  items={[
                    { label: "Assigned lead instructor", value: instructorFor(state).name },
                    { label: "Minimum capacity", value: String(minimumCapacity) },
                  ]}
                />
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
                  { label: "Capacity", value: capacity },
                  { label: "Lead instructor", value: instructorFor(state).name },
                  { label: "Planning notes", value: notes || "None recorded" },
                ]}
              />
            )}
            <ActionFooter
              layout="step"
              leading={
                <Button
                  variant="outline"
                  onClick={() => (step === 0 ? go(routes.catalog.path) : save({ step: String(step - 1) }))}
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
                  else save({ step: String(step + 1), version: String(version) });
                }}
              >
                {step === 2 ? "Save local deployment" : "Continue"}
              </Button>
            </ActionFooter>
          </Stack>
        </GuidedSetupShell>
        <Link href={"#" + routes.catalog.path}>Return to Program Catalog</Link>
      </Stack>
    </PageFrame>
  );
}
