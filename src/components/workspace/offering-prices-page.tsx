import { useState } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { CommerceOptionSelect, CommercePageForm } from "./commerce-page-form";
import { DirectoryTable } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import type { QueryViewState } from "./query-state";
import { Panel, StatusBadge } from "./workspace-panel";

/** A published price, already formatted by the caller. */
export type OfferingPriceRow = {
  id: string;
  /** Formatted amount and currency, such as "$49.00". */
  price: string;
  state: "scheduled" | "current" | "retired";
  validFrom: string;
  /** Formatted end, or undefined when the price is open ended. */
  validTo?: string;
};

/** Amount as typed, an ISO currency code and an optional `datetime-local` start. */
export type OfferingPriceDraft = { amount: string; currency: string; validFrom: string };

export type OfferingPricesPageProps = {
  frameId?: string;
  offeringVersionId: string;
  catalogHref: string;
  prices: QueryViewState;
  items: readonly OfferingPriceRow[];
  onRetry?: () => void;
  retirement: PageCommandState;
  /** The price whose retirement is in progress. */
  retiringId?: string;
  /** Called after the person confirms. */
  onRetire: (id: string) => void;
  currencies: readonly string[];
  draft: OfferingPriceDraft;
  onDraftChange: (draft: OfferingPriceDraft) => void;
  /** Unsent or failed edits the person would lose by leaving. */
  dirty?: boolean;
  errors?: Partial<Record<keyof OfferingPriceDraft, string>>;
  publish: PageCommandState;
  onPublish: () => void;
};

/** Publisher price setup for one offering version. Becomuna collects payment as merchant of record. */
export function OfferingPricesPage({
  frameId,
  offeringVersionId,
  catalogHref,
  prices,
  items,
  onRetry,
  retirement,
  retiringId,
  onRetire,
  currencies,
  draft,
  onDraftChange,
  dirty,
  errors = {},
  publish,
  onPublish,
}: OfferingPricesPageProps) {
  const [confirming, setConfirming] = useState<OfferingPriceRow>();
  const publishing = publish.kind === "pending";
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Offering prices"
        subtitle={<code>{offeringVersionId}</code>}
        actions={
          <Button asChild variant="outline">
            <a href={catalogHref}>Catalog</a>
          </Button>
        }
      />
      <Notice tone="info">
        Becomuna is the merchant of record. Learners pay Becomuna through hosted checkout and receive a Becomuna
        invoice. A price of 0 makes the offering free. Published prices are immutable; retire a price and publish a new
        one to change it.
      </Notice>
      <Panel title="Price schedule" description="Prices for this offering version, as the server records them.">
        <Stack>
          <DirectoryTable
            label="Offering prices"
            caption="Published prices and their validity windows."
            rows={items}
            state={prices}
            onRetry={onRetry}
            rowKey={(row) => row.id}
            columns={[
              {
                id: "amount",
                title: "Price",
                render: (row) => <Typography weight="strong">{row.price}</Typography>,
              },
              { id: "state", title: "State", render: (row) => <StatusBadge>{row.state}</StatusBadge> },
              { id: "from", title: "Valid from", render: (row) => row.validFrom },
              { id: "to", title: "Valid to", render: (row) => row.validTo ?? "Open ended" },
              {
                id: "action",
                title: "Action",
                render: (row) => (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={row.state === "retired" || Boolean(retiringId)}
                    loading={retiringId === row.id}
                    onClick={() => setConfirming(row)}
                  >
                    Retire
                  </Button>
                ),
              },
            ]}
            empty={
              <EmptyState
                title="No prices published"
                description="Learners cannot purchase this offering until a current price exists."
              />
            }
          />
          <PageCommandNotice state={retirement} />
        </Stack>
      </Panel>
      <Panel title="Publish price" description="Requires finance authority for the publishing organization.">
        <CommercePageForm submitLabel="Publish price" command={publish} dirty={dirty} onSubmit={onPublish}>
          <Field
            label="Amount"
            description="Up to two decimal places. Enter 0 for free."
            required
            error={errors.amount}
          >
            <Input
              value={draft.amount}
              required
              disabled={publishing}
              onChange={(event) => onDraftChange({ ...draft, amount: event.target.value })}
            />
          </Field>
          <Field label="Currency" required error={errors.currency}>
            <CommerceOptionSelect
              value={draft.currency}
              required
              disabled={publishing}
              options={currencies.map((code) => ({ value: code, label: code }))}
              onValueChange={(currency) => onDraftChange({ ...draft, currency })}
            />
          </Field>
          <Field
            label="Available from (local time, optional)"
            description="Leave blank to make the price available now."
            error={errors.validFrom}
          >
            <Input
              type="datetime-local"
              value={draft.validFrom}
              disabled={publishing}
              onChange={(event) => onDraftChange({ ...draft, validFrom: event.target.value })}
            />
          </Field>
        </CommercePageForm>
      </Panel>
      <ActionDialog
        open={Boolean(confirming)}
        title="Confirm action"
        description={`Retire ${confirming?.price ?? ""} now? Learners can no longer start a purchase at this price. Existing orders keep their terms.`}
        confirmLabel="Confirm"
        onConfirm={() => {
          if (confirming) onRetire(confirming.id);
          setConfirming(undefined);
        }}
        onClose={() => setConfirming(undefined)}
      />
    </PageFrame>
  );
}
