import { useState } from "react";
import {
  ActionDialog,
  Button,
  EmptyState,
  Inline,
  Notice,
  PageFrame,
  PageHeader,
  RecordFacts,
  Stack,
  Surface,
} from "@becomuna/brentwood";
import { decideFieldTrip, fieldTripLearner } from "./field-trip-state";
import type { PilotState } from "./state";

const destination = "Community science museum";

/** A guardian signs or declines an approved field trip for their learner. Staff see the decision on Field trips. */
export function GuardianFieldTrips({ state, update }: { state: PilotState; update: (next: PilotState) => void }) {
  const [confirmDecline, setConfirmDecline] = useState(false);
  const decision = state.tripConsent;
  return (
    <PageFrame width="standard">
      <PageHeader title="Field trip permissions" subtitle="Community Learning Center" />
      {!state.tripApproved ? (
        <EmptyState
          kind="records"
          title="No field trip invitations"
          description="No field trip invitations are currently associated with your enrolled children."
        />
      ) : (
        <Surface tone="panel" padding="standard">
          <Stack gap="relaxed">
            <RecordFacts
              label="Field trip invitation"
              items={[
                { label: "Learner", value: fieldTripLearner },
                { label: "Destination", value: destination },
                {
                  label: "Your decision",
                  value: decision === "signed" ? "Permission signed" : decision === "declined" ? "Declined" : "Needed",
                },
              ]}
            />
            {decision === "signed" && (
              <Notice tone="success">Permission recorded. Contact the school immediately if your plans change.</Notice>
            )}
            {decision === "declined" && (
              <Notice tone="attention">
                Permission declined. {fieldTripLearner} is not authorized to board, and the school sees this decision on
                its trip record.
              </Notice>
            )}
            <Inline>
              {decision !== "signed" && (
                <Button onClick={() => update(decideFieldTrip(state, "signed"))}>Sign permission</Button>
              )}
              {decision !== "declined" && (
                <Button variant="outline" onClick={() => setConfirmDecline(true)}>
                  {decision === "signed" ? "Withdraw permission before boarding" : "Decline participation"}
                </Button>
              )}
            </Inline>
          </Stack>
        </Surface>
      )}
      <ActionDialog
        open={confirmDecline}
        title="Decline field trip participation"
        description={
          "Decline or withdraw field trip permission for " +
          fieldTripLearner +
          ". The school sees this decision and they will not board."
        }
        confirmLabel="Decline participation"
        destructive
        onConfirm={() => {
          update(decideFieldTrip(state, "declined"));
          setConfirmDecline(false);
        }}
        onClose={() => setConfirmDecline(false)}
      />
    </PageFrame>
  );
}
