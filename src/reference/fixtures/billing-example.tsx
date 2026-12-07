import { useState } from "react";
import { OrganizationInvoicePage, type BillingStatus } from "../../index";

export function Billing() {
  const [state, setState] = useState<BillingStatus>("partial");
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
      onPay={() => { if (state === "partial") setState("pending"); }}
      onRefund={() => { if (state === "settled") setState("refundPending"); }}
      onRefreshPayment={() => { if (state === "pending") setState("settled"); }}
      onRefreshRefund={() => { if (state === "refundPending") setState("refunded"); }}
    />
  );
}
