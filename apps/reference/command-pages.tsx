import { useState } from "react";
import {
  CampaignDetailPage,
  CampaignsPage,
  FundingWorkspacePage,
  InstitutionalPurchasingPage,
  OrganizationBillingPage,
  ProfessionalServicesPage,
  SurveyAdministrationPage,
  SurveyInvitationPage,
  type CampaignRecordRow,
  type PageCommandState,
  type SurveyAnswer,
  type SurveyQuestionReceipt,
  type SurveyResponseField,
} from "@becomuna/brentwood";
import { useExampleCommand } from "../../src/reference/fixtures/command-form-example";
import { routes, type resolveRoute } from "./routes";

type Route = ReturnType<typeof resolveRoute>;

const kinds = new Set([
  "organizationFundingLedger",
  "organizationBilling",
  "institutionalPurchasing",
  "serviceRequest",
  "campaignRecords",
  "campaignRecord",
  "surveyCommands",
  "surveyInvitation",
]);

export function ownsCommandPageRoute(route: Route) {
  return kinds.has(route.kind);
}

/**
 * Command-led organization pages (funding ledger, billing, purchasing, service requests, campaign records and
 * survey authoring) and the survey invitation questionnaire. Commands are simulated: nothing is sent.
 */
export function renderCommandPageRoute({ route, epoch }: { route: Route; epoch: number }) {
  if (route.kind === "organizationFundingLedger") return <FundingLedger key={epoch} />;
  if (route.kind === "organizationBilling") return <Billing key={epoch} />;
  if (route.kind === "institutionalPurchasing") return <Purchasing key={epoch} />;
  if (route.kind === "serviceRequest") return <ServiceRequest key={epoch} />;
  if (route.kind === "campaignRecords") return <CampaignRecords key={epoch} />;
  if (route.kind === "campaignRecord") return <CampaignRecord key={route.campaignId + epoch} id={route.campaignId} />;
  if (route.kind === "surveyCommands") return <SurveyCommands key={epoch} />;
  if (route.kind === "surveyInvitation") return <SurveyInvitation key={route.invitationId + epoch} />;
  return null;
}

const unchecked: boolean = false;
const simulated = "Example only. Nothing was sent.";
const confirmMessage = "Confirm this action.";
const organizationHref = "#" + routes.organization.path;
const deploymentOptions = [
  { value: "dep-pilot", label: "Community Learning Center pilot" },
  { value: "dep-east", label: "East Bay Learning Center" },
];

const people = [
  { value: "alex", label: "Alex Morgan", description: "Adult learner" },
  { value: "jordan", label: "Jordan Lee", description: "Grade 7" },
];
const organizationChoices = [
  { value: "community", label: "Community Learning Network" },
  { value: "east-bay", label: "East Bay Learning Center" },
];
const personName = (id: string) => people.find((person) => person.value === id)?.label ?? "this learner";

function FundingLedger() {
  const opportunity = useExampleCommand({
    initial: { reference: "", title: "", amount: "", currency: "USD", confirmed: unchecked },
    required: ["reference", "title", "amount", "currency"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: (draft) => ({
      detail: "Funding opportunity recorded. " + simulated,
      receipt: [{ label: "Opportunity", value: draft.reference + " · " + draft.title }],
    }),
  });
  const application = useExampleCommand({
    initial: { opportunityId: "", amount: "", currency: "USD", confirmed: unchecked },
    required: ["opportunityId", "amount", "currency"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: (draft) => ({
      detail: "Funding application submitted. " + simulated,
      receipt: [{ label: "Requested", value: draft.currency + " " + draft.amount }],
    }),
  });
  const award = useExampleCommand({
    initial: {
      applicationId: "",
      deploymentId: "",
      learnerId: "",
      amount: "",
      quantity: "",
      unit: "",
      confirmed: unchecked,
    },
    required: ["applicationId", "deploymentId", "learnerId", "amount", "quantity", "unit"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: (draft) => ({
      detail: "Award and allocation recorded for " + personName(draft.learnerId) + ". " + simulated,
    }),
  });
  const claim = useExampleCommand({
    initial: { allocationId: "", amount: "", confirmed: unchecked },
    required: ["allocationId", "amount"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: () => ({ detail: "Funding claim submitted. " + simulated }),
  });
  const disbursement = useExampleCommand({
    initial: { claimId: "", amount: "", reference: "", confirmed: unchecked },
    required: ["claimId", "amount", "reference"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: () => ({ detail: "Payment recorded. " + simulated }),
  });
  return (
    <FundingWorkspacePage
      presentation="ledger"
      frameId="main-content"
      overviewHref={"#" + routes.organizationFunding.path}
      opportunity={opportunity}
      application={{
        ...application,
        choices: {
          opportunityId: [
            { value: "opp-1", label: "Community skills fund", description: "Up to $18,000" },
            { value: "opp-2", label: "Digital access grant", description: "Up to $5,000" },
          ],
        },
      }}
      award={{
        ...award,
        choices: {
          applicationId: [
            { value: "app-1", label: "Community skills fund", description: "Community Learning Network, $12,000" },
          ],
          deploymentId: deploymentOptions,
          learnerId: people,
        },
      }}
      claim={{
        ...claim,
        choices: {
          allocationId: [{ value: "alloc-1", label: "Community skills fund", description: "$12,000 awarded" }],
        },
      }}
      disbursement={{
        ...disbursement,
        choices: { claimId: [{ value: "claim-1", label: "Community skills fund", description: "$4,500 claimed" }] },
      }}
    />
  );
}

const invoiceRows = [
  {
    id: "inv-1042",
    href: "#" + routes.organizationInvoice.path,
    state: "Issued",
    issuer: { label: "Community Learning Network", href: organizationHref },
    payer: { label: "Jordan Lee" },
    total: "USD 120.00",
    outstanding: "USD 60.00",
    issued: "Issued Nov 15, 2026",
  },
];

function Billing() {
  return (
    <OrganizationBillingPage
      frameId="main-content"
      navigation={[
        { href: organizationHref, label: "Organization overview" },
        { href: "#" + routes.onlineSales.path, label: routes.onlineSales.label },
        { href: "#" + routes.institutionalPurchasing.path, label: routes.institutionalPurchasing.label },
      ]}
      invoices={{ kind: "ready" }}
      items={invoiceRows}
      canGoToFirstPage={false}
      canGoToNextPage={false}
      onFirstPage={() => undefined}
      onNextPage={() => undefined}
    />
  );
}

function Purchasing() {
  const purchase = useExampleCommand({
    initial: { deploymentId: "", priceId: "", quantity: "1", confirmed: unchecked },
    required: ["deploymentId", "priceId", "quantity"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: (draft) => ({
      detail: "Institutional purchase submitted. " + simulated,
      receipt: [{ label: "Quantity", value: draft.quantity }],
    }),
  });
  const license = useExampleCommand({
    initial: { courseVersionId: "", validFrom: "", validTo: "", confirmed: unchecked },
    required: ["courseVersionId", "validFrom", "validTo"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: () => ({ detail: "Content license recorded. " + simulated }),
  });
  return (
    <InstitutionalPurchasingPage
      presentation="commands"
      frameId="main-content"
      navigation={[
        { href: organizationHref, label: "Organization overview" },
        { href: "#" + routes.organizationBilling.path, label: routes.organizationBilling.label },
      ]}
      deployments={{ kind: "ready" }}
      canGoToFirstPage={false}
      canGoToNextPage={false}
      onFirstPage={() => undefined}
      onNextPage={() => undefined}
      purchase={{
        ...purchase,
        deploymentOptions,
        choices: {
          priceId: [{ value: "price-1", label: "AI & Digital Skills, per learner", description: "$45.00" }],
        },
      }}
      license={{
        ...license,
        choices: { courseVersionId: [{ value: "course-1", label: "AI & Digital Skills", description: "Version 1" }] },
      }}
    />
  );
}

function ServiceRequest() {
  const request = useExampleCommand({
    initial: { deploymentId: "", learnerId: "", summary: "", confirmed: unchecked },
    required: ["deploymentId", "learnerId", "summary"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: (draft) => ({
      detail: "Professional service requested. " + simulated,
      receipt: [{ label: "Learner", value: personName(draft.learnerId) }],
    }),
  });
  return (
    <ProfessionalServicesPage
      presentation="request"
      frameId="main-content"
      overviewHref={organizationHref}
      operationSelected
      deployments={{ kind: "ready" }}
      canGoToFirstPage={false}
      canGoToNextPage={false}
      onFirstPage={() => undefined}
      onNextPage={() => undefined}
      request={{ ...request, deploymentOptions, choices: { learnerId: people } }}
    />
  );
}

const seededCampaigns: CampaignRecordRow[] = [
  {
    id: "cmp-101",
    title: "Spring enrollment reminder",
    href: "#" + routes.campaignRecord.path,
    state: "Draft",
    scheduled: "Not scheduled",
  },
];

function CampaignRecords() {
  const [items, setItems] = useState(seededCampaigns);
  const create = useExampleCommand({
    initial: { title: "", senderId: "" },
    required: ["title", "senderId"],
    accept: (draft) => {
      const id = "cmp-" + String(101 + items.length);
      setItems([
        ...items,
        {
          id,
          title: draft.title,
          href: "#" + routes.campaignRecords.path + "/" + id,
          state: "Draft",
          scheduled: "Not scheduled",
        },
      ]);
      return { detail: "Draft campaign created. Creating a draft sends nothing." };
    },
  });
  return (
    <CampaignsPage
      presentation="records"
      frameId="main-content"
      organizationHref={organizationHref}
      campaigns={{ kind: "ready" }}
      items={items}
      canGoToFirstPage={false}
      canGoToNextPage={false}
      onFirstPage={() => undefined}
      onNextPage={() => undefined}
      create={{
        ...create,
        choices: {
          senderId: [{ value: "network", label: "Community Learning Network", description: "hello@example.test" }],
        },
      }}
    />
  );
}

function CampaignRecord({ id }: { id: string }) {
  const seeded = seededCampaigns.find((row) => row.id === id);
  const [current, setCurrent] = useState({
    revision: "1",
    subject: "Spring enrollment opens soon",
    body: "Enrollment for spring classes opens on Jan 12.",
  });
  const messageVersion = useExampleCommand({
    initial: { revision: "2", subject: "", bodyText: "" },
    required: ["revision", "subject", "bodyText"],
    accept: (draft) => {
      setCurrent({ revision: draft.revision, subject: draft.subject, body: draft.bodyText });
      return { detail: "Message version " + draft.revision + " saved." };
    },
  });
  const schedule = useExampleCommand({
    initial: { listId: "", scheduledAt: "", confirmed: unchecked },
    required: ["listId", "scheduledAt"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: () => ({ detail: "Campaign scheduled. " + simulated }),
  });
  const delivery = useExampleCommand({
    initial: { recipientId: "", confirmed: unchecked },
    required: ["recipientId"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: () => ({ detail: "Message prepared. " + simulated }),
  });
  const cancellation = useExampleCommand({
    initial: { confirmed: unchecked },
    confirm: { key: "confirmed", message: confirmMessage },
    accept: () => ({ detail: "Campaign cancelled." }),
  });
  if (!seeded)
    return (
      <CampaignDetailPage
        presentation="record"
        frameId="main-content"
        title="Campaign details"
        campaignsHref={"#" + routes.campaignRecords.path}
        record={{ kind: "unavailable", message: "This campaign is not available." }}
      />
    );
  return (
    <CampaignDetailPage
      presentation="record"
      frameId="main-content"
      title={seeded.title}
      campaignsHref={"#" + routes.campaignRecords.path}
      record={{ kind: "ready" }}
      campaign={{
        state: cancellation.command.kind === "accepted" ? "Cancelled" : seeded.state,
        sender: "Community Learning Network",
        scheduled: seeded.scheduled,
      }}
      message={{ kind: "ready" }}
      currentMessage={current}
      messageVersion={messageVersion}
      schedule={{
        ...schedule,
        choices: {
          listId: [
            { value: "adult-learners", label: "Adult learners", description: "128 people" },
            { value: "families", label: "Families", description: "64 people" },
          ],
        },
      }}
      delivery={{ ...delivery, choices: { recipientId: people } }}
      cancellation={cancellation}
    />
  );
}

function SurveyCommands() {
  const [receipts, setReceipts] = useState<readonly SurveyQuestionReceipt[]>([]);
  const definition = useExampleCommand({
    initial: { code: "", title: "", purpose: "", locale: "en-US" },
    required: ["code", "title", "purpose", "locale"],
    accept: (draft) => {
      setReceipts([]);
      return { detail: "Survey draft created.", receipt: [{ label: "Survey version", value: "sv-" + draft.code }] };
    },
  });
  const question = useExampleCommand({
    initial: {
      versionId: "",
      key: "",
      position: "1",
      prompt: "",
      kind: "text",
      options: "",
      minimum: "",
      maximum: "",
      required: unchecked,
    },
    required: ["versionId", "key", "position", "prompt", "kind"],
    accept: (draft) => {
      const id = "q-" + String(receipts.length + 1);
      setReceipts([...receipts, { id, position: draft.position, prompt: draft.prompt }]);
      return { detail: "Question added." };
    },
  });
  const branch = useExampleCommand({
    initial: { versionId: "", sourceId: "", targetId: "", valueKind: "text", value: "" },
    required: ["versionId", "sourceId", "targetId", "valueKind", "value"],
    accept: () => ({ detail: "Skip rule added." }),
  });
  const publication = useExampleCommand({
    initial: { versionId: "", confirmed: unchecked },
    required: ["versionId"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: () => ({ detail: "Survey published." }),
  });
  const campaign = useExampleCommand({
    initial: {
      versionId: "",
      scopeId: "",
      mode: "anonymous",
      startsAt: "",
      endsAt: "",
      minCellSize: "5",
      confirmed: unchecked,
    },
    required: ["versionId", "scopeId", "mode", "startsAt", "endsAt", "minCellSize"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: () => ({ detail: "Survey campaign created." }),
  });
  const opening = useExampleCommand({
    initial: { campaignId: "", confirmed: unchecked },
    required: ["campaignId"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: () => ({ detail: "Survey campaign opened." }),
  });
  const invitation = useExampleCommand({
    initial: { campaignId: "", recipientId: "", expiresAt: "", confirmed: unchecked },
    required: ["campaignId", "recipientId", "expiresAt"],
    confirm: { key: "confirmed", message: confirmMessage },
    accept: () => ({
      detail: "Invitation issued. " + simulated,
      receipt: [{ label: "Invitation link", value: "#" + routes.surveyInvitation.path }],
    }),
  });
  const versionId =
    definition.command.kind === "accepted" && definition.draft.code
      ? [{ value: "sv-" + definition.draft.code, label: definition.draft.title, description: "Draft" }]
      : [{ value: "sv-feedback", label: "Workshop feedback", description: "Draft" }];
  const campaignId = [{ value: "winter-feedback", label: "Winter workshop feedback", description: "Not open yet" }];
  return (
    <SurveyAdministrationPage
      presentation="commands"
      frameId="main-content"
      campaignsHref={"#" + routes.campaignRecords.path}
      definition={definition}
      question={{ ...question, choices: { versionId } }}
      questionReceipts={receipts}
      branch={{ ...branch, choices: { versionId } }}
      publication={{ ...publication, choices: { versionId } }}
      campaign={{ ...campaign, choices: { versionId, scopeId: organizationChoices } }}
      opening={{ ...opening, choices: { campaignId } }}
      invitation={{ ...invitation, choices: { campaignId, recipientId: people } }}
    />
  );
}

const invitationFields: readonly SurveyResponseField[] = [
  { id: "usefulness", prompt: "How useful was the workshop?", required: true, kind: "rating", min: 1, max: 5 },
  {
    id: "again",
    prompt: "Would you attend again?",
    required: true,
    kind: "boolean",
  },
  {
    id: "times",
    prompt: "Which times suit you?",
    required: false,
    kind: "multiple_choice",
    options: ["Morning", "Evening"],
  },
];

function SurveyInvitation() {
  const [answers, setAnswers] = useState<Record<string, SurveyAnswer>>({});
  const [submission, setSubmission] = useState<PageCommandState>({ kind: "idle" });
  const complete = invitationFields.every((field) => !field.required || answers[field.id] !== undefined);
  const received = submission.kind === "accepted";
  return (
    <SurveyInvitationPage
      presentation="questionnaire"
      frameId="main-content"
      notificationsHref={"#" + routes.notifications.path}
      invitation={{ kind: "ready" }}
      status={received ? "received" : "open"}
      mode="Anonymous"
      fields={invitationFields}
      answers={answers}
      onAnswerChange={(id, value) => {
        const next = { ...answers };
        if (value === undefined) delete next[id];
        else next[id] = value;
        setAnswers(next);
      }}
      complete={complete}
      submission={submission}
      onSubmit={() => {
        setSubmission({ kind: "accepted", detail: "Response received." });
      }}
    />
  );
}
