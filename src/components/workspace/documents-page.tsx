import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { DirectoryPage, DirectoryTable } from "./directory-table";
import { Drawer } from "./drawer";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import type { PageFrameOptions } from "./page-frame";
import { PageSection } from "./page-section";
import type { QueryViewState } from "./query-state";
import { RailNavigation, type RailNavigationItem } from "./rail-navigation";
import { RecordFacts, type RecordFact } from "./record-layout";
import { EntityIdentity, RecordList, RecordRow } from "./record-list";
import { StatusBadge, type StatusTone } from "./workspace-panel";

type DocumentStatus = { label: string; tone: StatusTone };

/** A command the reader may use on one document. The caller lists only what its own source allows. */
export type DocumentCommand = {
  id: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  destructive?: boolean;
};

/** One file the reader may already open. Every value is formatted by the caller. */
export type DocumentListItem = {
  id: string;
  title: string;
  /** The stored file's name, when it says more than the title. */
  fileName?: string;
  /** Where it comes from, such as "Assignment" or "Certificate". */
  source: string;
  /** The record it belongs to. Without `href` the reader has no page for that record. */
  record?: { label: string; href?: string };
  /** Whose document it is, when it is not the reader's own. */
  personName?: string;
  /** What the file is, such as "PDF, 1.2 MB". */
  file: string;
  updated: string;
  /** Only when it changes what the reader can do: replaced, waiting for a check, access ending. */
  status?: DocumentStatus;
  /** Opens or saves the file: "Open file" or "Download". */
  open?: { label: string; onOpen: () => void; pending?: boolean; disabled?: boolean };
  commands?: readonly DocumentCommand[];
};

/** A document someone asked the reader for. */
export type DocumentRequest = {
  id: string;
  title: string;
  /** Who asked, for what, and by when. */
  detail?: string;
  status?: DocumentStatus;
  action?: { label: string; href: string };
};

export type DocumentVersion = {
  id: string;
  label: string;
  detail?: string;
  current?: boolean;
  open?: { label: string; onOpen: () => void; pending?: boolean };
};

/** The document open beside the list. */
export type DocumentDetail = {
  document: DocumentListItem;
  description?: string;
  facts: readonly RecordFact[];
  /** Caller-owned preview of the file. */
  preview?: ReactNode;
  /** Every version the reader may see, newest first. Omit when the source keeps no versions. */
  versions?: readonly DocumentVersion[];
  /** Caller-owned work with this document, such as a new version or who it is shared with. */
  children?: ReactNode;
  onClose: () => void;
};

export type DocumentsPageProps = PageFrameOptions & {
  title?: string;
  subtitle?: string;
  /** Page commands, such as "Upload a document". */
  actions?: ReactNode;
  query: string;
  onQueryChange: (query: string) => void;
  searchLabel?: string;
  searchPlaceholder?: string;
  /** Places to look, such as "All documents" and "Class files". Give a count only when it is exact. */
  groups: readonly Pick<RailNavigationItem, "id" | "label" | "count">[];
  group: string;
  onGroupChange: (group: string) => void;
  /** Further caller-owned filters beside the search. */
  filters?: ReactNode;
  /** Caller-owned saved views, under the groups. */
  savedViews?: ReactNode;
  /** Documents the reader still has to give. Omit when nothing was asked for. */
  requests?: readonly DocumentRequest[];
  /** What the reader should know before opening a file, such as that a school sees it. */
  notice?: ReactNode;
  /** The result of the last command, such as an upload. */
  command?: PageCommandState;
  documents: readonly DocumentListItem[];
  state: QueryViewState;
  onRetry?: () => void;
  /** More documents exist than are shown. */
  more?: { onMore: () => void; loading?: boolean };
  /** Opens a document's details from its name. Without it the name is plain text. */
  onSelect?: (id: string) => void;
  detail?: DocumentDetail;
  /** Caller-owned drawers and dialogs, such as the upload form. */
  overlays?: ReactNode;
};

/**
 * Every file a person may open, in one place: where it comes from, its record, its status and what they can do
 * with it. The caller supplies only documents and commands their own source allows, and checks access again when
 * a file is opened.
 */
export function DocumentsPage({
  title = "Documents",
  subtitle = "Files you can open, from your classes, records, applications and purchases.",
  actions,
  query,
  onQueryChange,
  searchLabel = "Find a document",
  searchPlaceholder = "Name, class or person",
  groups,
  group,
  onGroupChange,
  filters,
  savedViews,
  requests,
  notice,
  command,
  documents,
  state,
  onRetry,
  more,
  onSelect,
  detail,
  overlays,
  frameId = "main-content",
}: DocumentsPageProps) {
  const titleId = useId();
  const groupLabel = groups.find((item) => item.id === group)?.label;
  return (
    <DirectoryPage
      frameId={frameId}
      titleId={titleId}
      title={title}
      subtitle={subtitle}
      actions={actions}
      query={query}
      onQueryChange={onQueryChange}
      searchLabel={searchLabel}
      searchPlaceholder={searchPlaceholder}
      filters={filters}
      navigationSummary={groupLabel}
      navigation={
        <Stack>
          <RailNavigation
            label="Document groups"
            current={group}
            onSelect={onGroupChange}
            groups={[{ id: "groups", items: groups }]}
          />
          {savedViews}
        </Stack>
      }
    >
      <Stack gap="relaxed">
        {command && <PageCommandNotice state={command} />}
        {notice && <Notice tone="info">{notice}</Notice>}
        {!!requests?.length && (
          <PageSection title="Asked of you" description="Documents someone is waiting for.">
            <RecordList label="Documents asked of you">
              {requests.map((request) => (
                <RecordRow
                  key={request.id}
                  title={request.title}
                  detail={request.detail}
                  status={
                    request.status && <StatusBadge tone={request.status.tone}>{request.status.label}</StatusBadge>
                  }
                  actions={
                    request.action && (
                      <Button asChild size="sm">
                        <a href={request.action.href}>
                          {request.action.label}
                          <span className="sr-only">: {request.title}</span>
                        </a>
                      </Button>
                    )
                  }
                />
              ))}
            </RecordList>
          </PageSection>
        )}
        <DirectoryTable
          label="Documents"
          caption={more ? "Newest first. More documents are available." : "Newest first."}
          rows={documents}
          rowKey={(item) => item.id}
          rowLabel={(item) => item.title}
          currentKey={detail?.document.id}
          state={state}
          onRetry={onRetry}
          columns={[
            {
              id: "title",
              title: "Document",
              render: (item) => (
                <Inline align="start" wrap={false}>
                  <span className="shrink-0 text-muted-foreground">
                    <ProductIcon name="document" />
                  </span>
                  <EntityIdentity
                    name={item.title}
                    detail={item.fileName ? `${item.fileName} · ${item.file}` : item.file}
                    onOpen={onSelect && (() => onSelect(item.id))}
                  />
                </Inline>
              ),
            },
            {
              id: "from",
              title: "From",
              render: (item) => (
                <Stack gap="none">
                  <span>{item.source}</span>
                  {item.record &&
                    (item.record.href ? (
                      <Link href={item.record.href}>{item.record.label}</Link>
                    ) : (
                      <Typography variant="caption" tone="muted">
                        {item.record.label}
                      </Typography>
                    ))}
                  {item.personName && (
                    <Typography variant="caption" tone="muted">
                      For {item.personName}
                    </Typography>
                  )}
                </Stack>
              ),
            },
            { id: "updated", title: "Updated", render: (item) => item.updated },
            ...(documents.some((item) => item.status)
              ? [
                  {
                    id: "status",
                    title: "Status",
                    render: (item: DocumentListItem) =>
                      item.status && <StatusBadge tone={item.status.tone}>{item.status.label}</StatusBadge>,
                  },
                ]
              : []),
          ]}
          rowActionsPresentation="menu"
          rowActions={documentActions(documents)}
          empty={
            query ? (
              <EmptyState
                kind="matches"
                title="No documents match"
                description="Try another word, or look in all documents."
              />
            ) : (
              <EmptyState title="No documents here yet" description="Files appear here once you can open them." />
            )
          }
          pagination={
            more && (
              <Button type="button" variant="secondary" loading={more.loading} onClick={more.onMore}>
                Show more
              </Button>
            )
          }
        />
      </Stack>
      <Drawer
        title={detail?.document.title ?? "Document"}
        description={detail?.description}
        open={!!detail}
        onClose={() => detail?.onClose()}
      >
        {detail && <DocumentDetailContent detail={detail} />}
      </Drawer>
      {overlays}
    </DirectoryPage>
  );
}

/** Row menus come from each document's own commands, in the order they first appear. */
function documentActions(documents: readonly DocumentListItem[]) {
  const command = (item: DocumentListItem, id: string) => item.commands?.find((entry) => entry.id === id);
  const ids = new Set(documents.flatMap((item) => (item.commands ?? []).map((entry) => entry.id)));
  return [
    {
      id: "document-open",
      label: (item: DocumentListItem) => item.open?.label ?? "",
      allowed: (item: DocumentListItem) => !!item.open,
      disabled: (item: DocumentListItem) => !!item.open?.disabled || !!item.open?.pending,
      onClick: (item: DocumentListItem) => item.open?.onOpen(),
    },
    ...Array.from(ids, (id) => ({
      id,
      label: (item: DocumentListItem) => command(item, id)?.label ?? "",
      allowed: (item: DocumentListItem) => !!command(item, id),
      disabled: (item: DocumentListItem) => !!command(item, id)?.disabled,
      destructive: documents.some((item) => command(item, id)?.destructive),
      onClick: (item: DocumentListItem) => command(item, id)?.onSelect(),
    })),
  ];
}

function DocumentDetailContent({ detail }: { detail: DocumentDetail }) {
  const { document, facts, preview, versions, children } = detail;
  return (
    <Stack gap="relaxed">
      {(document.status || document.open || !!document.commands?.length) && (
        <Stack>
          {document.status && (
            <Inline>
              <StatusBadge tone={document.status.tone}>{document.status.label}</StatusBadge>
            </Inline>
          )}
          <Inline>
            {document.open && (
              <Button
                type="button"
                loading={document.open.pending}
                disabled={document.open.disabled}
                onClick={document.open.onOpen}
              >
                {document.open.label}
              </Button>
            )}
            {document.commands?.map((entry) => (
              <Button
                key={entry.id}
                type="button"
                variant={entry.destructive ? "destructive" : "outline"}
                disabled={entry.disabled}
                onClick={entry.onSelect}
              >
                {entry.label}
              </Button>
            ))}
          </Inline>
        </Stack>
      )}
      {preview}
      <RecordFacts label="Document details" items={facts} />
      {versions && (
        <RecordList label="Versions" headingLevel="h3" empty="Only this version exists">
          {versions.map((version) => (
            <RecordRow
              key={version.id}
              title={version.label}
              detail={version.detail}
              status={version.current && <StatusBadge tone="success">Current</StatusBadge>}
              actions={
                version.open && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    loading={version.open.pending}
                    onClick={version.open.onOpen}
                  >
                    {version.open.label}
                    <span className="sr-only">: {version.label}</span>
                  </Button>
                )
              }
            />
          ))}
        </RecordList>
      )}
      {children}
    </Stack>
  );
}
