import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { EmptyState } from "./empty-state";
import { PageFrame, PageHeader } from "./page-frame";
import { PurchaseReceiptPanel, type PurchaseReceiptDetails } from "./purchase-receipt-panel";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordList, RecordRow } from "./record-list";
import { Panel, StatusBadge } from "./workspace-panel";

export type { PurchaseReceiptDetails } from "./purchase-receipt-panel";

/** An offering the person may use, already formatted by the caller. */
export type MyPurchaseAccess = {
  id: string;
  title: string;
  /** The entitlement state as the server names it, such as active or expired. */
  state: string;
  active: boolean;
  /** Formatted end date, or undefined when access has no end date. */
  validUntil?: string;
};

/** One of the person's invoices, already formatted by the caller. */
export type MyPurchaseInvoice = {
  id: string;
  href: string;
  total: string;
  /** Formatted outstanding amount, or undefined when the invoice is paid. */
  due?: string;
  /** Formatted issue date, or undefined while the invoice is not issued. */
  issuedAt?: string;
};

export type MyPurchasesContentProps = {
  access: QueryViewState;
  accessItems: readonly MyPurchaseAccess[];
  onRetryAccess?: () => void;
  receipts: QueryViewState;
  receiptItems: readonly MyPurchaseInvoice[];
  onRetryReceipts?: () => void;
  canGoToFirstPage: boolean;
  canGoToNextPage: boolean;
  onFirstPage: () => void;
  onNextPage: () => void;
};

export type MyPurchasesPageProps = MyPurchasesContentProps & {
  frameId?: string;
};

function ready(state: QueryViewState, isEmpty: boolean): QueryViewState {
  return state.kind === "ready" ? { ...state, isEmpty } : state;
}

/** The signed-in person's own access, invoices and receipts. */
export function MyPurchasesPage({ frameId, ...content }: MyPurchasesPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="My purchases" subtitle="Receipts and balances for purchases you made." />
      <MyPurchasesContent {...content} />
    </PageFrame>
  );
}

/**
 * The access and receipt panels without a page frame, for hosting inside another page
 * such as the Billing & payments section of AccountSettingsPage.
 */
export function MyPurchasesContent({
  access,
  accessItems,
  onRetryAccess,
  receipts,
  receiptItems,
  onRetryReceipts,
  canGoToFirstPage,
  canGoToNextPage,
  onFirstPage,
  onNextPage,
}: MyPurchasesContentProps) {
  return (
    <>
      <Panel title="My access" description="Courses you can use. Access starts once payment is recorded.">
        <QueryState
          state={ready(access, accessItems.length === 0)}
          onRetry={onRetryAccess}
          empty={
            <EmptyState title="No access yet" description="Completed purchases grant access here." kind="records" />
          }
        >
          <RecordList label="My access" presentation="plain">
            {accessItems.map((item) => (
              <RecordRow
                key={item.id}
                title={item.title}
                status={<StatusBadge tone={item.active ? "success" : "neutral"}>{item.state}</StatusBadge>}
                detail={item.validUntil ? `Until ${item.validUntil}` : "No end date"}
              />
            ))}
          </RecordList>
        </QueryState>
      </Panel>
      <Panel title="Receipts">
        <QueryState
          state={ready(receipts, receiptItems.length === 0)}
          onRetry={onRetryReceipts}
          empty={
            <EmptyState
              title="No purchases yet"
              description="Purchases you make from Discover appear here."
              kind="records"
            />
          }
        >
          <Stack>
            <RecordList label="Receipts" presentation="plain">
              {receiptItems.map((item) => (
                <RecordRow
                  key={item.id}
                  title={item.total}
                  href={item.href}
                  status={
                    <StatusBadge tone={item.due ? "attention" : "success"}>
                      {item.due ? `Due ${item.due}` : "Paid"}
                    </StatusBadge>
                  }
                  detail={item.issuedAt ?? "Not issued"}
                />
              ))}
            </RecordList>
            <Inline>
              <Button type="button" variant="outline" disabled={!canGoToFirstPage} onClick={onFirstPage}>
                First page
              </Button>
              <Button type="button" variant="outline" disabled={!canGoToNextPage} onClick={onNextPage}>
                Next page
              </Button>
            </Inline>
          </Stack>
        </QueryState>
      </Panel>
    </>
  );
}

export type MyPurchaseReceiptPageProps = {
  frameId?: string;
  purchasesHref: string;
  receipt: QueryViewState;
  /** Present once the invoice has loaded. */
  details?: PurchaseReceiptDetails;
  onRetry?: () => void;
  /** Commands the reader may use on this receipt, such as writing to the seller. Shown once it has loaded. */
  actions?: ReactNode;
};

/** One of the person's receipts, read from the invoice ledger. */
export function MyPurchaseReceiptPage({
  frameId,
  purchasesHref,
  receipt,
  details,
  onRetry,
  actions,
}: MyPurchaseReceiptPageProps) {
  return (
    <PageFrame id={frameId}>
      <PageHeader
        title="Receipt"
        actions={
          <>
            {details && actions}
            <Button asChild variant="secondary">
              <a href={purchasesHref}>My purchases</a>
            </Button>
          </>
        }
      />
      <QueryState state={receipt} onRetry={onRetry}>
        {details ? <PurchaseReceiptPanel receipt={details} /> : null}
      </QueryState>
    </PageFrame>
  );
}
