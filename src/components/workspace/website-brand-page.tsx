import { useId, useState, type ReactNode } from "react";
import { ActionDialog } from "./action-dialog";
import { ActionFooter } from "./action-footer";
import { GuidedSetupProgress } from "../workflow/guided-setup-shell";
import { StudioLayout } from "./studio-layout";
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
  renderWireframe?: (designId: string, page: string, viewport: "desktop" | "mobile", thumbnail?: boolean) => ReactNode;
  palettes: readonly string[];
  paletteChoices?: readonly PaletteChoice[];
  typographyOptions: readonly string[];
  fontChoices?: readonly { id: string; label: string }[];
  mediaChoices?: readonly { id: string; label: string }[];
  pageChoices?: readonly { id: string; label: string }[];
  siteStorySuggestion?: string;
  siteStoryConsent?: boolean;
  onApplySiteStory?: () => void;
  faculty: string;
  revisions: readonly { id: number }[];
  selected?: { id: number };
  onSelectedIdChange: (id: number) => void;
  approved: boolean;
  publishedId: number | null;
  preview?: ReactNode;
  canSave: boolean;
  draftChanged?: boolean;
  draftPreview?: ReactNode;
  onSave: () => void;
  onApprove: (id: number) => void;
  onPublish: (id: number) => void;
  onWithdraw: () => void;
  onReturn?: () => void;
  onPublicPreview?: () => void;
  footnote?: string;
  publicationControls?: ReactNode;
};

/** Controlled website editing presentation, not a public site renderer or publication service. */
export function WebsiteBrandPage({
  draft,
  onDraftChange,
  templates,
  designs,
  renderWireframe,
  palettes,
  paletteChoices,
  typographyOptions,
  fontChoices,
  mediaChoices,
  pageChoices,
  siteStorySuggestion,
  siteStoryConsent,
  onApplySiteStory,
  faculty,
  revisions,
  selected,
  onSelectedIdChange,
  approved,
  publishedId,
  preview,
  canSave,
  draftChanged = canSave,
  draftPreview,
  onSave,
  onApprove,
  onPublish,
  onWithdraw,
  onReturn,
  onPublicPreview,
  footnote,
  publicationControls,
}: WebsiteBrandPageProps) {
  const titleId = useId();
  const steps = [
    "Brand Identity",
    "Choose Wireframe",
    "Visual Identity",
    "Content Consent",
    "Your Content",
    "Review & Finish",
  ];
  const [step, setStep] = useState(1);
  function changeStep(next: number) {
    setStep(next);
  }
  const [wireframePage, setWireframePage] = useState("home");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const selectedDesign = designs.find((item) => item.id === draft.designId);
  const contentPages = pageChoices ?? [
    { id: "home", label: "Home" },
    { id: "about", label: "About us" },
    { id: "leadership", label: "Leadership" },
    { id: "programs", label: "Programs" },
    { id: "contact", label: "Contact" },
  ];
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
  const [confirm, setConfirm] = useState<"approve" | "publish" | "withdraw" | "leave" | null>(null);
  const leave = () => {
    if (draftChanged) setConfirm("leave");
    else onReturn?.();
  };
  return (
    <PageFrame width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Website & Brand"
        eyebrow="Launch Studio"
        subtitle="Edit local identity and content, review a saved revision, then publish it independently of enrollment."
        actions={
          onReturn && (
            <Button variant="outline" onClick={leave}>
              Return to Launch Studio
            </Button>
          )
        }
      />
      <Stack gap="relaxed">
        <GuidedSetupProgress
          label="Website & Brand steps"
          steps={steps.map((title, index) => ({
            id: String(index),
            title,
            status: index === step ? "current" : "upcoming",
          }))}
          onStepChange={(id) => changeStep(Number(id))}
        />
        {step === 0 && (
          <Panel title="Brand Identity" description="Establish the public identity for your site.">
            <Stack>
              <Field label="Site identity" required>
                <Input
                  value={draft.identity}
                  maxLength={200}
                  onChange={(e) => onDraftChange({ ...draft, identity: e.target.value })}
                />
              </Field>
            </Stack>
          </Panel>
        )}
        {step === 1 && (
          <Stack>
            <Panel
              title="Choose a layout"
              description="Compare the seven structural designs before choosing colors, fonts or content."
            >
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
            </Panel>
            <StudioLayout
              paneSize="wide"
              navigationLabel="Website wireframe choices"
              canvasLabel="Selected full-size grayscale wireframe"
              navigation={
                <Stack gap="compact">
                  {designs.map((item) => (
                    <SelectionCard
                      key={item.id}
                      kind="radio"
                      name={titleId + "-site-design"}
                      value={item.id}
                      title={item.name}
                      detail={item.description}
                      icon={renderWireframe?.(item.id, "home", "desktop", true)}
                      media={renderWireframe ? undefined : item.media}
                      compact
                      checked={draft.designId === item.id}
                      onChange={(checked) => {
                        if (checked) onDraftChange({ ...draft, designId: item.id });
                      }}
                    />
                  ))}
                </Stack>
              }
              canvas={
                <Stack gap="relaxed">
                  <Typography as="h2" variant="section">
                    {selectedDesign?.name ?? "Choose a layout"}
                  </Typography>
                  <Grid columns={2}>
                    <Field label="Preview page structure">
                      <Select value={wireframePage} onChange={(event) => setWireframePage(event.target.value)}>
                        {contentPages.map((page) => (
                          <option key={page.id} value={page.id}>
                            {page.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Stack gap="compact">
                      <Typography as="p" variant="caption">
                        Wireframe viewport
                      </Typography>
                      <Inline>
                        {(["desktop", "mobile"] as const).map((size) => (
                          <Button
                            key={size}
                            variant={viewport === size ? "secondary" : "outline"}
                            aria-pressed={viewport === size}
                            onClick={() => setViewport(size)}
                          >
                            {size === "desktop" ? "Desktop" : "Mobile"}
                          </Button>
                        ))}
                      </Inline>
                    </Stack>
                  </Grid>
                  {renderWireframe?.(draft.designId, wireframePage, viewport) ?? selectedDesign?.media}
                  <Typography as="p" tone="muted" variant="caption">
                    Structure only. Brand colors, copy and imagery are applied separately.
                  </Typography>
                </Stack>
              }
            />
          </Stack>
        )}
        {step === 2 && (
          <Grid columns={2} gap="relaxed">
            <Panel title="Visual Identity" description="Choose the website palette, typefaces and fictional media.">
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
                    <Select
                      value={draft.palette}
                      onChange={(e) => onDraftChange({ ...draft, palette: e.target.value })}
                    >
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
              </Stack>
            </Panel>
            <Panel
              title="Live design preview"
              description="Unsaved visual selections. This preview never changes a saved or published revision."
            >
              {draftPreview ?? (
                <Typography as="p" tone="muted">
                  Save and review the design in Review & Finish.
                </Typography>
              )}
            </Panel>
          </Grid>
        )}
        {step === 3 && (
          <Panel
            title="Content Consent"
            description="Reuse Site Story only when permission has been recorded in Site Information."
          >
            <Stack>
              <StatusBadge tone={siteStoryConsent ? "success" : "neutral"}>
                {siteStoryConsent ? "Site Story reuse permitted" : "Site Story reuse not authorized"}
              </StatusBadge>
              {siteStorySuggestion && onApplySiteStory && (
                <Stack>
                  <Typography as="p">{siteStorySuggestion}</Typography>
                  <Button variant="outline" disabled={!!draft.communityStory?.trim()} onClick={onApplySiteStory}>
                    Use Site Story suggestion
                  </Button>
                </Stack>
              )}
              <Typography as="p" tone="muted">
                You can always write your own content. Change the saved consent in Site Information; existing saved
                website revisions are not altered.
              </Typography>
              {onReturn && (
                <Button variant="outline" onClick={onReturn}>
                  Return to Launch Studio to manage consent
                </Button>
              )}
            </Stack>
          </Panel>
        )}
        {step === 4 && (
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
                            Suggested from saved Site Story with consent. Applying does not publish the website.
                          </Typography>
                          <Typography as="p">{siteStorySuggestion}</Typography>
                          <Button
                            variant="outline"
                            disabled={!!draft.communityStory?.trim()}
                            onClick={onApplySiteStory}
                          >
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
                      <RecordFacts items={[{ label: "Featured faculty snapshot", value: draft.faculty }]} />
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
        )}
        {step === 5 && (
          <Stack gap="relaxed">
            <Panel
              title="Review & Finish"
              description="Save your changes as an immutable revision before approving or publishing."
            >
              <Stack>
                <StatusBadge tone={canSave ? "attention" : "neutral"}>
                  {canSave
                    ? "Unsaved website changes"
                    : draftChanged
                      ? "Complete required website fields"
                      : "All changes saved"}
                </StatusBadge>
                <Button disabled={!canSave} onClick={onSave}>
                  Save website revision
                </Button>
              </Stack>
            </Panel>
            <StudioLayout
              paneSize="standard"
              navigationLabel="Website revision actions"
              canvasLabel="Saved revision preview"
              navigation={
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
              }
              canvas={
                <Stack>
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

                  <Typography as="p" tone="muted" variant="caption">
                    Only the selected saved revision appears here. Unsaved edits do not change publication.
                  </Typography>
                </Stack>
              }
            />
          </Stack>
        )}
        <ActionFooter layout="step">
          <Button variant="outline" disabled={step === 0} onClick={() => changeStep(step - 1)}>
            Back
          </Button>
          {step < steps.length - 1 && <Button onClick={() => changeStep(step + 1)}>Continue</Button>}
        </ActionFooter>
        {step === steps.length - 1 && publicationControls}
        {footnote && (
          <Typography as="p" variant="caption" tone="muted">
            {footnote}
          </Typography>
        )}
      </Stack>
      <ActionDialog
        open={confirm !== null}
        title={
          confirm === "leave"
            ? "Leave Website & Brand?"
            : confirm === "approve"
              ? "Approve website revision"
              : confirm === "withdraw"
                ? "Withdraw website publication"
                : "Publish website revision"
        }
        description={
          confirm === "leave"
            ? "Unsaved changes will be discarded. Saved revisions are retained."
            : "This changes only the selected synthetic website lifecycle. Enrollment is a separate action."
        }
        confirmLabel={confirm === "leave" ? "Discard and leave" : "Confirm"}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm === "leave") onReturn?.();
          if (confirm === "approve" && selected && !approved) onApprove(selected.id);
          if (confirm === "publish" && selected && approved) onPublish(selected.id);
          if (confirm === "withdraw" && publishedId !== null) onWithdraw();
          setConfirm(null);
        }}
      />
    </PageFrame>
  );
}
