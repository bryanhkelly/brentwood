import type { ReactNode } from "react";
import type { AdministrationFormState } from "./administration-command-form";
import { AdministrationFieldForm } from "./administration-field-form";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import type { WithRecordChoices } from "./record-choice";
import { Panel } from "./workspace-panel";

/** The account, the status to apply and the person's confirmation that it applies everywhere. */
export type PlatformAccountStatusDraft = { personId: string; status: string; confirmed: boolean };

/**
 * Global account status for a platform administrator: one account's status across every organization,
 * independent of institutional role assignments. The caller owns the draft, its validation (including
 * refusing to disable the administrator's own account) and the command.
 */
export type PlatformAccountStatusPageProps = PageFrameOptions & {
  accountStatus: WithRecordChoices<AdministrationFormState<PlatformAccountStatusDraft>, "personId"> & {
    statusOptions: readonly { value: string; label: string }[];
  };
  /** False when the actor may not administer accounts; the page then shows only that it is unavailable. */
  available?: boolean;
  /** Replaces the default guidance about what account status affects. */
  notice?: ReactNode;
};

/** The account status presentation of `PlatformAccountsPage`. Not a public export. */
export function PlatformAccountStatus({
  accountStatus,
  available = true,
  notice,
  frameId,
}: PlatformAccountStatusPageProps) {
  if (!available)
    return (
      <PageFrame id={frameId}>
        <EmptyState title="Platform administration unavailable" kind="records" />
      </PageFrame>
    );
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Accounts" subtitle="Turn accounts on or off across every organization." />
      <Notice tone="attention">
        {notice ?? "This changes access everywhere. To change access at one organization, use People and access."}
      </Notice>
      <Panel title="Change account status">
        <AdministrationFieldForm
          label="Change account status"
          state={accountStatus}
          submitLabel="Change status"
          destructive
          fields={[
            { key: "personId", label: "Person", kind: "record", required: true },
            {
              key: "status",
              label: "Account status",
              kind: "select",
              options: accountStatus.statusOptions,
              required: true,
            },
            { key: "confirmed", label: "Confirm this change across all organizations", kind: "checkbox" },
          ]}
        />
      </Panel>
    </PageFrame>
  );
}
