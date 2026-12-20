import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Select } from "../ui/select";
import { Typography } from "../ui/typography";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { CardCollection, EntityCard, RecordFacts } from "./record-layout";
import { Panel, StatusBadge } from "./workspace-panel";

export type DiscoveryDetailClass = {
  id: string;
  title: string;
  state: string;
  deliveryMode: string;
  sessionCount: number;
  /** Configured seats, or null when capacity is not limited. */
  capacity: number | null;
  registrationHref: string;
};

export type DiscoveryDetailOpportunity = {
  state: string;
  /** Authorization state, or "Not required". */
  authorization: string;
  creditEligible: boolean;
  classes: readonly DiscoveryDetailClass[];
};

export type DiscoveryDetailPrice = {
  id: string;
  /** Formatted amount, such as "$25.00". */
  priceLabel: string;
  free: boolean;
};

export type DiscoveryDetailOption = { value: string; label: string };

/** A purchase attempt as the application observed it. Purchase is never enrollment. */
export type DiscoveryDetailPurchaseState =
  { kind: "idle" | "pending" | "fulfilled" | "redirecting" } | { kind: "failed"; detail: string };

export type DiscoveryDetailPurchase = {
  prices: QueryViewState;
  items: readonly DiscoveryDetailPrice[];
  onRetry?: () => void;
  /** People the guardian may buy for. Empty hides the beneficiary choice. */
  beneficiaryOptions: readonly DiscoveryDetailOption[];
  /** Empty string means the signed-in person. */
  beneficiary: string;
  onBeneficiaryChange: (beneficiary: string) => void;
  state: DiscoveryDetailPurchaseState;
  /** True when every Class of the opportunity is full. */
  soldOut: boolean;
  policyLinks: readonly { label: string; href: string }[];
  purchasesHref: string;
  onBuy: (priceId: string) => void;
};

export type DiscoveryDetailApplication = {
  id: string;
  /** Values already formatted by the caller, with their empty wording. */
  state: string;
  submitted: string;
  decision: string;
  decided: string;
  offerState: string;
  offerExpiry: string;
};

/** Admission for a credit-eligible opportunity. */
export type DiscoveryDetailAdmission =
  | {
      /** The person is acting for someone else and must return to their own context first. */
      kind: "switch-context";
      canSwitch: boolean;
      switching: boolean;
      onSwitch: () => void;
    }
  | {
      kind: "application";
      /** Dependents the person may apply for. Omit when they cannot represent anyone. */
      applicantOptions?: readonly DiscoveryDetailOption[];
      /** Empty string means the signed-in person. */
      applicant: string;
      onApplicantChange: (applicant: string) => void;
      authority: "ready" | "loading" | "failed";
      onRetryAuthority?: () => void;
      /** True when the selected applicant has current enrollment authority. */
      allowed: boolean;
      history: "ready" | "loading" | "failed";
      onRefreshHistory: () => void;
      /** True when the returned history is incomplete. */
      historyIncomplete?: boolean;
      applications: readonly DiscoveryDetailApplication[];
      /** An accepted submission is not yet visible in the returned history. */
      receiptPending?: boolean;
      canSubmit: boolean;
      submission: PageCommandState;
      onSubmit: () => void;
      /**
       * The selected applicant's application and offer workspace, owned by the caller: drafts, the school's
       * requests and notes, withdrawal and the offer response. When given, it replaces the read-only application
       * facts and the submit command once history is ready.
       */
      workspace?: ReactNode;
    };

export type DiscoveryDetailPageProps = {
  frameId?: string;
  discoveryHref: string;
  /** The opportunity name, once loaded. */
  title?: string;
  detail: QueryViewState;
  onRetry?: () => void;
  opportunity?: DiscoveryDetailOpportunity;
  purchase: DiscoveryDetailPurchase;
  /** Shown for credit-eligible opportunities. */
  admission?: DiscoveryDetailAdmission;
};

function PurchaseSection({ purchase, available }: { purchase: DiscoveryDetailPurchase; available: boolean }) {
  const { state, items } = purchase;
  const pending = state.kind === "pending";
  const done = state.kind === "fulfilled" || state.kind === "redirecting";
  const paid = items.some((price) => !price.free);
  return (
    <Panel
      title="Purchase"
      description="Prices are set by the offering's publisher. Payment, access and enrollment are confirmed separately."
    >
      <QueryState
        state={purchase.prices.kind === "ready" ? { ...purchase.prices, isEmpty: items.length === 0 } : purchase.prices}
        onRetry={purchase.onRetry}
        empty={<Notice tone="info">This opportunity is not offered for purchase right now.</Notice>}
      >
        <Stack>
          {state.kind === "fulfilled" ? (
            <Notice tone="success" announcement="polite">
              Access granted{purchase.beneficiary ? " to the learner" : ""}. Continue with registration for a Class, or
              view <Link href={purchase.purchasesHref}>your purchases</Link>.
            </Notice>
          ) : state.kind === "redirecting" ? (
            <Notice tone="info" announcement="polite">
              Opening the secure payment page.
            </Notice>
          ) : null}
          {state.kind === "failed" && (
            <Notice tone="danger" announcement="assertive">
              {state.detail} You can try again; a repeated attempt does not create a second charge.
            </Notice>
          )}
          {purchase.beneficiaryOptions.length > 0 && (
            <Field
              label="Purchase for"
              description="Access goes to the person you choose. You pay and receive the receipt."
            >
              <Select
                value={purchase.beneficiary}
                disabled={pending || done}
                onChange={(event) => purchase.onBeneficiaryChange(event.target.value)}
              >
                <option value="">Myself</option>
                {purchase.beneficiaryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Stack role="list">
            {items.map((price) => (
              <Stack key={price.id} role="listitem" gap="compact" align="start">
                <StatusBadge tone={price.free ? "success" : "info"}>{price.priceLabel}</StatusBadge>
                <Button
                  type="button"
                  disabled={!available || purchase.soldOut || pending || done}
                  onClick={() => purchase.onBuy(price.id)}
                >
                  {pending ? "Starting purchase…" : price.free ? "Get access" : `Pay ${price.priceLabel}`}
                </Button>
              </Stack>
            ))}
          </Stack>
          {paid && (
            <Typography as="p" variant="caption">
              Becomuna is the merchant of record and collects payment on the publisher&apos;s behalf.
              {purchase.policyLinks.map((link) => (
                <span key={link.label}>
                  {" "}
                  <Link href={link.href} external>
                    {link.label}
                  </Link>
                </span>
              ))}
            </Typography>
          )}
          {purchase.soldOut && !done && (
            <Notice tone="attention">
              Every Class of this opportunity is full. Purchase reopens when a seat becomes available.
            </Notice>
          )}
          {!available && <Notice tone="attention">Purchase opens when this opportunity is active.</Notice>}
        </Stack>
      </QueryState>
    </Panel>
  );
}

function AdmissionSection({
  admission,
  submissionOpen,
}: {
  admission: DiscoveryDetailAdmission;
  submissionOpen: boolean;
}) {
  if (admission.kind === "switch-context") {
    return (
      <Panel title="Admission">
        <Stack align="start">
          <Notice tone="info">
            Switch to your own authenticated context to view applications for yourself or an authorized dependent.
          </Notice>
          <Button
            type="button"
            loading={admission.switching}
            disabled={!admission.canSwitch || admission.switching}
            onClick={admission.onSwitch}
          >
            Switch to my own context
          </Button>
        </Stack>
      </Panel>
    );
  }
  const pending = admission.submission.kind === "pending";
  const applications = admission.applications;
  return (
    <Panel title="Admission" description="A submitted application is not an admission offer or a Class enrollment.">
      <Stack>
        {admission.applicantOptions && (
          <>
            <Field label="Applicant">
              <Select
                value={admission.applicant}
                disabled={pending}
                onChange={(event) => admission.onApplicantChange(event.target.value)}
              >
                <option value="">Myself</option>
                {admission.applicantOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>
            {admission.authority === "loading" && <Typography as="p">Checking family authority.</Typography>}
            {admission.authority === "failed" && (
              <Notice tone="attention">
                Family authority could not be loaded.
                <Button type="button" variant="secondary" onClick={admission.onRetryAuthority}>
                  Retry
                </Button>
              </Notice>
            )}
          </>
        )}
        {!admission.allowed ? (
          <Notice tone="attention">Select an applicant with current enrollment authority.</Notice>
        ) : admission.history === "loading" ? (
          <Notice tone="info">Loading application history.</Notice>
        ) : admission.history === "failed" ? (
          <Notice tone="attention">
            Application history could not be loaded. Submission is unavailable until the current record is confirmed.
            <Button type="button" variant="secondary" onClick={admission.onRefreshHistory}>
              Retry
            </Button>
          </Notice>
        ) : admission.workspace ? (
          admission.workspace
        ) : (
          <>
            {admission.historyIncomplete && (
              <Notice tone="attention">The returned history is incomplete. Submission is unavailable.</Notice>
            )}
            {applications.map((application) => (
              <RecordFacts
                key={application.id}
                columns={1}
                items={[
                  { label: "Application reference", value: application.id },
                  { label: "Application state", value: application.state },
                  { label: "Submitted", value: application.submitted },
                  { label: "Decision", value: application.decision },
                  { label: "Decision date", value: application.decided },
                  { label: "Offer state", value: application.offerState },
                  { label: "Offer expiry", value: application.offerExpiry },
                ]}
              />
            ))}
            {admission.receiptPending && (
              <Notice tone="attention">
                Submission was accepted, but the application is not yet visible in the returned history. Refresh before
                taking another action.
              </Notice>
            )}
            {applications.length > 0 && (
              <Notice tone="info">
                An application already exists for this opportunity. Admission does not reserve a Class seat. Contact the
                registrar about another application.
              </Notice>
            )}
            {!submissionOpen && applications.length === 0 && (
              <Notice tone="info">This opportunity is not open for applications.</Notice>
            )}
            <Inline>
              <Button type="button" variant="secondary" onClick={admission.onRefreshHistory}>
                Refresh status
              </Button>
              {(admission.canSubmit || pending) && (
                <Button type="button" disabled={!admission.canSubmit} loading={pending} onClick={admission.onSubmit}>
                  Submit application
                </Button>
              )}
            </Inline>
          </>
        )}
        <PageCommandNotice state={admission.submission} />
      </Stack>
    </Panel>
  );
}

/** One learning opportunity: its facts, purchase, admission and the Classes open for registration. */
export function DiscoveryDetailPage({
  frameId,
  discoveryHref,
  title,
  detail,
  onRetry,
  opportunity,
  purchase,
  admission,
}: DiscoveryDetailPageProps) {
  const active = opportunity?.state === "active";
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title={title || "Deployment"}
        subtitle="Class availability, capacity, and registration are read from the authoritative deployment and Class records."
        actions={
          <Button asChild variant="secondary">
            <a href={discoveryHref}>Back to discovery</a>
          </Button>
        }
      />
      <QueryState state={detail} onRetry={onRetry}>
        {opportunity && (
          <Stack>
            <RecordFacts
              columns={3}
              items={[
                { label: "State", value: opportunity.state },
                { label: "Authorization", value: opportunity.authorization },
                { label: "Participation", value: opportunity.creditEligible ? "Credit eligible" : "Noncredit" },
              ]}
            />
            <Notice tone="info">
              Class discovery does not grant participation. Registration, consent, capacity, entitlement, and enrollment
              are checked independently by the API.
            </Notice>
            <PurchaseSection purchase={purchase} available={active} />
            {opportunity.creditEligible && admission && (
              <AdmissionSection admission={admission} submissionOpen={active} />
            )}
            {opportunity.classes.length === 0 ? (
              <EmptyState
                title="No Classes are available"
                description="Classes appear here once the program creates them."
              />
            ) : (
              <CardCollection label="Classes">
                {opportunity.classes.map((item) => (
                  <EntityCard
                    key={item.id}
                    title={item.title}
                    headingLevel="h2"
                    status={
                      <Inline gap="compact">
                        <StatusBadge>{item.state}</StatusBadge>
                        <StatusBadge>{item.deliveryMode}</StatusBadge>
                      </Inline>
                    }
                    actions={
                      <Button asChild>
                        <a href={item.registrationHref}>Check registration</a>
                      </Button>
                    }
                  >
                    <Typography as="p">
                      {item.sessionCount} scheduled session{item.sessionCount === 1 ? "" : "s"}
                    </Typography>
                    <Typography as="p">
                      {item.capacity === null ? "Capacity not limited" : `${item.capacity} seats configured`}
                    </Typography>
                  </EntityCard>
                ))}
              </CardCollection>
            )}
          </Stack>
        )}
      </QueryState>
    </PageFrame>
  );
}
