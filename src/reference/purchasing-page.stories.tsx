import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { InstitutionalPurchasingPage, type ContentLicenseDraft, type InstitutionalPurchaseDraft } from "../index";
import { Purchase } from "./fixtures/purchase-example";
import { useExampleCommand } from "./fixtures/command-form-example";

const meta = {
  title: "07 Product pages/Commerce/Purchasing and licensing",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = { render: () => <Purchase organization /> };

const deploymentPages = [
  [
    { value: "dep-1", label: "Digital skills pilot (active)" },
    { value: "dep-2", label: "Community health (active)" },
  ],
  [{ value: "dep-3", label: "Leadership cohort (planned)" }],
];

const prices = [{ value: "price-44", label: "Digital skills, per learner", description: "$45.00" }];
const courses = [{ value: "course-2", label: "AI & Digital Skills", description: "Version 2" }];

function Commands() {
  const [page, setPage] = useState(0);
  const purchase = useExampleCommand<InstitutionalPurchaseDraft>({
    initial: { deploymentId: "", priceId: "", quantity: "1", confirmed: false },
    required: ["deploymentId", "priceId", "quantity"],
    confirm: { key: "confirmed", message: "Confirm purchase terms first." },
    accept: (draft) => ({
      detail: "Purchase request accepted. Payment and fulfillment are separate.",
      receipt: [
        { label: "Order", value: "ord-5521" },
        { label: "Quantity", value: draft.quantity },
      ],
    }),
  });
  const license = useExampleCommand<ContentLicenseDraft>({
    initial: { courseVersionId: "", validFrom: "", validTo: "", confirmed: false },
    required: ["courseVersionId", "validFrom"],
    confirm: { key: "confirmed", message: "Confirm license terms first." },
    accept: () => ({ detail: "Changes saved." }),
  });
  return (
    <InstitutionalPurchasingPage
      presentation="commands"
      navigation={[
        { href: "#organization", label: "Organization overview" },
        { href: "#billing", label: "Billing" },
      ]}
      deployments={{ kind: "ready" }}
      canGoToFirstPage={page > 0}
      canGoToNextPage={page === 0}
      onFirstPage={() => setPage(0)}
      onNextPage={() => setPage(1)}
      purchase={{ ...purchase, deploymentOptions: deploymentPages[page]!, choices: { priceId: prices } }}
      license={{ ...license, choices: { courseVersionId: courses } }}
    />
  );
}

/** Administrative purchase and license commands, with the accepted order's receipt. */
export const AdministrativeCommands: Story = {
  render: () => <Commands />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = within(canvas.getByRole("form", { name: "Submit purchase" }));
    await userEvent.selectOptions(form.getByRole("combobox", { name: /Site program/ }), "dep-2");
    await userEvent.selectOptions(form.getByRole("combobox", { name: /price/i }), "price-44");
    await userEvent.click(form.getByRole("checkbox", { name: "I can make this purchase and agree to the terms" }));
    await userEvent.click(form.getByRole("button", { name: "Submit purchase" }));
    await expect(form.getByText("Purchase request accepted. Payment and fulfillment are separate.")).toBeVisible();
    await expect(form.getByText("ord-5521")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(canvas.getByRole("option", { name: "Leadership cohort (planned)" })).toBeInTheDocument();
  },
};

export const NoDeployments: Story = {
  render: () => (
    <InstitutionalPurchasingPage
      presentation="commands"
      navigation={[{ href: "#organization", label: "Organization overview" }]}
      deployments={{ kind: "ready" }}
      canGoToFirstPage={false}
      canGoToNextPage={false}
      onFirstPage={() => {}}
      onNextPage={() => {}}
      purchase={{
        draft: { deploymentId: "", priceId: "", quantity: "1", confirmed: false },
        onDraftChange: () => {},
        command: { kind: "idle" },
        onSubmit: () => {},
        deploymentOptions: [],
        choices: { priceId: prices },
      }}
      license={{
        draft: { courseVersionId: "", validFrom: "", validTo: "", confirmed: false },
        onDraftChange: () => {},
        command: { kind: "failed", detail: "Changes were not saved. The end date must follow the start date." },
        onSubmit: () => {},
        choices: { courseVersionId: courses },
      }}
    />
  ),
};

export const Unavailable: Story = { render: () => <InstitutionalPurchasingPage presentation="commands" unavailable /> };
