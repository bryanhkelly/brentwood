import type { ComponentProps } from "react";
import { Stack } from "../ui/layout";
import { Panel } from "./workspace-panel";
import { EntityPicker } from "./entity-picker";
import { RelationshipPicker, SelectedEntityCollection, TagPicker, TagCollection } from "./entity-relationships";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";

export type InstitutionalRelationshipsPageProps = PageFrameOptions & {
  organization: string;
  picker: ComponentProps<typeof RelationshipPicker>;
};
export function InstitutionalRelationshipsPage({ organization, picker, frameId }: InstitutionalRelationshipsPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Relationships" subtitle={organization} />
      <RelationshipPicker {...picker} />
    </PageFrame>
  );
}

export type InstitutionalTagsPageProps = PageFrameOptions & {
  organization: string;
  people: ComponentProps<typeof EntityPicker>;
  selectedPeople: ComponentProps<typeof SelectedEntityCollection>;
  tags: ComponentProps<typeof TagPicker>;
  assignedTags: ComponentProps<typeof TagCollection>;
};
export function InstitutionalTagsPage({
  organization,
  people,
  selectedPeople,
  tags,
  assignedTags,
  frameId,
}: InstitutionalTagsPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Classification" subtitle={organization} />
      <Stack gap="relaxed">
        <Panel title="People and classification">
          <Stack gap="relaxed">
            <EntityPicker {...people} />
            <SelectedEntityCollection {...selectedPeople} />
            <TagPicker {...tags} />
            <TagCollection {...assignedTags} />
          </Stack>
        </Panel>
      </Stack>
    </PageFrame>
  );
}
