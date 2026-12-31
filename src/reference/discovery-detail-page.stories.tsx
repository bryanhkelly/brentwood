import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  DiscoveryDetailPage,
  Inline,
  Notice,
  RecordFacts,
  Stack,
  type DiscoveryDetailAdmission,
  type DiscoveryDetailApplication,
  type DiscoveryDetailOpportunity,
  type DiscoveryDetailPurchase,
  type DiscoveryDetailPurchaseState,
  type PageCommandState,
} from "../index";

const meta = {
  title: "07 Product pages/Shared/Learning opportunity",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const opportunity: DiscoveryDetailOpportunity = {
  state: "active",
  authorization: "Not required",
  creditEligible: true,
  classes: [
    {
      id: "class-1",
      title: "Digital confidence · Tuesday evenings",
      state: "active",
      deliveryMode: "hybrid",
      sessionCount: 8,
      capacity: 24,
      registrationHref: "#register-1",
    },
    {
      id: "class-2",
      title: "Digital confidence · Online",
      state: "active",
      deliveryMode: "online",
      sessionCount: 1,
      capacity: null,
      registrationHref: "#register-2",
    },
  ],
};

const purchaseBase: Omit<DiscoveryDetailPurchase, "beneficiary" | "onBeneficiaryChange" | "state" | "onBuy"> = {
  prices: { kind: "ready" },
  items: [{ id: "price-1", priceLabel: "$60.00", free: false }],
  beneficiaryOptions: [{ value: "person-maya", label: "Maya Ortiz" }],
  soldOut: false,
  policyLinks: [
    { label: "Terms", href: "https://example.org/terms" },
    { label: "Refund policy", href: "https://example.org/refunds" },
  ],
  purchasesHref: "#purchases",
};

function Example({ creditEligible = true }: { creditEligible?: boolean }) {
  const [beneficiary, setBeneficiary] = useState("");
  const [purchase, setPurchase] = useState<DiscoveryDetailPurchaseState>({ kind: "idle" });
  const [applicant, setApplicant] = useState("");
  const [applications, setApplications] = useState<DiscoveryDetailApplication[]>([]);
  const [submission, setSubmission] = useState<PageCommandState>({ kind: "idle" });
  const admission: DiscoveryDetailAdmission = {
    kind: "application",
    applicantOptions: [{ value: "person-maya", label: "Maya Ortiz" }],
    applicant,
    onApplicantChange: setApplicant,
    authority: "ready",
    allowed: true,
    history: "ready",
    onRefreshHistory: () => {},
    applications,
    canSubmit: applications.length === 0 && submission.kind !== "pending",
    submission,
    onSubmit: () => {
      setApplications([
        {
          id: "application-41",
          state: "submitted",
          submitted: "Dec 18, 2026 · 10:00 AM",
          decision: "Not decided",
          decided: "Not decided",
          offerState: "No offer",
          offerExpiry: "No expiry recorded",
        },
      ]);
      setSubmission({ kind: "accepted", detail: "Application submitted." });
    },
  };
  return (
    <DiscoveryDetailPage
      discoveryHref="#discover"
      title="Digital confidence for everyday life"
      detail={{ kind: "ready" }}
      opportunity={{ ...opportunity, creditEligible }}
      purchase={{
        ...purchaseBase,
        beneficiary,
        onBeneficiaryChange: setBeneficiary,
        state: purchase,
        onBuy: () => setPurchase({ kind: "redirecting" }),
      }}
      admission={admission}
    />
  );
}

export const CreditEligible: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Submit application" }));
    await expect(canvas.getByText("Application submitted.")).toBeVisible();
    await expect(canvas.getByText("application-41")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Pay $60.00" }));
    await expect(canvas.getByText("Opening the secure payment page.")).toBeVisible();
  },
};

/** Credit is a fact here. The caller supplies `admission` when the opportunity takes applications, for credit or not. */
export const Noncredit: Story = {
  render: () => <Example creditEligible={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Noncredit")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Submit application" }));
    await expect(canvas.getByText("Application submitted.")).toBeVisible();
  },
};

const programDetails: DiscoveryDetailOpportunity = {
  state: "active",
  authorization: "Not required",
  creditEligible: false,
  description:
    "Practice everyday digital skills with a small group: find reliable information, protect your accounts and use AI tools with care. No experience is needed.",
  facts: [
    { label: "Dates", value: "Jan 19 to Mar 9, 2027" },
    { label: "Meets", value: "Tuesdays, 6:00 to 7:30 PM (Chicago time)" },
    { label: "Place", value: "North Learning Center, 120 River Street, Springfield" },
    { label: "Offered by", value: "Community Learning Network" },
    { label: "For", value: "Adults" },
    { label: "Price", value: "Free" },
  ],
  classes: [
    {
      id: "class-1",
      title: "Digital confidence · Tuesday evenings",
      state: "open",
      deliveryMode: "in person",
      sessionCount: 8,
      capacity: 24,
      when: "Tuesdays, Jan 19 to Mar 9 · 6:00 to 7:30 PM (Chicago time)",
      place: "Room 204, North Learning Center",
      instructor: "Jordan Williams",
      registrationHref: "#register-1",
      registrationLabel: "Register",
    },
  ],
};

/** A free program anyone may join: dates, times, place and how to join come before the classes. */
export const ProgramDetails: Story = {
  render: () => (
    <DiscoveryDetailPage
      discoveryHref="#discover"
      title="Digital confidence for everyday life"
      detail={{ kind: "ready" }}
      opportunity={{
        ...programDetails,
        registration: {
          label: "Open registration",
          detail: "Choose a class and register. No application is needed.",
          status: { label: "Open until Jan 18", tone: "success" },
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Tuesdays, 6:00 to 7:30 PM (Chicago time)")).toBeVisible();
    await expect(canvas.getByRole("region", { name: "How to join" })).toBeVisible();
    await expect(canvas.queryByRole("region", { name: "Purchase" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: /^Register/ })).toHaveAttribute("href", "#register-1");
  },
};

/** A noncredit program that takes applications. The class waits for the decision. */
export const NoncreditApplication: Story = {
  render: () => (
    <DiscoveryDetailPage
      discoveryHref="#discover"
      title="Digital confidence for everyday life"
      detail={{ kind: "ready" }}
      opportunity={{
        ...programDetails,
        applicationsOpen: true,
        registration: {
          label: "Apply first",
          detail: "Send an application. You can register for a class once you are accepted.",
          status: { label: "Applications open until Jan 11", tone: "info" },
        },
        classes: programDetails.classes.map((item) => ({
          ...item,
          registrationHref: undefined,
          registrationNote: "You can register once your application is accepted.",
        })),
      }}
      admission={{
        kind: "application",
        applicant: "",
        onApplicantChange: () => {},
        authority: "ready",
        allowed: true,
        history: "ready",
        onRefreshHistory: () => {},
        applications: [],
        canSubmit: true,
        submission: { kind: "idle" },
        onSubmit: () => {},
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("region", { name: "Admission" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Submit application" })).toBeEnabled();
    await expect(canvas.queryByRole("link", { name: /registration|Register/ })).not.toBeInTheDocument();
    await expect(canvas.getByText("You can register once your application is accepted.")).toBeVisible();
  },
};

/** A program people join by invitation. The page says so and offers no way around it. */
export const ByInvitation: Story = {
  render: () => (
    <DiscoveryDetailPage
      discoveryHref="#discover"
      title="Leadership circle"
      detail={{ kind: "ready" }}
      opportunity={{
        ...programDetails,
        registration: {
          label: "By invitation",
          detail: "This program is for people who were invited. Use the link in your invitation to join.",
        },
        classes: programDetails.classes.map((item) => ({
          ...item,
          title: "Leadership circle · Tuesday evenings",
          registrationHref: undefined,
          registrationNote: "By invitation only.",
        })),
      }}
    />
  ),
};

export const FreeAccessGranted: Story = {
  render: () => (
    <DiscoveryDetailPage
      discoveryHref="#discover"
      title="Intergenerational writing workshop"
      detail={{ kind: "ready" }}
      opportunity={{ ...opportunity, creditEligible: false, classes: [] }}
      purchase={{
        ...purchaseBase,
        items: [{ id: "price-free", priceLabel: "Free", free: true }],
        beneficiaryOptions: [],
        beneficiary: "",
        onBeneficiaryChange: () => {},
        state: { kind: "fulfilled" },
        onBuy: () => {},
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No Classes are available")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "your purchases" })).toBeVisible();
  },
};

export const SwitchContext: Story = {
  render: () => (
    <DiscoveryDetailPage
      discoveryHref="#discover"
      title="Digital confidence for everyday life"
      detail={{ kind: "ready" }}
      opportunity={{ ...opportunity, state: "draft" }}
      purchase={{
        ...purchaseBase,
        soldOut: true,
        beneficiary: "",
        onBeneficiaryChange: () => {},
        state: { kind: "idle" },
        onBuy: () => {},
      }}
      admission={{ kind: "switch-context", canSwitch: true, switching: false, onSwitch: () => {} }}
    />
  ),
};

export const Loading: Story = {
  render: () => (
    <DiscoveryDetailPage
      discoveryHref="#discover"
      detail={{ kind: "loading", message: "Loading this learning opportunity." }}
      purchase={{
        ...purchaseBase,
        beneficiary: "",
        onBeneficiaryChange: () => {},
        state: { kind: "idle" },
        onBuy: () => {},
      }}
    />
  ),
};

/** The caller supplies the applicant's application and offer workspace through `admission.workspace`. */
function OfferWorkspace() {
  const [response, setResponse] = useState<"open" | "accepted">("open");
  const [conditionMet, setConditionMet] = useState(false);
  return (
    <Stack>
      <RecordFacts
        columns={2}
        items={[
          { label: "Application state", value: "Decided" },
          { label: "Decision", value: "Admit" },
          { label: "Offer state", value: response === "accepted" ? "Accepted" : "Open" },
          { label: "Offer expiry", value: "Jan 15, 2027" },
        ]}
      />
      <RecordFacts
        columns={1}
        items={[{ label: "Condition: proof of residency", value: conditionMet ? "Met" : "Open" }]}
      />
      {response === "accepted" ? (
        <Notice tone="success">Offer accepted. Choose a Class to register.</Notice>
      ) : (
        <Inline>
          {!conditionMet && (
            <Button type="button" variant="secondary" onClick={() => setConditionMet(true)}>
              Mark condition met
            </Button>
          )}
          <Button type="button" disabled={!conditionMet} onClick={() => setResponse("accepted")}>
            Accept offer
          </Button>
          <Button type="button" variant="secondary">
            Decline offer
          </Button>
        </Inline>
      )}
    </Stack>
  );
}

export const ApplicationWorkspace: Story = {
  render: () => (
    <DiscoveryDetailPage
      discoveryHref="#discover"
      title="Digital confidence for everyday life"
      detail={{ kind: "ready" }}
      opportunity={opportunity}
      purchase={{
        ...purchaseBase,
        beneficiary: "",
        onBeneficiaryChange: () => {},
        state: { kind: "idle" },
        onBuy: () => {},
      }}
      admission={{
        kind: "application",
        applicantOptions: [{ value: "person-maya", label: "Maya Ortiz" }],
        applicant: "",
        onApplicantChange: () => {},
        authority: "ready",
        allowed: true,
        history: "ready",
        onRefreshHistory: () => {},
        applications: [],
        canSubmit: false,
        submission: { kind: "idle" },
        onSubmit: () => {},
        workspace: <OfferWorkspace />,
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Submit application" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Accept offer" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Mark condition met" }));
    await userEvent.click(canvas.getByRole("button", { name: "Accept offer" }));
    await expect(canvas.getByText("Offer accepted. Choose a Class to register.")).toBeVisible();
  },
};
