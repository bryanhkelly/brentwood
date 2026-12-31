import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Select } from "../ui/select";
import { statusText } from "../ui/status-vocabulary";
import { Typography } from "../ui/typography";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { CardCollection, EntityCard, RecordFacts, type RecordFact } from "./record-layout";
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";

export type DiscoveryDetailClass = {
  id: string;
  title: string;
  state: string;
  deliveryMode: string;
  sessionCount: number;
  /** Configured seats, or null when capacity is not limited. */
  capacity: number | null;
  /** When it meets, already formatted, such as "Tuesdays, Jan 19 to Mar 9 · 6:00 to 7:30 PM (Chicago time)". */
  when?: string;
  /** Where it meets, such as "Room 104, North Learning Center" or "Online". */
  place?: string;
  /** Who teaches it. */
  instructor?: string;
  /** Omit while the reader may not register for this class yet; `registrationNote` then says why. */
  registrationHref?: string;
  /** Replaces "Check registration", such as "Register" or "Join the waitlist". */
  registrationLabel?: string;
  registrationNote?: string;
};

/** How people join, as the caller's registration rule says it. Credit does not decide this. */
export type DiscoveryDetailRegistration = {
  /** Such as "Open registration", "Apply first" or "By invitation". */
  label: string;
  /** What the reader does next, in a sentence. */
  detail: string;
  status?: { label: string; tone: StatusTone };
  action?: { label: string; href: string };
};

export type DiscoveryDetailOpportunity = {
  state: string;
  /** Authorization state, or "Not required". */
  authorization: string;
  /** A fact about the program. It does not decide whether an application is needed. */
  creditEligible: boolean;
  description?: string;
  /** Dates, times, place, provider and other facts a person decides by. Replaces the record's status facts. */
  facts?: readonly RecordFact[];
  registration?: DiscoveryDetailRegistration;
  /** Whether applications are taken now. Without it, an active opportunity takes them. */
  applicationsOpen?: boolean;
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

/** Applying to an opportunity that asks for an application, for credit or not. */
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
  /** Omit when nothing is sold here, such as a free program. */
  purchase?: DiscoveryDetailPurchase;
  /** Supply it when this opportunity takes applications, for credit or not. */
  admission?: DiscoveryDetailAdmission;
};

function PurchaseSection({ purchase, available }: { purchase: DiscoveryDetailPurchase; available: boolean }) {
  const { state, items } = purchase;
  const pending = state.kind === "pending";
  const done = state.kind === "fulfilled" || state.kind === "redirecting";
  const paid = items.some((price) => !price.free);
  return (
    <Panel title="Purchase" description="The publisher sets the price. You will see each step confirmed after you pay.">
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
          <Notice tone="info">Switch to your own account to see applications for you or your child.</Notice>
          <Button
            type="button"
            loading={admission.switching}
            disabled={!admission.canSwitch || admission.switching}
            onClick={admission.onSwitch}
          >
            Switch to my account
          </Button>
        </Stack>
      </Panel>
    );
  }
  const pending = admission.submission.kind === "pending";
  const applications = admission.applications;
  return (
    <Panel title="Admission" description="Applying does not enroll you. We will tell you when there is a decision.">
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
            {admission.authority === "loading" && <Typography as="p">Checking who you can apply for.</Typography>}
            {admission.authority === "failed" && (
              <Notice tone="attention">
                We could not check who you can apply for.
                <Button type="button" variant="secondary" onClick={admission.onRetryAuthority}>
                  Retry
                </Button>
              </Notice>
            )}
          </>
        )}
        {!admission.allowed ? (
          <Notice tone="attention">Choose who you are applying for.</Notice>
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
              <Notice tone="attention">
                We could not load all your applications, so you cannot apply yet. Try again.
              </Notice>
            )}
            {applications.map((application) => (
              <RecordFacts
                key={application.id}
                columns={1}
                items={[
                  { label: "Application number", value: application.id },
                  { label: "Application status", value: application.state },
                  { label: "Submitted", value: application.submitted },
                  { label: "Decision", value: application.decision },
                  { label: "Decision date", value: application.decided },
                  { label: "Offer status", value: application.offerState },
                  { label: "Offer expires", value: application.offerExpiry },
                ]}
              />
            ))}
            {admission.receiptPending && (
              <Notice tone="attention">
                Application received. It may take a moment to appear. Refresh before you apply again.
              </Notice>
            )}
            {applications.length > 0 && (
              <Notice tone="info">You have already applied. Contact the registrar if you need to apply again.</Notice>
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

/** How to join, said once before the application, the price and the classes. */
function RegistrationSection({ registration }: { registration: DiscoveryDetailRegistration }) {
  return (
    <Panel
      title="How to join"
      actions={
        registration.action && (
          <Button asChild>
            <a href={registration.action.href}>{registration.action.label}</a>
          </Button>
        )
      }
    >
      <Stack gap="compact">
        <Inline>
          <Typography as="p" weight="strong">
            {registration.label}
          </Typography>
          {registration.status && (
            <StatusBadge tone={registration.status.tone}>{registration.status.label}</StatusBadge>
          )}
        </Inline>
        <Typography as="p">{registration.detail}</Typography>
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
        title={title || "Site program"}
        subtitle="See class times, open seats and registration."
        actions={
          <Button asChild variant="secondary">
            <a href={discoveryHref}>Back to discovery</a>
          </Button>
        }
      />
      <QueryState state={detail} onRetry={onRetry}>
        {opportunity && (
          <Stack>
            {opportunity.description && (
              <Typography as="p" variant="reading" className="max-w-prose whitespace-pre-wrap">
                {opportunity.description}
              </Typography>
            )}
            <RecordFacts
              columns={3}
              items={
                opportunity.facts ?? [
                  { label: "Status", value: statusText(opportunity.state) },
                  { label: "Authorization", value: opportunity.authorization },
                  { label: "Participation", value: opportunity.creditEligible ? "Credit eligible" : "Noncredit" },
                ]
              }
            />
            {opportunity.registration ? (
              <RegistrationSection registration={opportunity.registration} />
            ) : (
              <Notice tone="info">Choose a class to register. We check open seats and any consent you need.</Notice>
            )}
            {admission && (
              <AdmissionSection admission={admission} submissionOpen={opportunity.applicationsOpen ?? active} />
            )}
            {purchase && <PurchaseSection purchase={purchase} available={active} />}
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
                        <StatusBadge>{statusText(item.state)}</StatusBadge>
                        <StatusBadge tone="neutral">{statusText(item.deliveryMode)}</StatusBadge>
                      </Inline>
                    }
                    actions={
                      item.registrationHref !== undefined && (
                        <Button asChild>
                          <a href={item.registrationHref}>
                            {item.registrationLabel ?? "Check registration"}
                            <span className="sr-only">: {item.title}</span>
                          </a>
                        </Button>
                      )
                    }
                  >
                    {item.when && <Typography as="p">{item.when}</Typography>}
                    {item.place && <Typography as="p">{item.place}</Typography>}
                    {item.instructor && <Typography as="p">With {item.instructor}</Typography>}
                    <Typography as="p">
                      {item.sessionCount} scheduled session{item.sessionCount === 1 ? "" : "s"}
                    </Typography>
                    <Typography as="p">
                      {item.capacity === null ? "No seat limit" : `${item.capacity} seats`}
                    </Typography>
                    {item.registrationNote && (
                      <Typography as="p" tone="muted">
                        {item.registrationNote}
                      </Typography>
                    )}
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
