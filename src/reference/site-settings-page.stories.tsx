import { useEffect, useState } from "react";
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
  type SiteSettingsSection,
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
];

const kinds = [
  { value: "classroom", label: "Classroom" },
  { value: "hall", label: "Hall" },
  { value: "lab", label: "Lab" },
  { value: "office", label: "Office" },
  { value: "outdoor", label: "Outdoor" },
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

const emptyAddress = { line1: "", line2: "", locality: "", region: "", postalCode: "", country: "" };

const sectionHref = (section: SiteSettingsSection) => "#site-settings-" + section;

/** Follows the section links, as the application's router does. */
function useSection(initial: SiteSettingsSection) {
  const [section, setSection] = useState<SiteSettingsSection>(initial);
  useEffect(() => {
    const follow = () => {
      const match = /^#site-settings-(\w+)$/.exec(window.location.hash);
      if (match) setSection(match[1] as SiteSettingsSection);
    };
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  return section;
}

const deliveryLabel = { in_person: "In person", hybrid: "Hybrid", online: "Online" } as const;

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
  section: initialSection = "overview",
  online = false,
}: {
  organizationAdministrator: boolean;
  closed?: boolean;
  section?: SiteSettingsSection;
  online?: boolean;
}) {
  const section = useSection(initialSection);
  const [name, setName] = useState("Riverside Learning Center");
  const [profileDraft, setProfileDraft] = useState<SiteProfileDraft>({
    name,
    timezone: "America/Chicago",
  });
  const [detailsDraft, setDetailsDraft] = useState<SiteSetupDetailsDraft>({
    delivery: online ? "online" : "in_person",
    address: online ? emptyAddress : savedAddress,
    mailingSameAsPhysical: !online,
    mailingAddress: emptyAddress,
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
  const [saved, setSaved] = useState(detailsDraft);
  const capacity = spaceDraft.capacity.trim();
  const separateMail = detailsDraft.delivery === "online" || !detailsDraft.mailingSameAsPhysical;
  return (
    <SiteSettingsPage
      section={section}
      sectionHref={sectionHref}
      organizationSettingsHref="#organization-settings"
      site={{ kind: "ready" }}
      details={{
        name,
        kind: deliveryLabel[saved.delivery],
        timezone: profileDraft.timezone,
        status: closed ? "closed" : "active",
      }}
      canManageSite
      canManageOrganization={organizationAdministrator}
      profile={{ kind: "ready" }}
      profileFacts={{
        organization: "Northwind Learning Cooperative",
        organizationRoute: "northwind",
        siteRoute,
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
              errors: {
                ...(detailsDraft.delivery !== "online" && !detailsDraft.address.line1.trim()
                  ? { address: "Enter the physical address." }
                  : {}),
                ...(separateMail && !detailsDraft.mailingAddress.line1.trim()
                  ? { mailingAddress: "Enter the mailing address." }
                  : {}),
              },
              dirty: JSON.stringify(detailsDraft) !== JSON.stringify(saved),
              command: detailsCommand,
              onSubmit: () => {
                setSaved(detailsDraft);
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
      roomsBlocked={saved.delivery === "online" ? "online" : saved.address.line1.trim() ? undefined : "address"}
      spaces={{ kind: "ready" }}
      spaceItems={saved.delivery === "online" ? [] : spaces}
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
    await expect(canvas.getByRole("heading", { name: "Site settings" })).toBeVisible();
    // A menu of sections, like personal settings.
    const menu = within(canvas.getByRole("navigation", { name: "Settings categories" }));
    for (const label of [
      "Overview",
      "Profile",
      "Location and delivery",
      "Rooms and spaces",
      "Website and brand",
      "Site address (URL)",
      "People and access",
      "Close site",
    ]) {
      await expect(menu.getByRole("link", { name: label })).toBeVisible();
    }
    await expect(menu.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("heading", { name: "Set up and launch" })).toBeVisible();
  },
};

export const Profile: Story = {
  render: () => <Example organizationAdministrator section="profile" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = canvas.getByRole("textbox", { name: /Site display name/ });
    await userEvent.clear(name);
    await userEvent.type(name, "Riverside Campus");
    await userEvent.click(canvas.getByRole("button", { name: "Save site profile" }));
    await expect(canvas.getByText("Site profile saved.")).toBeVisible();
    await expect(canvas.getByText(/Shared with Launch Studio/)).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: /What the site is/ })).toBeVisible();
    // The addresses live in Location and delivery.
    await expect(canvas.queryByRole("textbox", { name: /Address line 1/ })).toBeNull();
  },
};

/** In person, hybrid or online, with the physical and mailing addresses. */
export const LocationAndDelivery: Story = {
  render: () => <Example organizationAdministrator section="location" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Hybrid" })).toBeVisible();
    const line1 = canvas.getAllByRole("textbox", { name: /Address line 1/ })[0];
    await userEvent.clear(line1);
    await userEvent.click(canvas.getByRole("button", { name: "Save location and delivery" }));
    await expect(canvas.getAllByText("Enter the physical address.").length).toBeGreaterThan(0);
    await userEvent.type(line1, "44 Mill Road");
    // Mail can go somewhere else.
    await userEvent.click(canvas.getByRole("checkbox", { name: "Mail goes to the physical address" }));
    await expect(canvas.getAllByRole("textbox", { name: /Address line 1/ })).toHaveLength(2);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Mail goes to the physical address" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Hybrid" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save location and delivery" }));
    await expect(canvas.getByText("Site details saved.")).toBeVisible();
  },
};

/** An online site needs a mailing address; its physical address is optional and never public. */
export const OnlineSite: Story = {
  render: () => <Example organizationAdministrator section="location" online />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/not a learning location/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Save location and delivery" }));
    await expect(canvas.getAllByText("Enter the mailing address.").length).toBeGreaterThan(0);
  },
};

export const Rooms: Story = {
  render: () => <Example organizationAdministrator section="rooms" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("option", { name: "Virtual" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Create space" }));
    await expect(canvas.getAllByText("Enter a space name.").length).toBeGreaterThan(0);
    await userEvent.type(canvas.getByRole("textbox", { name: /Space name/ }), "Garden classroom");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Space type/ }), "outdoor");
    await userEvent.click(canvas.getByRole("button", { name: "Create space" }));
    await expect(canvas.getByText("Space created.")).toBeVisible();
    await expect(canvas.getAllByText("Garden classroom").length).toBeGreaterThan(1);
  },
};

/** Online sites have no rooms; online classes get meeting links when scheduled. */
export const RoomsAtAnOnlineSite: Story = {
  render: () => <Example organizationAdministrator section="rooms" online />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/This site teaches online, so it has no rooms/)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Create space" })).toBeNull();
    // The notice links to the section where delivery is changed.
    await expect(canvas.getAllByRole("link", { name: "Location and delivery" })).toHaveLength(2);
  },
};

export const SiteLeader: Story = {
  render: () => <Example organizationAdministrator={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const menu = within(canvas.getByRole("navigation", { name: "Settings categories" }));
    await expect(menu.queryByRole("link", { name: "Close site" })).toBeNull();
    await expect(menu.queryByRole("link", { name: "People and access" })).toBeNull();
    await expect(menu.getByRole("link", { name: "Location and delivery" })).toBeVisible();
  },
};

export const ClosedSite: Story = {
  render: () => <Example organizationAdministrator closed section="close" />,
};

export const Unauthorized: Story = {
  render: () => (
    <SiteSettingsPage
      sectionHref={sectionHref}
      organizationSettingsHref="#organization-settings"
      site={{ kind: "ready" }}
      details={{
        name: "Riverside Learning Center",
        kind: "In person",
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
      sectionHref={sectionHref}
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
