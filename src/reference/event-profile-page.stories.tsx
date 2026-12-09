import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, EventProfilePage, Panel, Stack } from "../index";
import { examplePortrait, exampleSiteArtwork } from "./fixtures/example-record-images";

const meta = {
  title: "07 Product pages/Administration/Interest events",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example({ organizer = true }: { organizer?: boolean }) {
  const [tab, setTab] = useState("overview");
  const [attendance, setAttendance] = useState("Not recorded");
  const [rsvp, setRsvp] = useState(false);
  return (
    <EventProfilePage
      state={{
        kind: "ready",
        record: {
          name: "Community learning open house",
          imageSrc: exampleSiteArtwork,
          subtitle: "Open house · Central Community Learning",
          description:
            "Meet the teaching team, explore upcoming programs, and learn how to participate in community learning.",
          status: { label: "Scheduled", tone: "info" },
          headerMetadata: [
            { label: "Date and time", value: "Dec 12 · 10:00 AM–12:00 PM Pacific" },
            { label: "Location", value: "North Learning Center · Main hall" },
            { label: "RSVP access", value: "Invitation only" },
          ],
          summary: organizer
            ? [
                { id: "rsvp", label: "RSVPs", value: "24", detail: "Confirmed registrations" },
                { id: "attended", label: "Checked in", value: attendance === "Attended" ? "1" : "0" },
                { id: "capacity", label: "Capacity", value: "40" },
              ]
            : undefined,
          facts: [
            { label: "Program", value: "Community learning" },
            { label: "Organizer", value: "Taylor Brooks" },
            { label: "Registration", value: rsvp ? "Confirmed" : "Open" },
          ],
          agenda: (
            <Panel title="Event agenda">
              <Stack>
                <p>10:00 AM · Welcome and introductions</p>
                <p>10:30 AM · Program demonstrations</p>
                <p>11:30 AM · Meet instructors and ask questions</p>
              </Stack>
            </Panel>
          ),
          hosts: {
            rows: [{ id: "host", name: "Jordan Williams", photoSrc: examplePortrait, role: "Instructor" }],
          },
          registrations: organizer
            ? {
                rows: [{ id: "registration", name: "Alex Morgan", response: "Confirmed", attendance }],
                rowActions: [
                  {
                    id: "check-in",
                    label: "Check in",
                    allowed: () => attendance === "Not recorded",
                    onClick: () => setAttendance("Attended"),
                  },
                  {
                    id: "no-show",
                    label: "Mark no-show",
                    allowed: () => attendance === "Not recorded",
                    onClick: () => setAttendance("No-show"),
                  },
                ],
              }
            : undefined,
        },
      }}
      selectedTab={tab}
      onTabChange={setTab}
      actions={
        !organizer && (
          <Button disabled={rsvp} onClick={() => setRsvp(true)}>
            {rsvp ? "RSVP confirmed" : "RSVP"}
          </Button>
        )
      }
      overviewContent={
        <Panel title="What to expect">
          <p>Bring questions about programs, enrollment and the learning experience.</p>
        </Panel>
      }
    />
  );
}
export const Organizer: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: "RSVPs and check-in" }));
    await userEvent.click(canvas.getByRole("button", { name: "Actions for Alex Morgan" }));
    await userEvent.click(canvas.getByRole("menuitem", { name: "Check in" }));
    await expect(canvas.getByText("Attended", { exact: true })).toBeVisible();
  },
};
export const Attendee: Story = {
  render: () => <Example organizer={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("tab", { name: "RSVPs and check-in" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("region", { name: "Meet the hosts" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /^RSVP$/ }));
    await expect(canvas.getByRole("button", { name: "RSVP confirmed" })).toBeDisabled();
  },
};
export const VisualReview: Story = { render: () => <Example /> };
export const Restricted: Story = {
  render: () => (
    <EventProfilePage
      state={{ kind: "restricted", message: "This event is not available." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
