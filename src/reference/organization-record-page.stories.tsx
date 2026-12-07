import { useState } from "react";
import { exampleOrganizationMark } from "./fixtures/example-record-images";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Drawer, OrganizationRecordPage } from "../index";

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
