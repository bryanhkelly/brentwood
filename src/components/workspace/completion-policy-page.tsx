import { useState } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Stack } from "../ui/layout";
import { CheckboxField } from "./checkbox-field";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { RecordChoiceControl, type RecordChoice } from "./record-choice";
import { Panel } from "./workspace-panel";

export type CompletionPolicyDraft = {
  ownerId: string;
  code: string;
  revision: string;
  requiresCourseCompletion: boolean;
  requiresVerifiedTime: boolean;
  minimumVerifiedMinutes: string;
  /** The extra requirements chosen from `requirements`. */
  rules: readonly string[];
};

export type CompletionPolicyAdoptionDraft = {
  classId: string;
  policyId: string;
  /** A `datetime-local` value, or empty for immediately. */
  validFrom: string;
};

type Command<T> = {
  draft: T;
  onDraftChange: (draft: T) => void;
  command: PageCommandState;
  /** Called once the draft is complete and valid. */
  onSubmit: () => void;
};

export type CompletionPolicyPageProps = PageFrameOptions & {
  /** False until an authorized session is connected; the page then explains what is needed instead of the forms. */
  connected?: boolean;
  publication: Command<CompletionPolicyDraft> & {
    /** The programs or organizations the actor may set completion rules for. */
    owners: readonly RecordChoice[];
    /** Extra requirements the application supports, shown as checkboxes. */
    requirements?: readonly RecordChoice[];
  };
  adoption: Command<CompletionPolicyAdoptionDraft> & {
    classes: readonly RecordChoice[];
    policies: readonly RecordChoice[];
  };
};

function PublicationForm({
  draft,
  onDraftChange,
  command,
  onSubmit,
  owners,
  requirements = [],
}: CompletionPolicyPageProps["publication"]) {
  const [attempted, setAttempted] = useState(false);
  const pending = command.kind === "pending";
  const set = (patch: Partial<CompletionPolicyDraft>) => onDraftChange({ ...draft, ...patch });
  const revision = Number(draft.revision);
  const minutes = Number(draft.minimumVerifiedMinutes);
  const errors = {
    ownerId: !draft.ownerId.trim() ? "Choose who these rules are for." : undefined,
    code: !draft.code.trim() ? "Enter a code for these rules." : undefined,
    revision:
      !draft.revision.trim() || !Number.isInteger(revision) || revision < 1
        ? "Enter a whole number of 1 or more."
        : undefined,
    minimumVerifiedMinutes:
      draft.minimumVerifiedMinutes.trim() && (!Number.isFinite(minutes) || minutes < 0)
        ? "Enter a number of minutes, or leave it empty."
        : undefined,
  };
  const shown = (key: keyof typeof errors) => (attempted ? errors[key] : undefined);
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setAttempted(true);
        if (Object.values(errors).some(Boolean) || pending) return;
        setAttempted(false);
        onSubmit();
      }}
    >
      <Stack>
        <Field label="Rules for" required error={shown("ownerId")}>
          <RecordChoiceControl
            value={draft.ownerId}
            choices={owners}
            disabled={pending}
            onChange={(ownerId) => set({ ownerId })}
          />
        </Field>
        <Field label="Rules code" required error={shown("code")}>
          <Input value={draft.code} disabled={pending} onChange={(event) => set({ code: event.target.value })} />
        </Field>
        <Field label="Version" required error={shown("revision")}>
          <Input
            type="number"
            min={1}
            value={draft.revision}
            disabled={pending}
            onChange={(event) => set({ revision: event.target.value })}
          />
        </Field>
        <CheckboxField
          label="Learners must finish the course"
          checked={draft.requiresCourseCompletion}
          disabled={pending}
          onChange={(event) => set({ requiresCourseCompletion: event.target.checked })}
        />
        <CheckboxField
          label="Learners must have confirmed learning time"
          checked={draft.requiresVerifiedTime}
          disabled={pending}
          onChange={(event) => set({ requiresVerifiedTime: event.target.checked })}
        />
        <Field label="Minimum learning time (minutes)" error={shown("minimumVerifiedMinutes")}>
          <Input
            type="number"
            min={0}
            value={draft.minimumVerifiedMinutes}
            disabled={pending}
            onChange={(event) => set({ minimumVerifiedMinutes: event.target.value })}
          />
        </Field>
        {requirements.map((requirement) => (
          <CheckboxField
            key={requirement.value}
            label={requirement.label}
            description={requirement.description}
            checked={draft.rules.includes(requirement.value)}
            disabled={pending || requirement.disabled}
            onChange={(event) =>
              set({
                rules: event.target.checked
                  ? [...draft.rules, requirement.value]
                  : draft.rules.filter((rule) => rule !== requirement.value),
              })
            }
          />
        ))}
        <PageCommandNotice state={command} />
        <div>
          <Button type="submit" loading={pending} disabled={pending}>
            Publish rules
          </Button>
        </div>
      </Stack>
    </form>
  );
}

function AdoptionForm({
  draft,
  onDraftChange,
  command,
  onSubmit,
  classes,
  policies,
}: CompletionPolicyPageProps["adoption"]) {
  const [attempted, setAttempted] = useState(false);
  const pending = command.kind === "pending";
  const set = (patch: Partial<CompletionPolicyAdoptionDraft>) => onDraftChange({ ...draft, ...patch });
  const classError = attempted && !draft.classId.trim() ? "Choose a class." : undefined;
  const policyError = attempted && !draft.policyId.trim() ? "Choose the rules to use." : undefined;
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setAttempted(true);
        if (!draft.classId.trim() || !draft.policyId.trim() || pending) return;
        setAttempted(false);
        onSubmit();
      }}
    >
      <Stack>
        <Field label="Class" required error={classError}>
          <RecordChoiceControl
            value={draft.classId}
            choices={classes}
            disabled={pending}
            onChange={(classId) => set({ classId })}
          />
        </Field>
        <Field label="Completion rules" required error={policyError}>
          <RecordChoiceControl
            value={draft.policyId}
            choices={policies}
            disabled={pending}
            onChange={(policyId) => set({ policyId })}
          />
        </Field>
        <Field label="Valid from">
          <Input
            type="datetime-local"
            value={draft.validFrom}
            disabled={pending}
            onChange={(event) => set({ validFrom: event.target.value })}
          />
        </Field>
        <PageCommandNotice state={command} />
        <div>
          <Button type="submit" loading={pending} disabled={pending}>
            Use these rules
          </Button>
        </div>
      </Stack>
    </form>
  );
}

/**
 * Completion policy publication and Class adoption. Participation, a released grade, completion and awarded
 * credit stay distinct: publishing or adopting a policy records no learner completion. The caller owns both
 * commands, their retry identity and their readback.
 */
export function CompletionPolicyPage({
  connected = true,
  publication,
  adoption,
  frameId = "main-content",
}: CompletionPolicyPageProps) {
  return (
    <PageFrame id={frameId} width="standard">
      <PageHeader title="Completion rules" subtitle="Choose what learners must do to complete a class." />
      {!connected ? (
        <EmptyState
          title="Sign in to continue"
          description="Sign in with an account that can manage completion rules."
        />
      ) : (
        <Stack gap="relaxed">
          <Notice tone="info">Publishing rules does not mark anyone complete or award credit.</Notice>
          <Grid columns={2} gap="relaxed">
            <Panel title="Create completion rules">
              <PublicationForm {...publication} />
            </Panel>
            <Panel title="Use completion rules in a class" description="The class keeps this version of the rules.">
              <AdoptionForm {...adoption} />
            </Panel>
          </Grid>
        </Stack>
      )}
    </PageFrame>
  );
}
