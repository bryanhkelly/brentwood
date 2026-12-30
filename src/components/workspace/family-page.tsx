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
  { id: "name", title: "Child", render: (item) => item.name },
  { id: "person", title: "Person", render: (item) => item.personId },
  { id: "validity", title: "Valid dates", render: (item) => item.interval },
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
  { id: "state", title: "Status", render: (item) => <StatusBadge>{item.state}</StatusBadge> },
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
    { id: "dependent", title: "Child", render: (item) => item.dependentName },
    { id: "state", title: "Status", render: (item) => <StatusBadge>{item.state}</StatusBadge> },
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
        title="Your family"
        subtitle={`${actorName || "Signed in as"} can see only records shared with this account.`}
      />
      {reportingLinks}
      <Notice tone="info">
        This page shows what each organization has on record. It does not change custody, consent or pickup permission.
      </Notice>
      <Grid columns={2}>
        <Panel title="Your children" description="The children linked to your account.">
          <DirectoryTable
            label="Your children"
            caption="Children linked to this account."
            rows={dependentItems}
            columns={dependentColumns}
            rowKey={(item) => item.id}
            state={dependents}
            onRetry={onRetryDependents}
            empty={
              <EmptyState
                title="No children linked yet"
                description="Ask your school to link your child to this account."
              />
            }
          />
        </Panel>
        <Panel title="Your permissions" description="What you can see and approve for each child.">
          <Stack>
            <DirectoryTable
              label="Your permissions"
              caption="Your permissions at this organization."
              rows={authorityItems}
              columns={authorityColumns}
              rowKey={(item) => item.id}
              state={authorities}
              onRetry={onRetryAuthorities}
              empty={
                <EmptyState title="No permissions yet" description="Ask your school to set up your permissions." />
              }
            />
            <PageCommandNotice state={revocation} />
          </Stack>
        </Panel>
      </Grid>
      <Panel title="Enrollment placements" description="Classes your family is enrolled in.">
        <Stack>
          <DirectoryTable
            label="Family enrollment placements"
            caption="Confirmed classes. Applications are listed separately."
            rows={placementItems}
            columns={placementColumns}
            rowKey={(item) => item.id}
            state={placements}
            onRetry={onRetryPlacements}
            empty={
              <EmptyState
                title="No confirmed placements"
                description="Applications, held seats and waitlist places are not enrollments."
              />
            }
          />
          {placementsIncomplete && <Notice tone="attention">There are more classes than are shown here.</Notice>}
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
            <Typography as="p">Grades appear here once the teacher releases them.</Typography>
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
        <Panel title="Family onboarding" description="The person must accept the invitation first.">
          <Typography as="p">
            Your organization links you to the learners you support. Ask the organization to send you a family
            invitation if a learner is missing.
          </Typography>
        </Panel>
      </Grid>
      <ActionDialog
        open={confirming !== undefined}
        title="Confirm action"
        description="Remove this permission? The person loses access right away."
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
