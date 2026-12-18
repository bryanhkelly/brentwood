import type { ReactNode } from "react";
import type { AdministrationFormState } from "./administration-command-form";
import { AdministrationFieldForm } from "./administration-field-form";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { Panel } from "./workspace-panel";

/** The account, the status to apply and the person's confirmation that it applies everywhere. */
export type PlatformAccountStatusDraft = { personId: string; status: string; confirmed: boolean };

/**
 * Global account status for a platform administrator: one account's status across every organization,
 * independent of institutional role assignments. The caller owns the draft, its validation (including
 * refusing to disable the administrator's own account) and the command.
 */
export type PlatformAccountStatusPageProps = PageFrameOptions & {
  accountStatus: AdministrationFormState<PlatformAccountStatusDraft> & {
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
      <PageHeader
        title="Global accounts"
        subtitle="Manage account status independently of institutional role assignments."
      />
      <Notice tone="attention">
        {notice ??
          "Account status affects access across organizations. Institutional access suspension remains in People and access."}
      </Notice>
      <Panel title="Set global account status">
        <AdministrationFieldForm
          label="Set global account status"
          state={accountStatus}
          submitLabel="Apply global account status"
          destructive
          fields={[
            { key: "personId", label: "Person reference", required: true },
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
