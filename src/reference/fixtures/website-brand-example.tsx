import { useState } from "react";
import {
  ArtifactPreview,
  Button,
  Field,
  Input,
  Notice,
  Panel,
  RecordFacts,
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
  createWebsitePreview,
  revokeWebsitePreview,
  resolveWebsitePreview,
  withdrawWebsiteRevision,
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
import { ReferenceWebsiteRenderer, type WebsiteEvent } from "../public-site/website-renderer";

export function WebsiteBrandExample({
  state,
  update,
  siteName,
  faculty,
  siteStory,
  programs,
  events,
  onReturn,
  onPublicPreview,
}: {
  state: WebsiteSnapshot;
  update: (next: WebsiteSnapshot) => void;
  siteName: string;
  faculty: string;
  siteStory?: LaunchSnapshot["planning"]["site"];
  programs?: readonly WebsiteProgram[];
  events?: readonly WebsiteEvent[];
  onReturn?: () => void;
  onPublicPreview?: () => void;
}) {
  const [previewToken, setPreviewToken] = useState("");
  const [previewClock, setPreviewClock] = useState(() => Date.now());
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
      designs={siteDesigns}
      renderWireframe={(design, page, viewport, thumbnail) => (
        <TemplateWireframe design={design} page={page} viewport={viewport} thumbnail={thumbnail} />
      )}
      palettes={palettes}
      paletteChoices={sitePaletteChoices}
      typographyOptions={typography}
      fontChoices={websiteFonts}
      mediaChoices={websiteMediaChoices}
      pageChoices={websitePages}
      siteStoryConsent={siteStory?.contentReuseConsent === true}
      siteStorySuggestion={siteStory && siteStorySuggestion(siteStory)}
      onApplySiteStory={siteStory ? () => setDraft((value) => applySiteStorySuggestion(value, siteStory)) : undefined}
      faculty={faculty}
      revisions={state.revisions}
      selected={selected}
      onSelectedIdChange={setSelectedId}
      approved={approved}
      publishedId={state.published}
      preview={selected && <WebsitePreviewContent content={selected.content} programs={programs} events={events} />}
      draftChanged={changed}
      draftPreview={<WebsitePreviewContent content={draft} programs={programs} events={events} />}
      canSave={changed && validWebsiteDraft(draft)}
      onSave={save}
      onApprove={(id) => update(approveWebsiteRevision(state, id))}
      onPublish={(id) => update(publishWebsiteRevision(state, id))}
      onWithdraw={() => update(withdrawWebsiteRevision(state))}
      publicationControls={
        <Stack gap="relaxed">
          <Panel
            title="Private revision preview"
            description="Purpose-bound local preview grant. No internet-hosted link is created."
          >
            <Stack>
              <Button
                disabled={!selected}
                onClick={() => {
                  if (!selected) return;
                  const token = crypto.randomUUID();
                  const now = Date.now();
                  update(createWebsitePreview(state, selected.id, token, now));
                  setPreviewToken(token);
                  setPreviewClock(now);
                }}
              >
                Create one-hour preview grant
              </Button>
              {previewToken && (
                <Field label="New preview token">
                  <Input readOnly value={previewToken} />
                </Field>
              )}
              <Field label="Resolve preview token">
                <Input value={previewToken} onChange={(event) => setPreviewToken(event.target.value)} />
              </Field>
              <Button variant="outline" onClick={() => setPreviewClock(Date.now())}>
                Check preview access
              </Button>
              {previewToken && (
                <Notice>
                  {resolveWebsitePreview(state, previewToken, previewClock)
                    ? "Private preview available"
                    : "Preview unavailable or expired"}
                </Notice>
              )}
              {previewToken &&
                (() => {
                  const revision = resolveWebsitePreview(state, previewToken, previewClock);
                  return revision ? <WebsitePreviewContent content={revision.content} /> : null;
                })()}
              {(state.previews ?? []).map((row) => (
                <Stack key={row.id}>
                  <RecordFacts
                    items={[
                      { label: "Preview revision", value: String(row.revisionId) },
                      {
                        label: "Status",
                        value: row.revoked ? "Revoked" : row.expiresAt <= previewClock ? "Expired" : "Active",
                      },
                    ]}
                  />
                  <Button
                    variant="outline"
                    disabled={row.revoked}
                    onClick={() => update(revokeWebsitePreview(state, row.id))}
                  >
                    Revoke preview {row.id}
                  </Button>
                </Stack>
              ))}
            </Stack>
          </Panel>
          <Panel title="Publication history">
            <Stack>
              {(state.publications ?? []).map((row) => (
                <RecordFacts
                  key={row.id}
                  items={[
                    { label: "Publication", value: String(row.id) },
                    { label: "Revision", value: String(row.revisionId) },
                    { label: "State", value: row.withdrawn ? "Withdrawn" : "Published" },
                  ]}
                />
              ))}
            </Stack>
          </Panel>
        </Stack>
      }
      onReturn={onReturn}
      onPublicPreview={onPublicPreview}
      footnote="Saved fictional content rendered with the selected public-site design, palette, fonts and media. Not hosted or publicly accessible."
    />
  );
}

function TemplateWireframe({
  design,
  page,
  viewport,
  thumbnail = false,
}: {
  design: string;
  page: string;
  viewport: "desktop" | "mobile";
  thumbnail?: boolean;
}) {
  const shades = ["#d1d5db", "#9ca3af", "#52525b", "#f3f4f6"];
  const base = structuralLayouts[design] ?? [];
  const mobile = viewport === "mobile";
  const shapes: readonly (readonly [number, number, number, number, number?])[] = mobile
    ? [
        [0, 0, 200, 17, 1],
        [10, 27, 180, 12, 2],
        [10, 48, 180, 83, 0],
        [10, 143, 170, 5, 1],
        [10, 158, 150, 5],
        [10, 175, 180, 38, 0],
        [10, 222, 180, 33, 0],
      ]
    : page === "home"
      ? base
      : [
          ...base.slice(0, design === "modern" ? 2 : 1),
          [13, 29, 108, 10, 2],
          [13, 48, 164, 5, 1],
          [13, 60, 145, 5],
          [13, 82, 54, 54, 0],
          [73, 82, 54, 54, 0],
          [133, 82, 54, 54, 0],
        ];
  const height = mobile ? 270 : 155;
  // The outer mobile canvas preserves a narrow phone proportion without
  // overriding application layout styles.
  const canvasWidth = mobile && !thumbnail ? 600 : 200;
  return (
    <svg
      viewBox={`0 0 ${canvasWidth} ${height}`}
      width={thumbnail ? 72 : "100%"}
      role="img"
      aria-label={design + " " + page + " " + viewport + " structural wireframe"}
    >
      <g transform={`translate(${(canvasWidth - 200) / 2}, 0)`}>
        <rect width="200" height={height} fill="#fafafa" stroke="#d4d4d8" />
        {shapes.map(([x, y, width, height, tone], index) => (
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
      </g>
    </svg>
  );
}

function WebsitePreviewContent({
  content,
  programs,
  events,
}: {
  content: ReturnType<typeof initialWebsiteDraft>;
  programs?: readonly WebsiteProgram[];
  events?: readonly WebsiteEvent[];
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
        events={events}
      />
    </Stack>
  );
}

export function PublishedWebsiteExample({
  state,
  onReturn,
  onRegistration,
  programs,
  events,
}: {
  state: WebsiteSnapshot;
  onReturn: () => void;
  onRegistration: (id: string) => void;
  programs?: readonly WebsiteProgram[];
  events?: readonly WebsiteEvent[];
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
          {revision && <WebsitePreviewContent content={revision.content} programs={programs} events={events} />}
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
                    : program.registrationOpen
                      ? "Registration available"
                      : "Registration not open"}
                </Typography>
                <Button
                  disabled={!program.registrationOpen || program.registered}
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
