import type { ReactElement, ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Grid, Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Select } from "../ui/select";
import { ActionDialog } from "./action-dialog";
import type { AdministrationFormState } from "./administration-command-form";
import { AdministrationFieldForm, type AdministrationFieldOption } from "./administration-field-form";
import { DirectoryTable } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import type { QueryViewState } from "./query-state";
import { StatusBadge, Panel } from "./workspace-panel";

/** A linked name, already formatted by the caller. */
export type PeopleRecordReference = { label: string; href?: string };

function Reference({ value }: { value: PeopleRecordReference }) {
  return value.href ? <Link href={value.href}>{value.label}</Link> : <>{value.label}</>;
}

/** One select that narrows the people directory. Applied with `onApplyFilters`. */
export type PeopleDirectoryFilter = {
  id: string;
  label: string;
  value: string;
  /** The empty choice, such as "Any role". */
  anyLabel: string;
  options: readonly AdministrationFieldOption[];
  onChange: (value: string) => void;
};

/** One role assignment, already formatted by the caller. */
export type PeopleRoleAssignmentRow = {
  id: string;
  person: PeopleRecordReference;
  role: string;
  status: string;
  /** Where the role applies, such as "Site: North campus". */
  scope: PeopleRecordReference;
  /** For example "2026-01-01 - open". */
  effectivePeriod: string;
};

/** One staff invitation, already formatted by the caller. */
export type PeopleStaffInvitationRow = {
  id: string;
  person: PeopleRecordReference;
  email: string;
  role: string;
  scope: PeopleRecordReference;
  status: string;
  /** For example "Created 3 March, 10:00 · Expires 10 March, 10:00". */
  dates: string;
  /** True while the invitation can still be withdrawn. */
  withdrawable: boolean;
};

export type PeopleInvitationDraft = {
  givenName: string;
  familyName: string;
  email: string;
  roleCode: string;
  scopeKind: string;
  scopeId: string;
};

export type PeopleRoleAssignmentDraft = { personId: string; roleCode: string; scopeKind: string; scopeId: string };

/**
 * The administration regions of the people directory. Each region is shown only when the caller
 * supplies it, so omit those the actor may not use. The caller owns every read and command.
 */
export type PeopleAdministration = {
  /** Guidance shown before the directory, such as what a role does not grant. */
  notice?: ReactNode;
  /** Directory selects beside the search, applied together with "Apply filters". */
  filters?: readonly PeopleDirectoryFilter[];
  onApplyFilters?: () => void;
  /** Exports every person that matches the applied filters. */
  export?: { command: PageCommandState; onExport: () => void };
  /**
   * Signs one person out of every device. Set `person` to the person's name to ask for confirmation,
   * typically from a row action; the outcome is shown above the directory.
   */
  signOut?: { person?: string; command: PageCommandState; onConfirm: () => void; onCancel: () => void };
  /** A caller-owned panel shown after the directory, such as expiring qualifications. */
  directoryAddendum?: ReactNode;
  roleAssignments?: { state: QueryViewState; rows: readonly PeopleRoleAssignmentRow[]; onRetry?: () => void };
  invitations?: {
    state: QueryViewState;
    rows: readonly PeopleStaffInvitationRow[];
    onRetry?: () => void;
    /** More invitations exist beyond this list. */
    incomplete?: boolean;
    withdrawal: PageCommandState;
    /** The invitation whose withdrawal is in progress or was last attempted. */
    withdrawingId?: string;
    onWithdraw: (id: string) => void;
  };
  invite?: AdministrationFormState<PeopleInvitationDraft> & {
    roleOptions: readonly AdministrationFieldOption[];
    scopeKindOptions: readonly AdministrationFieldOption[];
    /** The caller's record search for the assigned organization, site or class. It receives the field id. */
    scopeControl: ReactElement<{ id?: string; disabled?: boolean }>;
    /** People already in the organization under the invited email address. */
    existingPeople?: readonly PeopleRecordReference[];
    /** Shown with the accepted invitation, such as the private code and its share actions. */
    result?: ReactNode;
  };
  assignRole?: AdministrationFormState<PeopleRoleAssignmentDraft> & {
    roleOptions: readonly AdministrationFieldOption[];
    scopeKindOptions: readonly AdministrationFieldOption[];
    /** The caller's person search. It receives the field id. */
    personControl: ReactElement<{ id?: string; disabled?: boolean }>;
    scopeControl: ReactElement<{ id?: string; disabled?: boolean }>;
  };
  /** Caller-owned administration panels that run their own commands, after the built-in forms. */
  panels?: ReactNode;
  /** Where the signed-in person reviews their own role invitations. */
  roleInvitationsHref?: string;
};

/** Directory selects and commands beside the search. Not a public export. */
export function PeopleDirectoryControls({ administration }: { administration: PeopleAdministration }) {
  const { filters, onApplyFilters, export: exporting } = administration;
  if (!filters?.length && !exporting) return null;
  const pending = exporting?.command.kind === "pending";
  return (
    <Inline align="end">
      {filters?.map((filter) => (
        <Field key={filter.id} label={filter.label}>
          <Select value={filter.value} onChange={(event) => filter.onChange(event.target.value)}>
            <option value="">{filter.anyLabel}</option>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
      ))}
      {onApplyFilters && (
        <Button type="button" variant="outline" onClick={onApplyFilters}>
          Apply filters
        </Button>
      )}
      {exporting && (
        <Button type="button" variant="outline" disabled={pending} onClick={exporting.onExport}>
          {pending ? "Exporting…" : "Export CSV"}
        </Button>
      )}
    </Inline>
  );
}

/** Guidance and command outcomes shown above the directory. Not a public export. */
export function PeopleDirectoryLead({ administration }: { administration: PeopleAdministration }) {
  const { notice, export: exporting, signOut } = administration;
  if (!notice && !exporting && !signOut) return null;
  return (
    <Stack>
      {notice && <Notice tone="attention">{notice}</Notice>}
      {exporting && <PageCommandNotice state={exporting.command} />}
      {signOut && !signOut.person && <PageCommandNotice state={signOut.command} />}
    </Stack>
  );
}

/** The administration regions after the directory. Not a public export. */
export function PeopleAdministrationSections({ administration }: { administration: PeopleAdministration }) {
  const { signOut, directoryAddendum, roleAssignments, invitations, invite, assignRole, panels, roleInvitationsHref } =
    administration;
  const withdrawing = invitations?.withdrawal.kind === "pending" ? invitations.withdrawingId : undefined;
  return (
    <>
      {directoryAddendum}
      {roleAssignments && (
        <Panel
          title="Role assignments"
          description="Pending, accepted, expired and revoked roles, and where each applies."
        >
          <DirectoryTable
            label="Role assignments"
            caption="Role assignments in this organization."
            rows={roleAssignments.rows}
            state={roleAssignments.state}
            onRetry={roleAssignments.onRetry}
            rowKey={(row) => row.id}
            columns={[
              { id: "name", title: "Recipient", render: (row) => <Reference value={row.person} /> },
              { id: "role", title: "Role", render: (row) => row.role },
              { id: "state", title: "Status", render: (row) => <StatusBadge>{row.status}</StatusBadge> },
              { id: "scope", title: "Applies to", render: (row) => <Reference value={row.scope} /> },
              { id: "validity", title: "Effective period", render: (row) => row.effectivePeriod },
            ]}
            empty={<EmptyState title="No role assignments found" kind="records" />}
          />
        </Panel>
      )}
      {invitations && (
        <Panel title="Staff invitations">
          <Stack>
            {invitations.incomplete && <Notice tone="attention">More invitations exist beyond this list.</Notice>}
            <PageCommandNotice state={invitations.withdrawal} />
            <DirectoryTable
              label="Staff invitations"
              caption="Invitation status and access"
              rows={invitations.rows}
              state={invitations.state}
              onRetry={invitations.onRetry}
              rowKey={(row) => row.id}
              columns={[
                {
                  id: "person",
                  title: "Recipient",
                  render: (row) => (
                    <>
                      <Reference value={row.person} /> · {row.email}
                    </>
                  ),
                },
                {
                  id: "role",
                  title: "Access",
                  render: (row) => (
                    <>
                      {row.role} · <Reference value={row.scope} />
                    </>
                  ),
                },
                { id: "status", title: "Status", render: (row) => <StatusBadge>{row.status}</StatusBadge> },
                { id: "dates", title: "Dates", render: (row) => row.dates },
                {
                  id: "withdraw",
                  title: "Action",
                  render: (row) =>
                    row.withdrawable ? (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={Boolean(withdrawing)}
                        loading={withdrawing === row.id}
                        onClick={() => invitations.onWithdraw(row.id)}
                      >
                        {"Withdraw invitation for " + row.email}
                      </Button>
                    ) : null,
                },
              ]}
              empty={
                <EmptyState
                  title="No staff invitations yet"
                  description="Invite your first team member to help operate your learning site."
                  kind="first-use"
                  actions={
                    invite && (
                      <Button asChild variant="default">
                        <a href="#invite-staff">Invite staff member</a>
                      </Button>
                    )
                  }
                />
              }
            />
          </Stack>
        </Panel>
      )}
      {(invite || assignRole || panels || roleInvitationsHref) && (
        <Grid columns={2}>
          {invite && (
            <Panel
              id="invite-staff"
              title="Add and invite a person"
              description="Creates the person and emails them an invitation. Someone already here keeps one record: open it and assign the new role there."
            >
              <Stack>
                {invite.existingPeople?.length ? (
                  <Notice tone="attention">
                    Already in this organization:{" "}
                    {invite.existingPeople.map((person, index) => (
                      <span key={person.href ?? person.label}>
                        {index ? ", " : null}
                        <Reference value={person} />
                      </span>
                    ))}
                    . Assign the role on their record instead of inviting them again.
                  </Notice>
                ) : null}
                <AdministrationFieldForm
                  label="Add and invite a person"
                  state={invite}
                  submitLabel="Create invitation"
                  result={invite.result}
                  fields={[
                    { key: "givenName", label: "Given name", required: true },
                    { key: "familyName", label: "Family name", required: true },
                    { key: "email", label: "Email", required: true },
                    { key: "roleCode", label: "Role", kind: "select", options: invite.roleOptions, required: true },
                    {
                      key: "scopeKind",
                      label: "Applies to",
                      kind: "select",
                      options: invite.scopeKindOptions,
                      required: true,
                    },
                    {
                      key: "scopeId",
                      label: "Assigned organization, site or class",
                      required: true,
                      control: invite.scopeControl,
                    },
                  ]}
                />
              </Stack>
            </Panel>
          )}
          {assignRole && (
            <Panel id="assign-role" title="Assign role">
              <AdministrationFieldForm
                label="Assign role"
                state={assignRole}
                submitLabel="Assign role"
                fields={[
                  { key: "personId", label: "Person", required: true, control: assignRole.personControl },
                  { key: "roleCode", label: "Role", kind: "select", options: assignRole.roleOptions, required: true },
                  {
                    key: "scopeKind",
                    label: "Applies to",
                    kind: "select",
                    options: assignRole.scopeKindOptions,
                    required: true,
                  },
                  {
                    key: "scopeId",
                    label: "Assigned organization, site or class",
                    required: true,
                    control: assignRole.scopeControl,
                  },
                ]}
              />
            </Panel>
          )}
          {panels}
          {roleInvitationsHref && (
            <Panel title="My role invitations">
              <Link href={roleInvitationsHref}>Review and accept my invitations</Link>
            </Panel>
          )}
        </Grid>
      )}
      {signOut && (
        <ActionDialog
          open={signOut.person !== undefined}
          title={`Sign ${signOut.person ?? "this person"} out everywhere?`}
          description="Every device this person is signed in on is signed out now. Their account, roles and records are not changed, and they can sign in again."
          confirmLabel="Sign out everywhere"
          destructive
          pending={signOut.command.kind === "pending"}
          pendingLabel="Signing out"
          onConfirm={signOut.onConfirm}
          onClose={() => {
            if (signOut.command.kind !== "pending") signOut.onCancel();
          }}
        >
          {signOut.command.kind === "failed" && <PageCommandNotice state={signOut.command} />}
        </ActionDialog>
      )}
    </>
  );
}
