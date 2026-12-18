import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { PurchaseReturnPage, type PageCommandState, type PurchaseReceiptDetails } from "../index";

const meta = {
  title: "07 Product pages/Commerce/Purchase return",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function receipt(status: PurchaseReceiptDetails["status"]): PurchaseReceiptDetails {
  return {
    status,
    issuedAt: "Dec 18, 2026",
    total: "$85.00",
    paid: status === "paid" ? "$85.00" : "$0.00",
    balanceDue: status === "paid" ? undefined : "$85.00",
    seller: "Riverside Arts Collective",
    invoiceState: "issued",
    reference: "inv-9c1e",
    lines: [{ id: "ln-1", description: "Introduction to Watercolor", amount: "$85.00" }],
  };
}

const myPurchases = { href: "#purchases", label: "My purchases" };

export const PaymentReceived: Story = {
  render: () => (
    <PurchaseReturnPage
      outcome="complete"
      status="paid"
      purchasesLink={myPurchases}
      organizationPurchase={false}
      discoverHref="#discover"
      waiting={false}
      invoice={{ kind: "ready" }}
      receipt={receipt("paid")}
      onCheckAgain={() => {}}
      payment={{ kind: "idle" }}
      onReturnToPayment={() => {}}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Payment received" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Discover" })).toBeVisible();
  },
};

export const CurriculumLicensePaid: Story = {
  render: () => (
    <PurchaseReturnPage
      outcome="complete"
      status="paid"
      purchasesLink={{ href: "#organization/purchasing", label: "Curriculum purchases" }}
      organizationPurchase
      discoverHref="#discover"
      waiting={false}
      invoice={{ kind: "ready" }}
      receipt={receipt("paid")}
      onCheckAgain={() => {}}
      payment={{ kind: "idle" }}
      onReturnToPayment={() => {}}
    />
  ),
};

export const Confirming: Story = {
  render: () => (
    <PurchaseReturnPage
      outcome="complete"
      status="awaiting"
      purchasesLink={myPurchases}
      organizationPurchase={false}
      discoverHref="#discover"
      waiting
      invoice={{ kind: "ready" }}
      receipt={receipt("awaiting")}
      onCheckAgain={() => {}}
      payment={{ kind: "idle" }}
      onReturnToPayment={() => {}}
    />
  ),
};

function NotConfirmedExample() {
  const [waiting, setWaiting] = useState(false);
  return (
    <PurchaseReturnPage
      outcome="complete"
      status="awaiting"
      purchasesLink={myPurchases}
      organizationPurchase={false}
      discoverHref="#discover"
      waiting={waiting}
      invoice={{ kind: "ready" }}
      receipt={receipt("awaiting")}
      onCheckAgain={() => setWaiting(true)}
      payment={{ kind: "idle" }}
      onReturnToPayment={() => {}}
    />
  );
}

export const NotConfirmedYet: Story = {
  render: () => <NotConfirmedExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Check again" }));
    await expect(canvas.getByText(/Waiting for the payment provider to confirm/)).toBeVisible();
  },
};

function CancelledExample() {
  const [payment, setPayment] = useState<PageCommandState>({ kind: "idle" });
  return (
    <PurchaseReturnPage
      outcome="cancelled"
      status="awaiting"
      purchasesLink={myPurchases}
      organizationPurchase={false}
      discoverHref="#discover"
      waiting={false}
      invoice={{ kind: "ready" }}
      receipt={receipt("awaiting")}
      onCheckAgain={() => {}}
      payment={payment}
      onReturnToPayment={() => setPayment({ kind: "failed", detail: "The payment page could not be opened." })}
    />
  );
}

export const Cancelled: Story = {
  render: () => <CancelledExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Payment not completed" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Return to payment" }));
    await expect(canvas.getByText("The payment page could not be opened.")).toBeVisible();
  },
};

export const Loading: Story = {
  render: () => (
    <PurchaseReturnPage
      outcome="complete"
      purchasesLink={myPurchases}
      organizationPurchase={false}
      discoverHref="#discover"
      waiting={false}
      invoice={{ kind: "loading", message: "Loading your receipt." }}
      onCheckAgain={() => {}}
      payment={{ kind: "idle" }}
      onReturnToPayment={() => {}}
    />
  ),
};

export const IncompleteLink: Story = {
  render: () => <PurchaseReturnPage invalidLink purchasesHref="#purchases" />,
};
