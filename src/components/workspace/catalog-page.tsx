import { Link } from "../ui/link";
import { useId } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Inline, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { DirectoryTable } from "./directory-table";
import { DropdownMenu } from "../ui/menu";
import { BackNavigation } from "./page-navigation";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { Panel, StatusBadge } from "./workspace-panel";
import { RecordFacts } from "./record-layout";

export type CatalogRow = {
  id: string;
  name: string;
  href?: string;
  subject: string;
  version: number | null;
  contentCount: number;
  adoption: string;
};

export type CatalogPageProps = PageFrameOptions & {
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
  adoptionWithdrawn?: boolean;
  localConfiguration?: {
    delivery: string;
    capacity: string;
    faculty: string;
    facultyHref?: string;
    notes: string;
    minimumCapacity: number;
    canSave: boolean;
    saved: boolean;
    onDeliveryChange: (value: string) => void;
    onCapacityChange: (value: string) => void;
    onNotesChange: (value: string) => void;
    onSave: () => void;
  };
  onOpenSetup?: () => void;
  onOpenLicensing?: () => void;
  onReturnToLaunch?: () => void;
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
  adoptionWithdrawn,
  localConfiguration,
  onOpenSetup,
  onOpenLicensing,
  onReturnToLaunch,
  frameId,
}: CatalogPageProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Program Catalog"
        presentation="collection"
        breadcrumbs={onReturnToLaunch && <BackNavigation onBack={onReturnToLaunch} label="Return to Launch Studio" />}
        subtitle="Review published learning content and configure the local pilot offering."
        actions={
          <Inline>
            {onOpenSetup && <Button onClick={onOpenSetup}>Set up local program and class</Button>}
            <Button variant={onOpenSetup ? "outline" : "default"} onClick={onOpenLibrary}>
              Curriculum library
            </Button>
            {onOpenSetup && onOpenLicensing && (
              <DropdownMenu
                label="Catalog options"
                appearance="ghost"
                iconOnly
                items={[{ id: "licensing", label: "Site curriculum licensing" }]}
                onSelect={onOpenLicensing}
              />
            )}
            {!onOpenSetup && onOpenLicensing && (
              <Button variant="outline" onClick={onOpenLicensing}>
                Site curriculum licensing
              </Button>
            )}
          </Inline>
        }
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
              render: (row) =>
                row.href ? (
                  <Link variant="entity" href={row.href}>
                    {row.name}
                  </Link>
                ) : (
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
                  value:
                    adoptedVersion === null
                      ? "Not adopted"
                      : "Version " + adoptedVersion + (adoptionWithdrawn ? " · Withdrawn" : ""),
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
              <Button
                variant="outline"
                disabled={adoptedVersion === null || classVersion !== null || adoptionWithdrawn}
                onClick={onPinClass}
              >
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
        {localConfiguration && (
          <Panel
            title="Local delivery configuration"
            description="Configure the existing Class placement. This does not create another Class or open registration."
          >
            <Stack>
              <Grid columns={2}>
                <Field label="Local delivery method" required>
                  <Select
                    value={localConfiguration.delivery}
                    onChange={(event) => localConfiguration.onDeliveryChange(event.target.value)}
                  >
                    <option value="">Select a method</option>
                    <option value="physical">In person</option>
                    <option value="digital">Online</option>
                    <option value="both">Hybrid</option>
                  </Select>
                </Field>
                <Field label="Local class capacity" required>
                  <Input
                    type="number"
                    min={localConfiguration.minimumCapacity}
                    max={24}
                    value={localConfiguration.capacity}
                    onChange={(event) => localConfiguration.onCapacityChange(event.target.value)}
                  />
                </Field>
              </Grid>
              <RecordFacts
                items={[
                  {
                    label: "Assigned lead instructor",
                    value: localConfiguration.facultyHref ? (
                      <Link variant="entity" href={localConfiguration.facultyHref}>
                        {localConfiguration.faculty}
                      </Link>
                    ) : (
                      localConfiguration.faculty
                    ),
                  },
                ]}
              />
              <Field label="Local delivery notes">
                <Textarea
                  rows={3}
                  maxLength={1000}
                  value={localConfiguration.notes}
                  onChange={(event) => localConfiguration.onNotesChange(event.target.value)}
                />
              </Field>
              <StatusBadge tone={localConfiguration.saved ? "success" : "neutral"}>
                {localConfiguration.saved ? "Local deployment saved" : "Local deployment requires review"}
              </StatusBadge>
              <Button disabled={!localConfiguration.canSave} onClick={localConfiguration.onSave}>
                Save local deployment
              </Button>
            </Stack>
          </Panel>
        )}
      </Stack>
    </PageFrame>
  );
}
