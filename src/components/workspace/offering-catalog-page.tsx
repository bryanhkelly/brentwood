import { useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { CheckboxField } from "./checkbox-field";
import { DirectoryTable } from "./directory-table";
import { EmptyState } from "./empty-state";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import type { QueryViewState } from "./query-state";
import { Panel, StatusBadge } from "./workspace-panel";

/** A published program visible to the current actor and operation scope. */
export type OfferingCatalogProgram = {
  id: string;
  title: string;
  /** Publication status, already formatted. */
  status: string;
  /** The publishing organization, as the caller names it. */
  publisher: string;
  publisherHref?: string;
};

/** One immutable offering version. */
export type OfferingCatalogVersion = {
  id: string;
  title: string;
  /** Revision label, such as "r3". */
  revision: string;
  versionState: string;
  /** Such as "Credit eligible" or "Noncredit". */
  participation: string;
  program: string;
  /** Where the version is deployed to a site; omitted when deployment is not offered. */
  deployHref?: string;
  /** The version's price list. */
  pricesHref?: string;
  /** Shown instead of the price link when it cannot be offered, such as "Publisher not loaded". */
  pricesUnavailable?: string;
};

/** A cursor window over one catalog collection, as the caller reads it. */
export type OfferingCatalogWindow<T> = {
  state: QueryViewState;
  rows: readonly T[];
  onRetry?: () => void;
  /** True when a later page exists. */
  hasNext: boolean;
  /** True when the window is past the first page. */
  hasPrevious: boolean;
  onFirst: () => void;
  onNext: () => void;
};

export type OfferingPublicationDraft = {
  operationId: string;
  programTitle: string;
  offeringTitle: string;
  description: string;
  revision: string;
  creditEligible: boolean;
};

export type OfferingCatalogPageProps = PageFrameOptions & {
  /** False until an authorized session is connected; the page then explains what is needed instead of the catalog. */
  connected?: boolean;
  programs: OfferingCatalogWindow<OfferingCatalogProgram>;
  offerings: OfferingCatalogWindow<OfferingCatalogVersion>;
  /** Offered to actors who may publish; omit otherwise. */
  publication?: {
    draft: OfferingPublicationDraft;
    onDraftChange: (draft: OfferingPublicationDraft) => void;
    command: PageCommandState;
    /** Called once every required field is filled. */
    onPublish: () => void;
  };
  /** Page commands, such as refresh. */
  actions?: ReactNode;
};

function Pagination({ label, window }: { label: string; window: OfferingCatalogWindow<unknown> }) {
  const loading = window.state.kind === "loading";
  return (
    <div role="group" aria-label={label}>
      <Inline>
        <Button type="button" variant="outline" disabled={!window.hasPrevious || loading} onClick={window.onFirst}>
          First page
        </Button>
        <Button type="button" variant="outline" disabled={!window.hasNext || loading} onClick={window.onNext}>
          Next page
        </Button>
      </Inline>
    </div>
  );
}

function PublicationForm({ publication }: { publication: NonNullable<OfferingCatalogPageProps["publication"]> }) {
  const { draft, onDraftChange, command, onPublish } = publication;
  const [attempted, setAttempted] = useState(false);
  const pending = command.kind === "pending";
  const missing = (value: string, message: string) => (attempted && !value.trim() ? message : undefined);
  const revision = Number(draft.revision);
  const revisionError =
    attempted && (!draft.revision.trim() || !Number.isInteger(revision) || revision < 1)
      ? "Enter a whole revision number of 1 or more."
      : undefined;
  const set = (patch: Partial<OfferingPublicationDraft>) => onDraftChange({ ...draft, ...patch });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setAttempted(true);
        const complete =
          draft.operationId.trim() &&
          draft.programTitle.trim() &&
          draft.offeringTitle.trim() &&
          draft.description.trim() &&
          Number.isInteger(revision) &&
          revision >= 1;
        if (!complete || pending) return;
        setAttempted(false);
        onPublish();
      }}
    >
      <Stack>
        <Field label="Operation ID" required error={missing(draft.operationId, "Enter the operation ID.")}>
          <Input
            value={draft.operationId}
            disabled={pending}
            onChange={(event) => set({ operationId: event.target.value })}
          />
        </Field>
        <Field label="Program title" required error={missing(draft.programTitle, "Enter the program title.")}>
          <Input
            value={draft.programTitle}
            disabled={pending}
            onChange={(event) => set({ programTitle: event.target.value })}
          />
        </Field>
        <Field label="Offering title" required error={missing(draft.offeringTitle, "Enter the offering title.")}>
          <Input
            value={draft.offeringTitle}
            disabled={pending}
            onChange={(event) => set({ offeringTitle: event.target.value })}
          />
        </Field>
        <Field label="Description" required error={missing(draft.description, "Enter a description.")}>
          <Textarea
            value={draft.description}
            disabled={pending}
            onChange={(event) => set({ description: event.target.value })}
          />
        </Field>
        <Field label="Revision" required error={revisionError}>
          <Input
            type="number"
            min={1}
            value={draft.revision}
            disabled={pending}
            onChange={(event) => set({ revision: event.target.value })}
          />
        </Field>
        <CheckboxField
          label="Credit eligible"
          checked={draft.creditEligible}
          disabled={pending}
          onChange={(event) => set({ creditEligible: event.target.checked })}
        />
        <PageCommandNotice state={command} />
        <div>
          <Button type="submit" loading={pending} disabled={pending}>
            Publish offering
          </Button>
        </div>
      </Stack>
    </form>
  );
}

/**
 * Published programs, immutable offering versions and offering publication. The caller reads each collection
 * with its own cursor, owns the publication command and its retry identity, and reports the outcome.
 */
export function OfferingCatalogPage({
  connected = true,
  programs,
  offerings,
  publication,
  actions,
  frameId = "main-content",
}: OfferingCatalogPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Programs and offerings"
        subtitle="Published institutional selections, immutable offering versions, and deployment-ready availability."
        actions={actions}
      />
      {!connected ? (
        <EmptyState
          title="Connect an authorized session"
          description="Set an API base URL and verified access credential in Session settings to load scoped catalog records."
        />
      ) : (
        <Stack gap="relaxed">
          <Panel
            title="Published programs"
            description={`${programs.state.kind === "ready" ? programs.rows.length : 0} authorized records`}
          >
            <Stack>
              <DirectoryTable
                label="Program catalog"
                caption="Programs visible to the current actor and operation scope."
                rows={programs.rows}
                state={programs.state}
                onRetry={programs.onRetry}
                rowKey={(row) => row.id}
                columns={[
                  {
                    id: "title",
                    title: "Program",
                    render: (row) => <Typography weight="strong">{row.title}</Typography>,
                  },
                  { id: "status", title: "Status", render: (row) => <StatusBadge>{row.status}</StatusBadge> },
                  {
                    id: "publisher",
                    title: "Publisher",
                    render: (row) =>
                      row.publisherHref ? <Link href={row.publisherHref}>{row.publisher}</Link> : row.publisher,
                  },
                ]}
                empty={
                  <EmptyState
                    title="No programs in scope"
                    description="Published programs will appear only after authorization and current scope permit them."
                  />
                }
              />
              <Pagination label="Program pagination" window={programs} />
            </Stack>
          </Panel>
          <Panel title="Offering versions" description="The catalog does not imply local operating authority.">
            <Stack>
              <DirectoryTable
                label="Offering versions"
                caption="Published and draft offering versions visible in the current context."
                rows={offerings.rows}
                state={offerings.state}
                onRetry={offerings.onRetry}
                rowKey={(row) => row.id}
                columns={[
                  {
                    id: "title",
                    title: "Offering",
                    render: (row) => <Typography weight="strong">{row.title}</Typography>,
                  },
                  {
                    id: "version",
                    title: "Version",
                    render: (row) => (
                      <Inline gap="compact">
                        <Typography as="span">{row.revision}</Typography>
                        <StatusBadge>{row.versionState}</StatusBadge>
                      </Inline>
                    ),
                  },
                  { id: "mode", title: "Participation", render: (row) => row.participation },
                  { id: "program", title: "Program", render: (row) => row.program },
                  {
                    id: "open",
                    title: "Next",
                    render: (row) => (row.deployHref ? <Link href={row.deployHref}>Deploy</Link> : "—"),
                  },
                  {
                    id: "prices",
                    title: "Prices",
                    render: (row) =>
                      row.pricesHref ? <Link href={row.pricesHref}>Prices</Link> : (row.pricesUnavailable ?? "—"),
                  },
                ]}
                empty={
                  <EmptyState
                    title="No offering versions in scope"
                    description="Publish an offering with verified authority or adjust the institutional context."
                  />
                }
              />
              <Pagination label="Offering pagination" window={offerings} />
            </Stack>
          </Panel>
          {publication && (
            <Panel
              title="Publish offering"
              description="Creates the authoritative program and offering version. Existing Classes keep their prior pins."
            >
              <PublicationForm publication={publication} />
            </Panel>
          )}
        </Stack>
      )}
    </PageFrame>
  );
}
