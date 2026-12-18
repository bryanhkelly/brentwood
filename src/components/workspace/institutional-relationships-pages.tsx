import type { ComponentProps, FormEvent, ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { UnsavedChangesNotice } from "../ui/unsaved-changes";
import { ActionFooter } from "./action-footer";
import type { AdministrationFormState } from "./administration-command-form";
import { CursorPageControls } from "./cursor-page-controls";
import { AdministrationFieldForm, type AdministrationFieldOption } from "./administration-field-form";
import { DirectoryTable } from "./directory-table";
import { EmptyState } from "./empty-state";
import { EntityPicker } from "./entity-picker";
import { RelationshipPicker, SelectedEntityCollection, TagPicker, TagCollection } from "./entity-relationships";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import type { QueryViewState } from "./query-state";
import { Panel } from "./workspace-panel";

/**
 * Saves the picker selection. The caller owns the draft, the request and its retry identity; the page
 * shows whether the selection is unsaved and the accepted or failed outcome.
 */
export type InstitutionalSelectionSave = {
  command: PageCommandState;
  /** Selections that have not been accepted yet. */
  dirty?: boolean;
  onSave: () => void;
  /** Defaults to "Save relationships" or "Save classification". */
  label?: string;
};

function SelectionSave({ save, defaultLabel }: { save: InstitutionalSelectionSave; defaultLabel: string }) {
  const pending = save.command.kind === "pending";
  return (
    <form
      aria-label={save.label ?? defaultLabel}
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        if (!pending) save.onSave();
      }}
    >
      <Stack>
        {save.dirty && !pending && <UnsavedChangesNotice />}
        <PageCommandNotice state={save.command} />
        <ActionFooter layout="form">
          <Button type="submit" loading={pending}>
            {pending ? "Saving..." : (save.label ?? defaultLabel)}
          </Button>
        </ActionFooter>
      </Stack>
    </form>
  );
}

/** A linked record name, already formatted by the caller. */
export type InstitutionalRecordReference = { label: string; href?: string };

function Reference({ value }: { value: InstitutionalRecordReference }) {
  return value.href ? <Link href={value.href}>{value.label}</Link> : <>{value.label}</>;
}

/** One affiliation as the server reads it back, already formatted by the caller. */
export type InstitutionalAffiliationRow = {
  id: string;
  /** Relationship type, such as "member_of". */
  relationship: string;
  state: string;
  source: InstitutionalRecordReference;
  target: InstitutionalRecordReference;
  /** For example "2026-01-01 - open". */
  effectivePeriod: string;
  /** Accepting actor, or "Not accepted". */
  acceptedBy: string;
};

export type InstitutionalAffiliations = {
  state: QueryViewState;
  rows: readonly InstitutionalAffiliationRow[];
  onRetry?: () => void;
};

export type InstitutionalNetworkDraft = { name: string };
export type InstitutionalAffiliationProposalDraft = {
  sourceOrganizationId: string;
  typeCode: string;
  targetKind: string;
  targetId: string;
};
export type InstitutionalAffiliationDecisionDraft = { relationshipId: string };

/** Affiliation commands. Each is shown only when the caller supplies it, so omit those the actor may not run. */
export type InstitutionalRelationshipCommands = {
  createNetwork?: AdministrationFormState<InstitutionalNetworkDraft>;
  propose?: AdministrationFormState<InstitutionalAffiliationProposalDraft> & {
    typeOptions: readonly AdministrationFieldOption[];
    targetKindOptions: readonly AdministrationFieldOption[];
  };
  accept?: AdministrationFormState<InstitutionalAffiliationDecisionDraft>;
  revoke?: AdministrationFormState<InstitutionalAffiliationDecisionDraft>;
};

export type InstitutionalRelationshipsPageProps = PageFrameOptions & {
  /** Shown as the subtitle, before `description` when both are given. */
  organization?: string;
  /** Typed relationships between people. Omit when the page manages organization affiliations only. */
  picker?: ComponentProps<typeof RelationshipPicker>;
  /** Saves the picker selection. */
  save?: InstitutionalSelectionSave;
  /** Defaults to "Relationships". */
  title?: string;
  description?: ReactNode;
  breadcrumbs?: ReactNode;
  /** Caller guidance shown before the content, such as what a relationship does not grant. */
  notice?: ReactNode;
  /** Organization affiliations as the server reads them back. */
  affiliations?: InstitutionalAffiliations;
  commands?: InstitutionalRelationshipCommands;
};

function pageHeader(
  title: string,
  organization: string | undefined,
  description: ReactNode | undefined,
  breadcrumbs: ReactNode | undefined,
) {
  const subtitle =
    organization && description ? (
      <Stack gap="compact">
        <span>{organization}</span>
        <span>{description}</span>
      </Stack>
    ) : (
      (description ?? organization)
    );
  return <PageHeader title={title} subtitle={subtitle} breadcrumbs={breadcrumbs} />;
}

const hasCommands = (commands: object | undefined) =>
  Boolean(commands && Object.values(commands).some((command) => command !== undefined));

export function InstitutionalRelationshipsPage({
  organization,
  picker,
  save,
  title = "Relationships",
  description,
  breadcrumbs,
  notice,
  affiliations,
  commands,
  frameId,
}: InstitutionalRelationshipsPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      {pageHeader(title, organization, description, breadcrumbs)}
      <Stack gap="relaxed">
        {notice && <Notice tone="attention">{notice}</Notice>}
        {picker && (
          <Stack>
            <RelationshipPicker {...picker} />
            {save && <SelectionSave save={save} defaultLabel="Save relationships" />}
          </Stack>
        )}
        {affiliations && (
          <Panel
            title="Affiliations"
            description="Source, target, state, actor, and actual effective dates from persisted readback."
          >
            <DirectoryTable
              label="Affiliations"
              caption="Only relationships visible to the selected organization actor."
              rows={affiliations.rows}
              state={affiliations.state}
              onRetry={affiliations.onRetry}
              rowKey={(row) => row.id}
              columns={[
                { id: "type", title: "Relationship", render: (row) => row.relationship },
                { id: "state", title: "State", render: (row) => row.state },
                { id: "source", title: "Source", render: (row) => <Reference value={row.source} /> },
                { id: "target", title: "Target", render: (row) => <Reference value={row.target} /> },
                { id: "validity", title: "Effective period", render: (row) => row.effectivePeriod },
                { id: "accepted", title: "Accepted by", render: (row) => row.acceptedBy },
              ]}
              empty={<EmptyState title="No affiliations found" kind="records" />}
            />
          </Panel>
        )}
        {commands && hasCommands(commands) && (
          <Grid columns={2}>
            {commands.createNetwork && (
              <Panel title="Create network">
                <AdministrationFieldForm
                  label="Create network"
                  state={commands.createNetwork}
                  submitLabel="Create network"
                  fields={[{ key: "name", label: "Network name", required: true }]}
                />
              </Panel>
            )}
            {commands.propose && (
              <Panel title="Propose affiliation">
                <AdministrationFieldForm
                  label="Propose affiliation"
                  state={commands.propose}
                  submitLabel="Propose affiliation"
                  fields={[
                    { key: "sourceOrganizationId", label: "Source organization ID", required: true },
                    {
                      key: "typeCode",
                      label: "Relationship type",
                      kind: "select",
                      options: commands.propose.typeOptions,
                      required: true,
                    },
                    {
                      key: "targetKind",
                      label: "Target kind",
                      kind: "select",
                      options: commands.propose.targetKindOptions,
                      required: true,
                    },
                    { key: "targetId", label: "Target ID", required: true },
                  ]}
                />
              </Panel>
            )}
            {commands.accept && (
              <Panel title="Accept affiliation">
                <AdministrationFieldForm
                  label="Accept affiliation"
                  state={commands.accept}
                  submitLabel="Accept as target actor"
                  fields={[{ key: "relationshipId", label: "Relationship ID", required: true }]}
                />
              </Panel>
            )}
            {commands.revoke && (
              <Panel title="Revoke affiliation">
                <AdministrationFieldForm
                  label="Revoke affiliation"
                  state={commands.revoke}
                  submitLabel="Revoke affiliation"
                  destructive
                  fields={[{ key: "relationshipId", label: "Relationship ID", required: true }]}
                />
              </Panel>
            )}
          </Grid>
        )}
      </Stack>
    </PageFrame>
  );
}

/** One classified record, already formatted by the caller. */
export type InstitutionalRecordRow = {
  /** The canonical entity reference. */
  id: string;
  name: InstitutionalRecordReference;
  kind: string;
  entityId: string;
};

export type InstitutionalRecords = {
  state: QueryViewState;
  rows: readonly InstitutionalRecordRow[];
  onRetry?: () => void;
  /** The applied tag filter, or empty for all records. */
  appliedTagId?: string;
  /** The tag filter as typed, applied with `onApplyFilter`. */
  tagIdDraft: string;
  onTagIdDraftChange: (tagId: string) => void;
  onApplyFilter: () => void;
  /** Cursor pages. Omit a callback when that page does not exist. */
  onPreviousPage?: () => void;
  onNextPage?: () => void;
};

export type InstitutionalTagDraft = { label: string };
export type InstitutionalTagAssignmentDraft = { tagId: string; kind: string; entityId: string };
export type InstitutionalTagRemovalDraft = { entityTagId: string };

/** Tag commands. Each is shown only when the caller supplies it. */
export type InstitutionalTagCommands = {
  createTag?: AdministrationFormState<InstitutionalTagDraft>;
  assign?: AdministrationFormState<InstitutionalTagAssignmentDraft> & {
    kindOptions: readonly AdministrationFieldOption[];
  };
  remove?: AdministrationFormState<InstitutionalTagRemovalDraft>;
};

export type InstitutionalTagsPageProps = PageFrameOptions & {
  /** Shown as the subtitle, before `description` when both are given. */
  organization?: string;
  /** The people and tag pickers. Omit all four when the page manages tag assignments by record only. */
  people?: ComponentProps<typeof EntityPicker>;
  selectedPeople?: ComponentProps<typeof SelectedEntityCollection>;
  tags?: ComponentProps<typeof TagPicker>;
  assignedTags?: ComponentProps<typeof TagCollection>;
  /** Saves the picked people and tags. */
  save?: InstitutionalSelectionSave;
  /** Defaults to "Classification". */
  title?: string;
  description?: ReactNode;
  breadcrumbs?: ReactNode;
  /** Caller guidance shown before the content, such as what a tag does not grant. */
  notice?: ReactNode;
  /** Organization records, filterable by one tag. */
  records?: InstitutionalRecords;
  commands?: InstitutionalTagCommands;
};

export function InstitutionalTagsPage({
  organization,
  people,
  selectedPeople,
  tags,
  assignedTags,
  save,
  title = "Classification",
  description,
  breadcrumbs,
  notice,
  records,
  commands,
  frameId,
}: InstitutionalTagsPageProps) {
  const picking = people || selectedPeople || tags || assignedTags;
  return (
    <PageFrame id={frameId} width="wide">
      {pageHeader(title, organization, description, breadcrumbs)}
      <Stack gap="relaxed">
        {notice && <Notice tone="attention">{notice}</Notice>}
        {picking && (
          <Panel title="People and classification">
            <Stack gap="relaxed">
              {people && <EntityPicker {...people} />}
              {selectedPeople && <SelectedEntityCollection {...selectedPeople} />}
              {tags && <TagPicker {...tags} />}
              {assignedTags && <TagCollection {...assignedTags} />}
              {save && <SelectionSave save={save} defaultLabel="Save classification" />}
            </Stack>
          </Panel>
        )}
        {records && (
          <Panel
            title="Organization records"
            description="Filter by an exact authorized tag ID and page through canonical records."
          >
            <Stack>
              <form
                aria-label="Tag filter"
                onSubmit={(event: FormEvent) => {
                  event.preventDefault();
                  records.onApplyFilter();
                }}
              >
                <Grid columns={2} align="end">
                  <Field label="Tag ID">
                    <Input
                      value={records.tagIdDraft}
                      onChange={(event) => records.onTagIdDraftChange(event.target.value)}
                    />
                  </Field>
                  <div>
                    <Button type="submit" variant="outline">
                      Apply tag filter
                    </Button>
                  </div>
                </Grid>
              </form>
              <DirectoryTable
                label="Organization records"
                caption={
                  records.appliedTagId
                    ? `Records assigned to tag ${records.appliedTagId}.`
                    : "All authorized organization records."
                }
                rows={records.rows}
                state={records.state}
                onRetry={records.onRetry}
                rowKey={(row) => row.id}
                columns={[
                  { id: "name", title: "Record", render: (row) => <Reference value={row.name} /> },
                  { id: "kind", title: "Kind", render: (row) => row.kind },
                  { id: "id", title: "Entity ID", render: (row) => <code>{row.entityId}</code> },
                  { id: "reference", title: "Entity reference", render: (row) => <code>{row.id}</code> },
                ]}
                empty={<EmptyState title="No records found" kind="records" />}
                pagination={<CursorPageControls paging={records} />}
              />
            </Stack>
          </Panel>
        )}
        {commands && hasCommands(commands) && (
          <Grid columns={2}>
            {commands.createTag && (
              <Panel title="Create tag">
                <AdministrationFieldForm
                  label="Create tag"
                  state={commands.createTag}
                  submitLabel="Create tag"
                  fields={[{ key: "label", label: "Label", required: true }]}
                />
              </Panel>
            )}
            {commands.assign && (
              <Panel title="Assign tag">
                <AdministrationFieldForm
                  label="Assign tag"
                  state={commands.assign}
                  submitLabel="Assign tag"
                  fields={[
                    { key: "tagId", label: "Tag ID", required: true },
                    {
                      key: "kind",
                      label: "Entity kind",
                      kind: "select",
                      options: commands.assign.kindOptions,
                      required: true,
                    },
                    { key: "entityId", label: "Entity ID", required: true },
                  ]}
                />
              </Panel>
            )}
            {commands.remove && (
              <Panel title="Remove tag assignment">
                <AdministrationFieldForm
                  label="Remove tag assignment"
                  state={commands.remove}
                  submitLabel="Remove assignment"
                  destructive
                  fields={[{ key: "entityTagId", label: "Tag assignment ID", required: true }]}
                />
              </Panel>
            )}
          </Grid>
        )}
      </Stack>
    </PageFrame>
  );
}
