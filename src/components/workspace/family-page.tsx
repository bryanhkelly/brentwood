import { useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { DirectoryTable, type DirectoryColumn } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import type { QueryViewState } from "./query-state";
import { Panel, StatusBadge } from "./workspace-panel";

export type FamilyDependent = {
  id: string;
  /** Full name, already composed by the caller. */
  name: string;
  personId: string;
  /** Authority interval, already formatted, such as "Sep 1, 2026 - Open ended". */
  interval: string;
};

export type FamilyGuardianAuthority = {
  id: string;
  dependentName: string;
  /** Effective state evaluated by the caller. Only active authority can be revoked. */
  state: "active" | "scheduled" | "expired";
  /** Declared purposes, already joined, or "No declared purpose". */
  purpose: string;
  verifiedBy: string;
};

export type FamilyEnrollmentPlacement = {
  id: string;
  gradesHref: string;
  studyGroupsHref: string;
  messagesHref: string;
  state: string;
  creditMode: string;
};

export type FamilyPageLinks = {
  supportHref: string;
  attendanceHref: string;
  recordsHref: string;
  reportCardsHref: string;
  credentialsHref: string;
  calendarHref: string;
  conferencesHref: string;
  notificationsHref: string;
  discoverHref: string;
  fieldTripsHref?: string;
  enrichmentHref?: string;
  courseChangesHref?: string;
  recordsTransferHref?: string;
  healthHref?: string;
  credentialsDeliveryHref?: string;
  schoolHref?: string;
};

export type FamilyPageProps = {
  frameId?: string;
  /** The signed-in guardian's given name. */
  actorName?: string;
  /** Related report entry points, owned by the application's report catalog. */
  reportingLinks?: ReactNode;
  dependents: QueryViewState;
  dependentItems: readonly FamilyDependent[];
  onRetryDependents?: () => void;
  authorities: QueryViewState;
  authorityItems: readonly FamilyGuardianAuthority[];
  onRetryAuthorities?: () => void;
  revocation: PageCommandState;
  /** The authority whose revocation is in progress. */
  revokingId?: string;
  /** Called after the person confirms. */
  onRevoke: (authorityId: string) => void;
  placements: QueryViewState;
  placementItems: readonly FamilyEnrollmentPlacement[];
  onRetryPlacements?: () => void;
  /** True when more placements exist beyond the returned collection. */
  placementsIncomplete?: boolean;
  links: FamilyPageLinks;
  /** The application's notifications panel, shared with the notifications route. */
  notifications?: ReactNode;
  /** The application's released-results form: learner and class selection with its result. */
  releasedResultsForm: ReactNode;
  /** Additional school actions supplied by the caller, shown after family destinations. */
  schoolActions?: ReactNode;
};

const dependentColumns: DirectoryColumn<FamilyDependent>[] = [
  { id: "name", title: "Dependent", render: (item) => item.name },
  { id: "person", title: "Person", render: (item) => item.personId },
  { id: "validity", title: "Authority interval", render: (item) => item.interval },
];

const placementColumns: DirectoryColumn<FamilyEnrollmentPlacement>[] = [
  {
    id: "class",
    title: "Learning results",
    render: (item) => (
      <Stack gap="compact">
        <Link href={item.gradesHref}>View released grades</Link>
        <Link href={item.studyGroupsHref}>Study group permissions</Link>
        <Link href={item.messagesHref}>Message Class contacts</Link>
      </Stack>
    ),
  },
  { id: "state", title: "State", render: (item) => item.state },
  { id: "mode", title: "Mode", render: (item) => item.creditMode },
];

/** A guardian's dependent context: authorized dependents, guardian authority, placements and family destinations. */
export function FamilyPage({
  frameId,
  actorName,
  reportingLinks,
  dependents,
  dependentItems,
  onRetryDependents,
  authorities,
  authorityItems,
  onRetryAuthorities,
  revocation,
  revokingId,
  onRevoke,
  placements,
  placementItems,
  onRetryPlacements,
  placementsIncomplete,
  links,
  notifications,
  releasedResultsForm,
  schoolActions,
}: FamilyPageProps) {
  const [confirming, setConfirming] = useState<string>();
  const revocationBusy = Boolean(revokingId) || revocation.kind === "pending";
  const authorityColumns: DirectoryColumn<FamilyGuardianAuthority>[] = [
    { id: "dependent", title: "Dependent", render: (item) => item.dependentName },
    { id: "state", title: "State", render: (item) => <StatusBadge>{item.state}</StatusBadge> },
    { id: "scope", title: "Purpose", render: (item) => item.purpose },
    { id: "verified", title: "Verified by", render: (item) => item.verifiedBy },
    {
      id: "action",
      title: "Action",
      render: (item) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={item.state !== "active" || revocationBusy}
          loading={revokingId === item.id}
          onClick={() => setConfirming(item.id)}
        >
          Revoke
        </Button>
      ),
    },
  ];
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Dependent context"
        subtitle={`${actorName || "Current actor"} can inspect only records authorized for the selected account context and workspace.`}
      />
      {reportingLinks}
      <Notice tone="info">
        Dependent identity and guardian authority are separate facts. Selecting an account context does not itself
        create institutional or legal authority, consent, custody, or pickup permission.
      </Notice>
      <Grid columns={2}>
        <Panel
          title="Authorized dependents"
          description="Subject-specific access returned by the canonical API for this exact context."
        >
          <DirectoryTable
            label="Dependents"
            caption="Guardian dependents authorized for the current account context."
            rows={dependentItems}
            columns={dependentColumns}
            rowKey={(item) => item.id}
            state={dependents}
            onRetry={onRetryDependents}
            empty={
              <EmptyState
                title="No authorized dependents"
                description="A verified guardian relationship with current purpose scope is required."
              />
            }
          />
        </Panel>
        <Panel title="Guardian authorities" description="Effective, purpose-bound, server-verified authority records.">
          <Stack>
            <DirectoryTable
              label="Guardian authorities"
              caption="Authority records visible in the current organization context."
              rows={authorityItems}
              columns={authorityColumns}
              rowKey={(item) => item.id}
              state={authorities}
              onRetry={onRetryAuthorities}
              empty={
                <EmptyState
                  title="No guardian authorities"
                  description="No current authority was returned for this account context."
                />
              }
            />
            <PageCommandNotice state={revocation} />
          </Stack>
        </Panel>
      </Grid>
      <Panel
        title="Enrollment placements"
        description="Confirmed common participation for the active represented context."
      >
        <Stack>
          <DirectoryTable
            label="Family enrollment placements"
            caption="Confirmed class enrollments. Applications and offers are listed separately."
            rows={placementItems}
            columns={placementColumns}
            rowKey={(item) => item.id}
            state={placements}
            onRetry={onRetryPlacements}
            empty={
              <EmptyState
                title="No confirmed placements"
                description="An application, offer, reservation, or waitlist entry is not an enrollment."
              />
            }
          />
          {placementsIncomplete && (
            <Notice tone="attention">
              More placements exist beyond the bounded collection. The displayed records are not the entire history.
            </Notice>
          )}
        </Stack>
      </Panel>
      <Inline>
        <Link href={links.supportHref}>Support and wellbeing</Link>
        <Link href={links.attendanceHref}>Attendance</Link>
        <Link href={links.recordsHref}>Issued academic records</Link>
        <Link href={links.reportCardsHref}>Report cards</Link>
        <Link href={links.credentialsHref}>Certificates and badges</Link>
        <Link href={links.calendarHref}>Family calendar</Link>
        <Link href={links.conferencesHref}>Parent-teacher conferences</Link>
        <Link href={links.notificationsHref}>Notifications</Link>
        {links.fieldTripsHref ? <Link href={links.fieldTripsHref}>Field trips</Link> : null}
        {links.enrichmentHref ? <Link href={links.enrichmentHref}>Enrichment programs</Link> : null}
        {links.courseChangesHref ? <Link href={links.courseChangesHref}>Course changes</Link> : null}
        {links.recordsTransferHref ? <Link href={links.recordsTransferHref}>Records transfer</Link> : null}
        {links.healthHref ? <Link href={links.healthHref}>Health</Link> : null}
        {links.credentialsDeliveryHref ? <Link href={links.credentialsDeliveryHref}>Credential delivery</Link> : null}
        {links.schoolHref ? <Link href={links.schoolHref}>School</Link> : null}
      </Inline>
      {schoolActions}
      {notifications}
      <Grid columns={2}>
        <Panel title="Released learning results" description="Choose a learner and class to see released grades.">
          <Stack>
            {releasedResultsForm}
            <Typography as="p">
              Draft grades, scorer keys, and private learner notes are not exposed by this read. Release state remains a
              server decision.
            </Typography>
          </Stack>
        </Panel>
        <Panel
          title="Admissions and enrollment"
          description="Find programs and apply. Showing interest does not enroll a learner."
        >
          <div>
            <Button asChild variant="secondary">
              <a href={links.discoverHref}>Browse eligible opportunities</a>
            </Button>
          </div>
        </Panel>
        <Panel
          title="Family onboarding"
          description="Accepted identity, invitation, and purpose scope remain prerequisites."
        >
          <Typography as="p">
            Your organization links you to the learners you support. Ask the organization to send you a family
            invitation if a learner is missing.
          </Typography>
        </Panel>
      </Grid>
      <ActionDialog
        open={confirming !== undefined}
        title="Confirm action"
        description="Revoke this guardian authority? The server will re-evaluate the represented context immediately."
        confirmLabel="Confirm"
        onConfirm={() => {
          if (confirming) onRevoke(confirming);
          setConfirming(undefined);
        }}
        onClose={() => setConfirming(undefined)}
      />
    </PageFrame>
  );
}
