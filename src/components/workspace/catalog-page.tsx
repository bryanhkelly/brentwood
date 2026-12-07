import { useId } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { DirectoryTable } from "./directory-table";
import { PageFrame, PageHeader } from "./page-frame";
import { Panel, StatusBadge } from "./workspace-panel";
import { RecordFacts } from "./record-layout";

export type CatalogRow = {
  id: string;
  name: string;
  subject: string;
  version: number | null;
  contentCount: number;
  adoption: string;
};

export type CatalogPageProps = {
  rows: readonly CatalogRow[];
  query: string;
  onQueryChange: (query: string) => void;
  onOpenCourse: (id: string) => void;
  onOpenLibrary: () => void;
  onOpenProgram: () => void;
  onOpenDeployment: () => void;
  adoptedVersion: number | null;
  classVersion: number | null;
  availableVersion: number | null;
  onAdopt: () => void;
  onPinClass: () => void;
};

/** Catalog presentation with explicit adoption and class-version commands owned by the caller. */
export function CatalogPage({
  rows,
  query,
  onQueryChange,
  onOpenCourse,
  onOpenLibrary,
  onOpenProgram,
  onOpenDeployment,
  adoptedVersion,
  classVersion,
  availableVersion,
  onAdopt,
  onPinClass,
}: CatalogPageProps) {
  const titleId = useId();
  return (
    <PageFrame width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Program Catalog"
        eyebrow="Academic operations"
        subtitle="Review published learning content and configure the local pilot offering."
        actions={<Button onClick={onOpenLibrary}>Curriculum library</Button>}
      />
      <Stack gap="relaxed">
        <Field label="Search catalog">
          <Input value={query} onChange={(event) => onQueryChange(event.target.value)} />
        </Field>
        <DirectoryTable
          label="Published curriculum catalog"
          caption="Available course definitions and publication status"
          rows={rows}
          rowKey={(row) => row.id}
          columns={[
            {
              id: "name",
              title: "Course",
              render: (row) => (
                <Button variant="ghost" onClick={() => onOpenCourse(row.id)}>
                  {row.name}
                </Button>
              ),
            },
            { id: "subject", title: "Subject", render: (row) => row.subject },
            {
              id: "version",
              title: "Publication",
              render: (row) => (
                <StatusBadge tone={row.version === null ? "neutral" : "success"}>
                  {row.version === null ? "Unpublished" : "Version " + row.version}
                </StatusBadge>
              ),
            },
            { id: "content", title: "Content items", render: (row) => String(row.contentCount) },
            { id: "adoption", title: "Local offering", render: (row) => row.adoption },
          ]}
        />
        <Panel
          title="AI & Digital Skills — local deployment"
          description="Publication, deployment adoption and the existing class pin are independent."
        >
          <Stack>
            <RecordFacts
              items={[
                {
                  label: "Latest publication",
                  value: availableVersion === null ? "None" : "Version " + availableVersion,
                },
                {
                  label: "Deployment adoption",
                  value: adoptedVersion === null ? "Not adopted" : "Version " + adoptedVersion,
                },
                {
                  label: "Class curriculum pin",
                  value: classVersion === null ? "Original pilot content" : "Version " + classVersion,
                },
                { label: "Participation", value: "Noncredit" },
              ]}
            />
            <Inline>
              <Button disabled={availableVersion === null || availableVersion === adoptedVersion} onClick={onAdopt}>
                Adopt published version
              </Button>
              <Button variant="outline" disabled={adoptedVersion === null || classVersion !== null} onClick={onPinClass}>
                Pin adopted version to class
              </Button>
            </Inline>
            <Inline>
              <Button variant="ghost" onClick={onOpenProgram}>
                View program
              </Button>
              <Button variant="ghost" onClick={onOpenDeployment}>
                View deployment
              </Button>
            </Inline>
          </Stack>
        </Panel>
      </Stack>
    </PageFrame>
  );
}
