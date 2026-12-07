import {
  ActionFooter,
  Button,
  GuidedSetupShell,
  Link,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  RecordFacts,
  Stack,
  Typography,
} from "@becomuna/brentwood";
import { EnrollmentPolicyFields } from "../../src/reference/fixtures/enrollment-policy-fields";
import {
  initialOperationsPlan,
  restoreOperationsPlan,
  validLaunchFunding,
  type LaunchOperationsPlan,
} from "../../src/reference/fixtures/site-launch-state";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";
import type { PilotState } from "./state";

const key = "registrar:enrollment-policy:community";
const labels = ["Participation", "Requirements", "Review"] as const;

export function EnrollmentPolicy({
  state,
  setup,
  update,
  go,
  returnPath,
}: {
  state: PilotState;
  setup: boolean;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  returnPath: string;
}) {
  const saved = state.launch.operationsPlan ?? initialOperationsPlan;
  const working = state.workDrafts[key];
  const plan: LaunchOperationsPlan = {
    ...saved,
    funding:
      working?.funding === "free" || working?.funding === "sponsored" || working?.funding === ""
        ? working.funding
        : saved.funding,
    sponsor: working?.sponsor ?? saved.sponsor,
    registrationRequirements: working?.requirements ?? saved.registrationRequirements,
  };
  const step = setup && working?.step === "2" ? 2 : setup && working?.step === "1" ? 1 : 0;
  const fundingReady = plan.funding === "free" || (plan.funding === "sponsored" && !!plan.sponsor.trim());
  const ready = validLaunchFunding(restoreOperationsPlan(plan));
  function draft(next: LaunchOperationsPlan, nextStep = step) {
    update({
      ...state,
      workDrafts: writeWorkDraft(state.workDrafts, key, {
        funding: next.funding,
        sponsor: next.sponsor,
        requirements: next.registrationRequirements,
        step: String(nextStep),
      }),
    });
  }
  function save() {
    if (!ready) return;
    update({
      ...state,
      launch: { ...state.launch, operationsPlan: restoreOperationsPlan(plan) },
      workDrafts: clearWorkDraft(state.workDrafts, key),
    });
    go(returnPath);
  }
  const fields = (
    <EnrollmentPolicyFields
      plan={plan}
      onChange={draft}
      section={setup ? (step === 0 ? "funding" : "requirements") : "all"}
    />
  );
  const review = (
    <RecordFacts
      items={[
        {
          label: "Funding",
          value: plan.funding === "sponsored" ? "Sponsor-funded · " + plan.sponsor : "Free community program",
        },
        { label: "Requirements", value: plan.registrationRequirements },
      ]}
    />
  );
  return (
    <PageFrame width="reading">
      <PageHeader
        title={setup ? "Set up enrollment" : "Enrollment settings"}
        subtitle="Community learning · Participation and registration policy"
      />
      <Stack gap="relaxed">
        {state.launch.enrollment && (
          <Notice tone="attention">
            Changing an approved policy can invalidate current readiness and close registration until reviewed again.
          </Notice>
        )}
        {setup ? (
          <GuidedSetupShell
            title="Enrollment setup"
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
              {step === 2 ? review : fields}
              <ActionFooter layout="step">
                <Button variant="outline" onClick={() => (step > 0 ? draft(plan, step - 1) : go(returnPath))}>
                  {step > 0 ? "Back" : "Save and exit"}
                </Button>
                <Button
                  disabled={step === 0 ? !fundingReady : !ready}
                  onClick={() => (step === 2 ? save() : draft(plan, step + 1))}
                >
                  {step === 2 ? "Save enrollment policy" : "Continue"}
                </Button>
              </ActionFooter>
            </Stack>
          </GuidedSetupShell>
        ) : (
          <Panel title="Participation and requirements">
            <Stack gap="relaxed">
              {fields}
              <ActionFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    update({ ...state, workDrafts: clearWorkDraft(state.workDrafts, key) });
                    go(returnPath);
                  }}
                >
                  Discard changes
                </Button>
                <Button disabled={!ready} onClick={save}>
                  Save enrollment policy
                </Button>
              </ActionFooter>
            </Stack>
          </Panel>
        )}
        <Typography as="p" tone="muted" variant="caption">
          The draft is stored in this browser. Saving policy does not independently authorize or open registration.
        </Typography>
        <Link href={"#" + returnPath}>Return to operations</Link>
      </Stack>
    </PageFrame>
  );
}
