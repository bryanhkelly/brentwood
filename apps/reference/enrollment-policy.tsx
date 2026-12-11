import {
  ActionFooter,
  AssistantMessage,
  Button,
  DashboardLayout,
  Link,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  RecordFacts,
  Stack,
  Typography,
  useFormValidation,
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
  const policyCheck = useFormValidation([
    ...(plan.funding
      ? []
      : [{ id: "policy-funding", label: "Pilot funding model", message: "Select a funding model." }]),
    ...(plan.funding === "sponsored" && !plan.sponsor.trim()
      ? [{ id: "policy-sponsor", label: "Sponsor name", message: "Enter the sponsor's name." }]
      : []),
    ...(plan.registrationRequirements.trim()
      ? []
      : [
          {
            id: "policy-requirements",
            label: "Registration requirements",
            message: "Describe what learners need before registering, or enter None.",
          },
        ]),
  ]);
  const ready = validLaunchFunding(restoreOperationsPlan(plan));
  function draft(next: LaunchOperationsPlan) {
    update({
      ...state,
      workDrafts: writeWorkDraft(state.workDrafts, key, {
        funding: next.funding,
        sponsor: next.sponsor,
        requirements: next.registrationRequirements,
      }),
    });
  }
  function save() {
    if (!policyCheck.check() || !ready) return;
    update({
      ...state,
      launch: { ...state.launch, operationsPlan: restoreOperationsPlan(plan) },
      workDrafts: clearWorkDraft(state.workDrafts, key),
    });
    go(returnPath);
  }
  return (
    <PageFrame width="wide">
      <DashboardLayout
        composition="contextual"
        primary={
          <Stack gap="relaxed">
            <PageHeader
              title={setup ? "Let’s make joining easy." : "Enrollment settings"}
              subtitle="Tell us how participation will work, who will fund it and what learners need to know before registering."
            />
            {state.launch.enrollment && (
              <Notice tone="attention">
                Changing an approved policy can invalidate current readiness and close registration until reviewed
                again.
              </Notice>
            )}
            {setup && (
              <AssistantMessage
                author="assistant"
                body="Will your programs be free to participants or funded by a sponsor? Tell me about any additional registration requirements, eligibility or support."
              />
            )}
            <EnrollmentPolicyFields plan={plan} onChange={draft} error={policyCheck.error} />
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
              <Button onClick={save}>Save enrollment policy</Button>
            </ActionFooter>
            <Link href={"#" + returnPath}>Return to operations</Link>
          </Stack>
        }
        rail={
          <Panel title="Your enrollment plan" description="A live view of the policy you are preparing.">
            <Stack>
              <RecordFacts
                items={[
                  {
                    label: "Funding",
                    value:
                      plan.funding === "sponsored"
                        ? "Sponsor-funded · " + (plan.sponsor || "Sponsor not yet identified")
                        : plan.funding === "free"
                          ? "Free community program"
                          : "Not yet selected",
                  },
                  { label: "Requirements", value: plan.registrationRequirements || "Not yet provided" },
                ]}
              />
              <Typography as="p" variant="caption" tone="muted">
                Private browser-local draft. Saving policy does not independently authorize or open registration.
              </Typography>
            </Stack>
          </Panel>
        }
      />
    </PageFrame>
  );
}
