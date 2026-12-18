import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Notice } from "./notice";
import type { PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import { PurchaseReceiptPanel, type PurchaseReceiptDetails } from "./purchase-receipt-panel";
import { QueryState, type QueryViewState } from "./query-state";

export type PurchaseReturnPageProps =
  | {
      frameId?: string;
      /** The payment link is incomplete; no purchase can be identified. */
      invalidLink: true;
      purchasesHref: string;
    }
  | {
      frameId?: string;
      invalidLink?: false;
      /** Where the payment provider sent the person back from. */
      outcome: "complete" | "cancelled";
      /** Ledger status once the invoice has loaded. A redirect is never proof of payment. */
      status?: "paid" | "awaiting" | "closed";
      /** The buyer's purchases: My purchases, or an organization's curriculum purchases. */
      purchasesLink: { href: string; label: string };
      /** True when an organization bought a curriculum license rather than a person buying access. */
      organizationPurchase: boolean;
      discoverHref: string;
      /** True while the caller is still polling for the provider's confirmation. */
      waiting: boolean;
      invoice: QueryViewState;
      receipt?: PurchaseReceiptDetails;
      onRetry?: () => void;
      onCheckAgain: () => void;
      /** Opening the hosted payment page again. Failure detail is shown; acceptance navigates away. */
      payment: PageCommandState;
      onReturnToPayment: () => void;
    };

/** Landing page after hosted checkout. The caller waits for the verified payment to reach the ledger. */
export function PurchaseReturnPage(props: PurchaseReturnPageProps) {
  if (props.invalidLink) {
    return (
      <PageFrame id={props.frameId}>
        <PageHeader title="Purchase not found" />
        <Notice tone="attention">
          This payment link is incomplete. Your purchases are listed in{" "}
          <Link variant="inline" href={props.purchasesHref}>
            My purchases
          </Link>
          .
        </Notice>
      </PageFrame>
    );
  }
  const {
    frameId,
    outcome,
    status,
    purchasesLink,
    organizationPurchase,
    discoverHref,
    waiting,
    invoice,
    receipt,
    onRetry,
    onCheckAgain,
    payment,
    onReturnToPayment,
  } = props;
  const title =
    status === "paid"
      ? "Payment received"
      : outcome === "cancelled"
        ? "Payment not completed"
        : "Confirming your payment";
  return (
    <PageFrame id={frameId}>
      <PageHeader
        title={title}
        actions={
          <Button asChild variant="secondary">
            <a href={purchasesLink.href}>{purchasesLink.label}</a>
          </Button>
        }
      />
      <QueryState state={invoice} onRetry={onRetry}>
        <Stack>
          {status === "paid" && organizationPurchase ? (
            <Notice tone="success" announcement="polite">
              Your payment is recorded. The seller fulfills the curriculum license next; follow it in{" "}
              <Link variant="inline" href={purchasesLink.href}>
                {purchasesLink.label}
              </Link>
              .
            </Notice>
          ) : status === "paid" ? (
            <Notice tone="success" announcement="polite">
              Your payment is recorded. Access is granted once fulfillment completes; then register for a Class from{" "}
              <Link variant="inline" href={discoverHref}>
                Discover
              </Link>
              .
            </Notice>
          ) : outcome === "cancelled" ? (
            <Notice tone="attention">
              No payment was taken. Your order is saved and you can return to the payment page.
            </Notice>
          ) : waiting ? (
            <Notice tone="info" announcement="polite">
              Waiting for the payment provider to confirm. This usually takes a few seconds.
            </Notice>
          ) : status === "awaiting" ? (
            <Notice tone="attention">
              We have not received confirmation yet. If you were charged, the payment will appear here automatically;
              you do not need to pay again.
            </Notice>
          ) : null}
          {status === "awaiting" && !waiting ? (
            <Inline>
              {outcome === "cancelled" ? (
                <Button type="button" disabled={payment.kind === "pending"} onClick={onReturnToPayment}>
                  {payment.kind === "pending" ? "Opening payment…" : "Return to payment"}
                </Button>
              ) : (
                <Button type="button" variant="outline" onClick={onCheckAgain}>
                  Check again
                </Button>
              )}
            </Inline>
          ) : null}
          {payment.kind === "failed" ? (
            <Notice tone="danger" announcement="assertive">
              {payment.detail}
            </Notice>
          ) : null}
          {receipt ? <PurchaseReceiptPanel receipt={receipt} /> : null}
        </Stack>
      </QueryState>
    </PageFrame>
  );
}
