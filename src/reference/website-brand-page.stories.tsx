import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Typography, WebsiteBrandPage, type PageCommandState, type QueryViewState } from "../index";
import { WebsiteBrandExample } from "./fixtures/website-brand-example";
import { useExampleOperationForm } from "./fixtures/operation-form-example";
import {
  initialWebsite,
  initialWebsiteDraft,
  palettes,
  typography,
  validWebsiteDraft,
  websitePages,
} from "./fixtures/site-launch-state";
import { siteDesigns, sitePaletteChoices, websiteFonts } from "./fixtures/website-template-catalog";

const meta = {
  title: "07 Product pages/Administration/Website and brand",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function WebsiteExample() {
  const [state, setState] = useState(initialWebsite);
  return (
    <WebsiteBrandExample
      state={state}
      update={setState}
      siteName="Community Learning Center"
      faculty="Jordan Williams"
    />
  );
}

export const WebsiteAndBrand: Story = {
  render: () => <WebsiteExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const choices = within(canvas.getByRole("region", { name: "Website wireframe choices" }));
    const preview = within(canvas.getByRole("region", { name: "Selected full-size grayscale wireframe" }));
    await expect(choices.getAllByRole("radio")).toHaveLength(7);
    await userEvent.click(choices.getByRole("radio", { name: "Modern Learning" }));
    await expect(preview.getByRole("img", { name: "modern home desktop structural wireframe" })).toBeVisible();
    await userEvent.selectOptions(preview.getByRole("combobox", { name: "Preview page structure" }), "about");
    const mobile = preview.getByRole("radio", { name: /^Mobile$/ });
    await userEvent.click(mobile);
    await expect(mobile).toBeChecked();
    await expect(preview.getByRole("img", { name: "modern about mobile structural wireframe" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /^Review & Finish/ }));
    await userEvent.click(await canvas.findByRole("button", { name: "Save version" }));
    await expect(canvas.getByRole("button", { name: "Publish approved version" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Approve version" }));
    await userEvent.click(within(canvas.getByRole("dialog")).getByRole("button", { name: "Confirm" }));
    await userEvent.click(canvas.getByRole("button", { name: "Publish approved version" }));
    await userEvent.click(within(canvas.getByRole("dialog")).getByRole("button", { name: "Confirm" }));
    await expect(canvas.getByText("Published", { exact: true, selector: "dd" })).toBeVisible();
  },
};

export const WireframeStudio: Story = {
  render: () => <WebsiteExample />,
};

export const ImageLibraryStudio: Story = {
  render: () => <WebsiteWorkspaceExample studio />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /^Visual Identity/ }));
    await userEvent.selectOptions(
      await canvas.findByRole("combobox", { name: "Image library" }),
      "institution-uploaded",
    );
    await userEvent.click(canvas.getByRole("radio", { name: "Learning garden" }));
    await expect(
      await canvas.findByRole("textbox", { name: /^Describe the illustration for people who cannot see it/ }),
    ).toHaveValue("Learners working in a community garden");
  },
};

const revisions = [
  { value: "revision-2", label: "Version 2", description: "Draft" },
  { value: "revision-1", label: "Version 1", description: "Published" },
];

function WebsiteWorkspaceExample({
  launchHref = "#launch",
  studio = false,
}: {
  launchHref?: string;
  studio?: boolean;
}) {
  const [websiteOpen, setWebsiteOpen] = useState(false);
  const [draft, setDraft] = useState(() => initialWebsiteDraft());
  const [saved, setSaved] = useState(draft);
  const [save, setSave] = useState<PageCommandState>({ kind: "idle" });
  const [storyConsent, setStoryConsent] = useState(false);
  const [storyConsentState, setStoryConsentState] = useState<PageCommandState>({ kind: "idle" });
  const changed = JSON.stringify(draft) !== JSON.stringify(saved);
  const [granted, setGranted] = useState(false);
  const [preview, setPreview] = useState<QueryViewState>({ kind: "ready" });
  const [revocation, setRevocation] = useState<PageCommandState>({ kind: "idle" });
  const [mediaLibraryId, setMediaLibraryId] = useState("community-learning");
  const [selectedMediaId, setSelectedMediaId] = useState<string | undefined>();
  const mediaLibraries = [
    {
      id: "community-learning",
      name: "Community learning",
      description: "Fictional editorial images approved for reference review.",
    },
    {
      id: "institution-uploaded",
      name: "Institution uploads",
      description: "Images owned and approved by this fictional institution.",
    },
  ] as const;
  const mediaAssets = [
    {
      id: "community-classroom",
      libraryId: "community-learning",
      name: "Community classroom",
      alt: "Adult learners collaborating at a table",
      src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='%23d7e8df'/%3E%3Ccircle cx='320' cy='175' r='80' fill='%233b6b57'/%3E%3Ctext x='320' y='185' text-anchor='middle' fill='white' font-size='28'%3EClassroom%3C/text%3E%3C/svg%3E",
      width: 640,
      height: 360,
    },
    {
      id: "institution-garden",
      libraryId: "institution-uploaded",
      name: "Learning garden",
      alt: "Learners working in a community garden",
      src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='%23dce9c8'/%3E%3Ccircle cx='170' cy='230' r='70' fill='%23668f4e'/%3E%3Ccircle cx='380' cy='190' r='90' fill='%234c783e'/%3E%3C/svg%3E",
      width: 640,
      height: 360,
    },
  ] as const;
  const brandForm = useExampleOperationForm(
    { name: "", primary: "", secondary: "", heading: "system-ui", body: "system-ui", parent: "" },
    { required: ["name", "primary", "secondary", "heading", "body"], accepted: "Brand version published." },
  );
  const createWebsiteForm = useExampleOperationForm(
    { name: "" },
    { required: ["name"], accepted: "Website created.", onSubmit: () => void setWebsiteOpen(true) },
  );
  const openWebsiteForm = useExampleOperationForm({ websiteId: "" }, { required: ["websiteId"] });
  const revisionForm = useExampleOperationForm(
    {
      templateVersionId: "",
      brandVersionId: "",
      identity: "",
      about: "",
      programs: "",
      audiences: "",
      featuredProfileSelections: [] as unknown,
      contact: "",
      actions: "",
    },
    { required: ["templateVersionId", "brandVersionId", "identity", "about", "contact"], accepted: "Draft created." },
  );
  const previewForm = useExampleOperationForm(
    { revisionId: "revision-2", expiresAt: "" },
    {
      required: ["revisionId", "expiresAt"],
      accepted: "Preview link created.",
      onSubmit: () => {
        setGranted(true);
        setRevocation({ kind: "idle" });
      },
    },
  );
  const approveForm = useExampleOperationForm(
    { revisionId: "revision-2", evidenceId: "", confirmed: false },
    { required: ["revisionId", "confirmed"], accepted: "Revision approved." },
  );
  const publishForm = useExampleOperationForm(
    { revisionId: "revision-2", confirmed: false },
    { required: ["revisionId", "confirmed"], accepted: "Website published." },
  );
  const domainForm = useExampleOperationForm({ hostname: "" }, { required: ["hostname"] });
  const goLinkForm = useExampleOperationForm(
    { code: "", destination: "", expiresAt: "" },
    { required: ["code", "destination"] },
  );
  const revokeGoLinkForm = useExampleOperationForm(
    { linkId: "", confirmed: false },
    { required: ["linkId", "confirmed"] },
  );
  const withdrawForm = useExampleOperationForm({ confirmed: false }, { required: ["confirmed"] });
  return (
    <WebsiteBrandPage
      workspace={{
        ...(studio
          ? {
              studio: {
                draft,
                onDraftChange: setDraft,
                designs: siteDesigns.map(({ id, name, description }) => ({ id, name, description })),
                palettes,
                paletteChoices: sitePaletteChoices,
                typographyOptions: typography,
                fontChoices: websiteFonts,
                mediaLibraries,
                mediaAssets: [
                  mediaAssets[0],
                  {
                    id: "community-outdoors",
                    libraryId: "community-learning",
                    name: "Community outdoors",
                    alt: "Learners speaking outside a community building",
                    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='%23e5ddcb'/%3E%3Cpath d='M0 280L180 120l130 100 120-80 210 140Z' fill='%23877a5d'/%3E%3C/svg%3E",
                    width: 640,
                    height: 360,
                  },
                  mediaAssets[1],
                ],
                mediaLibraryId,
                onMediaLibraryChange: setMediaLibraryId,
                mediaState: { kind: "ready" },
                pageChoices: websitePages,
                faculty: "Jordan Williams",
                canSave: changed && validWebsiteDraft(draft),
                draftChanged: changed,
                draftPreview: <Typography as="p">Rendered draft of {draft.identity}</Typography>,
                siteStoryConsent: storyConsent,
                onSiteStoryConsentChange: (granted: boolean) => {
                  setStoryConsent(granted);
                  setStoryConsentState({
                    kind: "accepted",
                    detail: granted ? "Site Story reuse recorded." : "Site Story reuse revoked.",
                  });
                },
                siteStoryConsentState: storyConsentState,
                onSave: () => {
                  setSaved(draft);
                  setWebsiteOpen(true);
                  setSave({ kind: "accepted", detail: "Version 1 saved." });
                },
                save,
              },
            }
          : {}),
        ...(!studio
          ? {
              imageLibrary: {
                libraries: mediaLibraries,
                assets: mediaAssets,
                libraryId: mediaLibraryId,
                selectedId: selectedMediaId,
                onLibraryChange: (id: string) => {
                  setMediaLibraryId(id);
                  setSelectedMediaId(undefined);
                },
                onSelect: setSelectedMediaId,
                state: { kind: "ready" as const },
              },
            }
          : {}),
        links: { siteLaunchHref: "#site-launch", launchHref, templatesHref: "#website-templates" },
        brandForm,
        createWebsiteForm,
        openWebsiteForm: {
          ...openWebsiteForm,
          choices: { websiteId: [{ value: "website-center", label: "Community Learning Center" }] },
        },
        website: websiteOpen
          ? {
              name: "Community Learning Center",
              revisionForm: {
                ...revisionForm,
                choices: {
                  brandVersionId: [{ value: "brand-1", label: "Community Learning Center", description: "Version 1" }],
                },
                templates: [{ value: "template-community", label: "Community center" }],
              },
              preview: {
                form: { ...previewForm, choices: { revisionId: revisions } },
                granted,
                onRefresh: () => setPreview({ kind: "ready" }),
                onRevoke: () => {
                  setGranted(false);
                  setPreview({ kind: "ready" });
                  setRevocation({ kind: "accepted", detail: "Preview link turned off." });
                },
                revocation,
                state: preview,
                content: granted ? <Typography>Community Learning Center · Revision 2 preview</Typography> : undefined,
              },
              approveForm: { ...approveForm, choices: { revisionId: revisions } },
              publishForm: { ...publishForm, choices: { revisionId: revisions } },
              domainForm,
              goLinkForm,
              revokeGoLinkForm: {
                ...revokeGoLinkForm,
                choices: { linkId: [{ value: "go-visit", label: "visit", description: "Home page" }] },
              },
              publications: { kind: "ready" },
              publicationItems: [
                { id: "publication-1", revision: "1", state: "Published", published: "Dec 1, 2026 · 9:00 AM" },
              ],
              withdrawForm,
            }
          : undefined,
        templates: { kind: "ready" },
        templateCount: 1,
      }}
    />
  );
}

/** Website and brand authoring over persisted revisions, with every command form and the private preview. */
export const RevisionWorkspace: Story = {
  render: () => <WebsiteWorkspaceExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Website & Brand" })).toBeVisible();
    await expect(canvas.getByText("1 templates available.")).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Image library" }), "institution-uploaded");
    await userEvent.click(canvas.getByRole("radio", { name: "Learning garden" }));
    await expect(canvas.getByRole("figure", { name: "Learning garden" })).toBeVisible();
    await userEvent.type(canvas.getByLabelText(/^Website name/), "Community Learning Center");
    await userEvent.click(canvas.getByRole("button", { name: "Create website" }));
    await expect(canvas.getByText("Editing website: Community Learning Center")).toBeVisible();
    await userEvent.type(canvas.getByLabelText(/^Preview expiration/), "2027-01-04T09:00");
    await userEvent.click(canvas.getByRole("button", { name: "Create preview link" }));
    await expect(canvas.getByText("Community Learning Center · Revision 2 preview")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Turn off link" }));
    const dialog = within(canvasElement.ownerDocument.body).getByRole("dialog", {
      name: "Turn off this preview link?",
    });
    await userEvent.click(within(dialog).getByRole("button", { name: "Turn off link" }));
    await expect(canvas.getByText("Preview link turned off.")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Refresh private preview" })).toBeNull();
  },
};

/** Opened without a launch: drafts cannot compile from the persisted brief. */
export const RevisionWorkspaceWithoutLaunch: Story = {
  render: () => <WebsiteWorkspaceExample launchHref="" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Open this page from Launch Studio/)).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "Launch brief workspace" })).toBeNull();
  },
};

/** The six-step studio over persisted revisions: Review & Finish holds the real preview, review and publication forms. */
export const StudioWorkspace: Story = {
  render: () => <WebsiteWorkspaceExample studio />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Website & Brand" })).toBeVisible();
    await expect(canvas.queryByLabelText("Website template")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: /Content Consent/ }));
    await expect(canvas.getByText("Site Story is not shared with your website")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("checkbox", { name: /Allow website copy suggestions from this Site Story/ }),
    );
    await expect(canvas.getByText("Site Story is shared with your website")).toBeVisible();
    await expect(canvas.getByText("Site Story reuse recorded.")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /Return to Launch Studio/ })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: /Choose Wireframe/ }));
    await userEvent.click(canvas.getByRole("radio", { name: new RegExp(siteDesigns[0]!.name) }));
    await userEvent.click(canvas.getByRole("button", { name: /Review & Finish/ }));
    await expect(canvas.getByText(/Save a version to create the website/)).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Unsaved draft" })).toBeVisible();
    await expect(canvas.getByText(/^Rendered draft of /)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Save version" }));
    await expect(canvas.getByText("Version 1 saved.")).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: "Unsaved draft" })).toBeNull();
    await expect(canvas.getByRole("button", { name: "Approve version" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Create preview link" })).toBeVisible();
  },
};
