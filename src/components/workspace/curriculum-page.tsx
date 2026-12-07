import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack, Surface } from "../ui/layout";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { ActionFooter } from "./action-footer";
import { MasterDetailListItem } from "./master-detail-workspace";
import { PageFrame, PageHeader } from "./page-frame";
import { Notice } from "./notice";
import { StudioLayout } from "./studio-layout";
import { StatusBadge } from "./workspace-panel";

export type CurriculumContent = { id: string; kind: "content" | "assessment"; title: string; body: string; points: string };
export type CurriculumEditorField = "title" | "body" | "points";

export type CurriculumPageProps = {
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
    <PageFrame width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Learning content editor"
        eyebrow="Curriculum Studio"
        subtitle="Build and order class content and assessments. Saving a draft does not publish it."
        actions={
          <Inline>
            <StatusBadge tone="neutral">Draft</StatusBadge>
            {publication}
          </Inline>
        }
      />
      <div className="mt-6">
        <StudioLayout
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
            <Stack gap="relaxed">
              <Inline justify="between">
                <Typography as="h2" variant="section">
                  Edit section
                </Typography>
                <StatusBadge tone="neutral">
                  {item.kind === "assessment" ? "Assessment" : "Learning content"}
                </StatusBadge>
              </Inline>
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
              <div className="border-t border-border pt-4">
                <Stack>
                  {notice && <Notice tone="success">{notice}</Notice>}
                  <Typography as="p" variant="caption" tone="muted">
                    {dirty ? "Unsaved changes" : "Draft up to date"} · Applies to all content sections
                  </Typography>
                  <ActionFooter layout="inline">
                    <Button disabled={!dirty} onClick={onSave}>
                      Save draft
                    </Button>
                    <Button variant="outline" disabled={!dirty} onClick={() => setDiscard(true)}>
                      Discard changes
                    </Button>
                  </ActionFooter>
                </Stack>
              </div>
            </Stack>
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
