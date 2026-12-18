import { useState } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { CommerceOptionSelect, CommercePageForm } from "./commerce-page-form";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordList, RecordRow } from "./record-list";
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";

/** A refund of an online sale. Amounts and dates are formatted by the caller. */
export type OnlineSaleRefund = {
  id: string;
  amount: string;
  /** The provider's refund state, such as pending, settled or failed. */
  state: string;
  /** A provider-settled refund not yet applied to the invoice, and the viewer has finance authority. */
  canReconcile: boolean;
};

/** A hosted-checkout sale. Amounts and dates are formatted by the caller. */
export type OnlineSale = {
  id: string;
  orderId: string;
  paid: string;
  /** The purchase line state, such as paid or refunded. */
  lineState: string;
  settledAt: string;
  refundable: string;
  /** Something is still refundable, so the sale is offered in the refund form. */
  canRequestRefund: boolean;
  refunds: readonly OnlineSaleRefund[];
};

export type OnlineSaleDisputeState =
  | "warning_needs_response"
  | "warning_under_review"
  | "warning_closed"
  | "needs_response"
  | "under_review"
  | "won"
  | "lost"
  | "prevented";

/** A chargeback or inquiry raised with the payment provider. */
export type OnlineSaleDispute = {
  id: string;
  amount: string;
  state: OnlineSaleDisputeState;
  /** The provider's reason code, such as product_not_received. */
  reason: string;
  openedAt: string;
  evidenceDueBy?: string;
  closedAt?: string;
  orderId: string;
  paymentReference: string;
};

/** The organization's connected payout account. */
export type SellerPayoutAccount = {
  state: "onboarding" | "restricted" | "active";
  /** Platform fee as a percentage with two decimals, such as "7.50". */
  feePercent: string;
  checkedAt: string;
};

/** The organization's share of one paid sale. Optional amounts are omitted when zero. */
export type SellerPayout = {
  id: string;
  net: string;
  gross: string;
  fee: string;
  supplierShare?: string;
  reversed?: string;
  createdAt: string;
  orderId: string;
};

/** A curriculum supplier's share of one distributor sale. `reversed` is omitted when zero. */
export type SupplierPayout = {
  id: string;
  amount: string;
  title: string;
  reversed?: string;
  createdAt: string;
  orderId: string;
};

/** The sale's order and an optional amount as typed; blank refunds everything still refundable. */
export type OnlineSaleRefundDraft = { orderId: string; amount: string };

export type OrganizationOnlineSalesPageProps =
  | {
      frameId?: string;
      /** The viewer cannot read this organization's finance workspace. */
      unavailable: true;
    }
  | {
      frameId?: string;
      unavailable?: false;
      billingHref: string;
      /** Finance authority: reconcile refunds, request refunds and manage payouts. */
      canRefund: boolean;
      onRefresh: () => void;
      sales: QueryViewState;
      saleItems: readonly OnlineSale[];
      onRetrySales?: () => void;
      reconciliation: PageCommandState;
      /** The refund whose reconciliation is in progress. */
      reconcilingId?: string;
      /** Called after the person confirms. */
      onReconcile: (saleId: string, refundId: string) => void;
      disputes: QueryViewState;
      disputeItems: readonly OnlineSaleDispute[];
      onRetryDisputes?: () => void;
      payoutAccount: QueryViewState;
      /** False when online payouts are not offered yet. */
      payoutsAvailable: boolean;
      account?: SellerPayoutAccount;
      onRetryPayoutAccount?: () => void;
      /** Opening the provider's payout setup. Failure detail is shown; acceptance navigates away. */
      payoutSetup: PageCommandState;
      onSetUpPayouts: () => void;
      payouts: QueryViewState;
      payoutItems: readonly SellerPayout[];
      onRetryPayouts?: () => void;
      supplierPayouts: QueryViewState;
      supplierPayoutItems: readonly SupplierPayout[];
      onRetrySupplierPayouts?: () => void;
      refundDraft: OnlineSaleRefundDraft;
      onRefundDraftChange: (draft: OnlineSaleRefundDraft) => void;
      /** Unsent or failed edits the person would lose by leaving. */
      refundDirty?: boolean;
      refundErrors?: Partial<Record<keyof OnlineSaleRefundDraft, string>>;
      refund: PageCommandState;
      onRequestRefund: () => void;
    };

const disputeLabels: Record<OnlineSaleDisputeState, string> = {
  warning_needs_response: "Inquiry: response needed",
  warning_under_review: "Inquiry under review",
  warning_closed: "Inquiry closed",
  needs_response: "Response needed",
  under_review: "Under review",
  won: "Won",
  lost: "Lost",
  prevented: "Prevented",
};

function disputeTone(state: OnlineSaleDisputeState): StatusTone {
  if (state === "needs_response" || state === "warning_needs_response") return "danger";
  if (state === "lost") return "danger";
  if (state === "won" || state === "prevented") return "success";
  return state.endsWith("closed") ? "neutral" : "attention";
}

function refundTone(state: string): StatusTone {
  return state === "settled" ? "success" : state === "pending" ? "attention" : "neutral";
}

const accountLabels = {
  onboarding: "Setup not finished",
  restricted: "Provider needs more information",
  active: "Payouts active",
} as const;

function ready(state: QueryViewState, isEmpty: boolean): QueryViewState {
  return state.kind === "ready" ? { ...state, isEmpty } : state;
}

/** Seller finance view of hosted-checkout sales, disputes, payouts and refunds. Becomuna is merchant of
 * record: refunds go back through the payment provider, and access ends only when finance reconciles a
 * refund the provider has settled. */
export function OrganizationOnlineSalesPage(props: OrganizationOnlineSalesPageProps) {
  const [confirming, setConfirming] = useState<{ saleId: string; refundId: string }>();
  if (props.unavailable) {
    return (
      <PageFrame id={props.frameId}>
        <EmptyState title="Finance workspace unavailable" kind="records" />
      </PageFrame>
    );
  }
  const {
    frameId,
    billingHref,
    canRefund,
    onRefresh,
    sales,
    saleItems,
    onRetrySales,
    reconciliation,
    reconcilingId,
    onReconcile,
    disputes,
    disputeItems,
    onRetryDisputes,
    payoutAccount,
    payoutsAvailable,
    account,
    onRetryPayoutAccount,
    payoutSetup,
    onSetUpPayouts,
    payouts,
    payoutItems,
    onRetryPayouts,
    supplierPayouts,
    supplierPayoutItems,
    onRetrySupplierPayouts,
    refundDraft,
    onRefundDraftChange,
    refundDirty,
    refundErrors = {},
    refund,
    onRequestRefund,
  } = props;
  const refundable = saleItems.filter((sale) => sale.canRequestRefund);
  const refunding = refund.kind === "pending";
  const openingSetup = payoutSetup.kind === "pending";
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Online sales"
        subtitle="Purchases paid through Becomuna hosted checkout, with refunds."
        actions={
          <Button type="button" variant="secondary" onClick={onRefresh}>
            Refresh
          </Button>
        }
      />
      <nav aria-label="Finance navigation">
        <Inline>
          <Link href={billingHref}>Billing</Link>
        </Inline>
      </nav>
      <Notice tone="info">
        Becomuna is the merchant of record. A refund is returned to the learner&apos;s original payment method by the
        payment provider. Once the provider confirms it, reconcile the refund to update the invoice and, for a full
        refund, end the learner&apos;s access.
      </Notice>
      <Panel title="Paid purchases">
        <Stack>
          <QueryState
            state={ready(sales, saleItems.length === 0)}
            onRetry={onRetrySales}
            empty={
              <EmptyState
                title="No online sales"
                description="Purchases paid through hosted checkout appear here."
                kind="records"
              />
            }
          >
            <RecordList label="Paid purchases" presentation="plain">
              {saleItems.map((sale) => (
                <RecordRow
                  key={sale.id}
                  title={sale.paid}
                  status={
                    <StatusBadge tone={sale.lineState === "refunded" ? "neutral" : "success"}>
                      {sale.lineState}
                    </StatusBadge>
                  }
                  detail={
                    <>
                      Paid {sale.settledAt} · Order <code>{sale.orderId}</code> · Refundable {sale.refundable}
                    </>
                  }
                >
                  {sale.refunds.length > 0 ? (
                    <Stack gap="compact">
                      {sale.refunds.map((item) => (
                        <Inline key={item.id} gap="compact">
                          <Typography>Refund {item.amount}</Typography>
                          <StatusBadge tone={refundTone(item.state)}>{item.state}</StatusBadge>
                          {item.canReconcile ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={Boolean(reconcilingId)}
                              loading={reconcilingId === item.id}
                              onClick={() => setConfirming({ saleId: sale.id, refundId: item.id })}
                            >
                              Reconcile refund
                            </Button>
                          ) : null}
                        </Inline>
                      ))}
                    </Stack>
                  ) : undefined}
                </RecordRow>
              ))}
            </RecordList>
          </QueryState>
          <PageCommandNotice state={reconciliation} />
        </Stack>
      </Panel>
      <Panel
        title="Disputes"
        description="Chargebacks and inquiries raised with the payment provider. Respond with evidence in the provider dashboard before the due date. A dispute does not end the learner's access; a lost dispute is reconciled like a refund."
      >
        <QueryState
          state={ready(disputes, disputeItems.length === 0)}
          onRetry={onRetryDisputes}
          empty={
            <EmptyState
              title="No disputes"
              description="Payment disputes on online sales appear here."
              kind="records"
            />
          }
        >
          <RecordList label="Disputes" presentation="plain">
            {disputeItems.map((dispute) => (
              <RecordRow
                key={dispute.id}
                title={dispute.amount}
                status={<StatusBadge tone={disputeTone(dispute.state)}>{disputeLabels[dispute.state]}</StatusBadge>}
                detail={
                  <>
                    Reason {dispute.reason.replaceAll("_", " ")} · Opened {dispute.openedAt}
                    {dispute.evidenceDueBy && !dispute.closedAt ? ` · Evidence due ${dispute.evidenceDueBy}` : ""}
                    {dispute.closedAt ? ` · Closed ${dispute.closedAt}` : ""} · Order <code>{dispute.orderId}</code> ·
                    Payment <code>{dispute.paymentReference}</code>
                  </>
                }
              />
            ))}
          </RecordList>
        </QueryState>
      </Panel>
      <Panel
        title="Payouts"
        description="Becomuna collects each online sale and pays your organization's share, less the platform fee, to your payout account after a holding period. Refunds made after a payout are taken back from it."
      >
        <Stack>
          <QueryState state={payoutAccount} onRetry={onRetryPayoutAccount}>
            {!payoutsAvailable ? (
              <Notice tone="info">Online payouts are not available yet.</Notice>
            ) : (
              <Stack gap="compact">
                {account ? (
                  <Inline gap="compact">
                    <StatusBadge tone={account.state === "active" ? "success" : "attention"}>
                      {accountLabels[account.state]}
                    </StatusBadge>
                    <Typography variant="caption" tone="muted">
                      Platform fee {account.feePercent}% · Checked {account.checkedAt}
                    </Typography>
                  </Inline>
                ) : (
                  <Typography as="p">No payout account yet. Sales are held until one is active.</Typography>
                )}
                {payoutSetup.kind === "failed" ? (
                  <Notice tone="danger" announcement="assertive">
                    {payoutSetup.detail}
                  </Notice>
                ) : null}
                {canRefund && account?.state !== "active" ? (
                  <div>
                    <Button type="button" disabled={openingSetup} onClick={onSetUpPayouts}>
                      {openingSetup ? "Opening payout setup…" : account ? "Continue payout setup" : "Set up payouts"}
                    </Button>
                  </div>
                ) : null}
              </Stack>
            )}
          </QueryState>
          <QueryState
            state={ready(payouts, payoutItems.length === 0)}
            onRetry={onRetryPayouts}
            empty={
              <EmptyState
                title="No payouts yet"
                description="Each paid sale appears here once its share is transferred."
                kind="records"
              />
            }
          >
            <RecordList label="Payouts" presentation="plain">
              {payoutItems.map((payout) => (
                <RecordRow
                  key={payout.id}
                  title={payout.net}
                  detail={
                    <>
                      Sale {payout.gross} · Fee {payout.fee}
                      {payout.supplierShare ? ` · Curriculum supplier ${payout.supplierShare}` : ""}
                      {payout.reversed ? ` · Taken back for refunds ${payout.reversed}` : ""} · {payout.createdAt} ·
                      Order <code>{payout.orderId}</code>
                    </>
                  }
                />
              ))}
            </RecordList>
          </QueryState>
        </Stack>
      </Panel>
      <Panel
        title="Curriculum supplier payouts"
        description="Your share of curriculum sales made by distributors of your course versions. It is paid to the same payout account."
      >
        <QueryState
          state={ready(supplierPayouts, supplierPayoutItems.length === 0)}
          onRetry={onRetrySupplierPayouts}
          empty={
            <EmptyState
              title="No supplier payouts yet"
              description="Each paid curriculum sale of your content appears here once your share is transferred."
              kind="records"
            />
          }
        >
          <RecordList label="Curriculum supplier payouts" presentation="plain">
            {supplierPayoutItems.map((payout) => (
              <RecordRow
                key={payout.id}
                title={`${payout.amount} ${payout.title}`}
                detail={
                  <>
                    {payout.reversed ? `Taken back for refunds ${payout.reversed} · ` : ""}
                    {payout.createdAt} · Order <code>{payout.orderId}</code>
                  </>
                }
              />
            ))}
          </RecordList>
        </QueryState>
      </Panel>
      {canRefund ? (
        <Panel
          title="Refund a purchase"
          description="Requires finance authority. Leave the amount blank to refund everything still refundable."
        >
          {refundable.length ? (
            <CommercePageForm
              submitLabel="Request refund"
              destructive
              command={refund}
              dirty={refundDirty}
              onSubmit={onRequestRefund}
            >
              <Field label="Purchase" required error={refundErrors.orderId}>
                <CommerceOptionSelect
                  value={refundDraft.orderId}
                  required
                  disabled={refunding}
                  options={refundable.map((sale) => ({
                    value: sale.orderId,
                    label: `${sale.refundable} refundable · paid ${sale.settledAt}`,
                  }))}
                  onValueChange={(orderId) => onRefundDraftChange({ ...refundDraft, orderId })}
                />
              </Field>
              <Field label="Amount (optional)" description="Up to two decimal places." error={refundErrors.amount}>
                <Input
                  value={refundDraft.amount}
                  disabled={refunding}
                  onChange={(event) => onRefundDraftChange({ ...refundDraft, amount: event.target.value })}
                />
              </Field>
            </CommercePageForm>
          ) : (
            <EmptyState
              title="Nothing to refund"
              description="Every online sale is fully refunded or has a refund in progress."
            />
          )}
        </Panel>
      ) : null}
      <ActionDialog
        open={Boolean(confirming)}
        title="Confirm action"
        description="Apply this settled refund to the invoice? When the purchase is fully refunded, the learner loses access to the offering."
        confirmLabel="Confirm"
        onConfirm={() => {
          if (confirming) onReconcile(confirming.saleId, confirming.refundId);
          setConfirming(undefined);
        }}
        onClose={() => setConfirming(undefined)}
      />
    </PageFrame>
  );
}
