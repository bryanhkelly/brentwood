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
  WorkspaceNotice,
  WorkspacePanel,
} from "../../index";

const meta = {
  id: "reference-commerce-enrollment",
  title: "07 Reference experiences/Commerce and enrollment",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

// Deterministic presentation fixtures only: no authorization, payment transport or persistence.
function Purchase({ organization = false }: { organization?: boolean }) {
  const [beneficiary, setBeneficiary] = useState("self");
  const [state, setState] = useState<"review" | "failed" | "pending" | "settled" | "fulfilled">("review");
  const [confirm, setConfirm] = useState(false);
  const payer = organization ? "Cedar Learning Center" : "Jordan Lee";
  const recipient = organization ? payer : beneficiary === "self" ? payer : "Taylor Lee";
  const amount = organization ? "USD 240.00" : "USD 60.00";
  const locked = state === "pending" || state === "settled" || state === "fulfilled";
  return (
    <PageFrame>
      <PageHeader
        eyebrow="Marketplace"
        title={organization ? "Curriculum procurement" : "Purchase learning"}
        subtitle="Illustrative offering and settlement records. No actual charge."
      />
      <Stack gap="section">
        <Grid>
          <WorkspacePanel title="Offering">
            <Stack>
              <RecordFacts
                columns={1}
                items={[
                  { label: "Offering", value: organization ? "Digital skills curriculum" : "Digital skills workshop" },
                  { label: "Release", value: "Published revision 2" },
                  { label: "Price", value: amount },
                  {
                    label: "Delivery",
                    value: organization ? "Organization curriculum license" : "Four facilitated sessions",
                  },
                ]}
              />
              {!organization && (
                <Field label="Learner">
                  <Select
                    value={beneficiary}
                    disabled={locked}
                    onChange={(e) => {
                      setBeneficiary(e.target.value);
                      setState("review");
                    }}
                  >
                    <option value="self">Jordan Lee (self)</option>
                    <option value="dependent">Taylor Lee (dependent)</option>
                  </Select>
                </Field>
              )}
            </Stack>
          </WorkspacePanel>
          <WorkspacePanel title="Purchase summary">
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
                <WorkspaceNotice tone="danger">
                  Payment failed. No charge was settled. Review and retry the same purchase.
                </WorkspaceNotice>
              )}
              {state === "pending" && (
                <WorkspaceNotice>Payment processing. Refresh status rather than submitting again.</WorkspaceNotice>
              )}
              {state === "settled" && (
                <WorkspaceNotice>Payment settled. Access has not yet been granted.</WorkspaceNotice>
              )}
              {state === "fulfilled" && (
                <WorkspaceNotice tone="success">
                  {organization
                    ? "License active. Adoption is a separate action."
                    : "Entitlement active. Registration is a separate action."}
                </WorkspaceNotice>
              )}
              <ActionFooter layout="inline">
                {!locked && (
                  <Button onClick={() => setConfirm(true)}>
                    {state === "failed" ? "Review retry" : "Review purchase"}
                  </Button>
                )}
                {state === "pending" && <Button onClick={() => setState("settled")}>Refresh payment status</Button>}
                {state === "settled" && <Button onClick={() => setState("fulfilled")}>Refresh access status</Button>}
              </ActionFooter>
            </Stack>
          </WorkspacePanel>
        </Grid>
      </Stack>
      <ActionDialog
        open={confirm}
        title="Confirm purchase"
        description={`${payer} pays ${amount} for ${recipient}. Access is confirmed separately.`}
        confirmLabel="Submit payment"
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          setState(state === "failed" ? "pending" : "failed");
        }}
      />
    </PageFrame>
  );
}
async function exercisePurchase(canvasElement: HTMLElement, organization = false) {
  const c = within(canvasElement);
  if (!organization) await userEvent.selectOptions(c.getByLabelText("Learner"), "dependent");
  const review = c.getByRole("button", { name: "Review purchase" });
  await userEvent.click(review);
  let dialog = within(c.getByRole("dialog", { name: "Confirm purchase" }));
  await userEvent.click(dialog.getByRole("button", { name: "Cancel" }));
  await expect(review).toHaveFocus();
  await userEvent.click(review);
  dialog = within(c.getByRole("dialog", { name: "Confirm purchase" }));
  await userEvent.click(dialog.getByRole("button", { name: "Submit payment" }));
  await expect(c.getByRole("alert")).toHaveTextContent("Payment failed");
  await userEvent.click(c.getByRole("button", { name: "Review retry" }));
  await userEvent.click(
    within(c.getByRole("dialog", { name: "Confirm purchase" })).getByRole("button", { name: "Submit payment" }),
  );
  await expect(c.queryByRole("button", { name: "Review purchase" })).not.toBeInTheDocument();
  await userEvent.click(c.getByRole("button", { name: "Refresh payment status" }));
  await expect(c.getByText("Awaiting fulfillment")).toBeVisible();
  await userEvent.click(c.getByRole("button", { name: "Refresh access status" }));
  await expect(c.getByRole("status")).toHaveTextContent(organization ? "License active" : "Entitlement active");
}
export const IndividualPurchase: Story = {
  render: () => <Purchase />,
  play: async ({ canvasElement }) => exercisePurchase(canvasElement),
};
export const InstitutionalPurchase: Story = {
  render: () => <Purchase organization />,
  play: async ({ canvasElement }) => exercisePurchase(canvasElement, true),
};

function Enrollment({ full = false, sponsored = false }: { full?: boolean; sponsored?: boolean }) {
  const [state, setState] = useState<"available" | "full" | "waiting" | "held" | "expired" | "enrolled">(
    full ? "full" : "available",
  );
  const [confirm, setConfirm] = useState(false);
  return (
    <PageFrame>
      <PageHeader
        eyebrow="Registration"
        title="Digital skills workshop"
        subtitle="Illustrative noncredit registration. Scores and completion remain available."
      />
      <Grid>
        <WorkspacePanel title="Class information">
          <RecordFacts
            columns={1}
            items={[
              { label: "Learner", value: "Jordan Lee" },
              { label: "Delivery", value: "Four facilitated sessions" },
              { label: "Credit mode", value: "Noncredit" },
              { label: "Price", value: sponsored ? "USD 60.00 — sponsor funded" : "Free" },
              { label: "Registration", value: "Open" },
            ]}
          />
        </WorkspacePanel>
        <WorkspacePanel title="Registration status">
          <Stack>
            <RecordFacts
              columns={1}
              items={[
                {
                  label: "Availability",
                  value: (
                    <StatusBadge>
                      {state === "available"
                        ? "Available"
                        : state === "full"
                          ? "At capacity"
                          : state === "waiting"
                            ? "Waitlisted"
                            : state === "held"
                              ? "Seat held"
                              : state === "expired"
                                ? "Offer expired"
                                : "Enrolled"}
                    </StatusBadge>
                  ),
                },
                { label: "Enrollment", value: state === "enrolled" ? "Active" : "Not confirmed" },
                ...(sponsored
                  ? [{ label: "Benefit", value: state === "enrolled" ? "1 Class consumed" : "1 Class available" }]
                  : []),
              ]}
            />
            {state === "held" && (
              <WorkspaceNotice>
                Seat offer expires December 4 at 5:00 PM Pacific. Enrollment is not yet confirmed.
              </WorkspaceNotice>
            )}
            {state === "expired" && (
              <WorkspaceNotice tone="attention">
                The seat offer expired. Refresh availability before registering.
              </WorkspaceNotice>
            )}
            {state === "enrolled" && (
              <WorkspaceNotice tone="success">
                Enrollment confirmed. Class participation is a separate decision.
              </WorkspaceNotice>
            )}
            <ActionFooter layout="inline">
              {state === "available" && <Button onClick={() => setConfirm(true)}>Review enrollment</Button>}
              {state === "full" && <Button onClick={() => setState("waiting")}>Join waitlist</Button>}
              {state === "waiting" && <Button onClick={() => setState("held")}>Refresh seat offer</Button>}
              {state === "held" && (
                <>
                  <Button onClick={() => setConfirm(true)}>Review seat acceptance</Button>
                  <Button variant="outline" onClick={() => setState("expired")}>
                    Refresh expired offer
                  </Button>
                </>
              )}
              {state === "expired" && <Button onClick={() => setState("available")}>Refresh availability</Button>}
            </ActionFooter>
          </Stack>
        </WorkspacePanel>
      </Grid>
      <ActionDialog
        open={confirm}
        title="Confirm enrollment"
        description={
          sponsored
            ? "Confirm registration and use one sponsored Class benefit."
            : "Confirm registration for Jordan Lee."
        }
        confirmLabel="Confirm registration"
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          setState("enrolled");
        }}
      />
    </PageFrame>
  );
}
export const OpenRegistration: Story = {
  render: () => <Enrollment />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Review enrollment" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm enrollment" })).getByRole("button", {
        name: "Confirm registration",
      }),
    );
    await expect(c.getByRole("status")).toHaveTextContent("Enrollment confirmed");
  },
};
export const WaitlistAndSeatOffer: Story = {
  render: () => <Enrollment full />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Join waitlist" }));
    await userEvent.click(c.getByRole("button", { name: "Refresh seat offer" }));
    await expect(c.getByText("Not confirmed")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Refresh expired offer" }));
    await expect(c.getByRole("status")).toHaveTextContent("expired");
    await userEvent.click(c.getByRole("button", { name: "Refresh availability" }));
    await userEvent.click(c.getByRole("button", { name: "Review enrollment" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm enrollment" })).getByRole("button", {
        name: "Confirm registration",
      }),
    );
    await expect(c.getByRole("status")).toHaveTextContent("Enrollment confirmed");
  },
};
export const SponsoredRegistration: Story = {
  render: () => <Enrollment sponsored />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("1 Class available")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Review enrollment" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm enrollment" })).getByRole("button", { name: "Cancel" }),
    );
    await expect(c.getByText("1 Class available")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Review enrollment" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm enrollment" })).getByRole("button", {
        name: "Confirm registration",
      }),
    );
    await expect(c.getByText("1 Class consumed")).toBeVisible();
  },
};

// Stable visual review states intentionally omit play callbacks.
export const PurchaseVisualReview: Story = { render: () => <Purchase /> };
export const RegistrationVisualReview: Story = { render: () => <Enrollment /> };
