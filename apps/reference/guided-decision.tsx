import { useState } from "react";
import {
  ActionDialog,
  Button,
  Field,
  GuidedSetupProgress,
  RecordFacts,
  SelectionCard,
  Stack,
  Textarea,
  Typography,
} from "@becomuna/brentwood";
import type { PilotState } from "./state";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";
import { intakeRecord, intakeSpec, type IntakeKey } from "./intake-records";

/** Contextual decisions share progress, persisted drafts and one final domain mutation.
 * Structured intake adds a requirements step; simple decisions remain two steps.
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
  const spec = intakeSpec(draftKey);
  const draft = state.workDrafts[draftKey];
  const note = draft?.reason ?? "";
  const checks = (draft?.evidence ?? "").split("\n");
  const evidence = intakeRecord(draftKey, note, checks);
  const lastStep = spec ? 2 : 1;
  // A previous two-step draft must not skip newly required intake evidence.
  const step = draft?.step === "2" && spec && evidence ? 2 : draft?.step === "1" || draft?.step === "2" ? 1 : 0;
  const reviewing = step === lastStep;
  const valid = !spec || step === 0 || !!evidence;
  function save(fields: Record<string, string>) {
    update({ ...state, workDrafts: writeWorkDraft(state.workDrafts, draftKey, fields) });
  }
  function confirm() {
    if (disabled || !valid) return;
    if (!reviewing) {
      save({ step: String(step + 1) });
      return;
    }
    const next = apply(state);
    update({
      ...next,
      intakeRecords: evidence ? { ...next.intakeRecords, [draftKey as IntakeKey]: evidence } : next.intakeRecords,
      workDrafts: clearWorkDraft(next.workDrafts, draftKey),
    });
    setOpen(false);
  }
  const labels = spec ? ["Details", "Requirements", "Review and confirm"] : ["Details", "Review and confirm"];
  return (
    <>
      <Button disabled={disabled} onClick={() => setOpen(true)}>
        {startLabel}
      </Button>
      <ActionDialog
        open={open && !disabled}
        title={title}
        description={
          reviewing ? consequence : "Review the details and complete any required preparation before continuing."
        }
        confirmLabel={reviewing ? confirmLabel : "Continue"}
        confirmDisabled={!valid}
        onConfirm={confirm}
        onClose={() => setOpen(false)}
      >
        <Stack>
          <GuidedSetupProgress
            steps={labels.map((label, index) => ({
              id: String(index),
              title: label,
              status: index === step ? "current" : index < step ? "complete" : "upcoming",
            }))}
          />
          {(!spec || step === 0 || reviewing) && <RecordFacts items={facts} />}
          {spec && step === 1 && (
            <Stack>
              <Field label={spec.noteLabel} required>
                <Textarea
                  rows={3}
                  maxLength={1000}
                  value={note}
                  onChange={(event) => save({ reason: event.target.value })}
                />
              </Field>
              {spec.checks.map((check) => (
                <SelectionCard
                  key={check}
                  kind="checkbox"
                  title={check}
                  checked={checks.includes(check)}
                  onChange={(checked) =>
                    save({
                      evidence: (checked
                        ? [...checks.filter(Boolean), check]
                        : checks.filter((item) => item !== check)
                      ).join("\n"),
                    })
                  }
                />
              ))}
            </Stack>
          )}
          {spec && reviewing && evidence && (
            <RecordFacts
              items={[
                { label: spec.noteLabel, value: evidence.note },
                { label: "Requirements reviewed", value: evidence.checks.join(" · ") },
              ]}
            />
          )}
          {step > 0 && (
            <Button type="button" variant="outline" onClick={() => save({ step: String(step - 1) })}>
              {step === 1 ? "Back to details" : "Back to requirements"}
            </Button>
          )}
          <Typography as="p" variant="caption" tone="muted">
            Demonstration only. Use fictional preparation notes. Closing saves your progress; no decision is recorded
            until confirmation.
          </Typography>
        </Stack>
      </ActionDialog>
    </>
  );
}
