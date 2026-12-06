import { useState } from "react";
import {
  ActionDialog,
  ArtifactPreview,
  Button,
  Field,
  Grid,
  Input,
  PageFrame,
  PageHeader,
  Panel,
  RecordFacts,
  Select,
  Stack,
  StatusBadge,
  Textarea,
  Typography,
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
  const [confirm, setConfirm] = useState<"approve" | "publish" | "withdraw" | null>(null);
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
    <PageFrame width="wide" aria-labelledby="website-brand-title">
      <PageHeader
        titleId="website-brand-title"
        title="Website & Brand"
        eyebrow="Launch Studio"
        subtitle="Edit local identity and content, review a saved revision, then publish it independently of enrollment."
        actions={
          onReturn && (
            <Button variant="outline" onClick={onReturn}>
              Return to Launch Studio
            </Button>
          )
        }
      />
      <Stack gap="relaxed">
        <Grid columns={2} gap="relaxed">
          <Panel
            title="Website identity and content"
            description="Edit local content. Saving creates a new immutable example revision."
          >
            <Stack>
              <Field label="Site identity" required>
                <Input
                  value={draft.identity}
                  maxLength={200}
                  onChange={(e) => setDraft({ ...draft, identity: e.target.value })}
                />
              </Field>
              <Field label="About" required>
                <Textarea
                  value={draft.about}
                  maxLength={4000}
                  rows={4}
                  onChange={(e) => setDraft({ ...draft, about: e.target.value })}
                />
              </Field>
              <Field label="Public contact" required>
                <Input
                  value={draft.contact}
                  maxLength={200}
                  onChange={(e) => setDraft({ ...draft, contact: e.target.value })}
                />
              </Field>
              <Field label="Color palette">
                <Select value={draft.palette} onChange={(e) => setDraft({ ...draft, palette: e.target.value })}>
                  {palettes.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Typography">
                <Select value={draft.typography} onChange={(e) => setDraft({ ...draft, typography: e.target.value })}>
                  {typography.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
              </Field>
              <RecordFacts items={[{ label: "Featured faculty snapshot", value: draft.faculty }]} />
              <Button
                variant="outline"
                disabled={draft.faculty === faculty}
                onClick={() => setDraft({ ...draft, faculty })}
              >
                Use current published faculty profile
              </Button>
              <Button disabled={!changed || !validWebsiteDraft(draft)} onClick={save}>
                Save website revision
              </Button>
            </Stack>
          </Panel>
          <Panel
            title="Saved revision preview"
            description="The preview represents saved content, never unsaved form changes."
          >
            <Stack>
              {state.revisions.length > 0 && (
                <Field label="Revision">
                  <Select value={String(selected?.id ?? 0)} onChange={(e) => setSelectedId(Number(e.target.value))}>
                    {state.revisions.map((revision) => (
                      <option key={revision.id} value={revision.id}>
                        Revision {revision.id}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
              <ArtifactPreview
                title="Private preview"
                state={
                  selected
                    ? { kind: "ready", revisionLabel: String(selected.id) }
                    : { kind: "unavailable", detail: "Save a website revision first." }
                }
              >
                {selected && <WebsitePreviewContent content={selected.content} />}
              </ArtifactPreview>
              {selected && (
                <>
                  <StatusBadge tone={state.published === selected.id || approved ? "success" : "neutral"}>
                    {state.published === selected.id ? "Published" : approved ? "Approved" : "Private draft"}
                  </StatusBadge>
                  <Button variant="outline" disabled={approved} onClick={() => setConfirm("approve")}>
                    Approve revision
                  </Button>
                  <Button disabled={!approved || state.published === selected.id} onClick={() => setConfirm("publish")}>
                    Publish approved revision
                  </Button>
                </>
              )}
              {state.published !== null && (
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
          </Panel>
        </Grid>
        <Typography as="p" variant="caption" tone="muted">
          Fictional site content and palette selections only. This is a local content preview, not a hosted branded
          template or public website.
        </Typography>
      </Stack>
      <ActionDialog
        open={confirm !== null}
        title={
          confirm === "approve"
            ? "Approve website revision"
            : confirm === "withdraw"
              ? "Withdraw website publication"
              : "Publish website revision"
        }
        description="This changes only the selected synthetic website lifecycle. Enrollment is a separate action."
        confirmLabel="Confirm"
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm === "approve" && selected) update(approveWebsiteRevision(state, selected.id));
          if (confirm === "publish" && selected) update(publishWebsiteRevision(state, selected.id));
          if (confirm === "withdraw") update({ ...state, published: null });
          setConfirm(null);
        }}
      />
    </PageFrame>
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
