import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Stack, Surface } from "../ui/layout";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { RecordFacts } from "./record-layout";

function OperationsFrame({
  title,
  subtitle,
  frameId,
  children,
}: PageFrameOptions & { title: string; subtitle: string; children: ReactNode }) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title={title} subtitle={subtitle} />
      <Surface tone="panel" padding="standard">
        <Stack gap="relaxed">{children}</Stack>
      </Surface>
    </PageFrame>
  );
}

export type FieldTripsPageProps = PageFrameOptions & {
  site: string;
  destination: string;
  approved: boolean;
  consent: string;
  onApprove: () => void;
};
export function FieldTripsPage({ site, destination, approved, consent, onApprove, frameId }: FieldTripsPageProps) {
  return (
    <OperationsFrame title="Field trips" subtitle={site} frameId={frameId}>
      <RecordFacts
        label="Proposed field trip"
        items={[
          { label: "Destination", value: destination },
          { label: "Approval", value: approved ? "Approved" : "Awaiting review" },
          { label: "Guardian consent", value: consent },
        ]}
      />
      <Button disabled={approved} onClick={onApprove}>
        Approve proposed trip
      </Button>
      <Notice>Trip approval does not establish individual permission to participate.</Notice>
    </OperationsFrame>
  );
}

export type SchoolYearSetupPageProps = PageFrameOptions & {
  site: string;
  year: string;
  firstDay: string;
  lastDay: string;
  confirmed: boolean;
  onConfirm: () => void;
  onEdit?: () => void;
};
export function SchoolYearSetupPage({
  site,
  year,
  firstDay,
  lastDay,
  confirmed,
  onConfirm,
  onEdit,
  frameId,
}: SchoolYearSetupPageProps) {
  return (
    <OperationsFrame title={onEdit ? "Academic year" : "School-year setup"} subtitle={site} frameId={frameId}>
      <RecordFacts
        label="Academic calendar draft"
        items={[
          { label: "School year", value: year },
          { label: "First day", value: firstDay },
          { label: "Last day", value: lastDay },
          { label: "Status", value: confirmed ? "Confirmed" : "Draft" },
        ]}
      />
      {confirmed && onEdit ? (
        <Button variant="outline" onClick={onEdit}>
          Edit academic year dates
        </Button>
      ) : (
        <Button disabled={confirmed} onClick={onConfirm}>
          {onEdit ? "Set up academic year" : "Confirm calendar draft"}
        </Button>
      )}
    </OperationsFrame>
  );
}

export type ManagedGoLinksPageProps = PageFrameOptions & {
  site: string;
  alias: string;
  published: boolean;
  active: boolean;
  onToggle: () => void;
  onOpen: () => void;
};
export function ManagedGoLinksPage({
  site,
  alias,
  published,
  active,
  onToggle,
  onOpen,
  frameId,
}: ManagedGoLinksPageProps) {
  return (
    <OperationsFrame title="Managed Go Links" subtitle={site} frameId={frameId}>
      <RecordFacts
        label="Site website link"
        items={[
          { label: "Alias", value: alias },
          { label: "Destination", value: published ? "Published site website" : "Not published" },
          { label: "Status", value: published && active ? "Active" : "Inactive" },
        ]}
      />
      <Button disabled={!published} onClick={onToggle}>
        {active ? "Deactivate link" : "Activate link"}
      </Button>
      <Button variant="outline" disabled={!published || !active} onClick={onOpen}>
        Open local destination
      </Button>
    </OperationsFrame>
  );
}

export type EnrichmentProgramsPageProps = PageFrameOptions & {
  site: string;
  season: string;
  offering: string;
  reviewed: boolean;
  onReview: () => void;
};
export function EnrichmentProgramsPage({
  site,
  season,
  offering,
  reviewed,
  onReview,
  frameId,
}: EnrichmentProgramsPageProps) {
  return (
    <OperationsFrame title="Enrichment review" subtitle={site} frameId={frameId}>
      <RecordFacts
        label="Extended learning evidence"
        items={[
          { label: "Season", value: season },
          { label: "Offering", value: offering },
          { label: "Review", value: reviewed ? "Reviewed" : "Awaiting independent review" },
        ]}
      />
      <Button disabled={reviewed} onClick={onReview}>
        Record evidence review
      </Button>
      <Notice>Review alone does not activate enrollment.</Notice>
    </OperationsFrame>
  );
}

export type ConnectedWorkflowsPageProps = PageFrameOptions & {
  site: string;
  published: boolean;
  enrollmentOpen: boolean;
  careStatus: string;
  completionConfirmed: boolean;
  onLaunch: () => void;
  onSupport: () => void;
  onCompletion: () => void;
};
export function ConnectedWorkflowsPage({
  site,
  published,
  enrollmentOpen,
  careStatus,
  completionConfirmed,
  onLaunch,
  onSupport,
  onCompletion,
  frameId,
}: ConnectedWorkflowsPageProps) {
  return (
    <OperationsFrame title="Connected workflows" subtitle={site} frameId={frameId}>
      <RecordFacts
        label="Connected operational evidence"
        items={[
          { label: "Website", value: published ? "Published" : "Pending" },
          { label: "Enrollment", value: enrollmentOpen ? "Open" : "Closed" },
          { label: "Support request", value: careStatus },
          { label: "Completion", value: completionConfirmed ? "Confirmed" : "Not confirmed" },
        ]}
      />
      <Button onClick={onLaunch}>Review launch workflow</Button>
      <Button variant="outline" onClick={onSupport}>
        Review support workflow
      </Button>
      <Button variant="outline" onClick={onCompletion}>
        Review completion workflow
      </Button>
    </OperationsFrame>
  );
}
