import { Link } from "../ui/link";
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { PageSection } from "./page-section";
import { ActionFooter } from "./action-footer";
import { MasterDetailListItem } from "./master-detail-workspace";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { BackNavigation } from "./page-navigation";
import { Notice } from "./notice";
import { StudioLayout } from "./studio-layout";
import { StatusBadge } from "./workspace-panel";
import { DirectoryTable } from "./directory-table";

export type CurriculumContent = {
  id: string;
  kind: "content" | "assessment";
  title: string;
  body: string;
  points: string;
};
export type CurriculumEditorField = "title" | "body" | "points";

export type CurriculumPageProps = PageFrameOptions & {
  items: readonly CurriculumContent[];
  selected: string;
  dirty: boolean;
  notice: string;
  invalid: boolean;
  invalidPoints: (item: CurriculumContent) => boolean;
  focusRequest: { field: CurriculumEditorField } | null;
  onSelect: (id: string) => void;
  onAdd: (kind: CurriculumContent["kind"]) => void;
  onMove: (offset: number) => void;
  onChange: (field: CurriculumEditorField, value: string) => void;
  onSave: () => void;
  onDiscard: () => void;
  publication?: ReactNode;
  courseTitle?: string;
  onBack?: () => void;
  paneSize?: import("react").ComponentProps<typeof StudioLayout>["paneSize"];
  onPaneSizeChange?: import("react").ComponentProps<typeof StudioLayout>["onPaneSizeChange"];
};

/** Controlled curriculum authoring presentation; content, validation and publication are caller-owned. */
export function CurriculumPage({
  items,
  selected,
  dirty,
  notice,
  invalid,
  invalidPoints,
  focusRequest,
  onSelect,
  onAdd,
  onMove,
  onChange,
  onSave,
  onDiscard,
  publication,
  courseTitle,
  onBack,
  paneSize,
  onPaneSizeChange,
  frameId,
}: CurriculumPageProps) {
  const titleId = useId();
  const [discard, setDiscard] = useState(false);
  const item = items.find((value) => value.id === selected)!;
  const index = items.indexOf(item);
  const handledFocus = useRef<typeof focusRequest>(null);
  const titleRef = useRef<HTMLInputElement>(null),
    bodyRef = useRef<HTMLTextAreaElement>(null),
    pointsRef = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (!focusRequest || handledFocus.current === focusRequest) return;
    handledFocus.current = focusRequest;
    const field = focusRequest.field;
    (field === "title" ? titleRef.current : field === "body" ? bodyRef.current : pointsRef.current)?.focus();
  }, [focusRequest, selected]);
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title={courseTitle ?? "Learning content editor"}
        presentation="focused"
        breadcrumbs={onBack && <BackNavigation onBack={onBack} label="Curriculum library" />}
        subtitle="Build and order class content and assessments. Saving a draft does not publish it."
        actions={
          <Inline>
            <StatusBadge tone="neutral">Draft</StatusBadge>
            {publication}
          </Inline>
        }
      />
      <div className="mt-[var(--space-section)]">
        <StudioLayout
          paneSize={paneSize}
          onPaneSizeChange={onPaneSizeChange}
          toolbar={
            <>
              <Button variant="outline" onClick={() => onAdd("content")}>
                Add content
              </Button>
              <Button variant="outline" onClick={() => onAdd("assessment")}>
                Add assessment
              </Button>
            </>
          }
          navigationLabel="Content sections"
          canvasLabel="Content editor"
          inspectorLabel="Content preview"
          navigation={
            <Stack>
              <Typography as="h2" variant="subheading">
                Content sections
              </Typography>
              <ul>
                {items.map((entry) => (
                  <li key={entry.id}>
                    <MasterDetailListItem
                      title={entry.title || "Untitled section"}
                      selected={entry.id === selected}
                      onSelect={() => onSelect(entry.id)}
                    />
                  </li>
                ))}
              </ul>
              <Inline>
                <Button variant="outline" size="sm" disabled={index === 0} onClick={() => onMove(-1)}>
                  Move up
                </Button>
                <Button variant="outline" size="sm" disabled={index === items.length - 1} onClick={() => onMove(1)}>
                  Move down
                </Button>
              </Inline>
            </Stack>
          }
          canvas={
            <PageSection
              title="Edit section"
              gap="relaxed"
              actions={
                <StatusBadge tone="neutral">
                  {item.kind === "assessment" ? "Assessment" : "Learning content"}
                </StatusBadge>
              }
            >
              <Field
                label="Section title"
                required
                error={invalid && !item.title.trim() ? "Enter a section title." : undefined}
              >
                <Input ref={titleRef} value={item.title} onChange={(event) => onChange("title", event.target.value)} />
              </Field>
              <Field
                label={item.kind === "assessment" ? "Assessment prompt" : "Learning content"}
                required={item.kind === "assessment"}
                error={
                  invalid && item.kind === "assessment" && !item.body.trim() ? "Enter an assessment prompt." : undefined
                }
              >
                <Textarea
                  ref={bodyRef}
                  rows={6}
                  value={item.body}
                  onChange={(event) => onChange("body", event.target.value)}
                />
              </Field>
              {item.kind === "assessment" && (
                <Field
                  label="Possible points"
                  description="Optional. Non-credit learning can still use assessment scores."
                  error={invalid && invalidPoints(item) ? "Enter a positive whole number or leave blank." : undefined}
                >
                  <Input
                    ref={pointsRef}
                    type="number"
                    min={1}
                    value={item.points}
                    onChange={(event) => onChange("points", event.target.value)}
                  />
                </Field>
              )}
              <div className="border-t border-border pt-[var(--space-relaxed)]">
                <Stack>
                  {notice && <Notice tone="success">{notice}</Notice>}
                  <Typography as="p" variant="caption" tone="muted">
                    {dirty ? "Unsaved changes" : "Draft up to date"} · Applies to all content sections
                  </Typography>
                </Stack>
              </div>
              <ActionFooter layout="inline" sticky>
                <Button variant="outline" disabled={!dirty} onClick={() => setDiscard(true)}>
                  Discard changes
                </Button>
                <Button disabled={!dirty} onClick={onSave}>
                  Save draft
                </Button>
              </ActionFooter>
            </PageSection>
          }
          inspector={
            <Stack>
              <Typography as="h2" variant="subheading">
                Learner preview
              </Typography>
              <Surface tone="editorial" padding="standard">
                <Stack>
                  <Typography as="h3" variant="section">
                    {item.title || "Untitled section"}
                  </Typography>
                  <Typography as="p" variant="reading">
                    {item.body || "Content preview appears here."}
                  </Typography>
                  {item.kind === "assessment" && (
                    <>
                      <Typography as="p" variant="caption" tone="muted">
                        {item.points && !invalidPoints(item) ? item.points + " possible points" : "Unscored reflection"}
                      </Typography>
                      <Field label="Example response">
                        <Textarea readOnly placeholder="Learner response appears here" />
                      </Field>
                    </>
                  )}
                </Stack>
              </Surface>
            </Stack>
          }
        />
        <ActionDialog
          title="Discard draft changes?"
          description="Restore the last saved example draft, including its section order."
          confirmLabel="Discard changes"
          destructive
          open={discard}
          onClose={() => setDiscard(false)}
          onConfirm={() => {
            onDiscard();
            setDiscard(false);
          }}
        />
      </div>
    </PageFrame>
  );
}

export type CurriculumLibraryRow = {
  id: string;
  href?: string;
  code: string;
  title: string;
  subject: string;
  published: number | null;
  items: number;
};

export type CurriculumLibraryPageProps = {
  rows: readonly CurriculumLibraryRow[];
  query: string;
  onQueryChange: (query: string) => void;
  onOpen: (id: string) => void;
  onCreate: (course: { code: string; title: string; subject: string }) => void;
  existingCodes: readonly string[];
};

/** Course collection and creation; authorship and persistence remain caller-owned. */
export function CurriculumLibraryPage({
  rows,
  query,
  onQueryChange,
  onOpen,
  onCreate,
  existingCodes,
}: CurriculumLibraryPageProps) {
  const titleId = useId();
  const [creating, setCreating] = useState(false);
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const duplicate = existingCodes.some((value) => value.toLowerCase() === code.trim().toLowerCase());
  const canCreate = !!code.trim() && !!title.trim() && !!subject.trim() && !duplicate;
  return (
    <PageFrame width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Curriculum library"
        presentation="collection"
        subtitle="Create courses, edit saved drafts and review published versions."
        actions={<Button onClick={() => setCreating(true)}>Create course</Button>}
      />
      <Stack gap="relaxed">
        <Field label="Search curriculum">
          <Input value={query} onChange={(event) => onQueryChange(event.target.value)} />
        </Field>
        <DirectoryTable
          label="Curriculum library"
          caption="Courses and their latest published versions"
          rows={rows}
          rowKey={(row) => row.id}
          columns={[
            {
              id: "title",
              title: "Course",
              render: (row) =>
                row.href ? (
                  <Link variant="entity" href={row.href}>
                    {row.title}
                  </Link>
                ) : (
                  <Button variant="ghost" onClick={() => onOpen(row.id)}>
                    {row.title}
                  </Button>
                ),
            },
            { id: "code", title: "Code", render: (row) => row.code },
            { id: "subject", title: "Subject", render: (row) => row.subject },
            { id: "items", title: "Content items", render: (row) => String(row.items) },
            {
              id: "publication",
              title: "Publication",
              render: (row) => (
                <StatusBadge tone={row.published === null ? "neutral" : "success"}>
                  {row.published === null ? "Unpublished" : "Version " + row.published}
                </StatusBadge>
              ),
            },
          ]}
          rowActionsPresentation="menu"
          rowActions={[{ id: "open", label: "Edit course", allowed: () => true, onClick: (row) => onOpen(row.id) }]}
        />
      </Stack>
      <ActionDialog
        open={creating}
        title="Create course"
        description="Create an unpublished course in the current curriculum workspace."
        confirmLabel="Create course"
        confirmDisabled={!canCreate}
        onClose={() => setCreating(false)}
        onConfirm={() => {
          if (!canCreate) return;
          onCreate({ code: code.trim(), title: title.trim(), subject: subject.trim() });
          setCreating(false);
          setCode("");
          setTitle("");
          setSubject("");
        }}
      >
        <Grid columns={2}>
          <Field label="Course code" required error={duplicate ? "This course code already exists." : undefined}>
            <Input value={code} maxLength={32} onChange={(event) => setCode(event.target.value)} />
          </Field>
          <Field label="Subject" required>
            <Input value={subject} maxLength={80} onChange={(event) => setSubject(event.target.value)} />
          </Field>
        </Grid>
        <Field label="Course title" required>
          <Input value={title} maxLength={160} onChange={(event) => setTitle(event.target.value)} />
        </Field>
      </ActionDialog>
    </PageFrame>
  );
}
