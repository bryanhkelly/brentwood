import { useState } from "react";
import {
  ActionDialog,
  Button,
  Field,
  Input,
  Link,
  PersonProfilePage,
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
import { siteLabel, type PilotState } from "./state";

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
  const classes = state.programPlans.flatMap((plan) =>
    plan.classRecords
      .filter((classRecord) => Object.hasOwn(state.personalLearning[account.id] ?? {}, classRecord.id))
      .map((classRecord) => ({ plan, classRecord })),
  );
  const certificates = visibleCredentialRecords(state, account.id);
  return (
    <>
      <PersonProfilePage
        breadcrumbs={<Link href={homeHref}>Workspace home</Link>}
        actions={
          permitted.edit ? (
            <Button variant="outline" onClick={() => setDraft(learnerAccountDraft(account))}>
              Edit learner record
            </Button>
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
                  portfolio: classes.map(({ plan, classRecord }) => ({
                    id: classRecord.id,
                    title: classRecord.title,
                    detail: siteLabel(state, classRecord.deployment.site ?? "center"),
                    description: plan.description,
                    imageSrc: exampleClassArtwork,
                    facts: [
                      {
                        label: "Completion",
                        value: learnerCompletion(state, classRecord.id, account.id) ? "Completed" : "In progress",
                      },
                    ],
                  })),
                  facts: [
                    { label: "Classes", value: String(classes.length) },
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
