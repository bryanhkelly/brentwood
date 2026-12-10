import { useId, useState, type ReactNode } from "react";
import { Textarea } from "../ui/textarea";
import { RecordFacts } from "./record-layout";
import { ArtifactPreview } from "./artifact-preview";
import { ActionDialog } from "./action-dialog";
import { DeferredContent } from "./deferred-feature-boundary";
import { ActionFooter } from "./action-footer";
import { GuidedSetupProgress } from "../workflow/guided-setup-shell";
import { StudioLayout } from "./studio-layout";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Grid, Inline, Stack } from "../ui/layout";
import { Input } from "../ui/input";
import { PageFrame, PageHeader } from "./page-frame";
import { Panel, StatusBadge } from "./workspace-panel";
import { Select } from "../ui/select";
import { SelectionCard } from "./selection-card";
import { Typography } from "../ui/typography";
import { type PaletteChoice, PaletteChoiceField } from "./visual-choice-fields";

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

// Keep shared controls in the initial consumer graph; deferred chunks contain only feature composition.
const websiteStepControls = {
  ArtifactPreview,
  Button,
  Field,
  Grid,
  Inline,
  Stack,
  Input,
  Panel,
  StatusBadge,
  RecordFacts,
  Select,
  SelectionCard,
  StudioLayout,
  Textarea,
  Typography,
  PaletteChoiceField,
};

const loadVisualIdentity = () =>
  import("./website-brand-secondary-steps").then((module) => ({ default: module.VisualIdentityStep }));
const loadWebsiteContent = () =>
  import("./website-brand-secondary-steps").then((module) => ({ default: module.WebsiteContentStep }));
const loadWebsiteReview = () =>
  import("./website-brand-secondary-steps").then((module) => ({ default: module.WebsiteReviewStep }));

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
          <DeferredContent
            load={loadVisualIdentity}
            props={{
              controls: websiteStepControls,
              draft,
              onDraftChange,
              paletteChoices,
              palettes,
              typographyOptions,
              fontChoices,
              mediaChoices,
              draftPreview,
            }}
          />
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
          <DeferredContent
            load={loadWebsiteContent}
            props={{
              controls: websiteStepControls,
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
            }}
          />
        )}
        {step === 5 && (
          <DeferredContent
            load={loadWebsiteReview}
            props={{
              controls: websiteStepControls,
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
            }}
          />
        )}
        <ActionFooter
          layout="step"
          leading={
            <Button variant="outline" disabled={step === 0} onClick={() => changeStep(step - 1)}>
              Back
            </Button>
          }
        >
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
