import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  OrganizationEventsPage,
  type OrganizationEventDraft,
  type PageCommandState,
  type ScheduleEntry,
} from "../index";

const meta = {
  title: "07 Product pages/Administration/Organization events",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const purposeOptions = [
  { value: "community", label: "Community event" },
  { value: "organization", label: "Organization event" },
  { value: "recruitment", label: "Recruitment event" },
];
const visibilityOptions = [
  { value: "public", label: "Public" },
  { value: "members", label: "Organization members" },
  { value: "invited", label: "Invited people" },
];

const initialEntries: ScheduleEntry[] = [
  {
    id: "ev-1",
    date: "2027-01-14",
    title: "Winter family science night",
    timeLabel: "6:00 PM – 8:00 PM",
    sourceLabel: "Community event",
    description: "Public · Published",
    recordHref: "#events/ev-1",
    activity: "community-event",
  },
  {
    id: "ev-2",
    date: "2027-02-03",
    title: "Prospective family open house",
    timeLabel: "9:30 AM – 11:00 AM",
    sourceLabel: "Recruitment event",
    description: "Public · Draft",
    recordHref: "#events/ev-2",
    activity: "community-event",
  },
];

const emptyDraft: OrganizationEventDraft = {
  title: "",
  purpose: "community",
  visibility: "public",
  description: "",
  start: "",
  end: "",
  repeat: "none",
  interval: "1",
  count: "6",
};

function Example({ entries = initialEntries }: { entries?: ScheduleEntry[] }) {
  const [draft, setDraft] = useState({ ...emptyDraft, start: "2027-04-10T10:00", end: "2027-04-10T14:00" });
  const [create, setCreate] = useState<PageCommandState>({ kind: "idle" });
  return (
    <OrganizationEventsPage
      hasOperation
      events={{ kind: "ready" }}
      entries={entries}
      timeZone="America/Chicago"
      purposeOptions={purposeOptions}
      visibilityOptions={visibilityOptions}
      draft={draft}
      onDraftChange={(next) => {
        setDraft(next);
        setCreate({ kind: "idle" });
      }}
      dirty={create.kind !== "accepted" && draft.title !== ""}
      create={create}
      onCreate={() => setCreate({ kind: "accepted", detail: "Draft created." })}
    />
  );
}

export const Organizer: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: /Title/ }), "Spring fair");
    await userEvent.click(canvas.getByRole("button", { name: "Create draft" }));
    await expect(canvas.getByText("Draft created.")).toBeVisible();
  },
};

export const FirstEvent: Story = {
  render: () => <Example entries={[]} />,
};

export const NoOperation: Story = {
  render: () => (
    <OrganizationEventsPage
      hasOperation={false}
      events={{ kind: "ready" }}
      entries={[]}
      timeZone="America/Chicago"
      purposeOptions={purposeOptions}
      visibilityOptions={visibilityOptions}
      draft={emptyDraft}
      onDraftChange={() => {}}
      create={{ kind: "idle" }}
      onCreate={() => {}}
    />
  ),
};

export const LoadFailed: Story = {
  render: () => (
    <OrganizationEventsPage
      hasOperation
      events={{ kind: "error", message: "Events could not be loaded." }}
      entries={[]}
      onRetry={() => {}}
      timeZone="America/Chicago"
      purposeOptions={purposeOptions}
      visibilityOptions={visibilityOptions}
      draft={emptyDraft}
      onDraftChange={() => {}}
      create={{ kind: "idle" }}
      onCreate={() => {}}
    />
  ),
};
