import { Stack } from "../ui/layout";
import { RecordFacts } from "./record-layout";
import { RecordList, RecordRow } from "./record-list";
import { Panel, StatusBadge } from "./workspace-panel";

/** A receipt read from the invoice ledger, already formatted by the caller. */
export type PurchaseReceiptDetails = {
  /** Paid: a verified payment cleared the balance. Awaiting: still outstanding. Closed: no longer issued. */
  status: "paid" | "awaiting" | "closed";
  /** Formatted issue date, or undefined while the invoice is not issued. */
  issuedAt?: string;
  total: string;
  paid: string;
  /** Formatted outstanding amount, or undefined when nothing is due. */
  balanceDue?: string;
  seller: string;
  invoiceState: string;
  reference: string;
  lines: readonly {
    id: string;
    description?: string;
    /** Formatted amount, or null when the seller does not disclose it. */
    amount: string | null;
  }[];
};

const statusLabel = {
  paid: "Paid",
  awaiting: "Payment not yet received",
  closed: "Closed",
} as const;

/** Receipt from the authoritative invoice ledger, not from provider redirects. Not a public export. */
export function PurchaseReceiptPanel({ receipt }: { receipt: PurchaseReceiptDetails }) {
  return (
    <Panel
      title="Receipt"
      description={receipt.issuedAt ? `Issued ${receipt.issuedAt}` : "Not yet issued"}
      actions={
        <StatusBadge tone={receipt.status === "paid" ? "success" : "attention"}>
          {statusLabel[receipt.status]}
        </StatusBadge>
      }
    >
      <Stack>
        <RecordFacts
          columns={3}
          items={[
            { label: "Total", value: receipt.total },
            { label: "Paid", value: receipt.paid },
            { label: "Balance due", value: receipt.balanceDue ?? "None" },
            { label: "Seller", value: receipt.seller },
            { label: "Invoice status", value: receipt.invoiceState },
            { label: "Receipt reference", value: receipt.reference },
          ]}
        />
        <RecordList label="Receipt lines" presentation="plain">
          {receipt.lines.map((line) => (
            <RecordRow
              key={line.id}
              title={line.description || "Purchase"}
              detail={line.amount === null ? "Amount not disclosed" : line.amount}
            />
          ))}
        </RecordList>
      </Stack>
    </Panel>
  );
}
