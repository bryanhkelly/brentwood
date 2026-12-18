import { referenceStorage } from "./reference-storage.ts";

/**
 * Browser-local fictional records behind the commerce product pages (online sales, offering prices and urgent
 * alerts). Nothing else reads them, so they live under their own reference key; reset clears them with the rest
 * of the simulation (the `brentwood-reference:` prefix).
 */
export const commercePagesStorageKey = "brentwood-reference:commerce-pages";

export type PriceRecord = {
  id: string;
  amountCents: number;
  currency: string;
  /** ISO instant the price starts. */
  validFrom: string;
  /** ISO instant the price was retired, when it has been. */
  retiredAt?: string;
};

export type AlertRecord = {
  id: string;
  title: string;
  body: string;
  /** Site id, or null for the whole organization. */
  siteId: string | null;
  sentAt: string;
  authorName: string;
  recipientCount: number;
};

export type RefundRecord = {
  id: string;
  amountCents: number;
  state: "pending" | "settled";
  /** Finance applied the settled refund to the invoice. */
  reconciled: boolean;
};

export type SaleRecord = {
  id: string;
  orderId: string;
  paidCents: number;
  settledAt: string;
  refunds: RefundRecord[];
};

export type PayoutAccountState = "none" | "onboarding" | "restricted" | "active";

export type CommercePagesState = {
  prices: Record<string, PriceRecord[]>;
  alerts: AlertRecord[];
  sales: SaleRecord[];
  payoutAccount: PayoutAccountState;
};

export const priceCurrencies = ["USD", "CAD", "EUR", "GBP"] as const;

export function initialCommercePages(): CommercePagesState {
  return {
    prices: {
      "demo-technology": [
        {
          id: "price-1",
          amountCents: 4900,
          currency: "USD",
          validFrom: "2026-08-01T07:00:00.000Z",
          retiredAt: "2026-12-01T08:00:00.000Z",
        },
        { id: "price-2", amountCents: 5900, currency: "USD", validFrom: "2026-12-01T08:00:00.000Z" },
      ],
      "demo-finance": [{ id: "price-3", amountCents: 0, currency: "USD", validFrom: "2026-09-01T07:00:00.000Z" }],
    },
    alerts: [
      {
        id: "alert-1",
        title: "Community Learning Center closed Friday",
        body: "A water main repair closes the Community Learning Center on Friday, December 11. Evening classes meet online through their usual class links.",
        siteId: "center",
        sentAt: "2026-12-10T22:15:00.000Z",
        authorName: "Morgan Patel",
        recipientCount: 48,
      },
    ],
    sales: [
      {
        id: "pay-1",
        orderId: "ord-4f21",
        paidCents: 12000,
        settledAt: "2026-12-02T18:14:00.000Z",
        refunds: [{ id: "ref-1", amountCents: 3000, state: "settled", reconciled: false }],
      },
      {
        id: "pay-2",
        orderId: "ord-77a0",
        paidCents: 6000,
        settledAt: "2026-11-19T00:02:00.000Z",
        refunds: [{ id: "ref-2", amountCents: 6000, state: "settled", reconciled: true }],
      },
      { id: "pay-3", orderId: "ord-8c13", paidCents: 5900, settledAt: "2026-12-14T17:40:00.000Z", refunds: [] },
    ],
    payoutAccount: "onboarding",
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

/** Restores saved records, falling back to the seeded world for anything malformed. */
export function restoreCommercePages(raw: unknown): CommercePagesState {
  const seed = initialCommercePages();
  if (!isRecord(raw)) return seed;
  const prices: Record<string, PriceRecord[]> = { ...seed.prices };
  if (isRecord(raw.prices))
    for (const [id, rows] of Object.entries(raw.prices))
      if (Array.isArray(rows))
        prices[id] = rows.filter(
          (row): row is PriceRecord =>
            isRecord(row) &&
            typeof row.id === "string" &&
            typeof row.amountCents === "number" &&
            typeof row.currency === "string" &&
            typeof row.validFrom === "string",
        );
  const alerts = Array.isArray(raw.alerts)
    ? raw.alerts.filter(
        (row): row is AlertRecord =>
          isRecord(row) && typeof row.id === "string" && typeof row.title === "string" && typeof row.body === "string",
      )
    : seed.alerts;
  const sales = Array.isArray(raw.sales)
    ? raw.sales.filter(
        (row): row is SaleRecord =>
          isRecord(row) &&
          typeof row.id === "string" &&
          typeof row.paidCents === "number" &&
          Array.isArray(row.refunds),
      )
    : seed.sales;
  const payoutAccount = (["none", "onboarding", "restricted", "active"] as const).find(
    (state) => state === raw.payoutAccount,
  );
  return { prices, alerts, sales, payoutAccount: payoutAccount ?? seed.payoutAccount };
}

export function readCommercePages(): CommercePagesState {
  try {
    return restoreCommercePages(JSON.parse(referenceStorage.local.getItem(commercePagesStorageKey) ?? "null"));
  } catch {
    return initialCommercePages();
  }
}

/** Saves the records; false when browser storage refused them (the change still applies for this visit). */
export function writeCommercePages(state: CommercePagesState): boolean {
  try {
    referenceStorage.local.setItem(commercePagesStorageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function nextId(prefix: string, ids: readonly string[]) {
  return prefix + (Math.max(0, ...ids.map((id) => Number(id.slice(prefix.length)) || 0)) + 1);
}

/** Parses a typed amount with up to two decimals into cents; null when invalid. */
export function parseAmount(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(trimmed)) return null;
  return Math.round(Number(trimmed) * 100);
}

export function priceState(row: PriceRecord, now: Date): "scheduled" | "current" | "retired" {
  if (row.retiredAt) return "retired";
  return new Date(row.validFrom) > now ? "scheduled" : "current";
}

export function publishPrice(
  state: CommercePagesState,
  offeringId: string,
  draft: { amount: string; currency: string; validFrom: string },
  now: Date,
): { state: CommercePagesState; errors: Partial<Record<"amount" | "currency" | "validFrom", string>> } {
  const errors: Partial<Record<"amount" | "currency" | "validFrom", string>> = {};
  const amountCents = parseAmount(draft.amount);
  if (amountCents === null) errors.amount = "Enter an amount with up to two decimal places.";
  if (!priceCurrencies.some((code) => code === draft.currency)) errors.currency = "Choose a supported currency.";
  let validFrom = now.toISOString();
  if (draft.validFrom) {
    const start = new Date(draft.validFrom);
    if (Number.isNaN(start.getTime())) errors.validFrom = "Enter a valid date and time.";
    else validFrom = start.toISOString();
  }
  if (Object.keys(errors).length || amountCents === null) return { state, errors };
  const all = Object.values(state.prices).flat();
  const row: PriceRecord = {
    id: nextId(
      "price-",
      all.map((item) => item.id),
    ),
    amountCents,
    currency: draft.currency,
    validFrom,
  };
  return {
    state: { ...state, prices: { ...state.prices, [offeringId]: [...(state.prices[offeringId] ?? []), row] } },
    errors,
  };
}

export function retirePrice(state: CommercePagesState, offeringId: string, priceId: string, now: Date) {
  const rows = state.prices[offeringId] ?? [];
  if (!rows.some((row) => row.id === priceId && !row.retiredAt)) return state;
  return {
    ...state,
    prices: {
      ...state.prices,
      [offeringId]: rows.map((row) => (row.id === priceId ? { ...row, retiredAt: now.toISOString() } : row)),
    },
  };
}

export function alertErrors(draft: { siteId: string; title: string; body: string }, siteIds: readonly string[]) {
  const errors: Partial<Record<"siteId" | "title" | "body", string>> = {};
  if (draft.siteId && !siteIds.includes(draft.siteId)) errors.siteId = "Choose an active site.";
  if (!draft.title.trim()) errors.title = "Enter a title.";
  else if (draft.title.trim().length > 120) errors.title = "Use 120 characters or fewer.";
  if (!draft.body.trim()) errors.body = "Enter the message.";
  return errors;
}

export function sendAlert(
  state: CommercePagesState,
  draft: { siteId: string; title: string; body: string },
  authorName: string,
  recipientCount: number,
  now: Date,
): { state: CommercePagesState; alert: AlertRecord } {
  const alert: AlertRecord = {
    id: nextId(
      "alert-",
      state.alerts.map((row) => row.id),
    ),
    title: draft.title.trim(),
    body: draft.body.trim(),
    siteId: draft.siteId || null,
    sentAt: now.toISOString(),
    authorName,
    recipientCount,
  };
  return { state: { ...state, alerts: [alert, ...state.alerts] }, alert };
}

/** Amount still refundable: paid less every refund requested or settled. */
export function refundableCents(sale: SaleRecord) {
  return sale.paidCents - sale.refunds.reduce((sum, row) => sum + row.amountCents, 0);
}

export function requestRefund(
  state: CommercePagesState,
  draft: { orderId: string; amount: string },
): { state: CommercePagesState; errors: Partial<Record<"orderId" | "amount", string>>; amountCents?: number } {
  const sale = state.sales.find((row) => row.orderId === draft.orderId);
  if (!sale || refundableCents(sale) <= 0) return { state, errors: { orderId: "Choose a purchase to refund." } };
  const remaining = refundableCents(sale);
  const amountCents = draft.amount.trim() ? parseAmount(draft.amount) : remaining;
  if (amountCents === null || amountCents <= 0)
    return { state, errors: { amount: "Enter an amount with up to two decimal places." } };
  if (amountCents > remaining) return { state, errors: { amount: "Enter no more than the refundable amount." } };
  const refund: RefundRecord = {
    id: nextId(
      "ref-",
      state.sales.flatMap((row) => row.refunds.map((item) => item.id)),
    ),
    amountCents,
    state: "pending",
    reconciled: false,
  };
  return {
    state: {
      ...state,
      sales: state.sales.map((row) => (row.id === sale.id ? { ...row, refunds: [...row.refunds, refund] } : row)),
    },
    errors: {},
    amountCents,
  };
}

/** The payment provider settles every pending refund (the simulated provider check on refresh). */
export function settlePendingRefunds(state: CommercePagesState): CommercePagesState {
  if (!state.sales.some((sale) => sale.refunds.some((row) => row.state === "pending"))) return state;
  return {
    ...state,
    sales: state.sales.map((sale) => ({
      ...sale,
      refunds: sale.refunds.map((row) => (row.state === "pending" ? { ...row, state: "settled" as const } : row)),
    })),
  };
}

export function reconcileRefund(state: CommercePagesState, saleId: string, refundId: string): CommercePagesState {
  return {
    ...state,
    sales: state.sales.map((sale) =>
      sale.id === saleId
        ? {
            ...sale,
            refunds: sale.refunds.map((row) =>
              row.id === refundId && row.state === "settled" ? { ...row, reconciled: true } : row,
            ),
          }
        : sale,
    ),
  };
}

/** One step of the simulated provider onboarding: none → onboarding → restricted → active. */
export function advancePayoutSetup(state: CommercePagesState): CommercePagesState {
  const next: Record<PayoutAccountState, PayoutAccountState> = {
    none: "onboarding",
    onboarding: "restricted",
    restricted: "active",
    active: "active",
  };
  return { ...state, payoutAccount: next[state.payoutAccount] };
}
