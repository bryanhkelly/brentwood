import { useId, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Typography } from "../ui/typography";
import { CheckboxField } from "./checkbox-field";
import { EmptyState } from "./empty-state";
import { OwnContextPanel, type OwnContextRequirement } from "./own-context-panel";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { QueryState, type QueryViewState } from "./query-state";
import { Panel } from "./workspace-panel";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack, Surface } from "../ui/layout";
import { Notice } from "./notice";
import { useFormValidation } from "./form";
import { Questionnaire } from "./questionnaire";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { RecordFacts } from "./record-layout";
import {
  SurveyAdministrationCommands,
  SurveyResponse,
  type SurveyAdministrationCommandsPageProps,
  type SurveyResponsePageProps,
} from "./survey-command-pages";

export type {
  SurveyAdministrationCommandsPageProps,
  SurveyAnswer,
  SurveyBranchDraft,
  SurveyCampaignDraft,
  SurveyCampaignOpeningDraft,
  SurveyDefinitionDraft,
  SurveyInvitationDraft,
  SurveyPublicationDraft,
  SurveyQuestionDraft,
  SurveyQuestionReceipt,
  SurveyResponseField,
  SurveyResponsePageProps,
} from "./survey-command-pages";

/** One study group permission the guardian can decide, as returned for the selected Class. */
export type StudyGroupGuardianPermission = {
  id: string;
  groupTitle: string;
  /** The authorized dependent's name, or "Authorized dependent". */
  learnerName: string;
  policyVersion: string;
  /** The exact text the decision is about. Without it, the page asks the guardian to obtain the policy elsewhere. */
  policyText?: string;
  /** When the policy was published, already formatted. */
  policyPublished?: string;
  /** Recorded grants and withdrawals, newest first, with the policy each was about; already formatted. */
  history?: readonly { id: string; recorded: string; decision: string; policyVersion: string }[];
  /** The current decision, already formatted, or "Not recorded". */
  decision: string;
  participationAllowed: boolean;
  /** True while permission is granted; the page then offers withdrawal. */
  granted: boolean;
  /** The latest grant or withdrawal for this permission, as observed by the caller. */
  command?: PageCommandState;
};

export type StudyGroupGuardianPermissions = {
  state: QueryViewState;
  items: readonly StudyGroupGuardianPermission[];
  /** True when some permission records were not returned. */
  incomplete?: boolean;
  onRetry?: () => void;
  /** Called once the guardian confirms review of the identified policy. */
  onGrant: (id: string) => void;
  /** Called once the guardian confirms withdrawal. */
  onWithdraw: (id: string) => void;
};

export type StudyGroupGuardianPageProps = PageFrameOptions & {
  /** Single-permission presentation; omit when `permissions` lists a Class's permissions. */
  learner?: string;
  group?: string;
  allowed?: boolean;
  onDecision?: (allowed: boolean) => void;
  subtitle?: string;
  /** Page commands, such as the return to the family workspace. */
  actions?: ReactNode;
  /** Consent is attributed to the guardian: while another context is selected the page offers only the switch. */
  contextRequired?: OwnContextRequirement;
  /** Every study group permission the guardian can decide for the selected Class. */
  permissions?: StudyGroupGuardianPermissions;
};

function GuardianPermission({
  item,
  onGrant,
  onWithdraw,
}: {
  item: StudyGroupGuardianPermission;
  onGrant: (id: string) => void;
  onWithdraw: (id: string) => void;
}) {
  const [confirmed, setConfirmed] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const pending = item.command?.kind === "pending";
  const policyId = useId();
  // A confirmation belongs to the decision and the text it was given for.
  const [reviewed, setReviewed] = useState({ granted: item.granted, text: item.policyText });
  if (reviewed.granted !== item.granted || reviewed.text !== item.policyText) {
    setReviewed({ granted: item.granted, text: item.policyText });
    setConfirmed(false);
    setAttempted(false);
  }
  const error =
    attempted && !confirmed
      ? item.granted
        ? "Confirm withdrawal of the current permission."
        : "Review the approved policy before granting permission."
      : undefined;
  return (
    <Panel title={item.groupTitle} description={item.learnerName}>
      <Stack>
        <RecordFacts
          columns={3}
          items={[
            { label: "Policy version", value: item.policyVersion },
            ...(item.policyPublished ? [{ label: "Published", value: item.policyPublished }] : []),
            { label: "Current decision", value: item.decision },
            { label: "Participation allowed", value: item.participationAllowed ? "Yes" : "No" },
          ]}
        />
        {item.policyText ? (
          <section aria-labelledby={policyId}>
            <Stack gap="compact">
              <Typography as="h3" variant="label" id={policyId}>
                What you are agreeing to
              </Typography>
              <Typography as="p" variant="reading" className="max-w-prose wrap-break-word whitespace-pre-wrap">
                {item.policyText}
              </Typography>
            </Stack>
          </section>
        ) : (
          <Typography as="p">
            Before granting permission, obtain and review the institution's approved policy with the version shown here.
            This screen does not provide the policy document itself.
          </Typography>
        )}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setAttempted(true);
            if (!confirmed || pending) return;
            setAttempted(false);
            if (item.granted) onWithdraw(item.id);
            else onGrant(item.id);
          }}
        >
          <Stack align="start">
            <CheckboxField
              label={
                item.granted
                  ? "Withdraw permission for this policy."
                  : item.policyText
                    ? "I have read this policy and authorize participation under it."
                    : "I have reviewed the identified institutional policy and authorize participation under it."
              }
              checked={confirmed}
              disabled={pending}
              error={error}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            {item.command && <PageCommandNotice state={item.command} />}
            <Button
              type="submit"
              variant={item.granted ? "destructive" : "default"}
              loading={pending}
              disabled={pending}
            >
              {item.granted ? "Withdraw permission" : "Grant permission"}
            </Button>
          </Stack>
        </form>
        {item.history && item.history.length > 0 && (
          <Stack gap="compact">
            <Typography as="h3" variant="label">
              Decision history
            </Typography>
            <RecordFacts
              label="Decision history"
              items={item.history.map((entry) => ({
                id: entry.id,
                label: entry.recorded,
                value: `${entry.decision}, ${entry.policyVersion}`,
              }))}
            />
          </Stack>
        )}
      </Stack>
    </Panel>
  );
}

export function StudyGroupGuardianPage({
  learner,
  group,
  allowed = false,
  onDecision,
  subtitle,
  actions,
  contextRequired,
  permissions,
  frameId,
}: StudyGroupGuardianPageProps) {
  return (
    <PageFrame id={frameId} width="standard">
      <PageHeader title="Study group permissions" subtitle={subtitle ?? group} actions={actions} />
      {contextRequired ? (
        <OwnContextPanel requirement={contextRequired} />
      ) : permissions ? (
        <Stack gap="relaxed">
          <Notice tone="info">
            Permission is scoped to the institution's study group policy for this Class. A grant or withdrawal may
            affect other groups using the same policy. It does not enroll a learner or grant access to peers' records.
          </Notice>
          <QueryState
            state={
              permissions.state.kind === "ready"
                ? { ...permissions.state, isEmpty: permissions.items.length === 0 && !permissions.incomplete }
                : permissions.state
            }
            onRetry={permissions.onRetry}
            empty={
              <EmptyState
                title="No study group permissions returned"
                description="An invitation or membership, approved policy and current guardian authority are required."
              />
            }
          >
            <Stack gap="relaxed">
              {permissions.incomplete && (
                <Notice tone="info">Some permission records were not loaded. Refresh to continue.</Notice>
              )}
              {permissions.items.map((item) => (
                <GuardianPermission
                  key={item.id}
                  item={item}
                  onGrant={permissions.onGrant}
                  onWithdraw={permissions.onWithdraw}
                />
              ))}
            </Stack>
          </QueryState>
        </Stack>
      ) : (
        learner !== undefined &&
        group !== undefined && (
          <Surface tone="panel" padding="standard">
            <Stack gap="relaxed">
              <RecordFacts
                label="Participation permission"
                items={[
                  { label: "Learner", value: learner },
                  { label: "Group", value: group },
                  { label: "Guardian decision", value: allowed ? "Allowed" : "Not granted" },
                ]}
              />
              {onDecision && (
                <Button onClick={() => onDecision(!allowed)}>
                  {allowed ? "Withdraw permission" : "Grant permission"}
                </Button>
              )}
            </Stack>
          </Surface>
        )
      )}
    </PageFrame>
  );
}

/** One survey's open state, responses and its publication workflow. The default presentation. */
export type SurveyOverviewPageProps = PageFrameOptions & {
  presentation?: "overview";
  title: string;
  open: boolean;
  responseCount: number;
  onOpenChange: (open: boolean) => void;
  onPreview: () => void;
  workflow?: {
    status: string;
    question: string;
    editQuestion?: boolean;
    action?: string;
    onAdvance: (question: string) => void;
    invitationIssued: boolean;
  };
};

export type SurveyAdministrationPageProps = SurveyOverviewPageProps | SurveyAdministrationCommandsPageProps;

/**
 * Survey administration: one survey's overview by default, or survey authoring, publication, campaign
 * and invitation commands with `presentation="commands"`.
 */
export function SurveyAdministrationPage(props: SurveyAdministrationPageProps) {
  if (props.presentation === "commands") return <SurveyAdministrationCommands {...props} />;
  return <SurveyOverview {...props} />;
}

function SurveyOverview({
  title,
  open,
  responseCount,
  onOpenChange,
  onPreview,
  workflow,
  frameId,
}: SurveyOverviewPageProps) {
  const [question, setQuestion] = useState(workflow?.question ?? "");
  const questionId = useId();
  const questionCheck = useFormValidation(
    workflow?.editQuestion && !question.trim()
      ? [{ id: questionId, label: "Survey question", message: "Enter the survey question." }]
      : [],
  );
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Survey administration" subtitle={title} />
      <Surface tone="panel" padding="standard">
        <Stack gap="relaxed">
          <RecordFacts
            label="Survey"
            items={[
              { label: "Status", value: workflow?.status ?? (open ? "Open" : "Closed") },
              ...(workflow
                ? [
                    { label: "Response mode", value: "Identified" },
                    { label: "Recipient invitation", value: workflow.invitationIssued ? "Issued" : "Not issued" },
                    { label: "Question", value: workflow.question },
                  ]
                : []),
              { label: "Responses", value: String(responseCount) },
            ]}
          />
          {workflow ? (
            <>
              {workflow.editQuestion && (
                <Field label="Survey question" required error={questionCheck.error(questionId)}>
                  <Input
                    id={questionId}
                    maxLength={800}
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                  />
                </Field>
              )}
              {workflow.action && (
                <Button onClick={() => questionCheck.check() && workflow.onAdvance(question)}>{workflow.action}</Button>
              )}
              <Notice>Published questions are fixed for this campaign. Invitations are required for responses.</Notice>
            </>
          ) : (
            <Button onClick={() => onOpenChange(!open)}>{open ? "Close survey" : "Open survey"}</Button>
          )}
          <Button variant="outline" onClick={onPreview}>
            Preview respondent experience
          </Button>
        </Stack>
      </Surface>
    </PageFrame>
  );
}

/** A single feedback question for an invitation. The default presentation. */
export type SurveyFeedbackPageProps = PageFrameOptions & {
  presentation?: "feedback";
  title: string;
  question: string;
  open: boolean;
  savedResponse: string;
  onSubmit: (response: string) => void;
  singleSubmission?: boolean;
};

export type SurveyInvitationPageProps = SurveyFeedbackPageProps | SurveyResponsePageProps;

/**
 * A survey invitation: one feedback question by default, or an issued questionnaire with
 * `presentation="questionnaire"`.
 */
export function SurveyInvitationPage(props: SurveyInvitationPageProps) {
  if (props.presentation === "questionnaire") return <SurveyResponse {...props} />;
  return <SurveyFeedback {...props} />;
}

function SurveyFeedback({
  title,
  question,
  open,
  savedResponse,
  onSubmit,
  singleSubmission = false,
  frameId,
}: SurveyFeedbackPageProps) {
  const [response, setResponse] = useState(savedResponse);
  const [review, setReview] = useState(false);
  const submitted = singleSubmission && !!savedResponse;
  return (
    <PageFrame id={frameId} width="reading">
      <PageHeader title={title} />
      <Surface tone="panel" padding="standard">
        <Questionnaire
          title={title}
          experience="survey"
          delivery="single-page"
          questions={[
            {
              id: "invitation-response",
              title: question,
              required: true,
              response: { kind: "short-text", maxLength: 1000 },
            },
          ]}
          responses={{ "invitation-response": response }}
          onResponseChange={(_, value) => setResponse(typeof value === "string" ? value : "")}
          errors={response.trim() ? {} : { "invitation-response": "Enter your feedback." }}
          state={
            open || submitted
              ? { kind: "ready" }
              : {
                  kind: "restricted",
                  message: singleSubmission ? "An active invitation is required." : "Feedback is not currently open.",
                }
          }
          review={review}
          onReviewChange={setReview}
          submitted={submitted}
          saveState={savedResponse && response === savedResponse ? { kind: "saved" } : undefined}
          savedLabel="Feedback recorded"
          reviewLabel="Review feedback"
          submitLabel="Submit feedback"
          completion={<Notice tone="success">Feedback submitted. This invitation has been redeemed.</Notice>}
          onSubmit={() => onSubmit(response.trim().slice(0, 1000))}
        />
      </Surface>
    </PageFrame>
  );
}
