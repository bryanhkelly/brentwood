import { useState } from "react";
import { exampleOrganizationMark } from "./fixtures/example-record-images";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Drawer, OrganizationRecordPage } from "../index";
import { useStoryCommand } from "./fixtures/administration-command";

const meta = {
  title: "07 Product pages/Administration/Organization record",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [tab, setTab] = useState("overview");
  const [opened, setOpened] = useState<string>();
  return (
    <>
      <OrganizationRecordPage
        state={{
          kind: "ready",
          record: {
            name: "Central Community Learning",
            imageSrc: exampleOrganizationMark,
            summary: [
              { id: "operations", label: "Operations", value: "1", detail: "Authorized records" },
              { id: "sites", label: "Sites", value: "1", detail: "Authorized records" },
            ],
            subtitle: "Community learning network",
            status: { label: "Active", tone: "info" },
            facts: [
              { label: "Legal name", value: "Central Community Learning Association" },
              { label: "Organization type", value: "Community learning" },
              { label: "Operating scope", value: "Northern region" },
            ],
            operations: {
              rows: [
                {
                  id: "operations-1",
                  name: "Community learning",
                  kind: "Community education",
                  status: { label: "Active", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Community learning"),
            },
            sites: {
              rows: [
                {
                  id: "sites-1",
                  name: "North Learning Center",
                  kind: "Physical",
                  timezone: "Pacific time",
                  status: { label: "Active", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("North Learning Center"),
            },
          },
        }}
        selectedTab={tab}
        onTabChange={setTab}
      />
      <Drawer title={opened ?? "Details"} open={!!opened} onClose={() => setOpened(undefined)}>
        <p>Authorized record preview.</p>
      </Drawer>
    </>
  );
}
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Central Community Learning");
    await userEvent.click(canvas.getByRole("tab", { name: "Operations" }));
    await userEvent.click(canvas.getByRole("button", { name: "Community learning" }));
    await expect(canvas.getByRole("dialog", { name: "Community learning" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "Community learning" })).toHaveFocus();
  },
};
export const VisualReview: Story = { render: () => <Example /> };
export const Restricted: Story = {
  render: () => (
    <OrganizationRecordPage
      state={{ kind: "restricted", message: "This record is not available in your current workspace." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
export const Loading: Story = {
  render: () => (
    <OrganizationRecordPage state={{ kind: "loading" }} selectedTab="overview" onTabChange={() => undefined} />
  ),
};
export const Error: Story = {
  render: () => (
    <OrganizationRecordPage
      state={{ kind: "error", message: "The record could not be loaded." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};

const operationKinds = [
  { value: "school", label: "School" },
  { value: "community_learning", label: "Community learning" },
];

function AdministrationExample() {
  const [tab, setTab] = useState("overview");
  const establishOperation = useStoryCommand(
    { name: "", kind: "" },
    { required: ["name", "kind"], accepted: (draft) => `Operation ${draft.name} created.` },
  );
  const createSite = useStoryCommand(
    { operationId: "", name: "", kind: "", timezone: "America/Los_Angeles" },
    { required: ["operationId", "name", "kind", "timezone"], accepted: "Site created." },
  );
  return (
    <OrganizationRecordPage
      state={{
        kind: "ready",
        record: {
          name: "Central Community Learning",
          subtitle: "Central Community Learning Association",
          status: { label: "active", tone: "neutral" },
          facts: [
            { label: "Organization ID", value: <code>org-central</code> },
            { label: "Legal name", value: "Central Community Learning Association" },
          ],
          operations: {
            rows: [{ id: "op-1", name: "Community programs", kind: "community_learning", reference: "op-1" }],
            description: "Institutional, school, community, and partner activity under this organization.",
            caption: "Authorized operations in deterministic order.",
          },
          sites: {
            rows: [],
            description: "Authorized learning and service locations for the organization.",
            caption: "Actual location, timezone, kind, and persisted status.",
            empty: { title: "No sites found" },
          },
        },
      }}
      selectedTab={tab}
      onTabChange={setTab}
      administrationLinks={[
        { label: "Overview", href: "#overview" },
        { label: "People and access", href: "#people" },
        { label: "Networks and affiliations", href: "#relationships" },
        { label: "Classification", href: "#classification" },
        { label: "Settings", href: "#settings" },
      ]}
      commands={{
        establishOperation: { ...establishOperation, kindOptions: operationKinds },
        createSite: {
          ...createSite,
          operationOptions: [{ value: "op-1", label: "Community programs" }],
          kindOptions: [
            { value: "physical", label: "Physical" },
            { value: "virtual", label: "Virtual" },
          ],
        },
      }}
    />
  );
}

/** Administration destinations, a reference column and the operation and site commands in the rail. */
export const Administration: Story = {
  render: () => <AdministrationExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("navigation", { name: "Institutional administration" })).toBeVisible();
    const establish = canvas.getByRole("form", { name: "Establish operation" });
    await userEvent.click(within(establish).getByRole("button", { name: "Create operation" }));
    await expect(within(establish).getByRole("button", { name: "Create operation" })).toBeVisible();
    await userEvent.type(within(establish).getByLabelText(/^Operation name/), "Evening school");
    await userEvent.selectOptions(within(establish).getByLabelText(/^Kind/), "school");
    await userEvent.click(within(establish).getByRole("button", { name: "Create operation" }));
    await expect(within(establish).getByText("Operation Evening school created.")).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Operations" }));
    await expect(canvas.getByRole("columnheader", { name: "Reference" })).toBeVisible();
  },
};

export const LoadingMessage: Story = {
  render: () => (
    <OrganizationRecordPage
      state={{ kind: "loading", message: "Reading the persisted organization record." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
