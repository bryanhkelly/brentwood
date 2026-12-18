import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  DiscoveryDetailPage,
  type DiscoveryDetailAdmission,
  type DiscoveryDetailApplication,
  type DiscoveryDetailOpportunity,
  type DiscoveryDetailPurchase,
  type DiscoveryDetailPurchaseState,
  type PageCommandState,
} from "../index";

const meta = {
  title: "07 Product pages/Shared/Learning opportunity",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const opportunity: DiscoveryDetailOpportunity = {
  state: "active",
  authorization: "Not required",
  creditEligible: true,
  classes: [
    {
      id: "class-1",
      title: "Digital confidence · Tuesday evenings",
      state: "active",
      deliveryMode: "hybrid",
      sessionCount: 8,
      capacity: 24,
      registrationHref: "#register-1",
    },
    {
      id: "class-2",
      title: "Digital confidence · Online",
      state: "active",
      deliveryMode: "online",
      sessionCount: 1,
      capacity: null,
      registrationHref: "#register-2",
    },
  ],
};

const purchaseBase: Omit<DiscoveryDetailPurchase, "beneficiary" | "onBeneficiaryChange" | "state" | "onBuy"> = {
  prices: { kind: "ready" },
  items: [{ id: "price-1", priceLabel: "$60.00", free: false }],
  beneficiaryOptions: [{ value: "person-maya", label: "Maya Ortiz" }],
  soldOut: false,
  policyLinks: [
    { label: "Terms", href: "https://example.org/terms" },
    { label: "Refund policy", href: "https://example.org/refunds" },
  ],
  purchasesHref: "#purchases",
};

function Example({ creditEligible = true }: { creditEligible?: boolean }) {
  const [beneficiary, setBeneficiary] = useState("");
  const [purchase, setPurchase] = useState<DiscoveryDetailPurchaseState>({ kind: "idle" });
  const [applicant, setApplicant] = useState("");
  const [applications, setApplications] = useState<DiscoveryDetailApplication[]>([]);
  const [submission, setSubmission] = useState<PageCommandState>({ kind: "idle" });
  const admission: DiscoveryDetailAdmission = {
    kind: "application",
    applicantOptions: [{ value: "person-maya", label: "Maya Ortiz" }],
    applicant,
    onApplicantChange: setApplicant,
    authority: "ready",
    allowed: true,
    history: "ready",
    onRefreshHistory: () => {},
    applications,
    canSubmit: applications.length === 0 && submission.kind !== "pending",
    submission,
    onSubmit: () => {
      setApplications([
        {
          id: "application-41",
          state: "submitted",
          submitted: "Dec 18, 2026, 10:00 AM",
          decision: "Not decided",
          decided: "Not decided",
          offerState: "No offer",
          offerExpiry: "No expiry recorded",
        },
      ]);
      setSubmission({ kind: "accepted", detail: "Application submitted." });
    },
  };
  return (
    <DiscoveryDetailPage
      discoveryHref="#discover"
      title="Digital confidence for everyday life"
      detail={{ kind: "ready" }}
      opportunity={{ ...opportunity, creditEligible }}
      purchase={{
        ...purchaseBase,
        beneficiary,
        onBeneficiaryChange: setBeneficiary,
        state: purchase,
        onBuy: () => setPurchase({ kind: "redirecting" }),
      }}
      admission={admission}
    />
  );
}

export const CreditEligible: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Submit application" }));
    await expect(canvas.getByText("Application submitted.")).toBeVisible();
    await expect(canvas.getByText("application-41")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Pay $60.00" }));
    await expect(canvas.getByText("Opening the secure payment page.")).toBeVisible();
  },
};

export const Noncredit: Story = {
  render: () => <Example creditEligible={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("region", { name: "Admission" })).not.toBeInTheDocument();
  },
};

export const FreeAccessGranted: Story = {
  render: () => (
    <DiscoveryDetailPage
      discoveryHref="#discover"
      title="Intergenerational writing workshop"
      detail={{ kind: "ready" }}
      opportunity={{ ...opportunity, creditEligible: false, classes: [] }}
      purchase={{
        ...purchaseBase,
        items: [{ id: "price-free", priceLabel: "Free", free: true }],
        beneficiaryOptions: [],
        beneficiary: "",
        onBeneficiaryChange: () => {},
        state: { kind: "fulfilled" },
        onBuy: () => {},
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No Classes are available")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "your purchases" })).toBeVisible();
  },
};

export const SwitchContext: Story = {
  render: () => (
    <DiscoveryDetailPage
      discoveryHref="#discover"
      title="Digital confidence for everyday life"
      detail={{ kind: "ready" }}
      opportunity={{ ...opportunity, state: "draft" }}
      purchase={{
        ...purchaseBase,
        soldOut: true,
        beneficiary: "",
        onBeneficiaryChange: () => {},
        state: { kind: "idle" },
        onBuy: () => {},
      }}
      admission={{ kind: "switch-context", canSwitch: true, switching: false, onSwitch: () => {} }}
    />
  ),
};

export const Loading: Story = {
  render: () => (
    <DiscoveryDetailPage
      discoveryHref="#discover"
      detail={{ kind: "loading", message: "Loading this learning opportunity." }}
      purchase={{
        ...purchaseBase,
        beneficiary: "",
        onBeneficiaryChange: () => {},
        state: { kind: "idle" },
        onBuy: () => {},
      }}
    />
  ),
};
