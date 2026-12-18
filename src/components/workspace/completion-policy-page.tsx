import { useState } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Stack } from "../ui/layout";
import { Textarea } from "../ui/textarea";
import { CheckboxField } from "./checkbox-field";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { Panel } from "./workspace-panel";

export type CompletionPolicyDraft = {
  ownerId: string;
  code: string;
  revision: string;
  requiresCourseCompletion: boolean;
  requiresVerifiedTime: boolean;
  minimumVerifiedMinutes: string;
  /** Additional rules as a JSON object. */
  rules: string;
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
  publication: Command<CompletionPolicyDraft>;
  adoption: Command<CompletionPolicyAdoptionDraft>;
};

function rulesObject(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed);
  } catch {
    return false;
  }
}

function PublicationForm({ draft, onDraftChange, command, onSubmit }: Command<CompletionPolicyDraft>) {
  const [attempted, setAttempted] = useState(false);
  const pending = command.kind === "pending";
  const set = (patch: Partial<CompletionPolicyDraft>) => onDraftChange({ ...draft, ...patch });
  const revision = Number(draft.revision);
  const minutes = Number(draft.minimumVerifiedMinutes);
  const errors = {
    ownerId: !draft.ownerId.trim() ? "Enter the owner ID." : undefined,
    code: !draft.code.trim() ? "Enter the policy code." : undefined,
    revision:
      !draft.revision.trim() || !Number.isInteger(revision) || revision < 1
        ? "Enter a whole revision number of 1 or more."
        : undefined,
    minimumVerifiedMinutes:
      draft.minimumVerifiedMinutes.trim() && (!Number.isFinite(minutes) || minutes < 0)
        ? "Enter a number of minutes, or leave it empty."
        : undefined,
    rules: !rulesObject(draft.rules) ? "Enter the additional rules as a JSON object, such as {}." : undefined,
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
        <Field label="Owner ID" required error={shown("ownerId")}>
          <Input value={draft.ownerId} disabled={pending} onChange={(event) => set({ ownerId: event.target.value })} />
        </Field>
        <Field label="Policy code" required error={shown("code")}>
          <Input value={draft.code} disabled={pending} onChange={(event) => set({ code: event.target.value })} />
        </Field>
        <Field label="Revision" required error={shown("revision")}>
          <Input
            type="number"
            min={1}
            value={draft.revision}
            disabled={pending}
            onChange={(event) => set({ revision: event.target.value })}
          />
        </Field>
        <CheckboxField
          label="Requires course completion"
          checked={draft.requiresCourseCompletion}
          disabled={pending}
          onChange={(event) => set({ requiresCourseCompletion: event.target.checked })}
        />
        <CheckboxField
          label="Requires verified time"
          checked={draft.requiresVerifiedTime}
          disabled={pending}
          onChange={(event) => set({ requiresVerifiedTime: event.target.checked })}
        />
        <Field label="Minimum verified minutes" error={shown("minimumVerifiedMinutes")}>
          <Input
            type="number"
            min={0}
            value={draft.minimumVerifiedMinutes}
            disabled={pending}
            onChange={(event) => set({ minimumVerifiedMinutes: event.target.value })}
          />
        </Field>
        <Field label="Additional rules JSON" error={shown("rules")}>
          <Textarea value={draft.rules} disabled={pending} onChange={(event) => set({ rules: event.target.value })} />
        </Field>
        <PageCommandNotice state={command} />
        <div>
          <Button type="submit" loading={pending} disabled={pending}>
            Publish policy
          </Button>
        </div>
      </Stack>
    </form>
  );
}

function AdoptionForm({ draft, onDraftChange, command, onSubmit }: Command<CompletionPolicyAdoptionDraft>) {
  const [attempted, setAttempted] = useState(false);
  const pending = command.kind === "pending";
  const set = (patch: Partial<CompletionPolicyAdoptionDraft>) => onDraftChange({ ...draft, ...patch });
  const classError = attempted && !draft.classId.trim() ? "Enter the Class ID." : undefined;
  const policyError = attempted && !draft.policyId.trim() ? "Enter the policy ID." : undefined;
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
        <Field label="Class ID" required error={classError}>
          <Input value={draft.classId} disabled={pending} onChange={(event) => set({ classId: event.target.value })} />
        </Field>
        <Field label="Policy ID" required error={policyError}>
          <Input
            value={draft.policyId}
            disabled={pending}
            onChange={(event) => set({ policyId: event.target.value })}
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
            Adopt policy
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
      <PageHeader
        title="Completion and academic distinction"
        subtitle="Participation, a released grade, completion, and awarded credit are different facts."
      />
      {!connected ? (
        <EmptyState
          title="Connect an authorized session"
          description="Completion policy publication and adoption require verified authority."
        />
      ) : (
        <Stack gap="relaxed">
          <Notice tone="info">
            Noncredit Classes may have graded assignments and assessed outcomes. Policy publication never records
            learner completion or awards academic credit.
          </Notice>
          <Grid columns={2} gap="relaxed">
            <Panel title="Publish completion policy">
              <PublicationForm {...publication} />
            </Panel>
            <Panel title="Adopt Class completion policy" description="Uses this policy version for this class.">
              <AdoptionForm {...adoption} />
            </Panel>
          </Grid>
        </Stack>
      )}
    </PageFrame>
  );
}
