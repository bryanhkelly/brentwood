import type { WithRecordChoices } from "./record-choice";
import { useId, useState, type ReactNode } from "react";
import { Textarea } from "../ui/textarea";
import { RecordFacts } from "./record-layout";
import { PageSection } from "./page-section";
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
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { OperationCommandForm, OperationFormPanel, type OperationFormState } from "./operation-command-form";
import { QueryState, type QueryViewState } from "./query-state";
import { Notice } from "./notice";
import { EmptyState } from "./empty-state";
import { RecordList, RecordRow } from "./record-list";
import { Link } from "../ui/link";
import { Panel, StatusBadge } from "./workspace-panel";
import { Select } from "../ui/select";
import { SegmentedControl } from "../ui/segmented-control";
import { SelectionCard } from "./selection-card";
import { Typography } from "../ui/typography";
import { type PaletteChoice, PaletteChoiceField } from "./visual-choice-fields";
import { ImageGallery, type ImageAsset } from "./media-assets";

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

export type WebsiteBrandMediaLibrary = {
  id: string;
  name: string;
  description?: string;
};

export type WebsiteBrandMediaAsset = ImageAsset & {
  libraryId: string;
};

type WebsiteBrandStudioProps = PageFrameOptions & {
  draft: WebsiteBrandDraft;
  onDraftChange: (draft: WebsiteBrandDraft) => void;
  /** Legacy template contracts. Omit when the design is the template; the select is then not shown. */
  templates?: readonly { code: string; name: string }[];
  designs: readonly { id: string; name: string; description: string; media?: ReactNode }[];
  renderWireframe?: (designId: string, page: string, viewport: "desktop" | "mobile", thumbnail?: boolean) => ReactNode;
  palettes: readonly string[];
  paletteChoices?: readonly PaletteChoice[];
  typographyOptions: readonly string[];
  fontChoices?: readonly { id: string; label: string }[];
  mediaChoices?: readonly { id: string; label: string }[];
  mediaLibraries?: readonly WebsiteBrandMediaLibrary[];
  mediaAssets?: readonly WebsiteBrandMediaAsset[];
  mediaLibraryId?: string;
  onMediaLibraryChange?: (id: string) => void;
  mediaState?: QueryViewState;
  onRetryMedia?: () => void;
  pageChoices?: readonly { id: string; label: string }[];
  siteStorySuggestion?: string;
  siteStoryConsent?: boolean;
  onApplySiteStory?: () => void;
  /** Records the site's Site Story reuse decision here; without it, consent is managed in Site Information. */
  onSiteStoryConsentChange?: (granted: boolean) => void;
  /** The consent command's state: pending while recording, an error when it failed. */
  siteStoryConsentState?: PageCommandState;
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
  /** Replaces the review step's revision list and synthetic lifecycle with the application's real command forms. */
  reviewStep?: ReactNode;
};

/** Keys of the other presentation, absent from this one. */
type Absent<T> = { [K in keyof T]?: never };

/** A site website's private preview: the application's grant form, the grant's commands and the preview read. */
export type WebsiteBrandPreview = {
  /** Creates a preview grant for a revision until a local expiration time. */
  form: WithRecordChoices<OperationFormState<{ revisionId: string; expiresAt: string }>, "revisionId">;
  /** A preview grant is held, so it can be refreshed and revoked. */
  granted: boolean;
  onRefresh: () => void;
  /** Called after the person confirms revoking the grant. */
  onRevoke: () => void;
  revocation: PageCommandState;
  /** The preview read through the grant. */
  state: QueryViewState;
  /** The application's rendering of the previewed website. */
  content?: ReactNode;
};

export type WebsitePublicationRow = { id: string; revision: string; state: string; published: string };

/** A draft website revision as typed. List fields hold one entry per line. */
export type WebsiteRevisionDraft = {
  templateVersionId: string;
  brandVersionId: string;
  identity: string;
  about: string;
  programs: string;
  audiences: string;
  /** The application's contributor selection, held by its own control in `controls`. */
  featuredProfileSelections: unknown;
  contact: string;
  actions: string;
};

/** A brand version as typed. Colors are six-digit hexadecimal values. */
export type WebsiteBrandVersionDraft = {
  name: string;
  primary: string;
  secondary: string;
  heading: string;
  body: string;
  parent: string;
};

type Confirmed = { confirmed: boolean };

/** One website's revisions, review, publication, distribution and history. */
export type WebsiteBrandWebsite = {
  /** The website's name. */
  name: string;
  /** Creates a draft revision from a legacy template; absent when no legacy templates are available. */
  revisionForm?: WithRecordChoices<OperationFormState<WebsiteRevisionDraft>, "brandVersionId"> & {
    templates: readonly { value: string; label: string }[];
  };
  /** The application's versioned draft authoring, compiled from the persisted launch brief. */
  versionedDraftForm?: ReactNode;
  /** Versioned templates exist, but this page was not opened from Launch Studio. */
  versionedDraftNeedsLaunch?: boolean;
  preview: WebsiteBrandPreview;
  approveForm?: WithRecordChoices<
    OperationFormState<{ revisionId: string; evidenceId: string } & Confirmed>,
    "revisionId"
  >;
  publishForm?: WithRecordChoices<OperationFormState<{ revisionId: string } & Confirmed>, "revisionId">;
  domainForm?: OperationFormState<{ hostname: string }>;
  /** Creates a website Go Link; `expiresAt` is a local `datetime-local` value or empty. */
  goLinkForm?: OperationFormState<{ code: string; destination: string; expiresAt: string }>;
  /** The Go Link this page created, to test its resolution. */
  createdGoLinkHref?: string;
  revokeGoLinkForm?: WithRecordChoices<OperationFormState<{ linkId: string } & Confirmed>, "linkId">;
  publications: QueryViewState;
  publicationItems: readonly WebsitePublicationRow[];
  /** Only the first page of publication records is shown. */
  publicationsIncomplete?: boolean;
  onRetryPublications?: () => void;
  withdrawForm?: OperationFormState<Confirmed>;
};

/**
 * The six-step authoring over the application's own persistence: the draft, the designs to choose from and saving.
 * Review & Finish hosts the workspace's real preview, approval, publication, domain and Go Link commands.
 */
export type WebsiteBrandStudioAuthoring = Pick<
  WebsiteBrandStudioProps,
  | "draft"
  | "onDraftChange"
  | "designs"
  | "renderWireframe"
  | "palettes"
  | "paletteChoices"
  | "typographyOptions"
  | "fontChoices"
  | "mediaChoices"
  | "mediaLibraries"
  | "mediaAssets"
  | "mediaLibraryId"
  | "onMediaLibraryChange"
  | "mediaState"
  | "onRetryMedia"
  | "pageChoices"
  | "siteStorySuggestion"
  | "siteStoryConsent"
  | "onApplySiteStory"
  | "onSiteStoryConsentChange"
  | "siteStoryConsentState"
  | "faculty"
  | "canSave"
  | "draftChanged"
  | "draftPreview"
  | "onSave"
  | "onReturn"
  | "footnote"
> & {
  /** The save command's state: pending while saving, an error when it failed. */
  save: PageCommandState;
};

/** Website and brand authoring over persisted, immutable revisions, with the application's command forms. */
export type WebsiteBrandWorkspace = {
  /** Present to author in the six-step studio rather than the reference-entry forms. */
  studio?: WebsiteBrandStudioAuthoring;
  links: {
    siteLaunchHref: string;
    /** The launch brief workspace. Absent when the page was not opened from Launch Studio. */
    launchHref?: string;
    templatesHref: string;
  };
  brandForm?: OperationFormState<WebsiteBrandVersionDraft>;
  /** The application's versioned brand authoring, shown when versioned templates exist. */
  versionedBrandForm?: ReactNode;
  createWebsiteForm?: OperationFormState<{ name: string }>;
  openWebsiteForm?: WithRecordChoices<OperationFormState<{ websiteId: string }>, "websiteId">;
  /** Present once a website has been created or opened. */
  website?: WebsiteBrandWebsite;
  templates: QueryViewState;
  templateCount: number;
  onRetryTemplates?: () => void;
  imageLibrary?: {
    libraries: readonly WebsiteBrandMediaLibrary[];
    assets: readonly WebsiteBrandMediaAsset[];
    libraryId: string;
    selectedId?: string;
    onLibraryChange: (id: string) => void;
    onSelect: (id: string) => void;
    state: QueryViewState;
    onRetry?: () => void;
  };
};

export type WebsiteBrandPageProps =
  | (WebsiteBrandStudioProps & { workspace?: never })
  | (PageFrameOptions &
      Absent<Omit<WebsiteBrandStudioProps, "frameId">> & {
        workspace: WebsiteBrandWorkspace;
        /** Present when the person came from Launch Studio; the header links back to it. */
        returnToLaunchHref?: string | undefined;
      });

function WebsitePreviewPanel({ preview }: { preview: WebsiteBrandPreview }) {
  const [confirming, setConfirming] = useState(false);
  const { revocation } = preview;
  const [settled, setSettled] = useState(revocation);
  if (settled !== revocation) {
    setSettled(revocation);
    if (revocation.kind === "accepted") setConfirming(false);
  }
  const busy = preview.state.kind === "loading" || revocation.kind === "pending";
  return (
    <Panel
      title="Private preview"
      description="Make a private link to one version. Anyone with the link can see it until it expires."
    >
      <Stack>
        <OperationCommandForm
          label="Create preview link"
          state={preview.form}
          fields={[
            { key: "revisionId", label: "Website version", kind: "record", required: true },
            { key: "expiresAt", label: "Preview expiration (local time)", kind: "datetime-local", required: true },
          ]}
          submitLabel="Create preview link"
        />
        {preview.granted ? (
          <Inline>
            <Button type="button" variant="outline" disabled={busy} onClick={preview.onRefresh}>
              Refresh private preview
            </Button>
            <Button type="button" variant="destructive" disabled={busy} onClick={() => setConfirming(true)}>
              Turn off link
            </Button>
          </Inline>
        ) : null}
        {revocation.kind === "accepted" ? <PageCommandNotice state={revocation} /> : null}
        <QueryState state={preview.state}>{preview.content}</QueryState>
      </Stack>
      <ActionDialog
        open={confirming}
        title="Turn off this preview link?"
        description="The link will stop working."
        confirmLabel="Turn off link"
        destructive
        pending={revocation.kind === "pending"}
        onConfirm={preview.onRevoke}
        onClose={() => setConfirming(false)}
      >
        {revocation.kind === "failed" ? <PageCommandNotice state={revocation} /> : null}
      </ActionDialog>
    </Panel>
  );
}

function WebsiteRevisionRegion({ website }: { website: WebsiteBrandWebsite }) {
  return (
    <>
      <Panel title="Website version">
        <Stack>
          <Typography>Editing website: {website.name}</Typography>
          {website.revisionForm ? (
            <OperationCommandForm
              label="Website version"
              state={website.revisionForm}
              fields={[
                {
                  key: "templateVersionId",
                  label: "Template",
                  kind: "select",
                  options: website.revisionForm.templates,
                  required: true,
                },
                { key: "brandVersionId", label: "Brand version", kind: "record", required: true },
                { key: "identity", label: "Site identity", required: true },
                { key: "about", label: "About", kind: "textarea", required: true },
                { key: "programs", label: "Programs (one per line)", kind: "textarea" },
                { key: "audiences", label: "Audiences (one per line)", kind: "textarea" },
                { key: "featuredProfileSelections", label: "Featured faculty and contributors" },
                { key: "contact", label: "Public contact", required: true },
                { key: "actions", label: "Local action paths (one per line)", kind: "textarea" },
              ]}
              submitLabel="Create draft"
            />
          ) : (
            <Typography>No legacy templates are available.</Typography>
          )}
        </Stack>
      </Panel>
      {website.versionedDraftForm ??
        (website.versionedDraftNeedsLaunch ? (
          <Notice tone="attention">Open this page from Launch Studio to start a draft from your launch brief.</Notice>
        ) : null)}
      <WebsiteLifecycleRegion website={website} />
    </>
  );
}

/** A website's preview, review, publication, distribution and history commands. */
function WebsiteLifecycleRegion({ website }: { website: WebsiteBrandWebsite }) {
  return (
    <>
      <WebsitePreviewPanel preview={website.preview} />
      <OperationFormPanel
        title="Review and approve"
        state={website.approveForm}
        fields={[
          { key: "revisionId", label: "Website version", kind: "record", required: true },
          { key: "evidenceId", label: "Review notes", kind: "record" },
          { key: "confirmed", label: "Confirm review and approval", kind: "checkbox" },
        ]}
        submitLabel="Approve version"
      />
      <OperationFormPanel
        title="Publish approved version"
        state={website.publishForm}
        fields={[
          { key: "revisionId", label: "Website version", kind: "record", required: true },
          { key: "confirmed", label: "Confirm public publication", kind: "checkbox" },
        ]}
        submitLabel="Publish website"
      />
      <OperationFormPanel
        title="Website domain"
        description="Ask for a web address. You will need to set it up with your domain provider before it works."
        state={website.domainForm}
        fields={[{ key: "hostname", label: "Hostname", required: true }]}
        submitLabel="Request domain"
      />
      <OperationFormPanel
        title="Create Go Link"
        description="Make a short link to a page on your website. It works while the page is published and the link has not expired."
        state={website.goLinkForm}
        fields={[
          { key: "code", label: "Link code", required: true },
          { key: "destination", label: "Local destination path", required: true },
          { key: "expiresAt", label: "Expiration (optional, local time)", kind: "datetime-local" },
        ]}
        submitLabel="Create Go Link"
      />
      {website.createdGoLinkHref ? (
        <Panel title="Open managed link">
          <Stack>
            <Link href={website.createdGoLinkHref}>Test managed link</Link>
            <Typography>Open the link to see what visitors see.</Typography>
          </Stack>
        </Panel>
      ) : null}
      <OperationFormPanel
        title="Revoke Go Link"
        state={website.revokeGoLinkForm}
        fields={[
          { key: "linkId", label: "Go Link", kind: "record", required: true },
          { key: "confirmed", label: "Confirm revocation", kind: "checkbox" },
        ]}
        submitLabel="Revoke Go Link"
        destructive
      />
      <Panel title="Publication history">
        <QueryState
          state={website.publications}
          onRetry={website.onRetryPublications}
          empty={<EmptyState title="No publications" kind="records" />}
        >
          <Stack>
            <RecordList label="Publication history">
              {website.publicationItems.map((item) => (
                <RecordRow
                  key={item.id}
                  title={"Revision " + item.revision}
                  detail={item.published}
                  status={item.state}
                />
              ))}
            </RecordList>
            {website.publicationsIncomplete ? <Typography>Showing the first 50 publication records.</Typography> : null}
          </Stack>
        </QueryState>
      </Panel>
      <OperationFormPanel
        title="Withdraw publication"
        state={website.withdrawForm}
        fields={[{ key: "confirmed", label: "Confirm withdrawal from public access", kind: "checkbox" }]}
        submitLabel="Withdraw website"
        destructive
      />
    </>
  );
}

function WebsiteBrandWorkspacePage({
  workspace,
  frameId,
  returnToLaunchHref,
}: PageFrameOptions & { workspace: WebsiteBrandWorkspace; returnToLaunchHref?: string | undefined }) {
  const { links, studio } = workspace;
  if (studio) {
    const { save } = studio;
    return (
      <WebsiteBrandStudio
        draft={studio.draft}
        onDraftChange={studio.onDraftChange}
        designs={studio.designs}
        renderWireframe={studio.renderWireframe}
        palettes={studio.palettes}
        paletteChoices={studio.paletteChoices}
        typographyOptions={studio.typographyOptions}
        fontChoices={studio.fontChoices}
        mediaChoices={studio.mediaChoices}
        mediaLibraries={studio.mediaLibraries}
        mediaAssets={studio.mediaAssets}
        mediaLibraryId={studio.mediaLibraryId}
        onMediaLibraryChange={studio.onMediaLibraryChange}
        mediaState={studio.mediaState}
        onRetryMedia={studio.onRetryMedia}
        pageChoices={studio.pageChoices}
        siteStorySuggestion={studio.siteStorySuggestion}
        siteStoryConsent={studio.siteStoryConsent}
        onApplySiteStory={studio.onApplySiteStory}
        onSiteStoryConsentChange={studio.onSiteStoryConsentChange}
        siteStoryConsentState={studio.siteStoryConsentState}
        faculty={studio.faculty}
        canSave={studio.canSave}
        draftChanged={studio.draftChanged}
        draftPreview={studio.draftPreview}
        onSave={studio.onSave}
        onReturn={studio.onReturn}
        footnote={studio.footnote}
        frameId={frameId}
        revisions={[]}
        onSelectedIdChange={() => undefined}
        approved={false}
        publishedId={null}
        onApprove={() => undefined}
        onPublish={() => undefined}
        onWithdraw={() => undefined}
        reviewStep={
          <Stack gap="relaxed">
            <Panel title="Review & Finish" description="Save a version, then preview, review and publish it.">
              <Stack>
                <StatusBadge tone={studio.canSave ? "attention" : "neutral"}>
                  {studio.canSave
                    ? "Unsaved website changes"
                    : studio.draftChanged
                      ? "Complete required website fields"
                      : "All changes saved"}
                </StatusBadge>
                <Button disabled={!studio.canSave || save.kind === "pending"} onClick={studio.onSave}>
                  Save version
                </Button>
                <PageCommandNotice state={save} />
              </Stack>
            </Panel>
            {studio.draftChanged && studio.draftPreview ? (
              <Panel
                title="Unsaved draft"
                description="How the website will look once saved. Saving does not publish it."
              >
                {studio.draftPreview}
              </Panel>
            ) : null}
            {workspace.website ? (
              <WebsiteLifecycleRegion website={workspace.website} />
            ) : (
              <Typography as="p" tone="muted">
                Save a version to create the website. Then you can preview, review and publish it.
              </Typography>
            )}
          </Stack>
        }
      />
    );
  }
  const imageLibrary = workspace.imageLibrary;
  const activeLibraryId =
    imageLibrary && imageLibrary.libraries.some((item) => item.id === imageLibrary.libraryId)
      ? imageLibrary.libraryId
      : (imageLibrary?.libraries[0]?.id ?? "");
  const activeLibrary = imageLibrary?.libraries.find((item) => item.id === activeLibraryId);
  const imageAssets = imageLibrary?.assets.filter((item) => item.libraryId === activeLibraryId) ?? [];
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Website & Brand"
        subtitle="Design, review and publish your website."
        breadcrumbs={returnToLaunchHref ? <Link href={returnToLaunchHref}>Return to Launch Studio</Link> : undefined}
      />
      <Stack gap="relaxed">
        <nav aria-label="Website navigation">
          <Inline>
            <Link href={links.siteLaunchHref}>Site launch</Link>
            {links.launchHref ? (
              <Link href={links.launchHref}>Launch brief workspace</Link>
            ) : (
              <Notice tone="attention">Open this page from Launch Studio to fill it in from your launch brief.</Notice>
            )}
            <Link href={links.templatesHref}>Website templates</Link>
          </Inline>
        </nav>
        <OperationFormPanel
          title="Brand identity"
          state={workspace.brandForm}
          fields={[
            { key: "name", label: "Brand name", required: true },
            { key: "primary", label: "Primary color (hex)", required: true },
            { key: "secondary", label: "Secondary color (hex)", required: true },
            { key: "heading", label: "Heading font", required: true },
            { key: "body", label: "Body font", required: true },
            { key: "parent", label: "Based on brand version", kind: "record" },
          ]}
          submitLabel="Publish brand version"
        />
        {workspace.versionedBrandForm}
        {imageLibrary ? (
          <Panel title="Image library" description="Browse approved shared and organization image collections.">
            <Stack>
              <Field label="Image library">
                <Select value={activeLibraryId} onChange={(event) => imageLibrary.onLibraryChange(event.target.value)}>
                  {imageLibrary.libraries.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </Select>
              </Field>
              {activeLibrary?.description ? (
                <Typography as="p" tone="muted">
                  {activeLibrary.description}
                </Typography>
              ) : null}
              <QueryState state={imageLibrary.state} onRetry={imageLibrary.onRetry}>
                <ImageGallery
                  label={activeLibrary?.name ?? "Image library"}
                  items={imageAssets}
                  selectedId={imageLibrary.selectedId}
                  onSelect={imageLibrary.onSelect}
                />
              </QueryState>
            </Stack>
          </Panel>
        ) : null}
        <OperationFormPanel
          title="Create website"
          state={workspace.createWebsiteForm}
          fields={[{ key: "name", label: "Website name", required: true }]}
          submitLabel="Create website"
        />
        <OperationFormPanel
          title="Open existing website"
          description="Choose a website you manage."
          state={workspace.openWebsiteForm}
          fields={[{ key: "websiteId", label: "Website", kind: "record", required: true }]}
          submitLabel="Open website"
        />
        {workspace.website ? <WebsiteRevisionRegion website={workspace.website} /> : null}
        <QueryState
          state={workspace.templates}
          onRetry={workspace.onRetryTemplates}
          empty={<EmptyState title="No available templates" kind="records" />}
        >
          <Typography>{workspace.templateCount} templates available.</Typography>
        </QueryState>
      </Stack>
    </PageFrame>
  );
}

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
  ImageGallery,
  QueryState,
};

const loadVisualIdentity = () =>
  import("./website-brand-secondary-steps").then((module) => ({ default: module.VisualIdentityStep }));
const loadWebsiteContent = () =>
  import("./website-brand-secondary-steps").then((module) => ({ default: module.WebsiteContentStep }));
const loadWebsiteReview = () =>
  import("./website-brand-secondary-steps").then((module) => ({ default: module.WebsiteReviewStep }));

/**
 * Website and brand. With `workspace`, authoring over persisted revisions with the application's command
 * forms; otherwise the guided website editor. Not a public site renderer or publication service.
 */
export function WebsiteBrandPage(props: WebsiteBrandPageProps) {
  if (props.workspace)
    return (
      <WebsiteBrandWorkspacePage
        workspace={props.workspace}
        frameId={props.frameId}
        returnToLaunchHref={props.returnToLaunchHref}
      />
    );
  return <WebsiteBrandStudio {...props} />;
}

/** Controlled website editing presentation, not a public site renderer or publication service. */
function WebsiteBrandStudio({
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
  mediaLibraries,
  mediaAssets,
  mediaLibraryId,
  onMediaLibraryChange,
  mediaState,
  onRetryMedia,
  pageChoices,
  siteStorySuggestion,
  siteStoryConsent,
  onApplySiteStory,
  onSiteStoryConsentChange,
  siteStoryConsentState,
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
  reviewStep,
  frameId,
}: WebsiteBrandStudioProps) {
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
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Website & Brand"
        subtitle="Edit your website, review it, then publish it."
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
              description="Compare how each design arranges your pages before choosing colors, fonts or content."
            >
              {templates && templates.length > 0 && (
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
              )}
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
                <PageSection title={selectedDesign?.name ?? "Choose a layout"} gap="relaxed">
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
                    <SegmentedControl
                      label="Wireframe viewport"
                      options={[
                        { value: "desktop", label: "Desktop" },
                        { value: "mobile", label: "Mobile" },
                      ]}
                      value={viewport}
                      onValueChange={(value) => {
                        if (value === "desktop" || value === "mobile") setViewport(value);
                      }}
                    />
                  </Grid>
                  {renderWireframe?.(draft.designId, wireframePage, viewport) ?? selectedDesign?.media}
                  <Typography as="p" tone="muted" variant="caption">
                    Structure only. Brand colors, copy and imagery are applied separately.
                  </Typography>
                </PageSection>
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
              mediaLibraries,
              mediaAssets,
              mediaLibraryId,
              onMediaLibraryChange,
              mediaState,
              onRetryMedia,
              draftPreview,
            }}
          />
        )}
        {step === 3 && (
          <Panel
            title="Content Consent"
            description={
              onSiteStoryConsentChange
                ? "Reuse Site Story only when permission has been recorded."
                : "Reuse Site Story only when permission has been recorded in Site Information."
            }
          >
            <Stack>
              <StatusBadge tone={siteStoryConsent ? "success" : "neutral"}>
                {siteStoryConsent
                  ? "Site Story is shared with your website"
                  : "Site Story is not shared with your website"}
              </StatusBadge>
              {onSiteStoryConsentChange && (
                <Stack>
                  <SelectionCard
                    kind="checkbox"
                    title="Allow website copy suggestions from this Site Story"
                    detail="Optional. Suggestions stay private until you use and publish them. You can turn this off at any time; anything already published stays."
                    checked={siteStoryConsent === true}
                    disabled={siteStoryConsentState?.kind === "pending"}
                    onChange={onSiteStoryConsentChange}
                  />
                  {siteStoryConsentState && <PageCommandNotice state={siteStoryConsentState} />}
                </Stack>
              )}
              {siteStorySuggestion && onApplySiteStory && (
                <Stack>
                  <Typography as="p">{siteStorySuggestion}</Typography>
                  <Button variant="outline" disabled={!!draft.communityStory?.trim()} onClick={onApplySiteStory}>
                    Use Site Story suggestion
                  </Button>
                </Stack>
              )}
              <Typography as="p" tone="muted">
                {onSiteStoryConsentChange
                  ? "You can always write your own content. Saved versions do not change."
                  : "You can always write your own content. Change this choice in Site Information. Saved versions do not change."}
              </Typography>
              {onReturn && !onSiteStoryConsentChange && (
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
        {step === 5 && reviewStep}
        {step === 5 && !reviewStep && (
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
              ? "Approve this version"
              : confirm === "withdraw"
                ? "Withdraw website publication"
                : "Publish this version"
        }
        description={
          confirm === "leave"
            ? "You will lose unsaved changes. Saved versions are kept."
            : "This changes only the website. Registration is not affected."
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
