import { useState } from "react";
import {
  ActionDialog,
  Button,
  Field,
  Input,
  Link,
  Inline,
  PersonProfilePage,
  Select,
  Stack,
  useFormValidation,
} from "@becomuna/brentwood";
import { exampleClassArtwork } from "../../src/reference/fixtures/example-record-images";
import { learnerCompletion } from "./class-instruction-state";
import {
  learnerAccountDraft,
  learnerAccountErrors,
  updateLearnerAccount,
  type LearnerAccount,
  type LearnerAccountDraft,
} from "./learner-account-state";
import { credentialInForce, visibleCredentialRecords } from "./record-access";
import { learnerMergeBlocker, mergeLearnerRecords, siteLabel, type PilotState } from "./state";

/** A learner record created in the application: its Classes and certificates, correctable by site staff. */
export function LearnerRecord({
  state,
  update,
  account,
  permitted,
  homeHref,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  account: LearnerAccount;
  /** Site staff, registrars and instructors may view the record; only site staff and registrars correct it. */
  permitted: { view: boolean; edit: boolean };
  homeHref: string;
}) {
  const [draft, setDraft] = useState<LearnerAccountDraft | null>(null);
  const errors = draft ? learnerAccountErrors(state.learnerAccounts, draft, account.id) : {};
  const check = useFormValidation([
    ...(errors.firstName ? [{ id: "edit-learner-first-name", label: "First name", message: errors.firstName }] : []),
    ...(errors.lastName ? [{ id: "edit-learner-last-name", label: "Last name", message: errors.lastName }] : []),
    ...(errors.email ? [{ id: "edit-learner-email", label: "Learner email", message: errors.email }] : []),
  ]);
  // Merging a duplicate: the duplicate's records move to this record, which keeps its id.
  const duplicates = state.learnerAccounts.filter((row) => row.id !== account.id);
  const [duplicateId, setDuplicateId] = useState<string | null>(null);
  const mergeBlocker = duplicateId === null ? null : learnerMergeBlocker(state, account.id, duplicateId);
  const mergeCheck = useFormValidation(
    mergeBlocker ? [{ id: "merge-learner-duplicate", label: "Duplicate record", message: mergeBlocker }] : [],
  );
  const classes = state.programPlans.filter((plan) => Object.hasOwn(state.personalLearning[account.id] ?? {}, plan.id));
  const certificates = visibleCredentialRecords(state, account.id);
  return (
    <>
      <PersonProfilePage
        breadcrumbs={<Link href={homeHref}>Workspace home</Link>}
        actions={
          permitted.edit ? (
            <Inline>
              <Button variant="outline" onClick={() => setDraft(learnerAccountDraft(account))}>
                Edit learner record
              </Button>
              {duplicates.length > 0 && (
                <Button
                  variant="outline"
                  onClick={() => {
                    mergeCheck.reset();
                    setDuplicateId(duplicates[0]!.id);
                  }}
                >
                  Merge duplicate record
                </Button>
              )}
            </Inline>
          ) : undefined
        }
        state={
          permitted.view
            ? {
                kind: "ready",
                profile: {
                  name: account.name,
                  subtitle: "Learner",
                  headerMetadata: [{ label: "Email", value: account.email }],
                  portfolio: classes.map((plan) => ({
                    id: plan.id,
                    title: plan.title,
                    detail: siteLabel(state, plan.classRecord!.deployment.site ?? "center"),
                    description: plan.description,
                    imageSrc: exampleClassArtwork,
                    facts: [
                      {
                        label: "Completion",
                        value: learnerCompletion(state, plan.id, account.id) ? "Completed" : "In progress",
                      },
                    ],
                  })),
                  facts: [
                    { label: "Classes", value: String(classes.length) },
                    ...(account.mergedFrom?.length
                      ? [
                          {
                            label: "Merged records",
                            value: account.mergedFrom.map((row) => row.name + " · " + row.email).join("; "),
                          },
                        ]
                      : []),
                    {
                      label: "Certificates",
                      // Revoked certificates stay on the record with their reason.
                      value:
                        certificates
                          .map((row) => (credentialInForce(row) ? row.title : row.title + " · " + row.detail))
                          .join("; ") || "None yet",
                    },
                  ],
                },
              }
            : { kind: "restricted", message: "This person profile is unavailable in your workspace." }
        }
      />
      <ActionDialog
        open={duplicateId !== null}
        destructive
        title="Merge duplicate record"
        description={
          "The duplicate's Classes, attendance, completions, certificates, notes and history move to " +
          account.name +
          ". The duplicate record is removed and listed under Merged records. This cannot be undone."
        }
        confirmLabel="Merge records"
        onClose={() => setDuplicateId(null)}
        onConfirm={() => {
          if (duplicateId === null || !mergeCheck.check()) return;
          update(mergeLearnerRecords(state, account.id, duplicateId));
          setDuplicateId(null);
        }}
      >
        {duplicateId !== null && (
          <Field label="Duplicate record" description="Required." error={mergeCheck.error("merge-learner-duplicate")}>
            <Select
              id="merge-learner-duplicate"
              value={duplicateId}
              onChange={(event) => {
                mergeCheck.reset();
                setDuplicateId(event.target.value);
              }}
            >
              {duplicates.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name + " · " + row.email}
                </option>
              ))}
            </Select>
          </Field>
        )}
      </ActionDialog>
      <ActionDialog
        open={draft !== null}
        title="Edit learner record"
        description="Correct the learner's name or email. Classes, attendance and certificates stay with the record."
        confirmLabel="Save learner record"
        onClose={() => setDraft(null)}
        onConfirm={() => {
          if (!draft || !check.check()) return;
          update({ ...state, learnerAccounts: updateLearnerAccount(state.learnerAccounts, account.id, draft) });
          setDraft(null);
        }}
      >
        {draft && (
          <Stack>
            <Field label="First name" description="Required." error={check.error("edit-learner-first-name")}>
              <Input
                id="edit-learner-first-name"
                value={draft.firstName}
                maxLength={60}
                onChange={(event) => setDraft({ ...draft, firstName: event.target.value })}
              />
            </Field>
            <Field label="Last name" description="Required." error={check.error("edit-learner-last-name")}>
              <Input
                id="edit-learner-last-name"
                value={draft.lastName}
                maxLength={60}
                onChange={(event) => setDraft({ ...draft, lastName: event.target.value })}
              />
            </Field>
            <Field label="Learner email" description="Required." error={check.error("edit-learner-email")}>
              <Input
                id="edit-learner-email"
                type="email"
                value={draft.email}
                onChange={(event) => setDraft({ ...draft, email: event.target.value })}
              />
            </Field>
          </Stack>
        )}
      </ActionDialog>
    </>
  );
}
