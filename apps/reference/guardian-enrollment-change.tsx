import { useState } from "react";
import {
  ActionDialog,
  Button,
  CheckboxField,
  Field,
  Input,
  Notice,
  RecordFacts,
  Select,
  Stack,
  Textarea,
  useFormValidation,
} from "@becomuna/brentwood";
import {
  cancelGuardianChange,
  guardianChangeErrors,
  openGuardianChange,
  requestGuardianChange,
  type GuardianChangeDraft,
  type GuardianEnrollmentChange,
} from "./guardian-change-state";
import type { PilotState } from "./state";

const emptyDraft: GuardianChangeDraft = {
  kind: "withdrawal",
  reason: "",
  lastDay: "",
  destination: "",
  recordsRelease: false,
};

export function guardianChangeLabel(change: GuardianEnrollmentChange) {
  return (
    (change.kind === "transfer" ? "Transfer to " + change.destination : "Withdrawal") +
    " · last day " +
    change.lastDay +
    (change.status === "completed" ? " · completed by the registrar" : " · awaiting registrar completion")
  );
}

/** A guardian requests withdrawal or transfer for a minor. The registrar completes the official exit. */
export function GuardianEnrollmentChange({
  state,
  update,
  learner,
  offeringTitle,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  learner: string;
  offeringTitle: string;
}) {
  const [open, setOpen] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [draft, setDraft] = useState<GuardianChangeDraft>(emptyDraft);
  const errors = guardianChangeErrors(draft);
  const check = useFormValidation(
    (
      [
        ["reason", "guardian-change-reason", "Reason"],
        ["lastDay", "guardian-change-last-day", "Intended last day"],
        ["destination", "guardian-change-destination", "Receiving school or program"],
        ["recordsRelease", "guardian-change-records", "Records release"],
      ] as const
    ).flatMap(([field, id, label]) => (errors[field] ? [{ id, label, message: errors[field]! }] : [])),
  );
  const pending = openGuardianChange(state.guardianEnrollmentChanges);
  if (pending)
    return (
      <Stack>
        <Notice tone="attention">
          {(pending.kind === "transfer" ? "Transfer" : "Withdrawal") +
            " request submitted. " +
            learner +
            " keeps access until the registrar completes the official exit."}
        </Notice>
        <RecordFacts
          items={[
            { label: "Requested change", value: guardianChangeLabel(pending) },
            { label: "Reason", value: pending.reason },
            ...(pending.kind === "transfer"
              ? [{ label: "Records release", value: "Authorized for " + pending.destination }]
              : []),
          ]}
        />
        <Button variant="outline" onClick={() => setConfirmCancel(true)}>
          Cancel request
        </Button>
        <ActionDialog
          open={confirmCancel}
          title="Cancel enrollment change request?"
          description={learner + " stays enrolled in " + offeringTitle + ". You can submit a new request later."}
          confirmLabel="Cancel request"
          onClose={() => setConfirmCancel(false)}
          onConfirm={() => {
            update(cancelGuardianChange(state));
            setConfirmCancel(false);
          }}
        />
      </Stack>
    );
  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          setDraft(emptyDraft);
          check.reset();
          setOpen(true);
        }}
      >
        Request enrollment change
      </Button>
      <ActionDialog
        open={open}
        title="Request enrollment change"
        description={
          "Ask the registrar to withdraw " +
          learner +
          " from " +
          offeringTitle +
          " or transfer to another school. Completed learning stays in the family record."
        }
        confirmLabel="Submit request"
        onClose={() => setOpen(false)}
        onConfirm={() => {
          if (!check.check()) return;
          update(requestGuardianChange(state, draft));
          setOpen(false);
        }}
      >
        <Stack>
          <Field label="Change">
            <Select
              value={draft.kind}
              onChange={(event) =>
                setDraft({ ...draft, kind: event.target.value === "transfer" ? "transfer" : "withdrawal" })
              }
            >
              <option value="withdrawal">Withdraw from this program</option>
              <option value="transfer">Transfer to another school or program</option>
            </Select>
          </Field>
          <Field label="Reason" description="Required." error={check.error("guardian-change-reason")}>
            <Textarea
              id="guardian-change-reason"
              maxLength={500}
              value={draft.reason}
              onChange={(event) => setDraft({ ...draft, reason: event.target.value })}
            />
          </Field>
          <Field label="Intended last day" description="Required." error={check.error("guardian-change-last-day")}>
            <Input
              id="guardian-change-last-day"
              type="date"
              value={draft.lastDay}
              onChange={(event) => setDraft({ ...draft, lastDay: event.target.value })}
            />
          </Field>
          {draft.kind === "transfer" && (
            <>
              <Field
                label="Receiving school or program"
                description="Required for a transfer. Nothing is sent in this reference environment."
                error={check.error("guardian-change-destination")}
              >
                <Input
                  id="guardian-change-destination"
                  maxLength={120}
                  value={draft.destination}
                  onChange={(event) => setDraft({ ...draft, destination: event.target.value })}
                />
              </Field>
              <CheckboxField
                id="guardian-change-records"
                label={"I authorize release of " + learner + "'s learning records to the receiving school."}
                error={check.error("guardian-change-records")}
                checked={draft.recordsRelease}
                onChange={(event) => setDraft({ ...draft, recordsRelease: event.target.checked })}
              />
            </>
          )}
        </Stack>
      </ActionDialog>
    </>
  );
}
