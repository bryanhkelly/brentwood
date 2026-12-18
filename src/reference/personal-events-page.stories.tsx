import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { PersonalEventsPage, type PersonalEventRegistration, type PersonalEventsPageProps } from "../index";

const meta = {
  title: "07 Product pages/Shared/My events",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const pages: PersonalEventRegistration[][] = [
  [
    {
      id: "r1",
      title: "Winter family science night",
      organizationName: "Northside Learning Center",
      organizationHref: "#organization",
      registrationLabel: "registered",
      eventLabel: "published",
      startsAt: "2026-12-22T23:00:00Z",
      startsLabel: "Dec 22, 2026, 6:00 PM",
      endsAt: "2026-12-23T01:00:00Z",
      endsLabel: "Dec 22, 2026, 8:00 PM",
      timezone: "America/New_York",
    },
  ],
  [
    {
      id: "r2",
      title: "Fall open house",
      organizationName: "Riverbend Academy",
      organizationHref: "#organization-2",
      registrationLabel: "attended",
      eventLabel: "completed",
      startsAt: "2026-10-10T14:00:00Z",
      startsLabel: "Oct 10, 2026, 10:00 AM",
      endsAt: "2026-10-10T16:00:00Z",
      endsLabel: "Oct 10, 2026, 12:00 PM",
      timezone: "America/New_York",
    },
  ],
];

function Example(overrides: Partial<PersonalEventsPageProps>) {
  const [page, setPage] = useState(1);
  return (
    <PersonalEventsPage
      personalContext
      history={{ kind: "ready" }}
      items={pages[page - 1] ?? []}
      page={page}
      canGoPrevious={page > 1}
      canGoNext={page < pages.length}
      onPrevious={() => setPage(page - 1)}
      onNext={() => setPage(page + 1)}
      {...overrides}
    />
  );
}

export const Default: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Winter family science night")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Previous events" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Next events" }));
    await expect(canvas.getByText("Fall open house")).toBeVisible();
    await expect(canvas.getByText("Page 2")).toBeVisible();
  },
};

export const Empty: Story = {
  render: () => <Example items={[]} canGoNext={false} />,
};

export const LoadFailed: Story = {
  render: () => (
    <Example
      items={[]}
      history={{ kind: "error", message: "Your event history could not be loaded." }}
      onRetry={() => {}}
    />
  ),
};

export const OtherAccountContext: Story = {
  render: () => <Example personalContext={false} />,
};
