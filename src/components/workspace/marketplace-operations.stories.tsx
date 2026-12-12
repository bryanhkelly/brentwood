import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  ActionFooter,
  Button,
  DirectoryTable,
  DiscoveryCollection,
  EmptyState,
  EntityCard,
  Field,
  FilterBar,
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
  id: "reference-marketplace-operations",
  title: "07 Reference experiences/Marketplace operations",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const offers = [
  {
    id: "digital",
    title: "Digital skills workshop",
    audience: "Adult",
    price: "USD 60.00",
    format: "Four facilitated sessions",
  },
  {
    id: "writing",
    title: "Youth writing lab",
    audience: "Youth",
    price: "Free",
    format: "Six instructor-led sessions",
  },
  {
    id: "curriculum",
    title: "Digital skills curriculum",
    audience: "Organization",
    price: "USD 240.00",
    format: "Annual organizational license",
  },
];
type Offer = (typeof offers)[number];

// Fixture commands model independently observed outcomes, never actual commerce or enrollment.
function Marketplace() {
  const [query, setQuery] = useState("");
  const [audience, setAudience] = useState("all");
  const [selected, setSelected] = useState<Offer | null>(null);
  const [stage, setStage] = useState<"detail" | "payment" | "entitlement" | "registration" | "enrolled" | "licensed">(
    "detail",
  );
  const [confirm, setConfirm] = useState(false);
  const rows = offers.filter(
    (o) => (audience === "all" || o.audience === audience) && o.title.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <PageFrame>
      <PageHeader
        title="Explore learning"
        subtitle="Illustrative catalog, purchase, access and registration journey."
      />
      <Stack gap="section">
        {!selected ? (
          <>
            <DiscoveryCollection
              title="Available offerings"
              search={{
                query,
                onQueryChange: setQuery,
                searchLabel: "Search offerings",
                filters: [
                  {
                    id: "audience",
                    label: "Audience",
                    value: audience === "all" ? "" : audience,
                    allLabel: "All audiences",
                    options: [
                      { value: "Adult", label: "Adult" },
                      { value: "Youth", label: "Youth" },
                      { value: "Organization", label: "Organization" },
                    ],
                  },
                ],
                onFilterChange: (_id, value) => setAudience(value || "all"),
                resultCount: rows.length,
                resultCountLabel: (count) => `${count} ${count === 1 ? "offering" : "offerings"} found`,
                clearLabel: "Clear filters",
                onClear: () => {
                  setQuery("");
                  setAudience("all");
                },
                filtersLabel: "Filters",
                filtersDialogLabel: "Offering filters",
                showResultsLabel: (count) => `Show ${count} results`,
              }}
              empty={<EmptyState kind="matches" title="No matching offerings" />}
            >
              {rows.map((o) => (
                <EntityCard
                  key={o.id}
                  title={o.title}
                  facts={[
                    { label: "Audience", value: o.audience },
                    { label: "Delivery", value: o.format },
                    { label: "Price", value: o.price },
                  ]}
                  actions={
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelected(o);
                        setStage("detail");
                      }}
                    >
                      View {o.title}
                    </Button>
                  }
                />
              ))}
            </DiscoveryCollection>
          </>
        ) : (
          <>
            <ActionFooter layout="inline">
              <Button variant="outline" onClick={() => setSelected(null)}>
                Back to offerings
              </Button>
            </ActionFooter>
            <Grid>
              <Panel title={selected.title}>
                <RecordFacts
                  columns={1}
                  items={[
                    { label: "Audience", value: selected.audience },
                    { label: "Delivery", value: selected.format },
                    { label: "Price", value: selected.price },
                    { label: "Release", value: "Published revision 2" },
                  ]}
                />
              </Panel>
              <Panel title="Access and registration">
                <Stack>
                  <RecordFacts
                    columns={1}
                    items={[
                      {
                        label: "Payment",
                        value:
                          selected.price === "Free"
                            ? "Not required"
                            : stage === "detail"
                              ? "Not submitted"
                              : stage === "payment"
                                ? "Pending"
                                : "Settled",
                      },
                      {
                        label: "Access",
                        value:
                          selected.price === "Free"
                            ? "No entitlement required"
                            : stage === "detail" || stage === "payment"
                              ? "Not confirmed"
                              : stage === "entitlement"
                                ? "Awaiting fulfillment"
                                : selected.audience === "Organization"
                                  ? "License active"
                                  : "Entitlement active",
                      },
                      {
                        label: "Enrollment",
                        value:
                          selected.audience === "Organization"
                            ? "Not applicable"
                            : stage === "enrolled"
                              ? "Active"
                              : "Not confirmed",
                      },
                    ]}
                  />
                  {stage === "payment" && <Notice>Payment pending. Refresh the existing transaction.</Notice>}
                  {stage === "entitlement" && <Notice>Payment settled; awaiting entitlement or license.</Notice>}
                  {stage === "registration" && (
                    <Notice>
                      {selected.price === "Free"
                        ? "Free registration available."
                        : "Access confirmed. Registration is a separate action."}
                    </Notice>
                  )}
                  {stage === "enrolled" && <Notice tone="success">Enrollment confirmed.</Notice>}
                  {stage === "licensed" && (
                    <Notice tone="success">Organization license active. Adoption remains separate.</Notice>
                  )}
                  <ActionFooter layout="inline">
                    {stage === "detail" && (
                      <Button onClick={() => (selected.price === "Free" ? setStage("registration") : setConfirm(true))}>
                        {selected.price === "Free" ? "Check registration" : "Review purchase"}
                      </Button>
                    )}
                    {stage === "payment" && <Button onClick={() => setStage("entitlement")}>Refresh payment</Button>}
                    {stage === "entitlement" && (
                      <Button
                        onClick={() => setStage(selected.audience === "Organization" ? "licensed" : "registration")}
                      >
                        Refresh fulfillment
                      </Button>
                    )}
                    {stage === "registration" && <Button onClick={() => setConfirm(true)}>Review registration</Button>}
                  </ActionFooter>
                </Stack>
              </Panel>
            </Grid>
          </>
        )}
      </Stack>
      <ActionDialog
        open={confirm}
        title={stage === "registration" ? "Confirm registration" : "Confirm purchase"}
        description={
          stage === "registration"
            ? "Confirm the available Class place for this learner."
            : "Confirm the selected offering and price. Payment and fulfillment are separate."
        }
        confirmLabel={stage === "registration" ? "Register" : "Submit payment"}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setStage(stage === "registration" ? "enrolled" : "payment");
          setConfirm(false);
        }}
      />
    </PageFrame>
  );
}
export const PurchaseToEnrollment: Story = {
  render: () => <Marketplace />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByLabelText("Search offerings"), "not found");
    await expect(c.getByText("No matching offerings")).toBeVisible();
    await userEvent.clear(c.getByLabelText("Search offerings"));
    await userEvent.selectOptions(c.getByLabelText("Audience"), "Adult");
    await userEvent.click(c.getByRole("button", { name: "View Digital skills workshop" }));
    await userEvent.click(c.getByRole("button", { name: "Review purchase" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm purchase" })).getByRole("button", { name: "Submit payment" }),
    );
    await userEvent.click(c.getByRole("button", { name: "Refresh payment" }));
    await expect(c.getByText("Awaiting fulfillment")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Refresh fulfillment" }));
    await expect(c.getByText("Not confirmed")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Review registration" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm registration" })).getByRole("button", { name: "Register" }),
    );
    await expect(c.getByRole("status")).toHaveTextContent("Enrollment confirmed");
  },
};
export const MarketplaceDiscovery: Story = { render: () => <Marketplace /> };

function Subscription() {
  const [state, setState] = useState<"active" | "paused" | "cancelled">("active");
  const [action, setAction] = useState<"pause" | "resume" | "cancel" | null>(null);
  return (
    <PageFrame>
      <PageHeader
        title="Subscription and license"
        subtitle="Illustrative organization subscription. Billing and effective access are separate."
      />
      <Grid>
        <Panel title="Subscription">
          <Stack>
            <RecordFacts
              columns={1}
              items={[
                { label: "Offering", value: "Digital skills curriculum" },
                { label: "Payer", value: "Cedar Learning Center" },
                { label: "Recurring price", value: "USD 240.00 annually" },
                { label: "Billing state", value: <StatusBadge>{state}</StatusBadge> },
                { label: "Current term", value: "Through November 30, 2027" },
              ]}
            />
            <ActionFooter layout="inline">
              {state === "active" && (
                <Button variant="outline" onClick={() => setAction("pause")}>
                  Review pause
                </Button>
              )}
              {state === "paused" && <Button onClick={() => setAction("resume")}>Review resume</Button>}
              {state !== "cancelled" && (
                <Button variant="outline" onClick={() => setAction("cancel")}>
                  Review cancellation
                </Button>
              )}
            </ActionFooter>
          </Stack>
        </Panel>
        <Panel title="Access rights">
          <Stack>
            <RecordFacts
              columns={1}
              items={[
                { label: "Licensee", value: "Cedar Learning Center" },
                { label: "License state", value: "Active" },
                { label: "Effective through", value: "November 30, 2027" },
              ]}
            />
            {state !== "active" && (
              <Notice>Billing state changed. The supplied license remains active through its current term.</Notice>
            )}
          </Stack>
        </Panel>
      </Grid>
      <ActionDialog
        open={action !== null}
        title="Confirm subscription change"
        description="Change future billing. This does not itself revoke current license rights."
        confirmLabel="Confirm change"
        onClose={() => setAction(null)}
        onConfirm={() => {
          setState(action === "pause" ? "paused" : action === "resume" ? "active" : "cancelled");
          setAction(null);
        }}
      />
    </PageFrame>
  );
}
export const SubscriptionManagement: Story = {
  render: () => <Subscription />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Review pause" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm subscription change" })).getByRole("button", {
        name: "Confirm change",
      }),
    );
    await expect(c.getByText("paused", { exact: true })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Review resume" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm subscription change" })).getByRole("button", {
        name: "Confirm change",
      }),
    );
    await userEvent.click(c.getByRole("button", { name: "Review cancellation" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm subscription change" })).getByRole("button", {
        name: "Confirm change",
      }),
    );
    await expect(c.getByText("cancelled", { exact: true })).toBeVisible();
    await expect(c.getByRole("status")).toHaveTextContent("license remains active");
  },
};

type RosterRow = { id: string; learner: string; className: string; state: string };
function Registrar() {
  const [rows, setRows] = useState<RosterRow[]>([
    { id: "enr-1", learner: "Jordan Lee", className: "Tuesday workshop", state: "Active" },
    { id: "enr-2", learner: "Taylor Lee", className: "Tuesday workshop", state: "Active" },
  ]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<RosterRow | null>(null);
  const [action, setAction] = useState<"transfer" | "withdraw">("transfer");
  const [destination, setDestination] = useState("full");
  const [error, setError] = useState(false);
  return (
    <PageFrame>
      <PageHeader
        title="Class enrollment management"
        subtitle="Illustrative same-deployment transfer and withdrawal; historical records are retained."
      />
      <FilterBar label="Enrollment" query={query} onQueryChange={setQuery} searchLabel="Search learners" />
      <DirectoryTable
        label="Class enrollments"
        caption="Current and historical enrollment records"
        rows={rows.filter((r) => r.learner.toLowerCase().includes(query.toLowerCase()))}
        rowKey={(r) => r.id}
        columns={[
          { id: "learner", title: "Learner", render: (r) => r.learner },
          { id: "class", title: "Class", render: (r) => r.className },
          { id: "state", title: "State", render: (r) => <StatusBadge>{r.state}</StatusBadge> },
        ]}
        rowActions={[
          {
            id: "transfer",
            label: (r) => "Transfer " + r.learner,
            allowed: (r) => r.state === "Active",
            onClick: (r) => {
              setSelected(r);
              setAction("transfer");
              setDestination("full");
              setError(false);
            },
          },
          {
            id: "withdraw",
            label: (r) => "Withdraw " + r.learner,
            allowed: (r) => r.state === "Active",
            onClick: (r) => {
              setSelected(r);
              setAction("withdraw");
              setError(false);
            },
          },
        ]}
      />
      <ActionDialog
        open={selected !== null}
        title={action === "transfer" ? "Transfer enrollment" : "Withdraw enrollment"}
        description={
          action === "transfer"
            ? "Choose a destination Class in the same deployment."
            : "Withdraw participation and retain the historical record."
        }
        confirmLabel={action === "transfer" ? "Confirm transfer" : "Confirm withdrawal"}
        onClose={() => setSelected(null)}
        onConfirm={() => {
          if (!selected) return;
          if (action === "transfer" && destination === "full") {
            setError(true);
            return;
          }
          setRows((previous) =>
            previous.flatMap((r) =>
              r.id !== selected.id
                ? [r]
                : action === "withdraw"
                  ? [{ ...r, state: "Withdrawn" }]
                  : [
                      { ...r, state: "Transferred" },
                      { ...r, id: r.id + "-transfer", className: "Thursday workshop", state: "Active" },
                    ],
            ),
          );
          setSelected(null);
        }}
      >
        {action === "transfer" && (
          <Field
            label="Destination Class"
            error={error ? "No seat available. Original enrollment retained." : undefined}
          >
            <Select
              value={destination}
              onChange={(e) => {
                setDestination(e.target.value);
                setError(false);
              }}
            >
              <option value="full">Wednesday workshop — full</option>
              <option value="available">Thursday workshop — available</option>
            </Select>
          </Field>
        )}
      </ActionDialog>
    </PageFrame>
  );
}
export const EnrollmentTransferAndWithdrawal: Story = {
  render: () => <Registrar />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Transfer Jordan Lee" }));
    let d = within(c.getByRole("dialog", { name: "Transfer enrollment" }));
    await userEvent.click(d.getByRole("button", { name: "Confirm transfer" }));
    await expect(d.getByRole("alert")).toHaveTextContent("Original enrollment retained");
    await userEvent.selectOptions(d.getByLabelText("Destination Class"), "available");
    await userEvent.click(d.getByRole("button", { name: "Confirm transfer" }));
    await expect(c.getByText("Transferred", { exact: true })).toBeVisible();
    await expect(c.getByText("Thursday workshop", { exact: true })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Withdraw Jordan Lee" }));
    d = within(c.getByRole("dialog", { name: "Withdraw enrollment" }));
    await userEvent.click(d.getByRole("button", { name: "Confirm withdrawal" }));
    await expect(c.getByText("Withdrawn", { exact: true })).toBeVisible();
  },
};

export const SubscriptionVisualReview: Story = { render: () => <Subscription /> };
export const RegistrarEnrollmentVisualReview: Story = { render: () => <Registrar /> };
