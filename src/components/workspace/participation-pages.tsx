import { useState } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack, Surface } from "../ui/layout";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { RecordFacts } from "./record-layout";

export type StudyGroupGuardianPageProps = {
  learner: string;
  group: string;
  allowed: boolean;
  onDecision: (allowed: boolean) => void;
};

export function StudyGroupGuardianPage({ learner, group, allowed, onDecision }: StudyGroupGuardianPageProps) {
  return (
    <PageFrame width="reading">
      <PageHeader title="Study group permissions" subtitle={group} />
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
          <Button onClick={() => onDecision(!allowed)}>{allowed ? "Withdraw permission" : "Grant permission"}</Button>
        </Stack>
      </Surface>
    </PageFrame>
  );
}

export type SurveyAdministrationPageProps = {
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

export function SurveyAdministrationPage({
  title,
  open,
  responseCount,
  onOpenChange,
  onPreview,
  workflow,
}: SurveyAdministrationPageProps) {
  const [question, setQuestion] = useState(workflow?.question ?? "");
  return (
    <PageFrame width="reading">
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
                <Field label="Survey question" required>
                  <Input maxLength={800} value={question} onChange={(event) => setQuestion(event.target.value)} />
                </Field>
              )}
              {workflow.action && (
                <Button
                  disabled={workflow.editQuestion && !question.trim()}
                  onClick={() => workflow.onAdvance(question)}
                >
                  {workflow.action}
                </Button>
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

export type SurveyInvitationPageProps = {
  title: string;
  question: string;
  open: boolean;
  savedResponse: string;
  onSubmit: (response: string) => void;
  singleSubmission?: boolean;
};

export function SurveyInvitationPage({
  title,
  question,
  open,
  savedResponse,
  onSubmit,
  singleSubmission = false,
}: SurveyInvitationPageProps) {
  const [response, setResponse] = useState(savedResponse);
  return (
    <PageFrame width="reading">
      <PageHeader title={title} />
      <Surface tone="panel" padding="standard">
        {singleSubmission && savedResponse ? (
          <Notice tone="success">Feedback submitted. This invitation has been redeemed.</Notice>
        ) : open ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (response.trim()) onSubmit(response.trim().slice(0, 1000));
            }}
          >
            <Stack>
              <Field label={question} required>
                <Input
                  required
                  maxLength={1000}
                  value={response}
                  onChange={(event) => setResponse(event.target.value)}
                />
              </Field>
              <Button type="submit" disabled={!response.trim()}>
                Submit feedback
              </Button>
              {savedResponse && response === savedResponse && (
                <Notice tone="success">Feedback recorded locally.</Notice>
              )}
            </Stack>
          </form>
        ) : (
          <Notice>{singleSubmission ? "An active invitation is required." : "Feedback is not currently open."}</Notice>
        )}
      </Surface>
    </PageFrame>
  );
}
