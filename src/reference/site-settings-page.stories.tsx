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

function Example({
  organizationAdministrator,
  closed = false,
}: {
  organizationAdministrator: boolean;
  closed?: boolean;
}) {
  const [name, setName] = useState("Riverside Learning Center");
  const [profileDraft, setProfileDraft] = useState<SiteProfileDraft>({ name, timezone: "America/Chicago" });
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
        address: "120 River Street, Springfield, IL, 62701",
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
