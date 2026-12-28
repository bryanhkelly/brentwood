import type { StaffClassWorkspacePageProps } from "./staff-instruction-pages";

// The owner supplies shared controls, as with the formatted-text editor.
// This selected-tab module adds only composition code to the deferred chunk.
export type StaffReviewControls = {
  Field: typeof import("../ui/field").Field;
  Input: typeof import("../ui/input").Input;
  Select: typeof import("../ui/select").Select;
  Inline: typeof import("../ui/layout").Inline;
  Stack: typeof import("../ui/layout").Stack;
  Typography: typeof import("../ui/typography").Typography;
  DirectoryTable: typeof import("./directory-table").DirectoryTable;
  EmptyState: typeof import("./empty-state").EmptyState;
  QueryState: typeof import("./query-state").QueryState;
  EntityIdentity: typeof import("./record-list").EntityIdentity;
  Panel: typeof import("./workspace-panel").Panel;
  StatusBadge: typeof import("./workspace-panel").StatusBadge;
  queryProps: typeof import("./window-state").queryProps;
};
export function StaffCurriculumTab({
  controls,
  ...curriculumActivities
}: NonNullable<StaffClassWorkspacePageProps["curriculumActivities"]> & { controls: StaffReviewControls }) {
  const { Stack, Typography, EmptyState, QueryState, Panel, StatusBadge, queryProps } = controls;
  const { state, onRetry } = curriculumActivities;
  const rows = state.kind === "ready" ? state.rows : [];
  return (
    <Panel
      title="Pinned curriculum"
      description="Source order and curriculum context are returned by the authorized Class projection."
    >
      <QueryState
        {...queryProps(state, "Loading curriculum activities…", state.kind === "ready" && !rows.length, onRetry)}
        empty={<EmptyState title="No curriculum activities" />}
      >
        <ol className="space-y-[var(--space-standard)]">
          {rows.map((row) => (
            <li key={row.id}>
              <Stack gap="compact">
                <StatusBadge tone="neutral">{row.kind}</StatusBadge>
                <Typography as="h3" variant="subheading">
                  {row.title}
                </Typography>
                <Typography as="p" tone="muted">
                  {row.location}
                </Typography>
              </Stack>
            </li>
          ))}
        </ol>
      </QueryState>
    </Panel>
  );
}

export function StaffSubmissionsTab({
  controls,
  ...submissions
}: NonNullable<StaffClassWorkspacePageProps["submissions"]> & { controls: StaffReviewControls }) {
  const { Stack, DirectoryTable, EntityIdentity, Panel, StatusBadge, queryProps } = controls;
  const { state, onReview, onRetry } = submissions;
  return (
    <Panel title="Submission review" description="Open the exact authorized submission to review or score it.">
      <Stack>
        <DirectoryTable
          label="Submissions"
          caption="Authorized submission revisions"
          rows={state.kind === "ready" ? state.rows : []}
          rowKey={(row) => row.id}
          {...queryProps(state, "Loading submissions…", false, onRetry)}
          columns={[
            {
              id: "learner",
              title: "Learner",
              render: (row) => <EntityIdentity name={row.learner} kind="person" imageSrc={row.photoSrc} />,
            },
            { id: "activity", title: "Assignment", render: (row) => row.activity },
            { id: "submitted", title: "Submitted", render: (row) => row.submitted },
            {
              id: "status",
              title: "Review status",
              render: (row) => <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
            },
          ]}
          rowActions={
            onReview
              ? [
                  {
                    id: "review",
                    label: "Review submission",
                    allowed: (row) => !!row.reviewAllowed,
                    onClick: (row) => onReview(row.id),
                  },
                ]
              : undefined
          }
          rowActionsPresentation="menu"
          rowLabel={(row) => row.learner + ": " + row.activity}
        />
      </Stack>
    </Panel>
  );
}

export function StaffGradeRevisionsTab({
  controls,
  ...gradeRevisions
}: NonNullable<StaffClassWorkspacePageProps["gradeRevisions"]> & { controls: StaffReviewControls }) {
  const { Field, Input, Select, Inline, Stack, DirectoryTable, EmptyState, EntityIdentity, Panel, queryProps } =
    controls;
  const { state, query, onQueryChange, release, onReleaseChange, outstanding, onRetry } = gradeRevisions;
  const rows = state.kind === "ready" ? state.rows : [];
  const filtered = !!query.trim() || release !== "all";
  return (
    <Stack gap="relaxed">
      {outstanding}
      <Panel
        title="Authorized gradebook"
        description="Draft, released, corrected, zero and missing outcomes remain distinct. This view does not grant scoring authority."
      >
        <Stack>
          <Inline align="end">
            <Field label="Search learner or assignment">
              <Input value={query} onChange={(event) => onQueryChange(event.target.value)} />
            </Field>
            <Field label="Release status">
              <Select
                value={release}
                onChange={(event) =>
                  onReleaseChange(
                    event.target.value === "released"
                      ? "released"
                      : event.target.value === "unreleased"
                        ? "unreleased"
                        : "all",
                  )
                }
              >
                <option value="all">All statuses</option>
                <option value="released">Released</option>
                <option value="unreleased">Not released</option>
              </Select>
            </Field>
          </Inline>
          <DirectoryTable
            label="Gradebook revisions"
            caption="Authorized gradebook revisions"
            rows={rows}
            rowKey={(row) => row.id}
            {...queryProps(state, "Loading Class gradebook…", false, onRetry)}
            empty={
              <EmptyState
                kind={filtered ? "matches" : undefined}
                title={filtered ? "No matching gradebook revisions" : "No gradebook revisions"}
              />
            }
            columns={[
              { id: "title", title: "Assignment", render: (row) => row.title },
              {
                id: "learner",
                title: "Learner",
                render: (row) => <EntityIdentity name={row.learner} kind="person" />,
              },
              { id: "points", title: "Points", align: "end", render: (row) => row.points },
              { id: "detail", title: "Revision", render: (row) => row.detail },
            ]}
            rowLabel={(row) => row.learner + ": " + row.title}
          />
        </Stack>
      </Panel>
    </Stack>
  );
}
