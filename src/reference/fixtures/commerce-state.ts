import type { BillingStatus, PurchaseStatus } from "../../components/workspace/commerce-pages";

export type PurchaseRecord = {
  beneficiary: "self" | "dependent";
  status: PurchaseStatus;
};

export type CommerceSnapshot = {
  purchase: PurchaseRecord;
  procurement: PurchaseRecord;
  billing: BillingStatus;
};

export function initialCommerce(): CommerceSnapshot {
  return {
    purchase: { beneficiary: "self", status: "review" },
    procurement: { beneficiary: "self", status: "review" },
    billing: "partial",
  };
}

export function changePurchase(record: PurchaseRecord, action: "submit" | "payment" | "access"): PurchaseRecord {
  const status =
    action === "submit" && record.status === "review"
      ? "failed"
      : action === "submit" && record.status === "failed"
        ? "pending"
        : action === "payment" && record.status === "pending"
          ? "settled"
          : action === "access" && record.status === "settled"
            ? "fulfilled"
            : record.status;
  return status === record.status ? record : { ...record, status };
}

export function changeBilling(
  status: BillingStatus,
  action: "pay" | "payment" | "refund" | "refund-status",
): BillingStatus {
  if (action === "pay" && status === "partial") return "pending";
  if (action === "payment" && status === "pending") return "settled";
  if (action === "refund" && status === "settled") return "refundPending";
  if (action === "refund-status" && status === "refundPending") return "refunded";
  return status;
}

const purchaseStatuses: PurchaseStatus[] = ["review", "failed", "pending", "settled", "fulfilled"];
const billingStatuses: BillingStatus[] = ["partial", "pending", "settled", "refundPending", "refunded"];

export function restoreCommerce(raw: unknown): CommerceSnapshot {
  if (!raw || typeof raw !== "object") return initialCommerce();
  const value = raw as Partial<CommerceSnapshot>;
  function purchase(record: PurchaseRecord | undefined, organization = false): PurchaseRecord {
    return {
      beneficiary: !organization && record?.beneficiary === "dependent" ? "dependent" : "self",
      status: record && purchaseStatuses.includes(record.status) ? record.status : "review",
    };
  }
  return {
    purchase: purchase(value.purchase),
    procurement: purchase(value.procurement, true),
    billing: value.billing && billingStatuses.includes(value.billing) ? value.billing : "partial",
  };
}
