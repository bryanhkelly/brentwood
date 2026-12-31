import { statusText } from "../ui/status-vocabulary";
import type { WithRecordChoices } from "./record-choice";
import { useState, type ReactNode } from "react";

export type { CommandFormState } from "./command-field-form";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Grid, Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Select } from "../ui/select";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { ActionFooter } from "./action-footer";
import { CommandFieldForm, type CommandFormState } from "./command-field-form";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordList, RecordRow } from "./record-list";
import { RecordFacts } from "./record-layout";
import { Panel, StatusBadge } from "./workspace-panel";

export type PurchaseStatus = "review" | "failed" | "pending" | "settled" | "fulfilled";
/** The purchase review and payment flow. The default presentation. */
export type InstitutionalPurchaseFlowPageProps = PageFrameOptions & {
  presentation?: "purchase";
  organization: boolean;
  payer: string;
  recipient: string;
  amount: string;
  offering: string;
  release: string;
  delivery: string;
  subtitle: string;
  beneficiary: string;
  beneficiaries: readonly { id: string; label: string }[];
  state: PurchaseStatus;
  onBeneficiaryChange: (id: string) => void;
  onSubmitPayment: () => void;
  onRefreshPayment: () => void;
  onRefreshAccess: () => void;
  /** Caller-owned order record and related navigation, shown within the page after the purchase panels. */
  details?: ReactNode;
};

/** A navigation link between commerce workspaces. */
export type CommerceNavigationLink = { href: string; label: string };

/** An institution-owned purchase of an authorized deployment at an agreed price. Quantity stays as typed. */
export type InstitutionalPurchaseDraft = {
  deploymentId: string;
  priceId: string;
  quantity: string;
  confirmed: boolean;
};
/** A direct content license to the organization. Dates are `datetime-local` values; `validTo` may be blank. */
export type ContentLicenseDraft = { courseVersionId: string; validFrom: string; validTo: string; confirmed: boolean };

/**
 * Institutional purchasing commands: the curriculum marketplace and purchase panels the caller owns, an
 * administrative institutional purchase against an authorized deployment, and a direct content license.
 */
export type InstitutionalPurchasingCommandsPageProps = PageFrameOptions &
  (
    | {
        presentation: "commands";
        /** The viewer cannot purchase for this organization. */
        unavailable: true;
      }
    | {
        presentation: "commands";
        unavailable?: false;
        /** Links between commerce workspaces, such as the organization overview and billing. */
        navigation: readonly CommerceNavigationLink[];
        /** Caller-owned curriculum marketplace directory. */
        marketplace?: ReactNode;
        /** Caller-owned curriculum purchases panel. */
        purchases?: ReactNode;
        /** The authorized deployments a purchase can name. */
        deployments: QueryViewState;
        onRetryDeployments?: () => void;
        canGoToFirstPage: boolean;
        canGoToNextPage: boolean;
        onFirstPage: () => void;
        onNextPage: () => void;
        /** Shown when the deployments have loaded. Its deployment options are the loaded page. */
        purchase: WithRecordChoices<CommandFormState<InstitutionalPurchaseDraft>, "priceId"> & {
          deploymentOptions: readonly { value: string; label: string }[];
        };
        license: WithRecordChoices<CommandFormState<ContentLicenseDraft>, "courseVersionId">;
      }
  );

export type InstitutionalPurchasingPageProps =
  InstitutionalPurchaseFlowPageProps | InstitutionalPurchasingCommandsPageProps;

function CommerceNavigation({ label, links }: { label: string; links: readonly CommerceNavigationLink[] }) {
  return (
    <nav aria-label={label}>
      <Inline>
        {links.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
      </Inline>
    </nav>
  );
}

function PagingButtons({
  canGoToFirstPage,
  canGoToNextPage,
  onFirstPage,
  onNextPage,
}: {
  canGoToFirstPage: boolean;
  canGoToNextPage: boolean;
  onFirstPage: () => void;
  onNextPage: () => void;
}) {
  return (
    <Inline>
      <Button type="button" variant="outline" disabled={!canGoToFirstPage} onClick={onFirstPage}>
        First page
      </Button>
      <Button type="button" variant="outline" disabled={!canGoToNextPage} onClick={onNextPage}>
        Next page
      </Button>
    </Inline>
  );
}

function InstitutionalPurchasingCommands(props: InstitutionalPurchasingCommandsPageProps) {
  if (props.unavailable) {
    return (
      <PageFrame id={props.frameId}>
        <EmptyState title="Purchasing unavailable" kind="records" />
      </PageFrame>
    );
  }
  const { frameId, navigation, marketplace, purchases, deployments, onRetryDeployments, purchase, license } = props;
  const loaded = deployments.kind === "ready" && purchase.deploymentOptions.length > 0;
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Purchasing and licensing" subtitle="Buy for your organization and set up content licenses." />
      <Stack gap="relaxed">
        <CommerceNavigation label="Commerce navigation" links={navigation} />
        {marketplace}
        {purchases}
        <Notice tone="attention">
          Use this page for purchases with agreed terms. To buy curriculum from the marketplace, use the marketplace
          instead.
        </Notice>
        <Panel title="Submit purchase">
          <Stack>
            <QueryState
              state={
                deployments.kind === "ready"
                  ? { ...deployments, isEmpty: purchase.deploymentOptions.length === 0 }
                  : deployments
              }
              onRetry={onRetryDeployments}
              empty={<EmptyState title="No programs to choose from" kind="records" />}
            >
              {loaded ? (
                <CommandFieldForm
                  label="Submit purchase"
                  state={purchase}
                  submitLabel="Submit purchase"
                  fields={[
                    {
                      key: "deploymentId",
                      label: "Site program",
                      kind: "select",
                      options: purchase.deploymentOptions,
                      required: true,
                    },
                    { key: "priceId", label: "Agreed price", kind: "record", required: true },
                    { key: "quantity", label: "Quantity", kind: "number", required: true },
                    { key: "confirmed", label: "I can make this purchase and agree to the terms", kind: "checkbox" },
                  ]}
                />
              ) : null}
            </QueryState>
            <PagingButtons {...props} />
          </Stack>
        </Panel>
        <Panel
          title="Issue content license"
          description="The license goes to the selected organization. Payment and course access are set up separately."
        >
          <CommandFieldForm
            label="Issue content license"
            state={license}
            submitLabel="Issue license"
            fields={[
              { key: "courseVersionId", label: "Course version", kind: "record", required: true },
              { key: "validFrom", label: "Valid from (local time)", kind: "datetime-local", required: true },
              { key: "validTo", label: "Valid to (optional, local time)", kind: "datetime-local" },
              { key: "confirmed", label: "I can issue this license and agree to the terms", kind: "checkbox" },
            ]}
          />
        </Panel>
      </Stack>
    </PageFrame>
  );
}

/**
 * Purchasing: the purchase review and payment flow by default, or the institutional purchasing and
 * licensing commands with `presentation="commands"`.
 */
export function InstitutionalPurchasingPage(props: InstitutionalPurchasingPageProps) {
  if (props.presentation === "commands") return <InstitutionalPurchasingCommands {...props} />;
  return <InstitutionalPurchaseFlow {...props} />;
}

function InstitutionalPurchaseFlow({
  organization,
  payer,
  recipient,
  amount,
  offering,
  release,
  delivery,
  subtitle,
  beneficiary,
  beneficiaries,
  state,
  onBeneficiaryChange,
  onSubmitPayment,
  onRefreshPayment,
  onRefreshAccess,
  details,
  frameId,
}: InstitutionalPurchaseFlowPageProps) {
  const [confirm, setConfirm] = useState(false);
  const locked = state === "pending" || state === "settled" || state === "fulfilled";
  return (
    <PageFrame id={frameId}>
      <PageHeader title={organization ? "Curriculum procurement" : "Purchase learning"} subtitle={subtitle} />
      <Stack gap="section">
        <Grid>
          <Panel title="Offering">
            <Stack>
              <RecordFacts
                columns={1}
                items={[
                  { label: "Offering", value: offering },
                  { label: "Release", value: release },
                  { label: "Price", value: amount },
                  {
                    label: "Delivery",
                    value: delivery,
                  },
                ]}
              />
              {!organization && (
                <Field label="Learner">
                  <Select value={beneficiary} disabled={locked} onChange={(e) => onBeneficiaryChange(e.target.value)}>
                    {beneficiaries.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
            </Stack>
          </Panel>
          <Panel title="Purchase summary">
            <Stack>
              <RecordFacts
                columns={1}
                items={[
                  { label: "Payer", value: payer },
                  { label: "Beneficiary", value: recipient },
                  { label: "Amount", value: amount },
                  {
                    label: "Payment",
                    value: (
                      <StatusBadge>
                        {state === "fulfilled"
                          ? "Settled"
                          : state === "settled"
                            ? "Settled"
                            : state === "pending"
                              ? "Pending"
                              : state === "failed"
                                ? "Failed"
                                : "Not submitted"}
                      </StatusBadge>
                    ),
                  },
                  {
                    label: organization ? "License" : "Access",
                    value:
                      state === "fulfilled" ? "Active" : state === "settled" ? "Awaiting fulfillment" : "Not granted",
                  },
                ]}
              />
              {state === "failed" && (
                <Notice tone="danger">
                  Payment failed. No charge was settled. Review and retry the same purchase.
                </Notice>
              )}
              {state === "pending" && <Notice>Payment processing. Refresh status rather than submitting again.</Notice>}
              {state === "settled" && <Notice>Payment settled. Access has not yet been granted.</Notice>}
              {state === "fulfilled" && (
                <Notice tone="success">
                  {organization
                    ? "License active. You can now use this curriculum in a class."
                    : "Access ready. Next, register for a class."}
                </Notice>
              )}
              <ActionFooter layout="inline">
                {!locked && (
                  <Button onClick={() => setConfirm(true)}>
                    {state === "failed" ? "Review retry" : "Review purchase"}
                  </Button>
                )}
                {state === "pending" && <Button onClick={onRefreshPayment}>Refresh payment status</Button>}
                {state === "settled" && <Button onClick={onRefreshAccess}>Refresh access status</Button>}
              </ActionFooter>
            </Stack>
          </Panel>
        </Grid>
        {details}
      </Stack>
      <ActionDialog
        open={confirm}
        title="Confirm purchase"
        description={`${payer} pays ${amount} for ${recipient}. Access is confirmed separately.`}
        confirmLabel="Submit payment"
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          onSubmitPayment();
        }}
      />
    </PageFrame>
  );
}

export type BillingStatus = "partial" | "pending" | "settled" | "refundPending" | "refunded";
/** An invoice's settlement with payment and refund review. The default presentation. */
export type OrganizationInvoiceSettlementPageProps = PageFrameOptions & {
  presentation?: "settlement";
  title: string;
  subtitle: string;
  payer: string;
  learner: string;
  offering: string;
  due: string;
  total: string;
  paid: string;
  balance: string;
  refundDescription: string;
  paymentDescription: string;
  state: BillingStatus;
  onPay: () => void;
  onRefund: () => void;
  onRefreshPayment: () => void;
  onRefreshRefund: () => void;
};

/** An organization record named on an invoice. `href` is omitted when there is no record to open. */
export type BillingParty = { label: string; href?: string };

/** One invoice line, with amounts already formatted. "Unavailable" when the ledger withholds a value. */
export type OrganizationInvoiceLine = {
  id: string;
  description: string;
  amount: string;
  allocated: string;
  outstanding: string;
};

/** One invoice record as the ledger reports it, with amounts already formatted with their currency. */
export type OrganizationInvoiceRecord = {
  issuer: BillingParty;
  /** Omitted when the payer is not an organization. */
  payer?: BillingParty;
  state: string;
  reference: string;
  total: string;
  allocated: string;
  outstanding: string;
  lines: readonly OrganizationInvoiceLine[];
};

/** One institutional invoice record, read only. */
export type OrganizationInvoiceRecordPageProps = PageFrameOptions &
  (
    | {
        presentation: "record";
        /** The viewer cannot read this organization's finance workspace. */
        unavailable: true;
      }
    | {
        presentation: "record";
        unavailable?: false;
        invoicesHref: string;
        invoice: QueryViewState;
        onRetry?: () => void;
        /** Present once the invoice has loaded. */
        record?: OrganizationInvoiceRecord;
        /** Commands the reader may use on this invoice, such as writing to the payer. Shown once it has loaded. */
        actions?: ReactNode;
      }
  );

export type OrganizationInvoicePageProps = OrganizationInvoiceSettlementPageProps | OrganizationInvoiceRecordPageProps;

function PartyFact({ label, party }: { label: string; party: BillingParty }) {
  return (
    <Typography as="p" variant="body">
      {label}: {party.href ? <Link href={party.href}>{party.label}</Link> : party.label}
    </Typography>
  );
}

function FinanceUnavailable({ frameId }: { frameId?: string }) {
  return (
    <PageFrame id={frameId}>
      <EmptyState title="Finance workspace unavailable" kind="records" />
    </PageFrame>
  );
}

function OrganizationInvoiceRecordView(props: OrganizationInvoiceRecordPageProps) {
  if (props.unavailable) return <FinanceUnavailable frameId={props.frameId} />;
  const { frameId, invoicesHref, invoice, onRetry, record, actions } = props;
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Invoice details" actions={record && actions} />
      <Stack gap="relaxed">
        <Link href={invoicesHref}>Back to invoices</Link>
        <QueryState state={invoice} onRetry={onRetry}>
          {record ? (
            <>
              <Panel title="Invoice">
                <Stack gap="compact">
                  <PartyFact label="Issuer" party={record.issuer} />
                  {record.payer ? <PartyFact label="Payer" party={record.payer} /> : null}
                  <Typography as="p">Status: {statusText(record.state)}</Typography>
                  <Typography as="p">Invoice reference: {record.reference}</Typography>
                  <Typography as="p">Total: {record.total}</Typography>
                  <Typography as="p">Allocated: {record.allocated}</Typography>
                  <Typography as="p">Outstanding: {record.outstanding}</Typography>
                </Stack>
              </Panel>
              <Panel title="Invoice lines">
                <RecordList
                  label="Invoice lines"
                  presentation="plain"
                  empty={<EmptyState title="No invoice lines" kind="records" />}
                >
                  {record.lines.map((line) => (
                    <RecordRow
                      key={line.id}
                      title={line.description}
                      detail={`Amount: ${line.amount} · Allocated: ${line.allocated} · Outstanding: ${line.outstanding}`}
                    />
                  ))}
                </RecordList>
              </Panel>
            </>
          ) : null}
        </QueryState>
      </Stack>
    </PageFrame>
  );
}

/**
 * One institutional invoice: settlement with payment and refund review by default, or the read-only
 * invoice record with `presentation="record"`.
 */
export function OrganizationInvoicePage(props: OrganizationInvoicePageProps) {
  if (props.presentation === "record") return <OrganizationInvoiceRecordView {...props} />;
  return <OrganizationInvoiceSettlement {...props} />;
}

/** One invoice in an organization's billing list, already formatted by the caller. */
export type OrganizationBillingInvoice = {
  id: string;
  href: string;
  state: string;
  issuer: BillingParty;
  payer: BillingParty;
  /** Amount and currency, such as "USD 120.00". */
  total: string;
  outstanding: string;
  /** Formatted issue date, or "Not issued". */
  issued: string;
};

export type OrganizationBillingPageProps = PageFrameOptions &
  (
    | {
        /** The viewer cannot read this organization's finance workspace. */
        unavailable: true;
      }
    | {
        unavailable?: false;
        /** Links between finance workspaces, such as online sales and purchasing. */
        navigation: readonly CommerceNavigationLink[];
        invoices: QueryViewState;
        items: readonly OrganizationBillingInvoice[];
        onRetry?: () => void;
        canGoToFirstPage: boolean;
        canGoToNextPage: boolean;
        onFirstPage: () => void;
        onNextPage: () => void;
      }
  );

/** An organization's invoices: the ones it issued and the ones it pays, with outstanding balances. */
export function OrganizationBillingPage(props: OrganizationBillingPageProps) {
  if (props.unavailable) return <FinanceUnavailable frameId={props.frameId} />;
  const { frameId, navigation, invoices, items, onRetry } = props;
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Billing" subtitle="Invoices, payments received and what is still owed." />
      <Stack gap="relaxed">
        <CommerceNavigation label="Finance navigation" links={navigation} />
        <Panel title="Invoices">
          <QueryState
            state={invoices.kind === "ready" ? { ...invoices, isEmpty: items.length === 0 } : invoices}
            onRetry={onRetry}
            empty={<EmptyState title="No available invoices" kind="records" />}
          >
            <Stack>
              <RecordList label="Invoices" presentation="plain">
                {items.map((item) => (
                  <RecordRow key={item.id} title={statusText(item.state)} href={item.href}>
                    <Stack gap="none">
                      <PartyFact label="Issuer" party={item.issuer} />
                      <PartyFact label="Payer" party={item.payer} />
                      <Typography as="p">
                        Total: {item.total} · Outstanding: {item.outstanding}
                      </Typography>
                      <Typography as="p" variant="caption" tone="muted">
                        {item.issued}
                      </Typography>
                    </Stack>
                  </RecordRow>
                ))}
              </RecordList>
              <PagingButtons {...props} />
            </Stack>
          </QueryState>
        </Panel>
      </Stack>
    </PageFrame>
  );
}

function OrganizationInvoiceSettlement({
  title,
  subtitle,
  payer,
  learner,
  offering,
  due,
  total,
  paid,
  balance,
  refundDescription,
  paymentDescription,
  state,
  onPay,
  onRefund,
  onRefreshPayment,
  onRefreshRefund,
  frameId,
}: OrganizationInvoiceSettlementPageProps) {
  const [action, setAction] = useState<"pay" | "refund" | null>(null);
  const settled = state === "settled" || state === "refundPending";
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title={title} subtitle={subtitle} />
      <Grid>
        <Panel title="Invoice details">
          <RecordFacts
            columns={1}
            items={[
              { label: "Payer", value: payer },
              { label: "Learner", value: learner },
              { label: "Offering", value: offering },
              { label: "Invoice state", value: "Issued" },
              { label: "Due date", value: due },
              { label: "Invoice total", value: total },
            ]}
          />
        </Panel>
        <Panel title="Settlement and balance">
          <Stack>
            <RecordFacts
              columns={1}
              items={[
                { label: "Net settled allocations", value: paid },
                { label: "Outstanding", value: balance },
                { label: "Balance status", value: <StatusBadge>{settled ? "Settled" : "Partially paid"}</StatusBadge> },
                {
                  label: "Latest transaction",
                  value:
                    state === "pending"
                      ? "Payment pending"
                      : state === "refundPending"
                        ? "Refund pending"
                        : state === "refunded"
                          ? "Refund settled"
                          : "Payment settled",
                },
              ]}
            />
            {state === "pending" && <Notice>Payment pending. Balance remains unchanged until settlement.</Notice>}
            {state === "refundPending" && <Notice>Refund pending. Balance remains unchanged until settlement.</Notice>}
            {state === "refunded" && (
              <Notice tone="success">Refund complete. The balance is updated. Course access has not changed.</Notice>
            )}
            <ActionFooter layout="inline">
              {state === "partial" && <Button onClick={() => setAction("pay")}>Review remaining payment</Button>}
              {state === "pending" && <Button onClick={onRefreshPayment}>Refresh payment</Button>}
              {state === "settled" && (
                <Button variant="outline" onClick={() => setAction("refund")}>
                  Review refund
                </Button>
              )}
              {state === "refundPending" && <Button onClick={onRefreshRefund}>Refresh refund</Button>}
            </ActionFooter>
          </Stack>
        </Panel>
      </Grid>
      <ActionDialog
        open={action !== null}
        title={action === "refund" ? "Confirm refund" : "Confirm remaining payment"}
        description={action === "refund" ? refundDescription : paymentDescription}
        confirmLabel={action === "refund" ? "Request refund" : "Submit payment"}
        onClose={() => setAction(null)}
        onConfirm={() => {
          if (action === "refund") onRefund();
          else onPay();
          setAction(null);
        }}
      />
    </PageFrame>
  );
}
