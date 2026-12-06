import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  ActionFooter,
  Button,
  Field,
  Grid,
  PageFrame,
  PageHeader,
  RecordFacts,
  Select,
  Stack,
  StatusBadge,
  Notice,
  Panel,
} from "../../index";

const meta = {
  id: "reference-billing-admissions",
  title: "07 Reference experiences/Billing and admissions",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

// All monetary and admission facts are deterministic fixture projections, not business calculations.
function Billing() {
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
export const PartialPaymentAndRefund: Story = {
  render: () => <Billing />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Review remaining payment" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm remaining payment" })).getByRole("button", {
        name: "Submit payment",
      }),
    );
    await expect(c.getByRole("status")).toHaveTextContent("Balance remains unchanged");
    await userEvent.click(c.getByRole("button", { name: "Refresh payment" }));
    await expect(c.getByText("USD 0.00")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Review refund" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm refund" })).getByRole("button", { name: "Request refund" }),
    );
    await expect(c.getByText("USD 0.00")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Refresh refund" }));
    await expect(c.getByText("USD 90.00")).toBeVisible();
    await expect(c.getByText("USD 30.00")).toBeVisible();
  },
};

function Admission() {
  const [state, setState] = useState<"draft" | "submitted" | "review" | "offered" | "accepted" | "enrolled">("draft");
  const [learner, setLearner] = useState("taylor");
  const [confirm, setConfirm] = useState(false);
  const titles = {
    draft: "Submit application",
    submitted: "Refresh application",
    review: "Refresh decision",
    offered: "Review admission offer",
    accepted: "Confirm placement",
    enrolled: "",
  };
  return (
    <PageFrame>
      <PageHeader
        eyebrow="Admissions"
        title="Community learning program"
        subtitle="Illustrative applicant journey; decisions and placement are supplied independently."
      />
      <Grid>
        <Panel title="Applicant">
          <Stack>
            <Field label="Learner">
              <Select value={learner} disabled={state !== "draft"} onChange={(e) => setLearner(e.target.value)}>
                <option value="taylor">Taylor Lee</option>
                <option value="jordan">Jordan Lee</option>
              </Select>
            </Field>
            <RecordFacts
              columns={1}
              items={[
                { label: "Program", value: "Digital skills" },
                { label: "Deployment", value: "Winter community program" },
                { label: "Class", value: state === "enrolled" ? "Tuesday workshop" : "Not placed" },
              ]}
            />
          </Stack>
        </Panel>
        <Panel title="Admission progress">
          <Stack>
            <RecordFacts
              columns={1}
              items={[
                {
                  label: "Application",
                  value: (
                    <StatusBadge>
                      {state === "draft"
                        ? "Draft"
                        : state === "submitted"
                          ? "Submitted"
                          : state === "review"
                            ? "Under review"
                            : "Decided"}
                    </StatusBadge>
                  ),
                },
                {
                  label: "Offer",
                  value:
                    state === "offered"
                      ? "Pending"
                      : state === "accepted" || state === "enrolled"
                        ? "Accepted"
                        : "Not issued",
                },
                { label: "Enrollment", value: state === "enrolled" ? "Active" : "Not confirmed" },
              ]}
            />
            {state === "offered" && (
              <Notice>
                Admission offer valid through December 10. Accepting the offer does not confirm Class placement.
              </Notice>
            )}
            {state === "accepted" && <Notice>Offer accepted. Waiting for placement confirmation.</Notice>}
            {state === "enrolled" && <Notice tone="success">Enrollment and Class placement confirmed.</Notice>}
            {state !== "enrolled" && (
              <ActionFooter layout="inline">
                <Button
                  onClick={() => {
                    if (state === "submitted") setState("review");
                    else if (state === "review") setState("offered");
                    else setConfirm(true);
                  }}
                >
                  {titles[state]}
                </Button>
              </ActionFooter>
            )}
          </Stack>
        </Panel>
      </Grid>
      <ActionDialog
        open={confirm}
        title={
          state === "draft"
            ? "Confirm application"
            : state === "offered"
              ? "Accept admission offer"
              : "Confirm Class placement"
        }
        description={
          state === "draft"
            ? "Submit the selected learner for admission review."
            : state === "offered"
              ? "Accept the offer before its expiry. Enrollment is not confirmed yet."
              : "Confirm the separately authorized enrollment and Class placement."
        }
        confirmLabel={state === "draft" ? "Submit" : state === "offered" ? "Accept offer" : "Confirm placement"}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setState(state === "draft" ? "submitted" : state === "offered" ? "accepted" : "enrolled");
          setConfirm(false);
        }}
      />
    </PageFrame>
  );
}
export const FormalAdmission: Story = {
  render: () => <Admission />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Submit application" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm application" })).getByRole("button", { name: "Submit" }),
    );
    await userEvent.click(c.getByRole("button", { name: "Refresh application" }));
    await userEvent.click(c.getByRole("button", { name: "Refresh decision" }));
    await userEvent.click(c.getByRole("button", { name: "Review admission offer" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Accept admission offer" })).getByRole("button", { name: "Accept offer" }),
    );
    await expect(c.getByText("Not confirmed")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Confirm placement" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm Class placement" })).getByRole("button", {
        name: "Confirm placement",
      }),
    );
    await expect(c.getByRole("status")).toHaveTextContent("Enrollment and Class placement confirmed");
  },
};

export const BillingVisualReview: Story = { render: () => <Billing /> };
export const AdmissionVisualReview: Story = { render: () => <Admission /> };
