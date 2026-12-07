import { useState } from "react";
import {
  ArtifactPreview,
  Button,
  PageFrame,
  PageHeader,
  RecordFacts,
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
import { siteDesigns, siteTemplateContracts, structuralLayouts } from "./website-template-catalog";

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
      footnote="Fictional site content and palette selections only. This is a local content preview, not a hosted branded template or public website."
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
  return (
    <Stack gap="standard">
      <Typography as="h3" variant="section">
        {content.identity}
      </Typography>
      <Typography as="p">{content.about}</Typography>
      <RecordFacts
        items={[
          { label: "Program", value: "AI & Digital Skills" },
          { label: "Featured faculty", value: content.faculty },
          { label: "Contact", value: content.contact },
          {
            label: "Template contract",
            value: siteTemplateContracts.find((item) => item.code === content.templateCode)?.name,
          },
          { label: "Structural design", value: siteDesigns.find((item) => item.id === content.designId)?.name },
          { label: "Palette", value: content.palette },
          { label: "Typography", value: content.typography },
        ]}
      />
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
