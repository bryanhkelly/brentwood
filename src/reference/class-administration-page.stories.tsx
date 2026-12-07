import { useState } from "react";
import { exampleClassArtwork } from "./fixtures/example-record-images";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Drawer, ClassAdministrationPage } from "../index";

const meta = {
  title: "07 Product pages/Administration/Class administration",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [tab, setTab] = useState("overview");
  const [opened, setOpened] = useState<string>();
  return (
    <>
      <ClassAdministrationPage
        state={{
          kind: "ready",
          record: {
            name: "AI & Digital Skills",
            imageSrc: exampleClassArtwork,
            summary: [
              { id: "capacity", label: "Occupied seats", value: "12 / 20" },
              { id: "sessions", label: "Sessions", value: "4" },
            ],
            subtitle: "Winter digital skills · Central Learning Center",
            status: { label: "Scheduled", tone: "info" },
            facts: [
              { label: "Registration", value: "Open" },
              { label: "Audience", value: "Community learners" },
              { label: "Delivery mode", value: "Facilitated" },
              { label: "Capacity", value: "20 seats" },
              { label: "Occupied", value: "12 seats" },
              { label: "Sessions", value: "4" },
            ],
            curriculum: {
              rows: [
                {
                  id: "curriculum-1",
                  name: "Practical digital skills",
                  version: "Version 2",
                  adoption: "Adopted",
                  status: { label: "Pinned", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Practical digital skills"),
            },
            roster: {
              rows: [
                {
                  id: "roster-1",
                  name: "Alex Morgan",
                  mode: "Noncredit",
                  status: { label: "Enrolled", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Alex Morgan"),
            },
            schedule: {
              rows: [
                {
                  id: "schedule-1",
                  name: "Working with AI",
                  planned: "Dec 7 · 10:00 AM",
                  actual: "Not recorded",
                  status: { label: "Scheduled", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Working with AI"),
            },
            tracks: {
              rows: [
                {
                  id: "tracks-1",
                  name: "Digital essentials",
                  version: "Version 2",
                  choice: "Optional",
                  switching: "Allowed",
                  status: { label: "Available", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Digital essentials"),
            },
            staff: {
              rows: [
                {
                  id: "staff-1",
                  name: "Jordan Williams",
                  role: "Instructor",
                  interval: "Dec 7–21",
                  status: { label: "Active", tone: "neutral" },
                  openAllowed: true,
                },
              ],
              onOpen: () => setOpened("Jordan Williams"),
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
    await expect(canvas.getByRole("main")).toHaveAccessibleName("AI & Digital Skills");
    await userEvent.click(canvas.getByRole("tab", { name: "Curriculum" }));
    await userEvent.click(canvas.getByRole("button", { name: "Practical digital skills" }));
    await expect(canvas.getByRole("dialog", { name: "Practical digital skills" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "Practical digital skills" })).toHaveFocus();
  },
};
export const VisualReview: Story = { render: () => <Example /> };
export const Restricted: Story = {
  render: () => (
    <ClassAdministrationPage
      state={{ kind: "restricted", message: "This record is not available in your current workspace." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
export const Loading: Story = {
  render: () => (
    <ClassAdministrationPage state={{ kind: "loading" }} selectedTab="overview" onTabChange={() => undefined} />
  ),
};
export const Error: Story = {
  render: () => (
    <ClassAdministrationPage
      state={{ kind: "error", message: "The record could not be loaded." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
