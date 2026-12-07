import { useState } from "react";
import {
  ArtifactPreview,
  Button,
  Field,
  Grid,
  PageFrame,
  PageHeader,
  RecordFacts,
  Select,
  Stack,
  Typography,
  WebsiteBrandPage,
} from "../../index";
import {
  approveWebsiteRevision,
  initialWebsiteDraft,
  palettes,
  publishWebsiteRevision,
  saveWebsiteRevision,
  typography,
  validWebsiteDraft,
  type WebsiteSnapshot,
} from "./site-launch-state";
import { siteDesigns, sitePaletteChoices, siteTemplateContracts, structuralLayouts } from "./website-template-catalog";

export function WebsiteBrandExample({
  state,
  update,
  siteName,
  faculty,
  onReturn,
  onPublicPreview,
}: {
  state: WebsiteSnapshot;
  update: (next: WebsiteSnapshot) => void;
  siteName: string;
  faculty: string;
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
      faculty={faculty}
      revisions={state.revisions}
      selected={selected}
      onSelectedIdChange={setSelectedId}
      approved={approved}
      publishedId={state.published}
      preview={selected && <WebsitePreviewContent content={selected.content} />}
      canSave={changed && validWebsiteDraft(draft)}
      onSave={save}
      onApprove={(id) => update(approveWebsiteRevision(state, id))}
      onPublish={(id) => update(publishWebsiteRevision(state, id))}
      onWithdraw={() => update({ ...state, published: null })}
      onReturn={onReturn}
      onPublicPreview={onPublicPreview}
      footnote="Fictional saved content with page and viewport previews. Template and palette labels are not a hosted branded renderer."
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

function WebsitePreviewContent({ content }: { content: ReturnType<typeof initialWebsiteDraft> }) {
  const [page, setPage] = useState("home");
  const [viewport, setViewport] = useState("desktop");
  return (
    <Stack gap="standard">
      <Grid columns={2}>
        <Field label="Preview page">
          <Select value={page} onChange={(event) => setPage(event.target.value)}>
            <option value="home">Home</option>
            <option value="about">About us</option>
            <option value="leadership">Leadership</option>
            <option value="programs">Programs</option>
            <option value="contact">Contact</option>
          </Select>
        </Field>
        <Field label="Preview viewport">
          <Select value={viewport} onChange={(event) => setViewport(event.target.value)}>
            <option value="desktop">Desktop</option>
            <option value="mobile">Mobile</option>
          </Select>
        </Field>
      </Grid>
      <div className={viewport === "mobile" ? "mx-auto w-full max-w-80" : "w-full"}>
        <Stack gap="standard">
          <Typography as="h3" variant="section">
            {content.identity}
          </Typography>
          <Stack gap="compact">
            <Typography as="span" tone="muted" variant="caption">
              {siteDesigns.find((item) => item.id === content.designId)?.name}
            </Typography>
            <Typography as="span" tone="muted" variant="caption">
              {content.palette} · {content.typography}
            </Typography>
          </Stack>
          {page === "home" && (
            <Stack>
              <Typography as="h4" variant="subheading">
                {content.heroHeadline || "Welcome"}
              </Typography>
              <Typography as="p">{content.welcomeMessage || content.about}</Typography>
              {content.vision && <Typography as="p">{content.vision}</Typography>}
              <RecordFacts
                items={[
                  { label: "Program", value: "AI & Digital Skills" },
                  { label: "Featured faculty", value: content.faculty },
                  { label: "Contact", value: content.contact },
                  {
                    label: "Template contract",
                    value: siteTemplateContracts.find((item) => item.code === content.templateCode)?.name,
                  },
                ]}
              />
            </Stack>
          )}
          {page === "about" && (
            <Stack>
              <Typography as="h4" variant="subheading">
                About us
              </Typography>
              <Typography as="p">{content.about}</Typography>
              {content.communityStory && <Typography as="p">{content.communityStory}</Typography>}
              {content.vision && <Typography as="p">{content.vision}</Typography>}
            </Stack>
          )}
          {page === "leadership" && (
            <Stack>
              <Typography as="h4" variant="subheading">
                Leadership
              </Typography>
              <RecordFacts items={[{ label: "Featured faculty", value: content.faculty }]} />
              {content.leadershipWelcome && <Typography as="p">{content.leadershipWelcome}</Typography>}
            </Stack>
          )}
          {page === "programs" && (
            <RecordFacts items={[{ label: "Reference program", value: "AI & Digital Skills" }]} />
          )}
          {page === "contact" && <RecordFacts items={[{ label: "Public contact", value: content.contact }]} />}
        </Stack>
      </div>
    </Stack>
  );
}

export function PublishedWebsiteExample({
  state,
  onReturn,
  onRegistration,
  enrollmentOpen,
}: {
  state: WebsiteSnapshot;
  onReturn: () => void;
  onRegistration: () => void;
  enrollmentOpen: boolean;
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
          {revision && <WebsitePreviewContent content={revision.content} />}
        </ArtifactPreview>
        {revision && (
          <Button disabled={!enrollmentOpen} onClick={onRegistration}>
            Register for AI & Digital Skills
          </Button>
        )}
      </Stack>
    </PageFrame>
  );
}
