import { useState } from "react";
import {
  ArtifactPreview,
  Button,
  Field,
  Grid,
  PageFrame,
  PageHeader,
  Select,
  Stack,
  Typography,
  WebsiteBrandPage,
} from "../../index";
import {
  applySiteStorySuggestion,
  approveWebsiteRevision,
  enabledWebsitePages,
  initialWebsiteDraft,
  palettes,
  publishWebsiteRevision,
  saveWebsiteRevision,
  siteStorySuggestion,
  websitePages,
  typography,
  validWebsiteDraft,
  type WebsiteSnapshot,
  type WebsiteProgram,
  type LaunchSnapshot,
} from "./site-launch-state";
import {
  siteDesigns,
  sitePaletteChoices,
  siteTemplateContracts,
  structuralLayouts,
  websiteFonts,
  websiteMediaChoices,
} from "./website-template-catalog";
import { ReferenceWebsiteRenderer } from "../public-site/website-renderer";

export function WebsiteBrandExample({
  state,
  update,
  siteName,
  faculty,
  siteStory,
  programs,
  onReturn,
  onPublicPreview,
}: {
  state: WebsiteSnapshot;
  update: (next: WebsiteSnapshot) => void;
  siteName: string;
  faculty: string;
  siteStory?: LaunchSnapshot["planning"]["site"];
  programs?: readonly WebsiteProgram[];
  onReturn?: () => void;
  onPublicPreview?: () => void;
}) {
  const latest = state.revisions.at(-1);
  const [draft, setDraft] = useState(() => latest?.content ?? initialWebsiteDraft(siteName, faculty));
  const [selectedId, setSelectedId] = useState(latest?.id ?? 0);
  const selected = state.revisions.find((revision) => revision.id === selectedId) ?? latest;
  const changed = JSON.stringify(draft) !== JSON.stringify(latest?.content);
  const approved = !!selected && state.approved.includes(selected.id);
  function save() {
    const next = saveWebsiteRevision(state, draft);
    if (next === state) return;
    update(next);
    setSelectedId(next.revisions.at(-1)!.id);
  }
  return (
    <WebsiteBrandPage
      draft={draft}
      onDraftChange={setDraft}
      templates={siteTemplateContracts.map((item) => ({ ...item, name: item.name + " · v1" }))}
      designs={siteDesigns.map((item) => ({ ...item, media: <TemplateWireframe design={item.id} /> }))}
      palettes={palettes}
      paletteChoices={sitePaletteChoices}
      typographyOptions={typography}
      fontChoices={websiteFonts}
      mediaChoices={websiteMediaChoices}
      pageChoices={websitePages}
      siteStorySuggestion={siteStory && siteStorySuggestion(siteStory)}
      onApplySiteStory={siteStory ? () => setDraft((value) => applySiteStorySuggestion(value, siteStory)) : undefined}
      faculty={faculty}
      revisions={state.revisions}
      selected={selected}
      onSelectedIdChange={setSelectedId}
      approved={approved}
      publishedId={state.published}
      preview={selected && <WebsitePreviewContent content={selected.content} programs={programs} />}
      canSave={changed && validWebsiteDraft(draft)}
      onSave={save}
      onApprove={(id) => update(approveWebsiteRevision(state, id))}
      onPublish={(id) => update(publishWebsiteRevision(state, id))}
      onWithdraw={() => update({ ...state, published: null })}
      onReturn={onReturn}
      onPublicPreview={onPublicPreview}
      footnote="Saved fictional content rendered with the selected public-site design, palette, fonts and media. Not hosted or publicly accessible."
    />
  );
}

function TemplateWireframe({ design }: { design: string }) {
  const shades = ["#d1d5db", "#9ca3af", "#52525b", "#f3f4f6"];
  return (
    <svg viewBox="0 0 200 155" width="100%" role="img" aria-label={design + " home page structural wireframe"}>
      <rect width="200" height="155" fill="#fafafa" />
      {(structuralLayouts[design] ?? []).map(([x, y, width, height, tone], index) => (
        <rect
          key={index}
          x={x}
          y={y}
          width={width}
          height={height}
          rx={tone === 0 ? 0 : 1}
          fill={shades[tone ?? 3]}
          stroke="#d4d4d8"
          strokeWidth="0.6"
        />
      ))}
    </svg>
  );
}

function WebsitePreviewContent({
  content,
  programs,
}: {
  content: ReturnType<typeof initialWebsiteDraft>;
  programs?: readonly WebsiteProgram[];
}) {
  const [selectedPage, setPage] = useState("home");
  const order = enabledWebsitePages(content);
  const page = order.includes(selectedPage) ? selectedPage : "home";
  const [viewport, setViewport] = useState("desktop");
  return (
    <Stack gap="standard">
      <Grid columns={2}>
        <Field label="Preview page">
          <Select value={page} onChange={(event) => setPage(event.target.value)}>
            {order.map((id) => (
              <option key={id} value={id}>
                {websitePages.find((item) => item.id === id)?.label ?? id}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Preview viewport">
          <Select value={viewport} onChange={(event) => setViewport(event.target.value)}>
            <option value="desktop">Desktop</option>
            <option value="mobile">Mobile</option>
          </Select>
        </Field>
      </Grid>
      <Typography as="p" variant="caption" tone="muted">
        {siteDesigns.find((item) => item.id === content.designId)?.name}
      </Typography>
      <ReferenceWebsiteRenderer
        content={content}
        page={page}
        viewport={viewport}
        onPageChange={setPage}
        programs={programs}
      />
    </Stack>
  );
}

export function PublishedWebsiteExample({
  state,
  onReturn,
  onRegistration,
  enrollmentOpen,
  programs,
}: {
  state: WebsiteSnapshot;
  onReturn: () => void;
  onRegistration: (id: string) => void;
  enrollmentOpen: boolean;
  programs?: readonly WebsiteProgram[];
}) {
  const revision = state.revisions.find((item) => item.id === state.published);
  return (
    <PageFrame width="wide" aria-labelledby="published-site-title">
      <PageHeader
        titleId="published-site-title"
        title={revision?.content.identity ?? "Website unavailable"}
        eyebrow="Local published website preview"
        actions={
          <Button variant="outline" onClick={onReturn}>
            Return to Website & Brand
          </Button>
        }
      />
      <Stack gap="relaxed">
        <ArtifactPreview
          title="Published content"
          state={
            revision
              ? { kind: "ready", revisionLabel: String(revision.id) }
              : { kind: "unavailable", detail: "No revision is currently published." }
          }
        >
          {revision && <WebsitePreviewContent content={revision.content} programs={programs} />}
        </ArtifactPreview>
        {revision && programs?.length ? (
          <Stack>
            <Typography as="h2" variant="section">
              Registration
            </Typography>
            {programs.map((program) => (
              <Stack key={program.id} gap="compact">
                <Typography as="p">{program.title}</Typography>
                <Typography as="p" variant="caption" tone="muted">
                  {program.registered
                    ? "Already registered"
                    : enrollmentOpen && program.registrationOpen
                      ? "Registration available"
                      : "Registration not open"}
                </Typography>
                <Button
                  disabled={!enrollmentOpen || !program.registrationOpen || program.registered}
                  onClick={() => onRegistration(program.id)}
                >
                  {program.registered ? "Registered for " : "Register for "}
                  {program.title}
                </Button>
              </Stack>
            ))}
          </Stack>
        ) : null}
      </Stack>
    </PageFrame>
  );
}
