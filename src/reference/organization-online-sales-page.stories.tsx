import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  OrganizationOnlineSalesPage,
  type OnlineSale,
  type OnlineSaleDispute,
  type OnlineSaleRefundDraft,
  type PageCommandState,
  type SellerPayout,
  type SupplierPayout,
} from "../index";

const meta = {
  title: "07 Product pages/Commerce/Online sales",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const initialSales: OnlineSale[] = [
  {
    id: "pay-1",
    orderId: "ord-4f21",
    paid: "$120.00",
    lineState: "paid",
    settledAt: "Dec 2, 2026 · 10:14 AM",
    refundable: "$80.00",
    canRequestRefund: true,
    refunds: [{ id: "ref-1", amount: "$40.00", state: "settled", canReconcile: true }],
  },
  {
    id: "pay-2",
    orderId: "ord-77a0",
    paid: "$45.00",
    lineState: "refunded",
    settledAt: "Nov 18, 2026 · 4:02 PM",
    refundable: "$0.00",
    canRequestRefund: false,
    refunds: [{ id: "ref-2", amount: "$45.00", state: "settled", canReconcile: false }],
  },
];

const disputes: OnlineSaleDispute[] = [
  {
    id: "dp-1",
    amount: "$60.00",
    state: "needs_response",
    reason: "product_not_received",
    openedAt: "Dec 10, 2026 · 9:00 AM",
    evidenceDueBy: "Dec 24, 2026 · 11:59 PM",
    orderId: "ord-91bc",
    paymentReference: "pi_3Qx8",
  },
  {
    id: "dp-2",
    amount: "$30.00",
    state: "won",
    reason: "fraudulent",
    openedAt: "Oct 3, 2026 · 1:20 PM",
    closedAt: "Oct 28, 2026 · 8:45 AM",
    orderId: "ord-1a2b",
    paymentReference: "pi_2Lm4",
  },
];

const payouts: SellerPayout[] = [
  {
    id: "tr-1",
    net: "$102.60",
    gross: "$120.00",
    fee: "$9.00",
    supplierShare: "$8.40",
    createdAt: "Dec 9, 2026 · 6:00 AM",
    orderId: "ord-4f21",
  },
];

const supplierPayouts: SupplierPayout[] = [
  {
    id: "st-1",
    amount: "$8.40",
    title: "Earth Science, grade 6",
    createdAt: "Dec 9, 2026 · 6:00 AM",
    orderId: "ord-4f21",
  },
];

function Example({ canRefund }: { canRefund: boolean }) {
  const [sales, setSales] = useState(initialSales);
  const [reconciliation, setReconciliation] = useState<PageCommandState>({ kind: "idle" });
  const [draft, setDraft] = useState<OnlineSaleRefundDraft>({ orderId: "", amount: "" });
  const [refund, setRefund] = useState<PageCommandState>({ kind: "idle" });
  return (
    <OrganizationOnlineSalesPage
      billingHref="#billing"
      canRefund={canRefund}
      onRefresh={() => {}}
      sales={{ kind: "ready" }}
      saleItems={
        canRefund
          ? sales
          : sales.map((sale) => ({ ...sale, refunds: sale.refunds.map((item) => ({ ...item, canReconcile: false })) }))
      }
      reconciliation={reconciliation}
      onReconcile={(saleId, refundId) => {
        setSales(
          sales.map((sale) =>
            sale.id === saleId
              ? {
                  ...sale,
                  refunds: sale.refunds.map((item) => (item.id === refundId ? { ...item, canReconcile: false } : item)),
                }
              : sale,
          ),
        );
        setReconciliation({ kind: "accepted", detail: "Refund reconciled." });
      }}
      disputes={{ kind: "ready" }}
      disputeItems={disputes}
      payoutAccount={{ kind: "ready" }}
      payoutsAvailable
      account={{ state: "restricted", feePercent: "7.50", checkedAt: "Dec 17, 2026 · 3:30 PM" }}
      payoutSetup={{ kind: "idle" }}
      onSetUpPayouts={() => {}}
      payouts={{ kind: "ready" }}
      payoutItems={payouts}
      supplierPayouts={{ kind: "ready" }}
      supplierPayoutItems={supplierPayouts}
      refundDraft={draft}
      onRefundDraftChange={(next) => {
        setDraft(next);
        setRefund({ kind: "idle" });
      }}
      refundDirty={refund.kind !== "accepted" && (draft.orderId !== "" || draft.amount !== "")}
      refund={refund}
      onRequestRefund={() => {
        setRefund({
          kind: "accepted",
          detail: "Refund requested. It completes when the payment provider confirms it. Refund of $80.00 is pending.",
        });
      }}
    />
  );
}

export const FinanceManager: Story = {
  render: () => <Example canRefund />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Reconcile refund" }));
    const dialog = within(canvas.getByRole("dialog", { name: "Confirm action" }));
    await userEvent.click(dialog.getByRole("button", { name: "Confirm" }));
    await expect(canvas.getByText("Refund reconciled.")).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Purchase/ }), "ord-4f21");
    await userEvent.click(canvas.getByRole("button", { name: "Request refund" }));
    await expect(canvas.getByText(/Refund requested\./)).toBeVisible();
  },
};

export const FinanceReader: Story = {
  render: () => <Example canRefund={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Reconcile refund" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: "Request refund" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: "Continue payout setup" })).not.toBeInTheDocument();
  },
};

export const Loading: Story = {
  render: () => (
    <OrganizationOnlineSalesPage
      billingHref="#billing"
      canRefund
      onRefresh={() => {}}
      sales={{ kind: "loading", message: "Loading online sales." }}
      saleItems={[]}
      reconciliation={{ kind: "idle" }}
      onReconcile={() => {}}
      disputes={{ kind: "error", message: "Disputes could not be loaded." }}
      disputeItems={[]}
      onRetryDisputes={() => {}}
      payoutAccount={{ kind: "ready" }}
      payoutsAvailable={false}
      payoutSetup={{ kind: "idle" }}
      onSetUpPayouts={() => {}}
      payouts={{ kind: "loading", message: "Loading payouts." }}
      payoutItems={[]}
      supplierPayouts={{ kind: "ready" }}
      supplierPayoutItems={[]}
      refundDraft={{ orderId: "", amount: "" }}
      onRefundDraftChange={() => {}}
      refund={{ kind: "idle" }}
      onRequestRefund={() => {}}
    />
  ),
};

export const Unavailable: Story = {
  render: () => <OrganizationOnlineSalesPage unavailable />,
};
