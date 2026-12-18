import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { DirectoryTable, type DirectoryColumn } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { Panel, StatusBadge } from "./workspace-panel";

export type LearnerReportCardGrade = {
  id: string;
  classTitle: string;
  classHref: string;
  checkpointTitle: string;
  /** The adopted grade, or "Not recorded". */
  grade: string;
  checkpointKind: string;
  /** Finalization date, already formatted, or "Not recorded". */
  finalized: string;
  /** True when this record corrects an earlier one. */
  corrected: boolean;
};

export type LearnerReportCardPeriod = {
  id: string;
  /** Year, term and grading period, or "Academic records without a mapped period". */
  title: string;
  issuerName: string;
  grades: readonly LearnerReportCardGrade[];
};

export type LearnerReportCardsPageProps = {
  frameId?: string;
  /** The represented learner's name. */
  learnerName?: string;
  workspaceHref: string;
  /** False until an authorized operation and learner context is selected. */
  contextSelected: boolean;
  grades: QueryViewState;
  /** Finalized grades for the learner, grouped by issuer and grading period by the caller. */
  periods: readonly LearnerReportCardPeriod[];
  onRetry?: () => void;
  /** True when additional finalized records may exist beyond those returned. */
  incomplete?: boolean;
  /** Optional page-level commands, such as a link to the issued report card documents. */
  actions?: ReactNode;
};

const gradeColumns: DirectoryColumn<LearnerReportCardGrade>[] = [
  { id: "class", title: "Class", render: (row) => <Link href={row.classHref}>{row.classTitle}</Link> },
  { id: "checkpoint", title: "Checkpoint", render: (row) => row.checkpointTitle },
  { id: "grade", title: "Grade", render: (row) => row.grade },
  { id: "kind", title: "Type", render: (row) => row.checkpointKind },
  { id: "issued", title: "Finalized", render: (row) => row.finalized },
  { id: "revision", title: "Record", render: (row) => (row.corrected ? "Corrected" : "Original") },
];

function readyState(state: QueryViewState, isEmpty: boolean): QueryViewState {
  return state.kind === "ready" ? { ...state, isEmpty } : state;
}

/** Officially adopted report card grades for the represented learner. */
export function LearnerReportCardsPage({
  frameId,
  learnerName,
  workspaceHref,
  contextSelected,
  grades,
  periods,
  onRetry,
  incomplete,
  actions,
}: LearnerReportCardsPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Report cards" subtitle={learnerName || "Selected learner"} actions={actions} />
      <Link href={workspaceHref}>Back to workspace</Link>
      <Notice tone="info">
        Only current, officially adopted academic grades are shown. Released assignment grades and completion
        certificates are separate records.
      </Notice>
      {!contextSelected ? (
        <Notice tone="info">Select an authorized operation and learner context.</Notice>
      ) : (
        <QueryState
          state={readyState(grades, periods.length === 0 && !incomplete)}
          empty={<EmptyState title="No finalized academic grades" />}
          onRetry={onRetry}
        >
          {incomplete && (
            <Notice tone="attention">Additional finalized records may exist. This view is not exhaustive.</Notice>
          )}
          <Stack>
            {periods.map((period) => (
              <Panel key={period.id} title={period.title} description={period.issuerName}>
                <DirectoryTable
                  label={period.title}
                  caption="Current officially adopted grades"
                  rows={period.grades}
                  columns={gradeColumns}
                  rowKey={(row) => row.id}
                />
              </Panel>
            ))}
          </Stack>
        </QueryState>
      )}
    </PageFrame>
  );
}

export type LearnerCredentialRecord = {
  id: string;
  /** Credential title, or "Credential record". */
  title: string;
  /** Selects the description and download format. */
  kind: "digital_badge" | "participation_certificate" | "completion_certificate";
  /** Human-readable issuance status, such as "current" or "revoked". */
  statusLabel: string;
  /** Only current credentials can be downloaded; others are historical. */
  current: boolean;
  /** Issuer name, or "Issuer name unavailable". */
  issuerName: string;
  /** Class title, or "Learning experience unavailable" when no class is linked. */
  classTitle: string;
  classHref?: string;
  verifiedMinutes?: string;
  /** Dates already formatted by the caller. */
  issued: string;
  expires?: string;
  revoked?: string;
  /** True when this issuance replaces an earlier one. */
  replacement: boolean;
};

export type CredentialWalletPageProps = {
  frameId?: string;
  /** Family route variant; otherwise the learner's own wallet. */
  family?: boolean;
  workspaceHref: string;
  /** False until an authorized issuer and learner context, with any family credential authority, is selected. */
  contextSelected: boolean;
  credentials: QueryViewState;
  items: readonly LearnerCredentialRecord[];
  onRetry?: () => void;
  /** True when additional credential records may exist beyond those returned. */
  incomplete?: boolean;
  download: PageCommandState;
  /** The credential whose artifact is being downloaded. */
  downloadingId?: string;
  onDownload: (id: string) => void;
  /** Optional page-level commands, such as a link to the full achievement wallet. */
  actions?: ReactNode;
};

const credentialDescription: Record<LearnerCredentialRecord["kind"], string> = {
  digital_badge: "Digital badge",
  participation_certificate: "Certificate of participation",
  completion_certificate: "Certificate of completion",
};

/** Issuer-scoped certificates and badges for the represented learner. */
export function CredentialWalletPage({
  frameId,
  family = false,
  workspaceHref,
  contextSelected,
  credentials,
  items,
  onRetry,
  incomplete,
  download,
  downloadingId,
  onDownload,
  actions,
}: CredentialWalletPageProps) {
  const downloading = Boolean(downloadingId) || download.kind === "pending";
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Certificates and badges"
        subtitle={
          family ? "Authorized dependent achievement history." : "Your private issuer-scoped achievement history."
        }
        actions={actions}
      />
      <Link href={workspaceHref}>Back to workspace</Link>
      <Notice tone="info">
        Certificates and badges recognize verified learning outcomes. They do not by themselves award academic credit.
      </Notice>
      {!contextSelected ? (
        <Notice tone="info">
          Select an authorized issuer and learner context. Family access also requires explicit credential authority.
        </Notice>
      ) : (
        <QueryState
          state={readyState(credentials, items.length === 0 && !incomplete)}
          empty={<EmptyState title="No certificates or badges from this issuer" />}
          onRetry={onRetry}
        >
          {incomplete && <Notice tone="attention">Additional credential records may exist.</Notice>}
          <PageCommandNotice state={download} />
          <Stack>
            {items.map((item) => (
              <Panel key={item.id} title={item.title} description={credentialDescription[item.kind]}>
                <Stack gap="compact" align="start">
                  <StatusBadge>{item.statusLabel}</StatusBadge>
                  <Typography as="p">{item.issuerName}</Typography>
                  <Typography as="p">
                    {item.classHref ? <Link href={item.classHref}>{item.classTitle}</Link> : item.classTitle}
                  </Typography>
                  {item.verifiedMinutes ? (
                    <Typography as="p">Verified learning minutes: {item.verifiedMinutes}</Typography>
                  ) : null}
                  <Typography as="p">Issued: {item.issued}</Typography>
                  {item.expires && <Typography as="p">Expires: {item.expires}</Typography>}
                  {item.revoked && <Typography as="p">Revoked: {item.revoked}</Typography>}
                  {item.replacement && <Typography as="p">Replacement issuance</Typography>}
                  {item.current ? (
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={downloading}
                      loading={downloadingId === item.id}
                      onClick={() => onDownload(item.id)}
                    >
                      {item.kind === "digital_badge" ? "Download badge (SVG)" : "Download certificate (PDF)"}
                    </Button>
                  ) : (
                    <Notice tone="attention">Historical record. This credential is not currently valid.</Notice>
                  )}
                </Stack>
              </Panel>
            ))}
          </Stack>
        </QueryState>
      )}
    </PageFrame>
  );
}
