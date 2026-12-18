import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { CredentialArtwork, type AchievementMotif } from "./credential-card";
import { DirectoryTable, type DirectoryColumn } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";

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
  /** The issued report card document that carries this grade. */
  documentHref?: string;
  /** The earlier revision this corrected record replaces. */
  correctedHref?: string;
};

/** One issued report card document. Each revision is its own document; superseded ones stay on the record. */
export type LearnerReportCardDocument = {
  id: string;
  title: string;
  /** Grading period or issue date, already formatted. */
  period: string;
  /** Revision and class context, such as "Academic planning · Revision 2". */
  detail?: string;
  /** Result summary, already formatted. */
  result?: string;
  status: { label: string; tone: StatusTone };
  /** The issued document's record page. */
  href: string;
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
  /** Issued report card documents, every revision included, each linking to its record. */
  documents?: readonly LearnerReportCardDocument[];
};

const documentColumns: DirectoryColumn<LearnerReportCardDocument>[] = [
  {
    id: "document",
    title: "Document",
    render: (row) => (
      <Stack gap="none">
        <Link href={row.href}>{row.title}</Link>
        {row.detail && (
          <Typography variant="caption" tone="muted">
            {row.detail}
          </Typography>
        )}
      </Stack>
    ),
  },
  { id: "period", title: "Period / issued", render: (row) => row.period },
  { id: "result", title: "Result", render: (row) => row.result ?? "—" },
  {
    id: "status",
    title: "Status",
    render: (row) => <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
  },
];

const gradeColumns: DirectoryColumn<LearnerReportCardGrade>[] = [
  { id: "class", title: "Class", render: (row) => <Link href={row.classHref}>{row.classTitle}</Link> },
  { id: "checkpoint", title: "Checkpoint", render: (row) => row.checkpointTitle },
  { id: "grade", title: "Grade", render: (row) => row.grade },
  { id: "kind", title: "Type", render: (row) => row.checkpointKind },
  { id: "issued", title: "Finalized", render: (row) => row.finalized },
  {
    id: "revision",
    title: "Record",
    render: (row) => (
      <Stack gap="none">
        {row.corrected && row.correctedHref ? (
          <Link href={row.correctedHref}>
            Corrected<span className="sr-only"> {row.classTitle}: view the earlier revision</span>
          </Link>
        ) : (
          <Typography as="span">{row.corrected ? "Corrected" : "Original"}</Typography>
        )}
        {row.documentHref && (
          <Link href={row.documentHref}>
            Issued report card<span className="sr-only"> for {row.classTitle}</span>
          </Link>
        )}
      </Stack>
    ),
  },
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
  documents,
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
          state={readyState(grades, periods.length === 0 && !documents?.length && !incomplete)}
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
            {!!documents?.length && (
              <Panel
                title="Issued report cards"
                description="Every issued revision stays on the record; a correction supersedes the earlier document."
              >
                <DirectoryTable
                  label="Issued report cards"
                  caption="Issued report card documents and revisions"
                  rows={documents}
                  columns={documentColumns}
                  rowKey={(row) => row.id}
                />
              </Panel>
            )}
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
  /** Decorative artwork motif; with `artworkSrc`, the issuer's own artwork. */
  motif?: AchievementMotif;
  artworkSrc?: string;
  /** The credential's record page. */
  href?: string;
  /** The earlier issuance this replacement supersedes. */
  replacesHref?: string;
  /** The later issuance that superseded this one. */
  replacedByHref?: string;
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
                  {(item.motif || item.artworkSrc) && (
                    <CredentialArtwork
                      kind={item.kind === "digital_badge" ? "digital_badge" : "completion_certificate"}
                      motif={item.motif}
                      imageSrc={item.artworkSrc}
                      size="compact"
                    />
                  )}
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
                  {item.replacement &&
                    (item.replacesHref ? (
                      <Link href={item.replacesHref}>
                        Replacement issuance
                        <span className="sr-only"> for {item.title}: view the earlier issuance</span>
                      </Link>
                    ) : (
                      <Typography as="p">Replacement issuance</Typography>
                    ))}
                  {item.replacedByHref && (
                    <Link href={item.replacedByHref}>
                      View the replacement issuance<span className="sr-only"> for {item.title}</span>
                    </Link>
                  )}
                  {item.href && (
                    <Link href={item.href}>
                      View credential record<span className="sr-only"> for {item.title}</span>
                    </Link>
                  )}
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
