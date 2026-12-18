import { useEffect, useState } from "react";
import {
  DashboardPanel,
  FundingWorkspacePage,
  Inline,
  Link,
  MyPurchaseReceiptPage,
  MyPurchasesPage,
  OfferingPricesPage,
  OrganizationAlertPage,
  OrganizationAlertsPage,
  OrganizationInvoicePage,
  OrganizationOnlineSalesPage,
  PurchaseReturnPage,
  Typography,
  type InstitutionalEvidenceRow,
  type MyPurchaseAccess,
  type MyPurchaseInvoice,
  type OfferingPriceDraft,
  type OnlineSale,
  type OnlineSaleDispute,
  type OnlineSaleRefundDraft,
  type OrganizationAlertDraft,
  type PageCommandState,
  type PurchaseReceiptDetails,
  type QueryViewState,
  type ReportChartSpec,
  type ReportMeasureContext,
  type SellerPayout,
  type SupplierPayout,
} from "@becomuna/brentwood";
import { changeBilling, changePurchase } from "../../src/reference/fixtures/commerce-state";
import {
  advancePayoutSetup,
  alertErrors,
  priceCurrencies,
  priceState,
  publishPrice,
  readCommercePages,
  reconcileRefund,
  refundableCents,
  requestRefund,
  retirePrice,
  sendAlert,
  settlePendingRefunds,
  writeCommercePages,
  type CommercePagesState,
} from "./commerce-pages-state";
import { seededOrganizationId } from "./institution-state";
import { referenceOfferings } from "./reference-offerings";
import { navigate } from "./reference-navigation";
import { routes, type resolveRoute } from "./routes";
import type { PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

const kinds = new Set([
  "onlineSales",
  "offeringPrices",
  "urgentAlerts",
  "urgentAlert",
  "myPurchases",
  "purchaseReceipt",
  "purchaseReturn",
  "organizationFunding",
  "organizationInvoice",
]);

export function ownsCommercePageRoute(route: Route) {
  return kinds.has(route.kind);
}

/** Commerce, purchase and urgent-alert product pages, rendered by their canonical Brentwood exports. */
export function renderCommercePageRoute({
  route,
  state,
  update,
  epoch,
  actorName,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  epoch: number;
  actorName: string;
}) {
  if (route.kind === "onlineSales") return <OnlineSales key={epoch} />;
  if (route.kind === "offeringPrices")
    return <OfferingPrices key={route.offeringVersionId + epoch} state={state} offeringId={route.offeringVersionId} />;
  if (route.kind === "urgentAlerts") return <UrgentAlerts key={epoch} state={state} actorName={actorName} />;
  if (route.kind === "urgentAlert") return <UrgentAlert key={route.alertId + epoch} state={state} id={route.alertId} />;
  if (route.kind === "myPurchases") return <MyPurchases key={epoch} state={state} />;
  if (route.kind === "purchaseReceipt") {
    const details = purchaseReceipts(state).find((row) => row.id === route.invoiceId)?.details;
    return (
      <MyPurchaseReceiptPage
        purchasesHref={"#" + routes.myPurchases.path}
        receipt={details ? { kind: "ready" } : { kind: "unavailable", message: "This receipt is not available." }}
        details={details}
      />
    );
  }
  if (route.kind === "purchaseReturn")
    return (
      <PurchaseReturn
        key={(route.outcome ?? "invalid") + epoch}
        state={state}
        update={update}
        outcome={route.outcome}
      />
    );
  if (route.kind === "organizationFunding") return <OrganizationFunding key={epoch} state={state} />;
  if (route.kind === "organizationInvoice") return <OrganizationInvoice state={state} update={update} />;
  return null;
}

const dateTime = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Los_Angeles",
});
const formatDate = (iso: string) => dateTime.format(new Date(iso));
function money(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}

/** Page-local records persisted under their own reference key. */
function useCommercePages() {
  const [records, setRecords] = useState<CommercePagesState>(readCommercePages);
  const save = (next: CommercePagesState) => {
    setRecords(next);
    return writeCommercePages(next);
  };
  return [records, save] as const;
}

const storageFailure = "Saved for this visit only. Browser storage is unavailable.";

// Online sales ---------------------------------------------------------------------------------------------

const disputes: readonly OnlineSaleDispute[] = [
  {
    id: "dp-1",
    amount: "$60.00",
    state: "needs_response",
    reason: "product_not_received",
    openedAt: "Dec 10, 2026, 9:00 AM",
    evidenceDueBy: "Dec 24, 2026, 11:59 PM",
    orderId: "ord-91bc",
    paymentReference: "pi_3Qx8",
  },
  {
    id: "dp-2",
    amount: "$30.00",
    state: "won",
    reason: "fraudulent",
    openedAt: "Oct 3, 2026, 1:20 PM",
    closedAt: "Oct 28, 2026, 8:45 AM",
    orderId: "ord-1a2b",
    paymentReference: "pi_2Lm4",
  },
];
const feePercent = 7.5;

function OnlineSales() {
  const [records, save] = useCommercePages();
  const [reconciliation, setReconciliation] = useState<PageCommandState>({ kind: "idle" });
  const [refund, setRefund] = useState<PageCommandState>({ kind: "idle" });
  const [payoutSetup, setPayoutSetup] = useState<PageCommandState>({ kind: "idle" });
  const [draft, setDraft] = useState<OnlineSaleRefundDraft>({ orderId: "", amount: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof OnlineSaleRefundDraft, string>>>({});
  const saleItems: OnlineSale[] = records.sales.map((sale) => {
    const refundable = refundableCents(sale);
    return {
      id: sale.id,
      orderId: sale.orderId,
      paid: money(sale.paidCents),
      lineState: refundable <= 0 && sale.refunds.every((row) => row.reconciled) ? "refunded" : "paid",
      settledAt: formatDate(sale.settledAt),
      refundable: money(Math.max(0, refundable)),
      canRequestRefund: refundable > 0,
      refunds: sale.refunds.map((row) => ({
        id: row.id,
        amount: money(row.amountCents),
        state: row.reconciled ? "reconciled" : row.state,
        canReconcile: row.state === "settled" && !row.reconciled,
      })),
    };
  });
  const active = records.payoutAccount === "active";
  const payoutItems: SellerPayout[] = active
    ? records.sales.map((sale) => {
        const fee = Math.round((sale.paidCents * feePercent) / 100);
        const reversed = sale.refunds.filter((row) => row.state === "settled").reduce((s, r) => s + r.amountCents, 0);
        return {
          id: "tr-" + sale.id.slice(4),
          gross: money(sale.paidCents),
          fee: money(fee),
          net: money(Math.max(0, sale.paidCents - fee - reversed)),
          ...(reversed ? { reversed: money(reversed) } : {}),
          createdAt: formatDate(sale.settledAt),
          orderId: sale.orderId,
        };
      })
    : [];
  const supplierPayoutItems: SupplierPayout[] = active
    ? [
        {
          id: "st-1",
          amount: "$8.40",
          title: "Practical Digital Skills",
          createdAt: "Dec 9, 2026, 6:00 AM",
          orderId: "ord-4f21",
        },
      ]
    : [];
  return (
    <OrganizationOnlineSalesPage
      billingHref={"#" + routes.organizationInvoice.path}
      canRefund
      onRefresh={() => {
        const next = settlePendingRefunds(records);
        if (next !== records) save(next);
        setReconciliation(
          next !== records
            ? {
                kind: "accepted",
                detail: "The payment provider settled pending refunds. Reconcile them to end access.",
              }
            : { kind: "idle" },
        );
      }}
      sales={{ kind: "ready" }}
      saleItems={saleItems}
      reconciliation={reconciliation}
      onReconcile={(saleId, refundId) => {
        const saved = save(reconcileRefund(records, saleId, refundId));
        setReconciliation({ kind: "accepted", detail: saved ? "Refund reconciled." : storageFailure });
      }}
      disputes={{ kind: "ready" }}
      disputeItems={disputes}
      payoutAccount={{ kind: "ready" }}
      payoutsAvailable
      account={
        records.payoutAccount === "none"
          ? undefined
          : { state: records.payoutAccount, feePercent: feePercent.toFixed(2), checkedAt: "Dec 17, 2026, 3:30 PM" }
      }
      payoutSetup={payoutSetup}
      onSetUpPayouts={() => {
        save(advancePayoutSetup(records));
        setPayoutSetup({ kind: "idle" });
      }}
      payouts={{ kind: "ready" }}
      payoutItems={payoutItems}
      supplierPayouts={{ kind: "ready" }}
      supplierPayoutItems={supplierPayoutItems}
      refundDraft={draft}
      onRefundDraftChange={(next) => {
        setDraft(next);
        setErrors({});
        setRefund({ kind: "idle" });
      }}
      refundDirty={refund.kind !== "accepted" && (draft.orderId !== "" || draft.amount !== "")}
      refundErrors={errors}
      refund={refund}
      onRequestRefund={() => {
        const result = requestRefund(records, draft);
        setErrors(result.errors);
        if (!result.amountCents) {
          setRefund({ kind: "failed", detail: "Check the highlighted fields." });
          return;
        }
        const saved = save(result.state);
        setDraft({ orderId: "", amount: "" });
        setRefund({
          kind: "accepted",
          detail:
            "Refund requested. It completes when the payment provider confirms it. Refund of " +
            money(result.amountCents) +
            " is pending." +
            (saved ? "" : " " + storageFailure),
        });
      }}
    />
  );
}

// Offering prices ------------------------------------------------------------------------------------------

function OfferingPrices({ state, offeringId }: { state: PilotState; offeringId: string }) {
  const [records, save] = useCommercePages();
  const [retirement, setRetirement] = useState<PageCommandState>({ kind: "idle" });
  const [publish, setPublish] = useState<PageCommandState>({ kind: "idle" });
  const [draft, setDraft] = useState<OfferingPriceDraft>({ amount: "", currency: "USD", validFrom: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof OfferingPriceDraft, string>>>({});
  const offering = referenceOfferings(state).find((row) => row.id === offeringId);
  const now = new Date();
  const rows = records.prices[offeringId] ?? [];
  const prices: QueryViewState = offering
    ? { kind: "ready" }
    : { kind: "unavailable", message: "This offering version is not in the catalog." };
  return (
    <OfferingPricesPage
      offeringVersionId={offering ? offeringId + " · " + offering.title : offeringId}
      catalogHref={"#" + routes.catalog.path}
      prices={prices}
      items={rows.map((row) => ({
        id: row.id,
        price: money(row.amountCents, row.currency),
        state: priceState(row, now),
        validFrom: formatDate(row.validFrom),
        validTo: row.retiredAt ? formatDate(row.retiredAt) : undefined,
      }))}
      retirement={retirement}
      onRetire={(id) => {
        const saved = save(retirePrice(records, offeringId, id, new Date()));
        setRetirement({
          kind: "accepted",
          detail: saved ? "Price retired. Existing orders keep their terms." : storageFailure,
        });
      }}
      currencies={priceCurrencies}
      draft={draft}
      onDraftChange={(next) => {
        setDraft(next);
        setErrors({});
        setPublish({ kind: "idle" });
      }}
      dirty={publish.kind !== "accepted" && draft.amount !== ""}
      errors={errors}
      publish={publish}
      onPublish={() => {
        if (!offering) return;
        const result = publishPrice(records, offeringId, draft, new Date());
        setErrors(result.errors);
        if (result.state === records) {
          setPublish({ kind: "failed", detail: "Check the highlighted fields." });
          return;
        }
        const saved = save(result.state);
        const row = result.state.prices[offeringId]!.at(-1)!;
        setDraft({ amount: "", currency: draft.currency, validFrom: "" });
        setPublish({
          kind: "accepted",
          detail:
            "Price published: " +
            money(row.amountCents, row.currency) +
            (priceState(row, new Date()) === "scheduled"
              ? " from " + formatDate(row.validFrom) + "."
              : ", current now.") +
            (saved ? "" : " " + storageFailure),
        });
      }}
    />
  );
}

// Urgent alerts --------------------------------------------------------------------------------------------

function organizationSites(state: PilotState) {
  return state.institutions.sites.filter(
    (row) => row.organizationId === seededOrganizationId && row.status === "active",
  );
}

function siteName(state: PilotState, id: string | null) {
  return id ? (state.institutions.sites.find((row) => row.id === id)?.name ?? "A former site") : null;
}

function UrgentAlerts({ state, actorName }: { state: PilotState; actorName: string }) {
  const [records, save] = useCommercePages();
  const [draft, setDraft] = useState<OrganizationAlertDraft>({ siteId: "", title: "", body: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof OrganizationAlertDraft, string>>>({});
  const [send, setSend] = useState<PageCommandState>({ kind: "idle" });
  const [sentId, setSentId] = useState<string>();
  const sites = organizationSites(state);
  return (
    <OrganizationAlertsPage
      organizationHref={"#" + routes.organization.path}
      alerts={{ kind: "ready" }}
      items={records.alerts.map((row) => ({
        id: row.id,
        title: row.title,
        href: "#" + urgentAlertPath(row.id),
        sentAt: formatDate(row.sentAt),
        siteName: siteName(state, row.siteId),
        recipientCount: row.recipientCount,
        authorName: row.authorName,
      }))}
      sites={sites.map((row) => ({ id: row.id, name: row.name }))}
      draft={draft}
      onDraftChange={(next) => {
        setDraft(next);
        setErrors({});
        if (send.kind !== "idle") setSend({ kind: "idle" });
        setSentId(undefined);
      }}
      dirty={send.kind !== "accepted" && (draft.title !== "" || draft.body !== "")}
      errors={errors}
      send={send}
      onSend={() => {
        const found = alertErrors(
          draft,
          sites.map((row) => row.id),
        );
        setErrors(found);
        if (Object.keys(found).length) {
          setSend({ kind: "failed", detail: "Check the highlighted fields." });
          return;
        }
        const result = sendAlert(records, draft, actorName, draft.siteId ? 48 : 126, new Date());
        const saved = save(result.state);
        setDraft({ siteId: "", title: "", body: "" });
        setSentId(result.alert.id);
        setSend({
          kind: "accepted",
          detail:
            "Alert sent to " +
            (siteName(state, result.alert.siteId)
              ? "everyone at " + siteName(state, result.alert.siteId)
              : "the whole organization") +
            "." +
            (saved ? "" : " " + storageFailure),
        });
      }}
      sentAlertHref={sentId ? "#" + urgentAlertPath(sentId) : undefined}
    />
  );
}

export function urgentAlertPath(id: string) {
  return "/alerts/" + encodeURIComponent(id);
}

function UrgentAlert({ state, id }: { state: PilotState; id: string }) {
  const [records] = useCommercePages();
  const alert = records.alerts.find((row) => row.id === id);
  const organization = state.institutions.organizations.find((row) => row.id === seededOrganizationId);
  return (
    <OrganizationAlertPage
      notificationsHref={"#" + routes.notifications.path}
      alert={alert ? { kind: "ready" } : { kind: "unavailable", message: "This alert is not available." }}
      details={
        alert
          ? {
              organizationName: organization?.name ?? "Community Learning Network",
              title: alert.title,
              siteName: siteName(state, alert.siteId),
              sentAt: formatDate(alert.sentAt),
              body: alert.body,
            }
          : undefined
      }
    />
  );
}

// My purchases and purchase return -------------------------------------------------------------------------

const seller = "Community Learning Network";

/** The person's receipts, newest first, from the shared commerce snapshot plus two closed fictional receipts. */
function purchaseReceipts(state: PilotState): { id: string; issuedAt: string; details: PurchaseReceiptDetails }[] {
  const receipts: { id: string; issuedAt: string; details: PurchaseReceiptDetails }[] = [];
  const purchase = state.commerce.purchase.status;
  if (purchase !== "review" && purchase !== "failed") {
    const paid = purchase === "settled" || purchase === "fulfilled";
    receipts.push({
      id: "inv-2048",
      issuedAt: "Dec 16, 2026",
      details: {
        status: paid ? "paid" : "awaiting",
        issuedAt: "Dec 16, 2026",
        total: "USD 60.00",
        paid: paid ? "USD 60.00" : "USD 0.00",
        balanceDue: paid ? undefined : "USD 60.00",
        seller,
        invoiceState: "Issued",
        reference: "INV-2048",
        lines: [
          { id: "line-1", description: "Digital skills workshop · four facilitated sessions", amount: "USD 60.00" },
        ],
      },
    });
  }
  const billing = state.commerce.billing;
  const settled = billing === "settled" || billing === "refundPending";
  const paid = settled ? "USD 120.00" : billing === "refunded" ? "USD 90.00" : "USD 60.00";
  const balance = settled ? undefined : billing === "refunded" ? "USD 30.00" : "USD 60.00";
  receipts.push(
    {
      id: "inv-1042",
      issuedAt: "Nov 15, 2026",
      details: {
        status: balance ? "awaiting" : "paid",
        issuedAt: "Nov 15, 2026",
        total: "USD 120.00",
        paid,
        balanceDue: balance,
        seller,
        invoiceState: "Issued",
        reference: "INV-1042",
        lines: [
          { id: "line-1", description: "Digital skills workshop · Taylor Lee", amount: "USD 120.00" },
          { id: "line-2", description: "Workshop materials", amount: null },
        ],
      },
    },
    {
      id: "inv-0917",
      issuedAt: "Oct 3, 2026",
      details: {
        status: "paid",
        issuedAt: "Oct 3, 2026",
        total: "USD 25.00",
        paid: "USD 25.00",
        seller,
        invoiceState: "Issued",
        reference: "INV-0917",
        lines: [{ id: "line-1", description: "Online safety basics", amount: "USD 25.00" }],
      },
    },
    {
      id: "inv-0833",
      issuedAt: "Aug 12, 2026",
      details: {
        status: "paid",
        issuedAt: "Aug 12, 2026",
        total: "USD 49.00",
        paid: "USD 49.00",
        seller,
        invoiceState: "Issued",
        reference: "INV-0833",
        lines: [{ id: "line-1", description: "Technology for Older Adults", amount: "USD 49.00" }],
      },
    },
  );
  return receipts;
}

const receiptPageSize = 2;

function MyPurchases({ state }: { state: PilotState }) {
  const [page, setPage] = useState(0);
  const receipts = purchaseReceipts(state);
  const pageItems: MyPurchaseInvoice[] = receipts
    .slice(page * receiptPageSize, (page + 1) * receiptPageSize)
    .map((row) => ({
      id: row.id,
      href: "#" + purchaseReceiptPath(row.id),
      total: row.details.total,
      due: row.details.balanceDue,
      issuedAt: row.issuedAt,
    }));
  const accessItems: MyPurchaseAccess[] = [
    ...(state.commerce.purchase.status === "fulfilled"
      ? [{ id: "ent-3", title: "Digital skills workshop", state: "active", active: true }]
      : []),
    { id: "ent-2", title: "Technology for Older Adults", state: "active", active: true, validUntil: "Jun 30, 2027" },
    { id: "ent-1", title: "Online safety basics", state: "expired", active: false, validUntil: "Nov 30, 2026" },
  ];
  return (
    <MyPurchasesPage
      access={{ kind: "ready" }}
      accessItems={accessItems}
      receipts={{ kind: "ready" }}
      receiptItems={pageItems}
      canGoToFirstPage={page > 0}
      canGoToNextPage={(page + 1) * receiptPageSize < receipts.length}
      onFirstPage={() => setPage(0)}
      onNextPage={() => setPage(page + 1)}
    />
  );
}

export function purchaseReceiptPath(id: string) {
  return routes.myPurchases.path + "/" + encodeURIComponent(id);
}

function PurchaseReturn({
  state,
  update,
  outcome,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  outcome: "complete" | "cancelled" | null;
}) {
  const record = state.commerce.purchase;
  const status =
    record.status === "settled" || record.status === "fulfilled"
      ? ("paid" as const)
      : record.status === "pending" || record.status === "failed"
        ? ("awaiting" as const)
        : undefined;
  const [waiting, setWaiting] = useState(outcome === "complete" && status === "awaiting");
  const [payment, setPayment] = useState<PageCommandState>({ kind: "idle" });
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setWaiting(false), 1200);
    return () => clearTimeout(timer);
  }, [waiting]);
  const purchasesHref = "#" + routes.myPurchases.path;
  // No order has been submitted yet, so the return link identifies no purchase.
  if (!outcome || !status) return <PurchaseReturnPage invalidLink purchasesHref={purchasesHref} />;
  return (
    <PurchaseReturnPage
      outcome={outcome}
      status={status}
      purchasesLink={{ href: purchasesHref, label: "My purchases" }}
      organizationPurchase={false}
      discoverHref={"#" + routes.discovery.path}
      waiting={waiting}
      invoice={{ kind: "ready" }}
      receipt={purchaseReceipts(state).find((row) => row.id === "inv-2048")?.details}
      onCheckAgain={() => {
        // The simulated provider confirms the pending payment.
        update({ ...state, commerce: { ...state.commerce, purchase: changePurchase(record, "payment") } });
      }}
      payment={payment}
      onReturnToPayment={() => {
        setPayment({ kind: "pending" });
        navigate(routes.purchase.path);
      }}
    />
  );
}

// Organization invoice -------------------------------------------------------------------------------------

function OrganizationInvoice({ state, update }: { state: PilotState; update: (next: PilotState) => void }) {
  const status = state.commerce.billing;
  const settled = status === "settled" || status === "refundPending";
  const persist = (action: Parameters<typeof changeBilling>[1]) =>
    update({ ...state, commerce: { ...state.commerce, billing: changeBilling(status, action) } });
  return (
    <OrganizationInvoicePage
      title="Invoice INV-1042"
      subtitle="Community Learning Network billing · Illustrative issued invoice and settlement history. No actual financial transaction."
      payer="Jordan Lee"
      learner="Taylor Lee"
      offering="Digital skills workshop"
      due="December 15, 2026"
      total="USD 120.00"
      paid={settled ? "USD 120.00" : status === "refunded" ? "USD 90.00" : "USD 60.00"}
      balance={settled ? "USD 0.00" : status === "refunded" ? "USD 30.00" : "USD 60.00"}
      refundDescription="Request a USD 30.00 refund against the settled payment. This does not itself revoke access."
      paymentDescription="Submit USD 60.00 against the outstanding invoice balance."
      state={status}
      onPay={() => persist("pay")}
      onRefund={() => persist("refund")}
      onRefreshPayment={() => persist("payment")}
      onRefreshRefund={() => persist("refund-status")}
    />
  );
}

// Funding --------------------------------------------------------------------------------------------------

const fundingPeriods = {
  current: { label: "Sep–Dec 2026", asOf: "December 18, 2026" },
  prior: { label: "Jun–Aug 2026", asOf: "August 31, 2026" },
} as const;
type FundingPeriod = keyof typeof fundingPeriods;
const seededCommitments: Record<FundingPeriod, InstitutionalEvidenceRow[]> = {
  current: [
    {
      id: "FC-101",
      name: "Community Skills Fund",
      region: "Community Learning Center",
      value: 18000,
      source: "Signed award letter CSF-2026-04",
      status: "Signed",
    },
    {
      id: "FC-102",
      name: "East Bay Workforce Partnership",
      region: "East Bay Learning Center",
      value: 12500,
      source: "Partnership agreement EBWP-17",
      status: "Signed",
    },
  ],
  prior: [
    {
      id: "FC-090",
      name: "Neighborhood Library Foundation",
      region: "Community Learning Center",
      value: 6000,
      source: "Grant agreement NLF-0612",
      status: "Closed",
    },
  ],
};

function OrganizationFunding({ state }: { state: PilotState }) {
  const [period, setPeriod] = useState<FundingPeriod>("current");
  const [scope, setScope] = useState("all");
  const [selected, setSelected] = useState<InstitutionalEvidenceRow | null>(null);
  const sites = organizationSites(state);
  const awards: InstitutionalEvidenceRow[] = (state.opportunities.fundingAwards ?? []).map((award) => ({
    id: award.id,
    name:
      state.opportunities.opportunities.find((row) => row.id === award.opportunityId)?.sponsor ??
      "Sponsored opportunity",
    region: siteName(state, award.site) ?? award.site,
    value: award.amountCents / 100,
    source: award.evidence,
    status: "Awarded (simulated)",
  }));
  const all = [...seededCommitments[period], ...(period === "current" ? awards : [])];
  const scopeLabel = sites.find((row) => row.id === scope)?.name;
  const rows = all.filter((row) => scope === "all" || row.region === scopeLabel);
  const context: ReportMeasureContext = {
    id: "funding.committed.usd",
    definitionVersion: "reference-v1",
    definition: "Signed funding commitments; not cash received",
    unit: "usd",
    population: "Signed commitments to Community Learning Network sites in the selected window",
    aggregation: "Sum of nonoverlapping commitments",
    scope: scopeLabel ?? "All Community Learning Network sites",
    period: fundingPeriods[period].label,
    timeBasis: "Reporting window · Pacific time",
    asOf: fundingPeriods[period].asOf,
    source: "Fictional commitment records and simulated opportunity awards",
    verification: "Illustrative only; not verified production evidence",
    missingValues: "Unreported values are unavailable, not zero",
  };
  const breakdown: ReportChartSpec = {
    kind: "comparison",
    title: "Committed funding by site",
    description: context.definition,
    valueLabel: "Committed USD",
    format: "usd",
    points: sites
      .filter((row) => scope === "all" || row.id === scope)
      .map((site) => ({
        id: site.id,
        label: site.name,
        value: rows.filter((row) => row.region === site.name).reduce((sum, row) => sum + row.value, 0),
      })),
  };
  return (
    <FundingWorkspacePage
      width="dashboard"
      title="Community Learning Network funding"
      funding
      document={false}
      period={period}
      scope={scope}
      periodOptions={[
        { id: "current", label: fundingPeriods.current.label },
        { id: "prior", label: fundingPeriods.prior.label },
      ]}
      scopeOptions={[
        { id: "all", label: "All sites" },
        ...sites.map((row) => ({ id: row.id, label: row.name })),
        { id: "unavailable", label: "Previously selected scope (unavailable)" },
      ]}
      rows={rows}
      total={rows.reduce((sum, row) => sum + row.value, 0)}
      context={context}
      breakdown={breakdown}
      selected={selected}
      onPeriodChange={(id) => setPeriod(id === "prior" ? "prior" : "current")}
      onScopeChange={setScope}
      onSelect={(row) => setSelected(rows.find((item) => item.id === row?.id) ?? null)}
      additionalContent={
        <DashboardPanel title="Funding lifecycle">
          <Typography as="p" variant="body">
            Awards from sponsored opportunities join these commitments once recorded. Claims and reconciled
            disbursements are reviewed in partnerships and funding intelligence.
          </Typography>
          <Inline>
            <Link href={"#" + routes.networkOpportunities.path}>Sponsored opportunities</Link>
            <Link href={"#" + routes.funding.path}>Partnerships &amp; funding intelligence</Link>
            <Link href={"#" + routes.organizationFundingLedger.path}>{routes.organizationFundingLedger.label}</Link>
          </Inline>
        </DashboardPanel>
      }
      boundary="Fictional reference report · Not a published institutional statement."
    />
  );
}
