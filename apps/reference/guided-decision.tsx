import { useState } from "react";
import {
  ActionDialog,
  Button,
  ConversationQuestion,
  RecordFacts,
  Stack,
  Typography,
} from "@becomuna/brentwood";
import type { PilotState } from "./state";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";
import { intakeRecord, intakeSpec, type IntakeKey } from "./intake-records";

/** Conversational intake and explicit review share the existing domain mutation and evidence rules. */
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
  const reviewing = spec ? draft?.step === "2" && !!evidence : draft?.step === "1";
  const valid = !spec || !!evidence;
  function save(fields: Record<string, string>) {
    update({ ...state, workDrafts: writeWorkDraft(state.workDrafts, draftKey, fields) });
  }
  function confirm() {
    if (disabled || !valid) return;
    if (!reviewing) {
      save({ step: spec ? "2" : "1" });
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
  return (
    <>
      <Button disabled={disabled} onClick={() => setOpen(true)}>
        {startLabel}
      </Button>
      <ActionDialog
        open={open && !disabled}
        title={title}
        description={
          reviewing ? consequence : "Tell me what we should know about this decision. Share your notes and review the relevant requirements."
        }
        confirmLabel={reviewing ? confirmLabel : spec ? "Review details" : "Continue"}
        confirmDisabled={!valid}
        onConfirm={confirm}
        onClose={() => setOpen(false)}
      >
        <Stack>
          <RecordFacts items={facts} />
          {spec && !reviewing && (
            <ConversationQuestion
              question="What should we know before making this decision?"
              detailLabel={spec.noteLabel}
              detailRequired
              detailLimit={1000}
              detailFirst
              detail={note}
              onDetailChange={(reason) => save({ reason, step: "0" })}
              choices={spec.checks.map((check) => ({ id: check, title: check }))}
              selected={checks}
              onSelection={(id, checked) =>
                save({
                  step: "0",
                  evidence: (checked
                    ? [...checks.filter(Boolean), id]
                    : checks.filter((item) => item !== id)
                  ).join("\n"),
                })
              }
            />
          )}
          {spec && reviewing && evidence && (
            <RecordFacts
              items={[
                { label: spec.noteLabel, value: evidence.note },
                { label: "Requirements reviewed", value: evidence.checks.join(" · ") },
              ]}
            />
          )}
          {reviewing && (
            <Button type="button" variant="outline" onClick={() => save({ step: "0" })}>
              Edit details
            </Button>
          )}
          <Typography as="p" variant="caption" tone="muted">
            Demonstration only. Use fictional preparation notes. Closing saves your draft; no decision is recorded
            until confirmation.
          </Typography>
        </Stack>
      </ActionDialog>
    </>
  );
}
