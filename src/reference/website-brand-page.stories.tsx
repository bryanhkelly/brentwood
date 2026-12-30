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
