import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  FundingWorkspacePage,
  type FundingApplicationDraft,
  type FundingAwardDraft,
  type FundingClaimDraft,
  type FundingDisbursementDraft,
  type FundingOpportunityDraft,
} from "../index";
import { useExampleCommand } from "./fixtures/command-form-example";

const meta = {
  title: "07 Product pages/Commerce/Funding",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const terms = { key: "confirmed", message: "Confirm authority and terms first." } as const;

function Ledger({ finance = true }: { finance?: boolean }) {
  const opportunity = useExampleCommand<FundingOpportunityDraft>({
    initial: { reference: "", title: "", amount: "", currency: "USD", confirmed: false },
    required: ["reference", "title", "amount", "currency"],
    confirm: terms,
    accept: (draft) => {
      application.reset({ ...application.draft, opportunityId: "fo-" + draft.reference.toLowerCase() });
      return {
        detail: "Changes saved.",
        receipt: [{ label: "Opportunity reference", value: "fo-" + draft.reference.toLowerCase() }],
      };
    },
  });
  const application = useExampleCommand<FundingApplicationDraft>({
    initial: { opportunityId: "", amount: "", currency: "USD", confirmed: false },
    required: ["opportunityId", "amount", "currency"],
    confirm: terms,
    accept: () => {
      award.reset({ ...award.draft, applicationId: "fa-204" });
      return { detail: "Changes saved.", receipt: [{ label: "Application reference", value: "fa-204" }] };
    },
  });
  const award = useExampleCommand<FundingAwardDraft>({
    initial: {
      applicationId: "",
      deploymentId: "",
      learnerId: "",
      amount: "",
      quantity: "",
      unit: "",
      confirmed: false,
    },
    required: ["applicationId", "deploymentId", "learnerId", "amount", "quantity", "unit"],
    confirm: terms,
    accept: () => ({ detail: "Changes saved.", receipt: [{ label: "Allocation reference", value: "al-77" }] }),
  });
  const claim = useExampleCommand<FundingClaimDraft>({
    initial: { allocationId: "", amount: "", confirmed: false },
    required: ["allocationId", "amount"],
    confirm: terms,
    accept: () => ({ detail: "Changes saved.", receipt: [{ label: "Claim reference", value: "cl-12" }] }),
  });
  const disbursement = useExampleCommand<FundingDisbursementDraft>({
    initial: { claimId: "", amount: "", reference: "", confirmed: false },
    required: ["claimId", "amount", "reference"],
    confirm: { key: "confirmed", message: "Confirm authority and terms first." },
    accept: () => ({ detail: "Changes saved." }),
  });
  return (
    <FundingWorkspacePage
      presentation="ledger"
      overviewHref="#organization"
      opportunity={finance ? opportunity : undefined}
      application={application}
      award={finance ? award : undefined}
      claim={finance ? claim : undefined}
      disbursement={finance ? disbursement : undefined}
    />
  );
}

/** A sponsor with finance authority publishes an opportunity; its reference carries into the application. */
export const SponsorLedger: Story = {
  render: () => <Ledger />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const publish = within(canvas.getByRole("form", { name: "Publish funding opportunity" }));
    await userEvent.type(publish.getByRole("textbox", { name: /Opportunity reference/ }), "CSF26");
    await userEvent.type(publish.getByRole("textbox", { name: /Opportunity title/ }), "Community skills fund");
    await userEvent.type(publish.getByRole("textbox", { name: /Amount/ }), "18000");
    await userEvent.click(publish.getByRole("button", { name: "Publish opportunity" }));
    await expect(publish.getByText(/Confirm authority and terms first\./)).toBeVisible();
    await userEvent.click(publish.getByRole("checkbox", { name: "Confirm authority and agreed terms" }));
    await userEvent.click(publish.getByRole("button", { name: "Publish opportunity" }));
    await expect(publish.getByText("Changes saved.")).toBeVisible();
    await expect(publish.getByText("fo-csf26")).toBeVisible();
    const apply = within(canvas.getByRole("form", { name: "Submit funding application" }));
    await expect(apply.getByRole("textbox", { name: /Funding opportunity reference/ })).toHaveValue("fo-csf26");
  },
};

/** An organization manager without finance authority can only apply. */
export const ApplicantOnly: Story = {
  render: () => <Ledger finance={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Submit funding application" })).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: "Publish funding opportunity" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("heading", { name: "Award funding" })).not.toBeInTheDocument();
  },
};

export const Unavailable: Story = {
  render: () => <FundingWorkspacePage presentation="ledger" unavailable />,
};
