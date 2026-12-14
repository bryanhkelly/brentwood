import {
  ActionFooter,
  Button,
  Field,
  GuidedSetupShell,
  Input,
  Link,
  Notice,
  PageFrame,
  PageHeader,
  RecordFacts,
  Select,
  Stack,
  Textarea,
  useFormValidation,
  PageSection,
} from "@becomuna/brentwood";
import { nextProgramId, programProfiles, restoreProgramPlan, type ProgramProfile } from "./program-plan-state";
import type { PilotState } from "./state";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";
import { routes } from "./routes";

const key = "siteHome:program-create:community";
const labels = ["Purpose and audience", "Experience and delivery", "Review"] as const;
export function ProgramCreateSetup({
  state,
  update,
  go,
  organizations,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  /** Active organizations the acting identity administers; the Program belongs to one of them. */
  organizations: readonly { id: string; name: string }[];
}) {
  const draft = state.workDrafts[key];
  const organizationId = organizations.some((row) => row.id === draft?.organizationId)
    ? draft!.organizationId!
    : (organizations[0]?.id ?? "");
  const title = draft?.title ?? "";
  const description = draft?.description ?? "";
  const audience = draft?.audience ?? "";
  const profile =
    draft?.profile && Object.hasOwn(programProfiles, draft.profile) ? (draft.profile as ProgramProfile) : "workshop";
  const delivery = draft?.delivery ?? "In person";
  const notes = draft?.notes ?? "";
  const detailsReady =
    !!title.trim() &&
    title.trim().length <= 120 &&
    !!description.trim() &&
    description.trim().length <= 2000 &&
    !!audience.trim() &&
    audience.trim().length <= 200;
  const programCheck = useFormValidation([
    ...(!title.trim()
      ? [{ id: "program-title", label: "Program name", message: "Enter a program name." }]
      : title.trim().length > 120
        ? [{ id: "program-title", label: "Program name", message: "Use 120 characters or fewer." }]
        : []),
    ...(!description.trim()
      ? [
          {
            id: "program-description",
            label: "Purpose and learning outcomes",
            message: "Describe the purpose and learning outcomes.",
          },
        ]
      : description.trim().length > 2000
        ? [
            {
              id: "program-description",
              label: "Purpose and learning outcomes",
              message: "Use 2000 characters or fewer.",
            },
          ]
        : []),
    ...(!audience.trim()
      ? [{ id: "program-audience", label: "Intended audience", message: "Describe who the program is for." }]
      : audience.trim().length > 200
        ? [{ id: "program-audience", label: "Intended audience", message: "Use 200 characters or fewer." }]
        : []),
  ]);
  const plan = restoreProgramPlan({
    id: nextProgramId(state.programPlans),
    organizationId,
    title,
    description,
    audience,
    profile,
    delivery,
    notes,
  });
  const step = !detailsReady ? 0 : draft?.step === "2" && plan ? 2 : draft?.step === "1" || draft?.step === "2" ? 1 : 0;
  function save(fields: Record<string, string>) {
    update({
      ...state,
      workDrafts: writeWorkDraft(state.workDrafts, key, {
        organizationId,
        title,
        description,
        audience,
        profile,
        delivery,
        notes,
        ...fields,
      }),
    });
  }
  function finish() {
    if (!plan || !organizations.some((row) => row.id === plan.organizationId)) return;
    update({
      ...state,
      programPlans: [...state.programPlans, plan],
      workDrafts: clearWorkDraft(state.workDrafts, key),
    });
    go(routes.programs.path + "?program=" + plan.id);
  }
  return (
    <PageFrame width="reading">
      <PageHeader title="Create program" subtitle="Programs · Establish a new learning initiative" />
      <Stack gap="relaxed">
        <GuidedSetupShell
          title="Program setup"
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
                {organizations.length === 0 && (
                  <Notice tone="attention">
                    Your active role grants do not administer an organization, so a Program cannot be created.
                  </Notice>
                )}
                <Field
                  label="Organization"
                  description="The Program's Classes use this organization's curriculum and sites."
                >
                  <Select value={organizationId} onChange={(event) => save({ organizationId: event.target.value })}>
                    {organizations.map((row) => (
                      <option value={row.id} key={row.id}>
                        {row.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Program name" required error={programCheck.error("program-title")}>
                  <Input
                    id="program-title"
                    value={title}
                    maxLength={120}
                    onChange={(event) => save({ title: event.target.value })}
                  />
                </Field>
                <Field label="Purpose and learning outcomes" required error={programCheck.error("program-description")}>
                  <Textarea
                    id="program-description"
                    rows={4}
                    value={description}
                    maxLength={2000}
                    onChange={(event) => save({ description: event.target.value })}
                  />
                </Field>
                <Field label="Intended audience" required error={programCheck.error("program-audience")}>
                  <Input
                    id="program-audience"
                    value={audience}
                    maxLength={200}
                    onChange={(event) => save({ audience: event.target.value })}
                  />
                </Field>
              </Stack>
            )}
            {step === 1 && (
              <Stack>
                <Field label="Learning experience" required>
                  <Select value={profile} onChange={(event) => save({ profile: event.target.value })}>
                    {Object.entries(programProfiles).map(([id, p]) => (
                      <option value={id} key={id}>
                        {p.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <RecordFacts
                  items={[
                    { label: "Participation model", value: programProfiles[profile].detail },
                    { label: "Default admission approach", value: programProfiles[profile].admission },
                  ]}
                />
                <Field label="Intended delivery" required>
                  <Select value={delivery} onChange={(event) => save({ delivery: event.target.value })}>
                    {["In person", "Online", "Hybrid"].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Planning notes">
                  <Textarea
                    rows={3}
                    maxLength={2000}
                    value={notes}
                    onChange={(event) => save({ notes: event.target.value })}
                  />
                </Field>
              </Stack>
            )}
            {step === 2 && plan && (
              <Stack>
                <RecordFacts
                  items={[
                    {
                      label: "Organization",
                      value: organizations.find((row) => row.id === plan.organizationId)?.name ?? "",
                    },
                    { label: "Program", value: plan.title },
                    { label: "Purpose", value: plan.description },
                    { label: "Audience", value: plan.audience },
                    { label: "Experience", value: programProfiles[plan.profile].label },
                    { label: "Admission", value: plan.admission },
                    { label: "Delivery", value: plan.delivery },
                    { label: "Notes", value: plan.notes || "None recorded" },
                  ]}
                />
                <Notice>
                  This creates an internal planning record only. Curriculum, deployment, faculty, classes and operating
                  approval must be established separately.
                </Notice>
              </Stack>
            )}
            <ActionFooter
              layout="step"
              leading={
                <Button
                  variant="outline"
                  onClick={() => (step === 0 ? go(routes.programs.path) : save({ step: String(step - 1) }))}
                >
                  {step === 0 ? "Save and exit" : "Back"}
                </Button>
              }
            >
              {draft && (
                <Button
                  variant="outline"
                  onClick={() => {
                    update({ ...state, workDrafts: clearWorkDraft(state.workDrafts, key) });
                    go(routes.programs.path);
                  }}
                >
                  Discard draft
                </Button>
              )}
              <Button
                onClick={() => {
                  if (!programCheck.check()) return;
                  if (step === 2) finish();
                  else save({ step: String(step + 1) });
                }}
              >
                {step === 2 ? "Create program" : "Continue"}
              </Button>
            </ActionFooter>
          </PageSection>
        </GuidedSetupShell>
        <Link href={"#" + routes.programs.path}>Return to Programs</Link>
      </Stack>
    </PageFrame>
  );
}
