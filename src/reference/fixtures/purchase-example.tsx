import { useState } from "react";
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

export function Purchase({ organization = false }: { organization?: boolean }) {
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
          <Panel title="Offering">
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
                {state === "pending" && <Button onClick={() => setState("settled")}>Refresh payment status</Button>}
                {state === "settled" && <Button onClick={() => setState("fulfilled")}>Refresh access status</Button>}
              </ActionFooter>
            </Stack>
          </Panel>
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
