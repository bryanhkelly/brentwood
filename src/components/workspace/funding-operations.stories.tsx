import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  ActionFooter,
  Button,
  DirectoryTable,
  Field,
  FilterBar,
  Grid,
  PageFrame,
  PageHeader,
  RecordFacts,
  Select,
  Stack,
  StatusBadge,
  WorkspaceNotice,
  WorkspacePanel,
} from "../../index";

const meta = {
  id: "reference-funding-operations",
  title: "07 Reference experiences/Funding operations",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

// Each value is an illustrative read projection, not a financial calculation or authorization decision.
function Funding() {
  const [claim, setClaim] = useState<"draft" | "submitted" | "approved">("draft");
  const [disbursement, setDisbursement] = useState<"not received" | "received" | "reconciled">("not received");
  const [confirm, setConfirm] = useState<"claim" | "reconcile" | null>(null);
  return (
    <PageFrame>
      <PageHeader
        eyebrow="Funding administration"
        title="Community digital skills award"
        subtitle="Illustrative award, claim and disbursement records."
      />
      <Stack gap="section">
        <Grid>
          <WorkspacePanel title="Award">
            <RecordFacts
              columns={1}
              items={[
                { label: "Recipient", value: "Cedar Learning Center" },
                { label: "Award", value: "USD 5,000.00" },
                { label: "Status", value: <StatusBadge>Active</StatusBadge> },
                { label: "Period", value: "December 2026 – March 2027" },
              ]}
            />
          </WorkspacePanel>
          <WorkspacePanel title="Claim">
            <Stack>
              <RecordFacts
                columns={1}
                items={[
                  { label: "Claim amount", value: "USD 1,200.00" },
                  { label: "Claim state", value: <StatusBadge>{claim}</StatusBadge> },
                  { label: "Evidence", value: "Workshop delivery record and expense receipt" },
                ]}
              />
              <ActionFooter layout="inline">
                {claim === "draft" && <Button onClick={() => setConfirm("claim")}>Review claim</Button>}
                {claim === "submitted" && <Button onClick={() => setClaim("approved")}>Refresh claim decision</Button>}
              </ActionFooter>
            </Stack>
          </WorkspacePanel>
          <WorkspacePanel title="Disbursement">
            <Stack>
              <RecordFacts
                columns={1}
                items={[
                  { label: "Funds received", value: disbursement === "not received" ? "USD 0.00" : "USD 1,200.00" },
                  { label: "Reconciled funds", value: disbursement === "reconciled" ? "USD 1,200.00" : "USD 0.00" },
                  { label: "State", value: <StatusBadge>{disbursement}</StatusBadge> },
                ]}
              />
              {claim === "approved" && disbursement === "not received" && (
                <WorkspaceNotice>Claim approved. Funds have not been received.</WorkspaceNotice>
              )}
              {disbursement === "received" && (
                <WorkspaceNotice>Funds received. Reconciliation is still required.</WorkspaceNotice>
              )}
              {disbursement === "reconciled" && (
                <WorkspaceNotice tone="success">Disbursement reconciled against the claim.</WorkspaceNotice>
              )}
              <ActionFooter layout="inline">
                {claim === "approved" && disbursement === "not received" && (
                  <Button onClick={() => setDisbursement("received")}>Refresh disbursement</Button>
                )}
                {disbursement === "received" && (
                  <Button onClick={() => setConfirm("reconcile")}>Review reconciliation</Button>
                )}
              </ActionFooter>
            </Stack>
          </WorkspacePanel>
        </Grid>
      </Stack>
      <ActionDialog
        open={confirm !== null}
        title={confirm === "claim" ? "Submit funding claim" : "Confirm reconciliation"}
        description={
          confirm === "claim"
            ? "Submit the claim and its supporting evidence for review."
            : "Confirm the received funds match the documented claim."
        }
        confirmLabel={confirm === "claim" ? "Submit claim" : "Reconcile funds"}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm === "claim") setClaim("submitted");
          else setDisbursement("reconciled");
          setConfirm(null);
        }}
      />
    </PageFrame>
  );
}
export const FundingClaimAndDisbursement: Story = {
  render: () => <Funding />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Review claim" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Submit funding claim" })).getByRole("button", { name: "Submit claim" }),
    );
    await userEvent.click(c.getByRole("button", { name: "Refresh claim decision" }));
    await expect(c.getByRole("status")).toHaveTextContent("Funds have not been received");
    await userEvent.click(c.getByRole("button", { name: "Refresh disbursement" }));
    await expect(c.getByRole("status")).toHaveTextContent("Reconciliation is still required");
    await userEvent.click(c.getByRole("button", { name: "Review reconciliation" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm reconciliation" })).getByRole("button", {
        name: "Reconcile funds",
      }),
    );
    await expect(c.getByRole("status")).toHaveTextContent("Disbursement reconciled");
  },
};

function Benefits() {
  const [beneficiary, setBeneficiary] = useState("eligible");
  const [state, setState] = useState<"available" | "allocated" | "reserved" | "consumed" | "released">("available");
  const [action, setAction] = useState<"allocate" | "reserve" | "consume" | "release" | null>(null);
  const [error, setError] = useState(false);
  return (
    <PageFrame>
      <PageHeader
        eyebrow="Sponsored learning"
        title="Learner benefit allocation"
        subtitle="Illustrative award and benefit ledger; quantities are independent of enrollment status."
      />
      <Grid>
        <WorkspacePanel title="Award allocation">
          <Stack>
            <RecordFacts
              columns={1}
              items={[
                { label: "Award", value: "Community digital skills award" },
                { label: "Unit", value: "Class" },
                { label: "Available award allocation", value: state === "available" ? "10 Classes" : "9 Classes" },
              ]}
            />
            <Field
              label="Beneficiary"
              error={error ? "Eligibility has not been confirmed. Select an eligible learner." : undefined}
            >
              <Select
                value={beneficiary}
                disabled={state !== "available"}
                onChange={(e) => {
                  setBeneficiary(e.target.value);
                  setError(false);
                }}
              >
                <option value="eligible">Jordan Lee — eligible</option>
                <option value="unverified">Taylor Lee — eligibility unverified</option>
              </Select>
            </Field>
            {state === "available" && (
              <Button
                onClick={() => {
                  if (beneficiary === "unverified") setError(true);
                  else setAction("allocate");
                }}
              >
                Review allocation
              </Button>
            )}
          </Stack>
        </WorkspacePanel>
        <WorkspacePanel title="Learner benefit">
          <Stack>
            <RecordFacts
              columns={1}
              items={[
                { label: "Granted", value: state === "available" ? "0 Classes" : "1 Class" },
                { label: "Available", value: state === "allocated" || state === "released" ? "1 Class" : "0 Classes" },
                { label: "Reserved", value: state === "reserved" ? "1 Class" : "0 Classes" },
                { label: "Consumed", value: state === "consumed" ? "1 Class" : "0 Classes" },
              ]}
            />
            {state === "reserved" && <WorkspaceNotice>Benefit reserved. Enrollment is not confirmed.</WorkspaceNotice>}
            {state === "consumed" && (
              <WorkspaceNotice tone="success">Benefit consumed after confirmed enrollment.</WorkspaceNotice>
            )}
            {state === "released" && (
              <WorkspaceNotice>Reservation released. The benefit is available again.</WorkspaceNotice>
            )}
            <ActionFooter layout="inline">
              {(state === "allocated" || state === "released") && (
                <Button onClick={() => setAction("reserve")}>Review reservation</Button>
              )}
              {state === "reserved" && (
                <>
                  <Button onClick={() => setAction("consume")}>Review enrollment consumption</Button>
                  <Button variant="outline" onClick={() => setAction("release")}>
                    Release reservation
                  </Button>
                </>
              )}
            </ActionFooter>
          </Stack>
        </WorkspacePanel>
      </Grid>
      <ActionDialog
        open={action !== null}
        title="Confirm benefit action"
        description={
          action === "allocate"
            ? "Grant one Class benefit to the eligible learner."
            : action === "reserve"
              ? "Reserve one available Class benefit."
              : action === "consume"
                ? "Record consumption for the confirmed enrollment."
                : "Release the existing reservation without consuming the benefit."
        }
        confirmLabel="Confirm action"
        onClose={() => setAction(null)}
        onConfirm={() => {
          setState(
            action === "allocate"
              ? "allocated"
              : action === "reserve"
                ? "reserved"
                : action === "consume"
                  ? "consumed"
                  : "released",
          );
          setAction(null);
        }}
      />
    </PageFrame>
  );
}
export const BenefitAllocation: Story = {
  render: () => <Benefits />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const confirm = async () =>
      userEvent.click(
        within(c.getByRole("dialog", { name: "Confirm benefit action" })).getByRole("button", {
          name: "Confirm action",
        }),
      );
    await userEvent.selectOptions(c.getByLabelText("Beneficiary"), "unverified");
    await userEvent.click(c.getByRole("button", { name: "Review allocation" }));
    await expect(c.getByRole("alert")).toHaveTextContent("Eligibility has not been confirmed");
    await userEvent.selectOptions(c.getByLabelText("Beneficiary"), "eligible");
    await userEvent.click(c.getByRole("button", { name: "Review allocation" }));
    await confirm();
    await userEvent.click(c.getByRole("button", { name: "Review reservation" }));
    await confirm();
    await expect(c.getByRole("status")).toHaveTextContent("Enrollment is not confirmed");
    await userEvent.click(c.getByRole("button", { name: "Release reservation" }));
    await confirm();
    await expect(c.getByRole("status")).toHaveTextContent("available again");
    await userEvent.click(c.getByRole("button", { name: "Review reservation" }));
    await confirm();
    await userEvent.click(c.getByRole("button", { name: "Review enrollment consumption" }));
    await confirm();
    await expect(c.getByRole("status")).toHaveTextContent("Benefit consumed");
  },
};

const transactions = [
  { id: "PAY-1042", kind: "Payment", amount: "USD 120.00", state: "Settled", date: "Dec 2, 2026" },
  { id: "REF-1042", kind: "Refund", amount: "USD 30.00", state: "Settled", date: "Dec 3, 2026" },
  { id: "PAY-1043", kind: "Payment", amount: "USD 60.00", state: "Pending", date: "Dec 4, 2026" },
];
type Transaction = (typeof transactions)[number];
function Transactions() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [selected, setSelected] = useState<Transaction | null>(null);
  return (
    <PageFrame>
      <PageHeader
        eyebrow="Finance"
        title="Transaction history"
        subtitle="Illustrative payment and refund records in the authorized billing scope."
      />
      <FilterBar
        label="Transactions"
        query={query}
        onQueryChange={setQuery}
        searchLabel="Search transactions"
        filters={
          <Field label="Transaction type">
            <Select value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="all">All types</option>
              <option>Payment</option>
              <option>Refund</option>
            </Select>
          </Field>
        }
      />
      <DirectoryTable
        label="Transactions"
        caption="Payment and refund history"
        rows={transactions.filter(
          (t) => (kind === "all" || t.kind === kind) && t.id.toLowerCase().includes(query.toLowerCase()),
        )}
        rowKey={(t) => t.id}
        columns={[
          { id: "id", title: "Reference", render: (t) => t.id },
          { id: "kind", title: "Type", render: (t) => t.kind },
          { id: "amount", title: "Amount", render: (t) => t.amount },
          { id: "state", title: "State", render: (t) => <StatusBadge>{t.state}</StatusBadge> },
        ]}
        rowActions={[{ id: "view", label: (t) => "View " + t.id, allowed: () => true, onClick: setSelected }]}
      />
      {selected && (
        <WorkspacePanel
          title="Transaction details"
          actions={
            <Button variant="outline" onClick={() => setSelected(null)}>
              Close details
            </Button>
          }
        >
          <RecordFacts
            items={[
              { label: "Reference", value: selected.id },
              { label: "Recorded", value: selected.date },
              { label: "Amount", value: selected.amount },
              { label: "State", value: selected.state },
              { label: "Related invoice", value: selected.id === "PAY-1043" ? "INV-1043" : "INV-1042" },
            ]}
          />
        </WorkspacePanel>
      )}
    </PageFrame>
  );
}
export const TransactionHistory: Story = {
  render: () => <Transactions />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.selectOptions(c.getByLabelText("Transaction type"), "Refund");
    await userEvent.click(c.getByRole("button", { name: "View REF-1042" }));
    await expect(within(c.getByRole("region", { name: "Transaction details" })).getByText("INV-1042")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Close details" }));
    await expect(c.queryByRole("region", { name: "Transaction details" })).not.toBeInTheDocument();
  },
};

export const FundingVisualReview: Story = { render: () => <Funding /> };
export const BenefitVisualReview: Story = { render: () => <Benefits /> };
export const TransactionsVisualReview: Story = { render: () => <Transactions /> };
