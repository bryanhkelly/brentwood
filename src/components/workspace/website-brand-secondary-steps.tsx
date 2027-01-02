import type { ArtifactPreview } from "./artifact-preview";
import type { Button } from "../ui/button";
import type { Field } from "../ui/field";
import type { Grid, Inline, Stack } from "../ui/layout";
import type { Input } from "../ui/input";
import type { Panel, StatusBadge } from "./workspace-panel";
import type { RecordFacts } from "./record-layout";
import type { Select } from "../ui/select";
import type { SelectionCard } from "./selection-card";
import type { StudioLayout } from "./studio-layout";
import type { Textarea } from "../ui/textarea";
import type { Typography } from "../ui/typography";
import type { PaletteChoiceField } from "./visual-choice-fields";
import type { WebsiteBrandDraft, WebsiteBrandPageProps as PageProps } from "./website-brand-page";
import type { ImageGallery } from "./media-assets";
import type { QueryState } from "./query-state";

/** The guided editor's props; the workspace presentation has its own. */
type WebsiteBrandPageProps = Extract<PageProps, { draft: WebsiteBrandDraft }>;

type WebsiteStepControls = {
  ArtifactPreview: typeof ArtifactPreview;
  Button: typeof Button;
  Field: typeof Field;
  Grid: typeof Grid;
  Inline: typeof Inline;
  Stack: typeof Stack;
  Input: typeof Input;
  Panel: typeof Panel;
  StatusBadge: typeof StatusBadge;
  RecordFacts: typeof RecordFacts;
  Select: typeof Select;
  SelectionCard: typeof SelectionCard;
  StudioLayout: typeof StudioLayout;
  Textarea: typeof Textarea;
  Typography: typeof Typography;
  PaletteChoiceField: typeof PaletteChoiceField;
  ImageGallery: typeof ImageGallery;
  QueryState: typeof QueryState;
};

type VisualIdentityStepProps = Pick<
  WebsiteBrandPageProps,
  | "draft"
  | "onDraftChange"
  | "paletteChoices"
  | "palettes"
  | "typographyOptions"
  | "fontChoices"
  | "mediaChoices"
  | "mediaLibraries"
  | "mediaAssets"
  | "mediaLibraryId"
  | "onMediaLibraryChange"
  | "mediaState"
  | "onRetryMedia"
  | "draftPreview"
>;

export function VisualIdentityStep({
  draft,
  onDraftChange,
  paletteChoices,
  palettes,
  typographyOptions,
  fontChoices,
  mediaChoices,
  mediaLibraries,
  mediaAssets,
  mediaLibraryId,
  onMediaLibraryChange,
  mediaState,
  onRetryMedia,
  draftPreview,
  controls,
}: VisualIdentityStepProps & { controls: WebsiteStepControls }) {
  const { Button, Field, Grid, Stack, Input, Panel, Select, Typography, PaletteChoiceField, ImageGallery, QueryState } =
    controls;
  const activeLibraryId =
    mediaLibraryId && mediaLibraries?.some((library) => library.id === mediaLibraryId)
      ? mediaLibraryId
      : (mediaLibraries?.[0]?.id ?? "");
  const library = mediaLibraries?.find((item) => item.id === activeLibraryId);
  const libraryAssets = mediaAssets?.filter((item) => item.libraryId === activeLibraryId) ?? [];
  return (
    <Grid columns={2} gap="relaxed">
      <Panel title="Visual Identity" description="Choose the website palette, typefaces and media.">
        <Stack>
          {paletteChoices ? (
            <PaletteChoiceField
              label="Website color palette"
              options={paletteChoices}
              value={draft.palette}
              onChange={(palette) => onDraftChange({ ...draft, palette })}
            />
          ) : (
            <Field label="Color palette">
              <Select value={draft.palette} onChange={(e) => onDraftChange({ ...draft, palette: e.target.value })}>
                {palettes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label="Typography">
            <Select value={draft.typography} onChange={(e) => onDraftChange({ ...draft, typography: e.target.value })}>
              {typographyOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </Field>
          {fontChoices && (
            <Grid columns={2}>
              <Field label="Heading font">
                <Select
                  value={draft.headingFont ?? ""}
                  onChange={(event) => onDraftChange({ ...draft, headingFont: event.target.value })}
                >
                  <option value="">Use typography default</option>
                  {fontChoices.map((font) => (
                    <option key={font.id} value={font.id}>
                      {font.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Body font">
                <Select
                  value={draft.bodyFont ?? ""}
                  onChange={(event) => onDraftChange({ ...draft, bodyFont: event.target.value })}
                >
                  <option value="">Use typography default</option>
                  {fontChoices.map((font) => (
                    <option key={font.id} value={font.id}>
                      {font.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </Grid>
          )}
          {(mediaChoices || mediaLibraries) && (
            <Panel title="Website media" description="Browse an approved library and choose a homepage image.">
              <Stack>
                <Field label="Website logo">
                  <Select
                    value={draft.logoId ?? ""}
                    onChange={(event) => onDraftChange({ ...draft, logoId: event.target.value })}
                  >
                    <option value="">Text identity only</option>
                    <option value="mark">Example organization mark</option>
                  </Select>
                </Field>
                {mediaLibraries && mediaLibraries.length > 0 ? (
                  <>
                    <Field label="Image library">
                      <Select value={activeLibraryId} onChange={(event) => onMediaLibraryChange?.(event.target.value)}>
                        {mediaLibraries.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    {library?.description ? (
                      <Typography as="p" tone="muted">
                        {library.description}
                      </Typography>
                    ) : null}
                    <QueryState
                      state={mediaState ?? { kind: "ready" }}
                      onRetry={onRetryMedia}
                      empty={<Typography as="p">No approved images are available in this library.</Typography>}
                    >
                      <ImageGallery
                        label={library?.name ?? "Website image library"}
                        items={libraryAssets}
                        selectedId={draft.heroMediaId}
                        onSelect={(id) => {
                          const selected = libraryAssets.find((item) => item.id === id);
                          onDraftChange({
                            ...draft,
                            heroMediaId: id,
                            heroMediaAlt: selected?.alt ?? draft.heroMediaAlt ?? "",
                          });
                        }}
                      />
                    </QueryState>
                    {draft.heroMediaId ? (
                      <Button
                        variant="outline"
                        onClick={() =>
                          onDraftChange({
                            ...draft,
                            heroMediaId: undefined,
                            heroMediaAlt: undefined,
                          })
                        }
                      >
                        Remove homepage image
                      </Button>
                    ) : null}
                  </>
                ) : (
                  <Field label="Homepage illustration">
                    <Select
                      value={draft.heroMediaId ?? ""}
                      onChange={(event) => onDraftChange({ ...draft, heroMediaId: event.target.value })}
                    >
                      <option value="">No illustration</option>
                      {mediaChoices?.map((media) => (
                        <option key={media.id} value={media.id}>
                          {media.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                )}
                {draft.heroMediaId && (
                  <Field label="Describe the illustration for people who cannot see it" required>
                    <Input
                      value={draft.heroMediaAlt ?? ""}
                      maxLength={250}
                      onChange={(event) => onDraftChange({ ...draft, heroMediaAlt: event.target.value })}
                    />
                  </Field>
                )}
              </Stack>
            </Panel>
          )}
        </Stack>
      </Panel>
      <Panel title="Live design preview" description="Preview of your unsaved choices.">
        {draftPreview ?? (
          <Typography as="p" tone="muted">
            Save and review the design in Review & Finish.
          </Typography>
        )}
      </Panel>
    </Grid>
  );
}

type WebsiteContentStepProps = Pick<
  WebsiteBrandPageProps,
  "draft" | "onDraftChange" | "renderWireframe" | "pageChoices" | "siteStorySuggestion" | "onApplySiteStory" | "faculty"
> & {
  titleId: string;
  contentPages: readonly { id: string; label: string }[];
  editorPage: string;
  setEditorPage: (id: string) => void;
  pageOrder: readonly string[];
  movePage: (id: string, direction: -1 | 1) => void;
};

export function WebsiteContentStep({
  draft,
  onDraftChange,
  renderWireframe,
  pageChoices,
  siteStorySuggestion,
  onApplySiteStory,
  faculty,
  titleId,
  contentPages,
  editorPage,
  setEditorPage,
  pageOrder,
  movePage,
  controls,
}: WebsiteContentStepProps & { controls: WebsiteStepControls }) {
  const { Button, Field, Inline, Stack, Input, Panel, RecordFacts, SelectionCard, StudioLayout, Textarea, Typography } =
    controls;
  return (
    <Stack gap="relaxed">
      <StudioLayout
        paneSize="wide"
        navigationLabel="Website content pages"
        canvasLabel="Website page content editor"
        navigation={
          <Stack gap="compact">
            {contentPages.map((page) => (
              <SelectionCard
                key={page.id}
                kind="radio"
                name={titleId + "-content-page"}
                value={page.id}
                title={page.label}
                icon={renderWireframe?.(draft.designId, page.id, "desktop", true)}
                compact
                checked={editorPage === page.id}
                onChange={(checked) => {
                  if (checked) setEditorPage(page.id);
                }}
              />
            ))}
          </Stack>
        }
        canvas={
          <Stack>
            <Typography as="h2" variant="section">
              {contentPages.find((page) => page.id === editorPage)?.label}
            </Typography>
            {editorPage === "home" && (
              <>
                <Field label="Homepage headline">
                  <Textarea
                    rows={2}
                    maxLength={2000}
                    value={draft.heroHeadline ?? ""}
                    onChange={(event) => onDraftChange({ ...draft, heroHeadline: event.target.value })}
                  />
                </Field>
                <Field label="Welcome message">
                  <Textarea
                    rows={3}
                    maxLength={2000}
                    value={draft.welcomeMessage ?? ""}
                    onChange={(event) => onDraftChange({ ...draft, welcomeMessage: event.target.value })}
                  />
                </Field>
              </>
            )}
            {editorPage === "about" && (
              <>
                <Field label="About" required>
                  <Textarea
                    value={draft.about}
                    maxLength={4000}
                    rows={4}
                    onChange={(e) => onDraftChange({ ...draft, about: e.target.value })}
                  />
                </Field>

                <Field label="Our vision">
                  <Textarea
                    rows={3}
                    maxLength={2000}
                    value={draft.vision ?? ""}
                    onChange={(event) => onDraftChange({ ...draft, vision: event.target.value })}
                  />
                </Field>
                {siteStorySuggestion && onApplySiteStory && (
                  <Stack gap="compact">
                    <Typography as="p" tone="muted">
                      Suggested from your Site Story. You can edit it before you publish.
                    </Typography>
                    <Typography as="p">{siteStorySuggestion}</Typography>
                    <Button variant="outline" disabled={!!draft.communityStory?.trim()} onClick={onApplySiteStory}>
                      Use Site Story suggestion
                    </Button>
                  </Stack>
                )}
                <Field label="Community story">
                  <Textarea
                    rows={4}
                    maxLength={2000}
                    value={draft.communityStory ?? ""}
                    onChange={(event) => onDraftChange({ ...draft, communityStory: event.target.value })}
                  />
                </Field>
              </>
            )}
            {editorPage === "leadership" && (
              <Field label="Leadership welcome" description="Use wording approved for public release.">
                <Textarea
                  rows={4}
                  maxLength={2000}
                  value={draft.leadershipWelcome ?? ""}
                  onChange={(event) => onDraftChange({ ...draft, leadershipWelcome: event.target.value })}
                />
              </Field>
            )}
            {editorPage === "programs" && (
              <Typography as="p" tone="muted">
                Program information comes from the existing catalog and published offerings, not a second website
                program editor.
              </Typography>
            )}
            {editorPage === "contact" && (
              <>
                <Field label="Public contact" required>
                  <Input
                    value={draft.contact}
                    maxLength={200}
                    onChange={(e) => onDraftChange({ ...draft, contact: e.target.value })}
                  />
                </Field>
              </>
            )}

            {editorPage === "leadership" && (
              <Stack>
                <RecordFacts items={[{ label: "Featured faculty", value: draft.faculty }]} />
                <Button
                  variant="outline"
                  disabled={draft.faculty === faculty}
                  onClick={() => onDraftChange({ ...draft, faculty })}
                >
                  Use current published faculty profile
                </Button>
              </Stack>
            )}
          </Stack>
        }
      />
      {pageChoices && (
        <Panel
          title="Website navigation"
          description="Choose and order public pages. Home stays first and Contact remains available."
        >
          <Stack>
            {pageOrder.map((id, index) => {
              const label = pageChoices.find((page) => page.id === id)?.label ?? id;
              return (
                <Inline key={id} justify="between">
                  <Typography as="span">{label}</Typography>
                  <Inline>
                    <Button
                      variant="outline"
                      size="sm"
                      aria-label={"Move " + label + " earlier"}
                      disabled={index < 2}
                      onClick={() => movePage(id, -1)}
                    >
                      Earlier
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      aria-label={"Move " + label + " later"}
                      disabled={index === 0 || index === pageOrder.length - 1}
                      onClick={() => movePage(id, 1)}
                    >
                      Later
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={id === "home" || id === "contact"}
                      aria-label={"Hide " + label + " page"}
                      onClick={() => {
                        onDraftChange({ ...draft, pageOrder: pageOrder.filter((page) => page !== id) });
                      }}
                    >
                      Hide
                    </Button>
                  </Inline>
                </Inline>
              );
            })}
            {pageChoices
              .filter((page) => !pageOrder.includes(page.id))
              .map((page) => (
                <Button
                  key={page.id}
                  variant="outline"
                  onClick={() => onDraftChange({ ...draft, pageOrder: [...pageOrder, page.id] })}
                >
                  Show {page.label} page
                </Button>
              ))}
          </Stack>
        </Panel>
      )}
    </Stack>
  );
}

type WebsiteReviewStepProps = Pick<
  WebsiteBrandPageProps,
  | "canSave"
  | "onSave"
  | "revisions"
  | "selected"
  | "onSelectedIdChange"
  | "approved"
  | "publishedId"
  | "onPublicPreview"
  | "preview"
> & {
  draftChanged: boolean;
  setConfirm: (action: "approve" | "publish" | "withdraw") => void;
};

export function WebsiteReviewStep({
  canSave,
  onSave,
  revisions,
  selected,
  onSelectedIdChange,
  approved,
  publishedId,
  onPublicPreview,
  preview,
  draftChanged,
  setConfirm,
  controls,
}: WebsiteReviewStepProps & { controls: WebsiteStepControls }) {
  const { ArtifactPreview, Button, Field, Stack, Panel, StatusBadge, Select, StudioLayout, Typography } = controls;
  return (
    <Stack gap="relaxed">
      <Panel title="Review & Finish" description="Save a version before you approve or publish.">
        <Stack>
          <StatusBadge tone={canSave ? "attention" : "neutral"}>
            {canSave
              ? "Unsaved website changes"
              : draftChanged
                ? "Complete required website fields"
                : "All changes saved"}
          </StatusBadge>
          <Button disabled={!canSave} onClick={onSave}>
            Save version
          </Button>
        </Stack>
      </Panel>
      <StudioLayout
        paneSize="standard"
        navigationLabel="Version actions"
        canvasLabel="Preview of saved version"
        navigation={
          <Stack>
            {revisions.length > 0 && (
              <Field label="Version">
                <Select value={String(selected?.id ?? 0)} onChange={(e) => onSelectedIdChange(Number(e.target.value))}>
                  {revisions.map((revision) => (
                    <option key={revision.id} value={revision.id}>
                      Revision {revision.id}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
            {selected && (
              <>
                <StatusBadge tone={publishedId === selected.id || approved ? "success" : "neutral"}>
                  {publishedId === selected.id ? "Published" : approved ? "Approved" : "Private draft"}
                </StatusBadge>
                <Button variant="outline" disabled={approved} onClick={() => setConfirm("approve")}>
                  Approve version
                </Button>
                <Button
                  guidanceId="website-brand.publish"
                  disabled={!approved || publishedId === selected.id}
                  onClick={() => setConfirm("publish")}
                >
                  Publish approved version
                </Button>
              </>
            )}
            {publishedId !== null && (
              <>
                {onPublicPreview && (
                  <Button variant="outline" onClick={onPublicPreview}>
                    View published website
                  </Button>
                )}
                <Button variant="outline" onClick={() => setConfirm("withdraw")}>
                  Withdraw publication
                </Button>
              </>
            )}
          </Stack>
        }
        canvas={
          <Stack>
            <ArtifactPreview
              title="Private preview"
              state={
                selected
                  ? { kind: "ready", revisionLabel: String(selected.id) }
                  : { kind: "unavailable", detail: "Save a version first." }
              }
            >
              {selected && preview}
            </ArtifactPreview>

            <Typography as="p" tone="muted" variant="caption">
              This shows the saved version you chose. Unsaved changes are not included.
            </Typography>
          </Stack>
        }
      />
    </Stack>
  );
}
