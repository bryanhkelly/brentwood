import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  CampaignDetailPage,
  CampaignsPage,
  type CampaignCancellationDraft,
  type CampaignCreationDraft,
  type CampaignDeliveryIntentDraft,
  type CampaignMessageVersionDraft,
  type CampaignScheduleDraft,
} from "../index";
import { useExampleCommand } from "./fixtures/command-form-example";

const meta = {
  title: "07 Product pages/Administration/Campaigns",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Records() {
  const create = useExampleCommand<CampaignCreationDraft>({
    initial: { title: "", senderId: "" },
    required: ["title", "senderId"],
    accept: () => ({ detail: "Changes saved.", receipt: [{ label: "Campaign", value: "cmp-12" }] }),
  });
  return (
    <CampaignsPage
      presentation="records"
      organizationHref="#organization"
      campaigns={{ kind: "ready" }}
      items={[
        {
          id: "cmp-10",
          title: "Spring enrollment",
          href: "#campaigns/cmp-10",
          state: "scheduled",
          scheduled: "Mar 2, 2027, 9:00 AM",
        },
        {
          id: "cmp-11",
          title: "Volunteer thanks",
          href: "#campaigns/cmp-11",
          state: "draft",
          scheduled: "Not scheduled",
        },
      ]}
      canGoToFirstPage={false}
      canGoToNextPage={false}
      onFirstPage={() => {}}
      onNextPage={() => {}}
      create={create}
    />
  );
}

/** An organization's server campaign records and draft creation. */
export const CampaignRecords: Story = {
  render: () => <Records />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Spring enrollment" })).toHaveAttribute("href", "#campaigns/cmp-10");
    const form = within(canvas.getByRole("form", { name: "Create draft" }));
    await userEvent.type(form.getByRole("textbox", { name: /Campaign title/ }), "Fall open house");
    await userEvent.type(form.getByRole("textbox", { name: /Sender identity ID/ }), "snd-1");
    await userEvent.click(form.getByRole("button", { name: "Create draft" }));
    await expect(form.getByText("cmp-12")).toBeVisible();
  },
};

export const CampaignRecordsLoading: Story = {
  render: () => (
    <CampaignsPage
      presentation="records"
      organizationHref="#organization"
      campaigns={{ kind: "loading", message: "Loading campaigns." }}
      items={[]}
      canGoToFirstPage={false}
      canGoToNextPage={false}
      onFirstPage={() => {}}
      onNextPage={() => {}}
    />
  ),
};

function DraftRecord() {
  const messageVersion = useExampleCommand<CampaignMessageVersionDraft>({
    initial: { revision: "2", subject: "", bodyText: "" },
    required: ["revision", "subject", "bodyText"],
    accept: () => ({ detail: "Changes saved." }),
  });
  const schedule = useExampleCommand<CampaignScheduleDraft>({
    initial: { listId: "", scheduledAt: "", confirmed: false },
    required: ["listId", "scheduledAt"],
    confirm: { key: "confirmed", message: "Confirm campaign details first." },
    accept: () => ({ detail: "Campaign scheduled. No delivery receipt has been established." }),
  });
  const cancellation = useExampleCommand<CampaignCancellationDraft>({
    initial: { confirmed: false },
    confirm: { key: "confirmed", message: "Confirm cancellation first." },
    accept: () => ({ detail: "Changes saved." }),
  });
  return (
    <CampaignDetailPage
      presentation="record"
      title="Volunteer thanks"
      campaignsHref="#campaigns"
      record={{ kind: "ready" }}
      campaign={{ state: "draft", sender: "snd-1", scheduled: "Not scheduled" }}
      message={{ kind: "ready" }}
      currentMessage={{ revision: "1", subject: "Thank you", body: "Thank you for volunteering.\nSee you soon." }}
      messageVersion={messageVersion}
      schedule={schedule}
      cancellation={cancellation}
    />
  );
}

/** A draft campaign: append a message version, schedule it, or cancel it. */
export const DraftCampaign: Story = {
  render: () => <DraftRecord />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Volunteer thanks", level: 1 })).toBeVisible();
    await expect(canvas.getByText("Revision 1")).toBeVisible();
    const form = within(canvas.getByRole("form", { name: "Schedule campaign" }));
    await userEvent.type(form.getByRole("textbox", { name: /Authorized mailing list reference/ }), "list-4");
    await userEvent.type(form.getByLabelText(/Schedule \(local date and time\)/), "2027-03-02T09:00");
    await userEvent.click(form.getByRole("checkbox", { name: "Confirm the message, recipient list and schedule" }));
    await userEvent.click(form.getByRole("button", { name: "Schedule campaign" }));
    await expect(form.getByText("Campaign scheduled. No delivery receipt has been established.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Cancel campaign" })).toBeVisible();
  },
};

function ScheduledRecord() {
  const delivery = useExampleCommand<CampaignDeliveryIntentDraft>({
    initial: { recipientId: "", confirmed: false },
    required: ["recipientId"],
    confirm: { key: "confirmed", message: "Confirm delivery preparation first." },
    accept: () => ({ detail: "Delivery decision recorded, not provider acceptance." }),
  });
  return (
    <CampaignDetailPage
      presentation="record"
      title="Spring enrollment"
      campaignsHref="#campaigns"
      record={{ kind: "ready" }}
      campaign={{ state: "scheduled", sender: "snd-1", scheduled: "Mar 2, 2027, 9:00 AM" }}
      message={{ kind: "ready" }}
      currentMessage={{ revision: "3", subject: "Spring enrollment is open", body: "Register by March 15." }}
      delivery={delivery}
    />
  );
}

export const ScheduledCampaign: Story = {
  render: () => <ScheduledRecord />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = within(canvas.getByRole("form", { name: "Prepare recipient delivery" }));
    await userEvent.type(form.getByRole("textbox", { name: /Campaign recipient reference/ }), "rcp-9");
    await userEvent.click(form.getByRole("checkbox", { name: "Confirm preparation of this delivery" }));
    await userEvent.click(form.getByRole("button", { name: "Prepare delivery" }));
    await expect(form.getByText("Delivery decision recorded, not provider acceptance.")).toBeVisible();
  },
};

export const CampaignLoadFailed: Story = {
  render: () => (
    <CampaignDetailPage
      presentation="record"
      title="Campaign details"
      campaignsHref="#campaigns"
      record={{ kind: "error", message: "Campaign unavailable." }}
      onRetryRecord={() => {}}
    />
  ),
};
