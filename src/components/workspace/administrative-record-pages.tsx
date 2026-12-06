import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { ContentTabs, type ContentTab } from "./content-tabs";
import { DirectoryTable, type DirectoryColumn, type DirectoryRowAction } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { RecordFacts, RecordHeader, RecordLayout, type RecordFact } from "./record-layout";
import { Avatar, Panel, StatusBadge, type StatusTone } from "./workspace-panel";

type RecordIdentity = {
  name: string;
  subtitle?: string;
  imageSrc?: string;
  headerMetadata?: readonly RecordFact[];
  summary?: readonly { id: string; label: string; value: string; detail?: string }[];
  status?: { label: string; tone: StatusTone };
  facts: readonly RecordFact[];
};

type RecordState<T> =
  { kind: "ready"; record: T } | { kind: "loading" } | { kind: "restricted" | "error"; message: string };

type RecordControls<T> = {
  state: RecordState<T>;
  selectedTab: string;
  onTabChange: (id: string) => void;
  actions?: ReactNode;
  breadcrumbs?: ReactNode;
  rail?: ReactNode;
  additionalTabs?: readonly ContentTab[];
  onRetry?: () => void;
};

type RelatedRow = {
  id: string;
  name: string;
  detail?: string;
  photoSrc?: string;
  status?: { label: string; tone: StatusTone };
  openAllowed?: boolean;
};

type RelatedCollection<T extends RelatedRow> = {
  rows: readonly T[];
  loading?: string | false;
  error?: string;
  onRetry?: () => void;
  onOpen?: (id: string) => void;
  rowActions?: readonly DirectoryRowAction<T>[];
  pagination?: ReactNode;
  actions?: ReactNode;
};

function RelatedRecords<T extends RelatedRow>({
  title,
  identity,
  collection,
  columns,
  people = false,
}: {
  title: string;
  identity: string;
  collection: RelatedCollection<T>;
  columns: readonly DirectoryColumn<T>[];
  people?: boolean;
}) {
  const { rows, onOpen, rowActions, actions, ...table } = collection;
  return (
    <Panel title={title} actions={actions}>
      <DirectoryTable
        {...table}
        label={title}
        caption={rows.length + " records shown"}
        rows={rows}
        rowKey={(row) => row.id}
        rowActions={rowActions}
        rowActionsPresentation="menu"
        rowActionLabel={(row) => "Actions for " + row.name}
        columns={[
          {
            id: "name",
            title: identity,
            render: (row) => (
              <Inline wrap={false} gap="standard">
                {people && <Avatar name={row.name} photoSrc={row.photoSrc} />}
                <Stack gap="none">
                  {row.openAllowed && onOpen ? (
                    <Button variant="ghost" className="justify-start px-0 text-primary" onClick={() => onOpen(row.id)}>
                      {row.name}
                    </Button>
                  ) : (
                    <Typography className="font-semibold">{row.name}</Typography>
                  )}
                  {row.detail && (
                    <Typography variant="caption" tone="muted">
                      {row.detail}
                    </Typography>
                  )}
                </Stack>
              </Inline>
            ),
          },
          ...columns,
          {
            id: "status",
            title: "Status",
            render: (row) => row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
          },
        ]}
        empty={<EmptyState title={"No " + title.toLowerCase() + " found"} />}
      />
    </Panel>
  );
}

/** Shared record anatomy; the named product pages below own their domain sections.
 * Missing collections are not equivalent to authorized, empty collections. */
function AdministrativeRecord<T extends RecordIdentity>({
  label,
  identityKind,
  state,
  sections,
  selectedTab,
  onTabChange,
  actions,
  breadcrumbs,
  rail,
  additionalTabs = [],
  onRetry,
}: RecordControls<T> & { label: string; identityKind: "organization" | "deployment" | "class" | "site" | "program"; sections: readonly ContentTab[] }) {
  const titleId = useId();
  return (
    <PageFrame id="main-content" width="wide" aria-labelledby={titleId}>
      {state.kind === "ready" ? (
        <RecordLayout
          header={
            <RecordHeader
              titleId={titleId}
              eyebrow={label}
              title={state.record.name}
              subtitle={state.record.subtitle}
              identity={{ kind: identityKind, imageSrc: state.record.imageSrc }}
              metadata={state.record.headerMetadata}
              summary={state.record.summary}
              status={
                state.record.status && (
                  <StatusBadge tone={state.record.status.tone}>{state.record.status.label}</StatusBadge>
                )
              }
              actions={actions}
              breadcrumbs={breadcrumbs}
            />
          }
          main={
            <ContentTabs
              label={label + " sections"}
              selected={selectedTab}
              onChange={onTabChange}
              tabs={[
                {
                  id: "overview",
                  label: "Overview",
                  content: (
                    <Panel title={label + " details"}>
                      <RecordFacts items={state.record.facts} />
                    </Panel>
                  ),
                },
                ...sections,
                ...additionalTabs,
              ]}
            />
          }
          rail={rail}
        />
      ) : (
        <>
          <PageHeader title={label} titleId={titleId} eyebrow="Administration" />
          {state.kind === "restricted" ? (
            <Notice tone="attention">{state.message}</Notice>
          ) : (
            <QueryState
              loading={state.kind === "loading" && "Loading record…"}
              error={state.kind === "error" ? state.message : undefined}
              onRetry={onRetry}
            />
          )}
        </>
      )}
    </PageFrame>
  );
}

export type OrganizationRecordPageProps = RecordControls<
  RecordIdentity & {
    operations?: RelatedCollection<RelatedRow & { kind: string }>;
    sites?: RelatedCollection<RelatedRow & { kind: string; timezone: string }>;
  }
>;

export function OrganizationRecordPage(props: OrganizationRecordPageProps) {
  const record = props.state.kind === "ready" ? props.state.record : undefined;
  const sections: ContentTab[] = [];
  if (record?.operations) {
    sections.push({
      id: "operations",
      label: "Operations",
      content: (
        <RelatedRecords
          title="Operations"
          identity="Operation"
          collection={record.operations}
          columns={[{ id: "kind", title: "Kind", render: (row) => row.kind }]}
        />
      ),
    });
  }
  if (record?.sites) {
    sections.push({
      id: "sites",
      label: "Sites",
      content: (
        <RelatedRecords
          title="Sites"
          identity="Site"
          collection={record.sites}
          columns={[
            { id: "kind", title: "Kind", render: (row) => row.kind },
            { id: "timezone", title: "Timezone", render: (row) => row.timezone },
          ]}
        />
      ),
    });
  }
  return <AdministrativeRecord {...props} label="Organization" identityKind="organization" sections={sections} />;
}

export type DeploymentRecordPageProps = RecordControls<
  RecordIdentity & {
    classes?: RelatedCollection<RelatedRow & { delivery: string; capacity: string; sessions: string }>;
  }
>;

export function DeploymentRecordPage(props: DeploymentRecordPageProps) {
  const record = props.state.kind === "ready" ? props.state.record : undefined;
  const sections: ContentTab[] = [];
  if (record?.classes) {
    sections.push({
      id: "classes",
      label: "Classes",
      content: (
        <RelatedRecords
          title="Classes"
          identity="Class"
          collection={record.classes}
          columns={[
            { id: "delivery", title: "Delivery mode", render: (row) => row.delivery },
            { id: "capacity", title: "Capacity", render: (row) => row.capacity },
            { id: "sessions", title: "Sessions", render: (row) => row.sessions },
          ]}
        />
      ),
    });
  }
  return <AdministrativeRecord {...props} label="Deployment" identityKind="deployment" sections={sections} />;
}

export type ClassAdministrationPageProps = RecordControls<
  RecordIdentity & {
    curriculum?: RelatedCollection<RelatedRow & { version: string; adoption: string }>;
    roster?: RelatedCollection<RelatedRow & { mode: string }>;
    schedule?: RelatedCollection<RelatedRow & { planned: string; actual: string }>;
    tracks?: RelatedCollection<RelatedRow & { version: string; choice: string; switching: string }>;
    staff?: RelatedCollection<RelatedRow & { role: string; interval: string }>;
  }
>;

export function ClassAdministrationPage(props: ClassAdministrationPageProps) {
  const record = props.state.kind === "ready" ? props.state.record : undefined;
  const sections: ContentTab[] = [];
  if (record?.curriculum) {
    sections.push({
      id: "curriculum",
      label: "Curriculum",
      content: (
        <RelatedRecords
          title="Curriculum"
          identity="Course"
          collection={record.curriculum}
          columns={[
            { id: "version", title: "Pinned version", render: (row) => row.version },
            { id: "adoption", title: "Adoption", render: (row) => row.adoption },
          ]}
        />
      ),
    });
  }
  if (record?.roster) {
    sections.push({
      id: "roster",
      label: "Roster",
      content: (
        <RelatedRecords
          title="Roster"
          identity="Learner"
          collection={record.roster}
          people
          columns={[{ id: "mode", title: "Participation", render: (row) => row.mode }]}
        />
      ),
    });
  }
  if (record?.schedule) {
    sections.push({
      id: "schedule",
      label: "Schedule",
      content: (
        <RelatedRecords
          title="Schedule"
          identity="Session"
          collection={record.schedule}
          columns={[
            { id: "planned", title: "Scheduled", render: (row) => row.planned },
            { id: "actual", title: "Actual", render: (row) => row.actual },
          ]}
        />
      ),
    });
  }
  if (record?.tracks) {
    sections.push({
      id: "tracks",
      label: "Tracks",
      content: (
        <RelatedRecords
          title="Tracks"
          identity="Track"
          collection={record.tracks}
          columns={[
            { id: "version", title: "Version", render: (row) => row.version },
            { id: "choice", title: "Learner choice", render: (row) => row.choice },
            { id: "switching", title: "Switching", render: (row) => row.switching },
          ]}
        />
      ),
    });
  }
  if (record?.staff) {
    sections.push({
      id: "staff",
      label: "Staff",
      content: (
        <RelatedRecords
          title="Staff"
          identity="Person"
          collection={record.staff}
          people
          columns={[
            { id: "role", title: "Assignment", render: (row) => row.role },
            { id: "interval", title: "Validity", render: (row) => row.interval },
          ]}
        />
      ),
    });
  }
  return <AdministrativeRecord {...props} label="Class" identityKind="class" sections={sections} />;
}
