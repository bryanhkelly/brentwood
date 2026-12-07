import { useId, useState, type ReactNode } from "react";
import { ActionDialog } from "./action-dialog";
import { ArtifactPreview } from "./artifact-preview";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Grid, Inline, Stack } from "../ui/layout";
import { Input } from "../ui/input";
import { PageFrame, PageHeader } from "./page-frame";
import { Panel, StatusBadge } from "./workspace-panel";
import { RecordFacts } from "./record-layout";
import { Select } from "../ui/select";
import { SelectionCard } from "./selection-card";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { PaletteChoiceField, type PaletteChoice } from "./visual-choice-fields";

export type WebsiteBrandDraft = {
  identity: string;
  pageOrder?: readonly string[];
  heroHeadline?: string;
  welcomeMessage?: string;
  vision?: string;
  communityStory?: string;
  leadershipWelcome?: string;
  headingFont?: string;
  bodyFont?: string;
  logoId?: string;
  heroMediaId?: string;
  heroMediaAlt?: string;
  about: string;
  contact: string;
  palette: string;
  typography: string;
  faculty: string;
  templateCode: string;
  designId: string;
};

export type WebsiteBrandPageProps = {
  draft: WebsiteBrandDraft;
  onDraftChange: (draft: WebsiteBrandDraft) => void;
  templates: readonly { code: string; name: string }[];
  designs: readonly { id: string; name: string; description: string; media?: ReactNode }[];
  palettes: readonly string[];
  paletteChoices?: readonly PaletteChoice[];
  typographyOptions: readonly string[];
  fontChoices?: readonly { id: string; label: string }[];
  mediaChoices?: readonly { id: string; label: string }[];
  pageChoices?: readonly { id: string; label: string }[];
  siteStorySuggestion?: string;
  onApplySiteStory?: () => void;
  faculty: string;
  revisions: readonly { id: number }[];
  selected?: { id: number };
  onSelectedIdChange: (id: number) => void;
  approved: boolean;
  publishedId: number | null;
  preview?: ReactNode;
  canSave: boolean;
  onSave: () => void;
  onApprove: (id: number) => void;
  onPublish: (id: number) => void;
  onWithdraw: () => void;
  onReturn?: () => void;
  onPublicPreview?: () => void;
  footnote?: string;
};

/** Controlled website editing presentation, not a public site renderer or publication service. */
export function WebsiteBrandPage({
  draft,
  onDraftChange,
  templates,
  designs,
  palettes,
  paletteChoices,
  typographyOptions,
  fontChoices,
  mediaChoices,
  pageChoices,
  siteStorySuggestion,
  onApplySiteStory,
  faculty,
  revisions,
  selected,
  onSelectedIdChange,
  approved,
  publishedId,
  preview,
  canSave,
  onSave,
  onApprove,
  onPublish,
  onWithdraw,
  onReturn,
  onPublicPreview,
  footnote,
}: WebsiteBrandPageProps) {
  const titleId = useId();
  const [editorPage, setEditorPage] = useState("home");
  const pageOrder = draft.pageOrder ?? pageChoices?.map((page) => page.id) ?? [];
  function movePage(id: string, direction: -1 | 1) {
    const order = [...pageOrder];
    const from = order.indexOf(id);
    const to = from + direction;
    if (from < 1 || to < 1 || to >= order.length) return;
    [order[from], order[to]] = [order[to]!, order[from]!];
    onDraftChange({ ...draft, pageOrder: order });
  }
  const [confirm, setConfirm] = useState<"approve" | "publish" | "withdraw" | null>(null);
  return (
    <PageFrame width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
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
        <Panel
          title="Website design"
          description="Choose the structural design separately from the versioned site-type contract. These wireframes show geometry only."
        >
          <Stack>
            <Field label="Website template">
              <Select
                value={draft.templateCode}
                onChange={(event) => onDraftChange({ ...draft, templateCode: event.target.value })}
              >
                {templates.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Grid columns={3} gap="standard">
              {designs.map((item) => (
                <SelectionCard
                  key={item.id}
                  kind="radio"
                  name="site-design"
                  value={item.id}
                  title={item.name}
                  detail={item.description}
                  media={item.media}
                  checked={draft.designId === item.id}
                  onChange={(checked) => {
                    if (checked) onDraftChange({ ...draft, designId: item.id });
                  }}
                />
              ))}
            </Grid>
          </Stack>
        </Panel>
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
                  onChange={(e) => onDraftChange({ ...draft, identity: e.target.value })}
                />
              </Field>
              <Field label="About" required>
                <Textarea
                  value={draft.about}
                  maxLength={4000}
                  rows={4}
                  onChange={(e) => onDraftChange({ ...draft, about: e.target.value })}
                />
              </Field>
              <Field label="Public contact" required>
                <Input
                  value={draft.contact}
                  maxLength={200}
                  onChange={(e) => onDraftChange({ ...draft, contact: e.target.value })}
                />
              </Field>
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
                <Select
                  value={draft.typography}
                  onChange={(e) => onDraftChange({ ...draft, typography: e.target.value })}
                >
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
              {mediaChoices && (
                <Panel
                  title="Website media"
                  description="Choose original fictional reference illustrations. Production uploads and rights verification are separate."
                >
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
                    <Field label="Homepage illustration">
                      <Select
                        value={draft.heroMediaId ?? ""}
                        onChange={(event) => onDraftChange({ ...draft, heroMediaId: event.target.value })}
                      >
                        <option value="">No illustration</option>
                        {mediaChoices.map((media) => (
                          <option key={media.id} value={media.id}>
                            {media.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    {draft.heroMediaId && (
                      <Field label="Illustration alternative text" required>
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
              <Field label="Website content page">
                <Select value={editorPage} onChange={(event) => setEditorPage(event.target.value)}>
                  <option value="home">Home</option>
                  <option value="about">About us</option>
                  <option value="leadership">Leadership</option>
                  <option value="programs">Programs</option>
                  <option value="contact">Contact</option>
                </Select>
              </Field>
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
                        Suggested from saved Site Story with consent. Applying does not publish the website.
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
                <Typography as="p" tone="muted">
                  The public contact field above supplies this page. Changes are saved with the website revision.
                </Typography>
              )}
              <RecordFacts items={[{ label: "Featured faculty snapshot", value: draft.faculty }]} />
              <Button
                variant="outline"
                disabled={draft.faculty === faculty}
                onClick={() => onDraftChange({ ...draft, faculty })}
              >
                Use current published faculty profile
              </Button>
              <Button disabled={!canSave} onClick={onSave}>
                Save website revision
              </Button>
            </Stack>
          </Panel>
          <Panel
            title="Saved revision preview"
            description="The preview represents saved content, never unsaved form changes."
          >
            <Stack>
              {revisions.length > 0 && (
                <Field label="Revision">
                  <Select
                    value={String(selected?.id ?? 0)}
                    onChange={(e) => onSelectedIdChange(Number(e.target.value))}
                  >
                    {revisions.map((revision) => (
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
                {selected && preview}
              </ArtifactPreview>
              {selected && (
                <>
                  <StatusBadge tone={publishedId === selected.id || approved ? "success" : "neutral"}>
                    {publishedId === selected.id ? "Published" : approved ? "Approved" : "Private draft"}
                  </StatusBadge>
                  <Button variant="outline" disabled={approved} onClick={() => setConfirm("approve")}>
                    Approve revision
                  </Button>
                  <Button
                    guidanceId="website-brand.publish"
                    disabled={!approved || publishedId === selected.id}
                    onClick={() => setConfirm("publish")}
                  >
                    Publish approved revision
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
          </Panel>
        </Grid>
        {footnote && (
          <Typography as="p" variant="caption" tone="muted">
            {footnote}
          </Typography>
        )}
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
          if (confirm === "approve" && selected && !approved) onApprove(selected.id);
          if (confirm === "publish" && selected && approved) onPublish(selected.id);
          if (confirm === "withdraw" && publishedId !== null) onWithdraw();
          setConfirm(null);
        }}
      />
    </PageFrame>
  );
}
