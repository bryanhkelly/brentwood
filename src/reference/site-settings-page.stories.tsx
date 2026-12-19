import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Panel,
  SiteSettingsPage,
  Typography,
  type PageCommandState,
  type SiteLearningSpace,
  type SiteLearningSpaceDraft,
  type SiteProfileDraft,
  type SiteRouteIdentityDraft,
  type SiteSetupDetailsDraft,
} from "../index";

const meta = {
  title: "07 Product pages/Administration/Site settings",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const initialSpaces: SiteLearningSpace[] = [
  { id: "s1", name: "Room 204", kind: "classroom", capacity: "28", status: "active" },
  { id: "s2", name: "Maker lab", kind: "lab", capacity: "16", status: "active" },
  { id: "s3", name: "Online studio", kind: "virtual", capacity: "Not specified", status: "active" },
];

const kinds = [
  { value: "classroom", label: "Classroom" },
  { value: "hall", label: "Hall" },
  { value: "lab", label: "Lab" },
  { value: "office", label: "Office" },
  { value: "outdoor", label: "Outdoor" },
  { value: "virtual", label: "Virtual" },
  { value: "other", label: "Other" },
];

const slug = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const slugMessage = "Use lowercase letters, numbers and single hyphens.";

const savedAddress = {
  line1: "120 River Street",
  line2: "",
  locality: "Springfield",
  region: "IL",
  postalCode: "62701",
  country: "US",
};

const setupItems = [
  {
    id: "website",
    title: "Website and brand",
    description: "The site's look and public pages.",
    summary: "Draft",
    action: { label: "Edit website and brand", href: "#website" },
  },
  {
    id: "team",
    title: "Your team",
    description: "Teachers, administrators, families and learners.",
    summary: "3 invitations sent, 1 accepted",
    action: { label: "Invite people", href: "#people" },
  },
  {
    id: "programs",
    title: "Programs and classes",
    description: "The programs, courses and classes the site offers.",
    action: { label: "Edit programs", href: "#programs" },
  },
  {
    id: "answers",
    title: "Launch answers",
    description: "Delivery, network, outreach, enrollment and the other launch sections.",
    action: { label: "Edit launch answers", href: "#launch" },
  },
] as const;

function Example({
  organizationAdministrator,
  closed = false,
}: {
  organizationAdministrator: boolean;
  closed?: boolean;
}) {
  const [name, setName] = useState("Riverside Learning Center");
  const [address, setAddress] = useState(savedAddress);
  const [profileDraft, setProfileDraft] = useState<SiteProfileDraft>({
    name,
    timezone: "America/Chicago",
  });
  const [detailsDraft, setDetailsDraft] = useState<SiteSetupDetailsDraft>({
    kind: "physical",
    address: savedAddress,
    description: "An after-school and weekend learning center by the river.",
    communityServed: "Families in Springfield",
    contactEmail: "hello@riverside.example",
    contactPhone: "",
    websiteUrl: "",
  });
  const [detailsCommand, setDetailsCommand] = useState<PageCommandState>({ kind: "idle" });
  const [profileCommand, setProfileCommand] = useState<PageCommandState>({ kind: "idle" });
  const [routeDraft, setRouteDraft] = useState<SiteRouteIdentityDraft>({ organizationSlug: "northwind", siteSlug: "" });
  const [routeCommand, setRouteCommand] = useState<PageCommandState>({ kind: "idle" });
  const [siteRoute, setSiteRoute] = useState("Unclaimed");
  const [confirmed, setConfirmed] = useState(false);
  const [lifecycleCommand, setLifecycleCommand] = useState<PageCommandState>({ kind: "idle" });
  const [spaces, setSpaces] = useState(initialSpaces);
  const [spaceDraft, setSpaceDraft] = useState<SiteLearningSpaceDraft>({ name: "", kind: "", capacity: "" });
  const [spaceCommand, setSpaceCommand] = useState<PageCommandState>({ kind: "idle" });
  const [created, setCreated] = useState<SiteLearningSpace>();
  const capacity = spaceDraft.capacity.trim();
  return (
    <SiteSettingsPage
      organizationSettingsHref="#organization-settings"
      site={{ kind: "ready" }}
      details={{ name, kind: "learning_center", timezone: profileDraft.timezone, status: closed ? "closed" : "active" }}
      canManageSite
      canManageOrganization={organizationAdministrator}
      profile={{ kind: "ready" }}
      profileFacts={{
        organization: "Northwind Learning Cooperative",
        organizationRoute: "northwind",
        siteRoute,
        address: [address.line1, address.line2, address.locality, address.region, address.postalCode]
          .filter(Boolean)
          .join(", "),
      }}
      profileForm={
        closed
          ? undefined
          : {
              draft: profileDraft,
              onDraftChange: (draft) => {
                setProfileDraft(draft);
                setProfileCommand({ kind: "idle" });
              },
              errors: {
                ...(profileDraft.name.trim() ? {} : { name: "Enter a site display name." }),
                ...(profileDraft.timezone.trim() ? {} : { timezone: "Enter an IANA time zone." }),
              },
              dirty: profileDraft.name !== name,
              command: profileCommand,
              onSubmit: () => {
                setName(profileDraft.name.trim());
                setProfileCommand({ kind: "accepted", detail: "Site profile saved." });
              },
            }
      }
      profileLockedStatus="closed"
      setupDetailsForm={
        closed
          ? undefined
          : {
              draft: detailsDraft,
              onDraftChange: (draft) => {
                setDetailsDraft(draft);
                setDetailsCommand({ kind: "idle" });
              },
              errors:
                detailsDraft.kind === "physical" && !detailsDraft.address.line1.trim()
                  ? { address: "Enter the first address line." }
                  : {},
              dirty: JSON.stringify(detailsDraft.address) !== JSON.stringify(address),
              command: detailsCommand,
              onSubmit: () => {
                setAddress(detailsDraft.address);
                setDetailsCommand({ kind: "accepted", detail: "Site details saved." });
              },
            }
      }
      websiteHref="#website"
      routeIdentityForm={
        organizationAdministrator && siteRoute === "Unclaimed" && !closed
          ? {
              draft: routeDraft,
              onDraftChange: (draft) => {
                setRouteDraft(draft);
                setRouteCommand({ kind: "idle" });
              },
              errors: {
                ...(slug.test(routeDraft.organizationSlug.trim()) ? {} : { organizationSlug: slugMessage }),
                ...(slug.test(routeDraft.siteSlug.trim()) ? {} : { siteSlug: slugMessage }),
              },
              command: routeCommand,
              onSubmit: () => {
                setSiteRoute(routeDraft.siteSlug.trim());
                setRouteCommand({ kind: "accepted", detail: "Changes saved." });
              },
            }
          : undefined
      }
      lifecycle={
        organizationAdministrator
          ? {
              closed,
              form: {
                draft: { confirmed },
                onDraftChange: (draft) => {
                  setConfirmed(draft.confirmed);
                  setLifecycleCommand({ kind: "idle" });
                },
                errors: confirmed ? {} : { confirmed: "Confirm before applying." },
                command: lifecycleCommand,
                onSubmit: () =>
                  setLifecycleCommand({
                    kind: "failed",
                    detail: "Changes were not saved. Two staff members are still active at this site.",
                  }),
              },
            }
          : undefined
      }
      spaces={{ kind: "ready" }}
      spaceItems={spaces}
      deviceAdministration={
        <Panel title="Classroom devices">
          <Typography as="p">Device registration is provided by the application.</Typography>
        </Panel>
      }
      spaceForm={
        organizationAdministrator && !closed
          ? {
              kinds,
              created,
              draft: spaceDraft,
              onDraftChange: (draft) => {
                setSpaceDraft(draft);
                setSpaceCommand({ kind: "idle" });
              },
              errors: {
                ...(spaceDraft.name.trim() ? {} : { name: "Enter a space name." }),
                ...(spaceDraft.kind ? {} : { kind: "Select a space type." }),
                ...(capacity === "" || /^\d+$/.test(capacity)
                  ? {}
                  : { capacity: "Enter a whole number from 0 to 100000." }),
              },
              command: spaceCommand,
              onSubmit: () => {
                const space: SiteLearningSpace = {
                  id: "s" + (spaces.length + 1),
                  name: spaceDraft.name.trim(),
                  kind: spaceDraft.kind,
                  capacity: capacity || "Not specified",
                  status: "active",
                };
                setSpaces([...spaces, space]);
                setCreated(space);
                setSpaceDraft({ name: "", kind: "", capacity: "" });
                setSpaceCommand({ kind: "accepted", detail: "Space created." });
              },
            }
          : undefined
      }
      setupItems={setupItems}
      launchStudioHref="#launch"
      peopleHref="#people"
      organizationHref="#organization"
    />
  );
}

export const OrganizationAdministrator: Story = {
  render: () => <Example organizationAdministrator />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = canvas.getByRole("textbox", { name: /Site display name/ });
    await userEvent.clear(name);
    await userEvent.type(name, "Riverside Campus");
    await userEvent.click(canvas.getByRole("button", { name: "Save site profile" }));
    await expect(canvas.getByText("Site profile saved.")).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Site settings" })).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Create space" }));
    await expect(canvas.getAllByText("Enter a space name.").length).toBeGreaterThan(0);
    await userEvent.type(canvas.getByRole("textbox", { name: /Space name/ }), "Garden classroom");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Space type/ }), "outdoor");
    await userEvent.click(canvas.getByRole("button", { name: "Create space" }));
    await expect(canvas.getByText("Space created.")).toBeVisible();
    await expect(canvas.getAllByText("Garden classroom").length).toBeGreaterThan(1);
  },
};

export const SiteLeader: Story = {
  render: () => <Example organizationAdministrator={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Close site" })).not.toBeInTheDocument();
    await expect(
      canvas.getByText(/Organization-level route identity, facilities, lifecycle and staff commands/),
    ).toBeVisible();
  },
};

export const ClosedSite: Story = {
  render: () => <Example organizationAdministrator closed />,
};

export const Unauthorized: Story = {
  render: () => (
    <SiteSettingsPage
      organizationSettingsHref="#organization-settings"
      site={{ kind: "ready" }}
      details={{
        name: "Riverside Learning Center",
        kind: "learning_center",
        timezone: "America/Chicago",
        status: "active",
      }}
      canManageSite={false}
      canManageOrganization={false}
      profile={{ kind: "ready" }}
      spaces={{ kind: "ready" }}
      spaceItems={[]}
      launchStudioHref="#launch"
      peopleHref="#people"
      organizationHref="#organization"
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText("Your current workspace does not authorize site changes."),
    ).toBeVisible();
  },
};

export const Loading: Story = {
  render: () => (
    <SiteSettingsPage
      organizationSettingsHref="#organization-settings"
      site={{ kind: "loading", message: "Reading site settings." }}
      canManageSite={false}
      canManageOrganization={false}
      profile={{ kind: "loading" }}
      spaces={{ kind: "loading" }}
      spaceItems={[]}
      launchStudioHref="#launch"
      peopleHref="#people"
      organizationHref="#organization"
    />
  ),
};

/** The site details form is the same one Launch Studio shows; it edits the address and public contact. */
export const SiteDetails: Story = {
  render: () => <Example organizationAdministrator />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Shared with Launch Studio/)).toBeVisible();
    const line1 = canvas.getByRole("textbox", { name: /Address line 1/ });
    await userEvent.clear(line1);
    await userEvent.click(canvas.getByRole("button", { name: "Save site details" }));
    await expect(canvas.getAllByText("Enter the first address line.").length).toBeGreaterThan(0);
    await userEvent.type(line1, "44 Mill Road");
    await userEvent.click(canvas.getByRole("button", { name: "Save site details" }));
    await expect(canvas.getByText("Site details saved.")).toBeVisible();
    await expect(canvas.getByText("44 Mill Road, Springfield, IL, 62701")).toBeVisible();
    // Online sites have no address to enter.
    await userEvent.click(canvas.getByRole("radio", { name: "Online" }));
    await expect(canvas.queryByRole("textbox", { name: /Address line 1/ })).toBeNull();
  },
};

export const SetUpAndLaunch: Story = {
  render: () => <Example organizationAdministrator />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Every part of Launch Studio can be changed from site settings.
    await expect(canvas.getByRole("heading", { name: "Set up and launch" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Edit website and brand" })).toHaveAttribute("href", "#website");
    await expect(canvas.getByRole("link", { name: "Invite people" })).toBeVisible();
    await expect(canvas.getByText("3 invitations sent, 1 accepted")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Edit launch answers" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Open Launch Studio" })).toBeVisible();
  },
};
