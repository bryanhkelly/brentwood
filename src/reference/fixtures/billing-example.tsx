import { useState } from "react";
import { OrganizationInvoicePage, type BillingStatus } from "../../index";
import { changeBilling } from "./commerce-state";

export function Billing({
  status,
  onChange,
}: { status?: BillingStatus; onChange?: (status: BillingStatus) => void } = {}) {
  const [local, setLocal] = useState<BillingStatus>("partial");
  const state = status ?? local;
  const persist = onChange ?? setLocal;
  const settled = state === "settled" || state === "refundPending";
  return (
    <OrganizationInvoicePage
      title="Invoice INV-1042"
      subtitle="Illustrative issued invoice and settlement history. No actual financial transaction."
      payer="Jordan Lee"
      learner="Taylor Lee"
      offering="Digital skills workshop"
      due="December 15, 2026"
      total="USD 120.00"
      paid={settled ? "USD 120.00" : state === "refunded" ? "USD 90.00" : "USD 60.00"}
      balance={settled ? "USD 0.00" : state === "refunded" ? "USD 30.00" : "USD 60.00"}
      refundDescription="Request a USD 30.00 refund against the settled payment. This does not itself revoke access."
      paymentDescription="Submit USD 60.00 against the outstanding invoice balance."
      state={state}
      onPay={() => persist(changeBilling(state, "pay"))}
      onRefund={() => persist(changeBilling(state, "refund"))}
      onRefreshPayment={() => persist(changeBilling(state, "payment"))}
      onRefreshRefund={() => persist(changeBilling(state, "refund-status"))}
    />
  );
}
