import { useState } from "react";
import { ActionDialog, Button, GuidedSetupProgress, RecordFacts, Stack, Typography } from "@becomuna/brentwood";
import type { PilotState } from "./state";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";

/** A contextual review for decisions that require more than direct registration.
 * Closing the dialog retains only the review step, never an accepted decision.
 */
export function GuidedDecision({
  state,
  update,
  draftKey,
  title,
  startLabel,
  confirmLabel,
  facts,
  consequence,
  apply,
  disabled = false,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  draftKey: string;
  title: string;
  startLabel: string;
  confirmLabel: string;
  facts: { label: string; value: string }[];
  consequence: string;
  apply: (current: PilotState) => PilotState;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const reviewing = state.workDrafts[draftKey]?.step === "1";
  function confirm() {
    if (disabled) return;
    if (!reviewing) {
      update({ ...state, workDrafts: writeWorkDraft(state.workDrafts, draftKey, { step: "1" }) });
      return;
    }
    const next = apply(state);
    update({ ...next, workDrafts: clearWorkDraft(next.workDrafts, draftKey) });
    setOpen(false);
  }
  return (
    <>
      <Button disabled={disabled} onClick={() => setOpen(true)}>
        {startLabel}
      </Button>
      <ActionDialog
        open={open && !disabled}
        title={title}
        description={reviewing ? consequence : "Review the relationship or registration details before continuing."}
        confirmLabel={reviewing ? confirmLabel : "Continue"}
        onConfirm={confirm}
        onClose={() => setOpen(false)}
      >
        <Stack>
          <GuidedSetupProgress
            steps={[
              { id: "details", title: "Details", status: reviewing ? "complete" : "current" },
              { id: "review", title: "Review and confirm", status: reviewing ? "current" : "upcoming" },
            ]}
          />
          <RecordFacts items={facts} />
          {reviewing && (
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                update({ ...state, workDrafts: writeWorkDraft(state.workDrafts, draftKey, { step: "0" }) })
              }
            >
              Back to details
            </Button>
          )}
          <Typography as="p" variant="caption" tone="muted">
            Demonstration only. Closing saves your review progress; no decision is recorded until confirmation.
          </Typography>
        </Stack>
      </ActionDialog>
    </>
  );
}
