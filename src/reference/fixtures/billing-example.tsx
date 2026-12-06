import { useState } from "react";
import {
  ActionDialog,
  ActionFooter,
  Button,
  Grid,
  PageFrame,
  PageHeader,
  RecordFacts,
  Stack,
  StatusBadge,
  Notice,
  Panel,
} from "../../index";

export function Billing() {
  const [state, setState] = useState<"partial" | "pending" | "settled" | "refundPending" | "refunded">("partial");
  const [action, setAction] = useState<"pay" | "refund" | null>(null);
  const settled = state === "settled" || state === "refundPending";
  const paid = settled ? "USD 120.00" : state === "refunded" ? "USD 90.00" : "USD 60.00";
  const balance = settled ? "USD 0.00" : state === "refunded" ? "USD 30.00" : "USD 60.00";
  return (
    <PageFrame>
      <PageHeader
        eyebrow="Billing"
        title="Invoice INV-1042"
        subtitle="Illustrative issued invoice and settlement history. No actual financial transaction."
      />
      <Grid>
        <Panel title="Invoice details">
          <RecordFacts
            columns={1}
            items={[
              { label: "Payer", value: "Jordan Lee" },
              { label: "Learner", value: "Taylor Lee" },
              { label: "Offering", value: "Digital skills workshop" },
              { label: "Invoice state", value: "Issued" },
              { label: "Due date", value: "December 15, 2026" },
              { label: "Invoice total", value: "USD 120.00" },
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
              {state === "pending" && <Button onClick={() => setState("settled")}>Refresh payment</Button>}
              {state === "settled" && (
                <Button variant="outline" onClick={() => setAction("refund")}>
                  Review refund
                </Button>
              )}
              {state === "refundPending" && <Button onClick={() => setState("refunded")}>Refresh refund</Button>}
            </ActionFooter>
          </Stack>
        </Panel>
      </Grid>
      <ActionDialog
        open={action !== null}
        title={action === "refund" ? "Confirm refund" : "Confirm remaining payment"}
        description={
          action === "refund"
            ? "Request a USD 30.00 refund against the settled payment. This does not itself revoke access."
            : "Submit USD 60.00 against the outstanding invoice balance."
        }
        confirmLabel={action === "refund" ? "Request refund" : "Submit payment"}
        onClose={() => setAction(null)}
        onConfirm={() => {
          setState(action === "refund" ? "refundPending" : "pending");
          setAction(null);
        }}
      />
    </PageFrame>
  );
}
