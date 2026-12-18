import { useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Grid, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { ActionDialog } from "./action-dialog";
import { ActionFooter } from "./action-footer";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { RecordFacts } from "./record-layout";
import { Panel, StatusBadge } from "./workspace-panel";

export type PurchaseStatus = "review" | "failed" | "pending" | "settled" | "fulfilled";
export type InstitutionalPurchasingPageProps = PageFrameOptions & {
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

export function InstitutionalPurchasingPage({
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
}: InstitutionalPurchasingPageProps) {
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
                    label: organization ? "License" : "Entitlement",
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
                    ? "License active. Adoption is a separate action."
                    : "Entitlement active. Registration is a separate action."}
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
export type OrganizationInvoicePageProps = PageFrameOptions & {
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

export function OrganizationInvoicePage({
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
}: OrganizationInvoicePageProps) {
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
              <Notice tone="success">
                Refund settled. Net allocation and outstanding balance updated. Access policy is a separate decision.
              </Notice>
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
