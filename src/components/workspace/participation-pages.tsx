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
};

export function SurveyAdministrationPage({
  title,
  open,
  responseCount,
  onOpenChange,
  onPreview,
}: SurveyAdministrationPageProps) {
  return (
    <PageFrame width="reading">
      <PageHeader title="Survey administration" subtitle={title} />
      <Surface tone="panel" padding="standard">
        <Stack gap="relaxed">
          <RecordFacts
            label="Survey"
            items={[
              { label: "Status", value: open ? "Open" : "Closed" },
              { label: "Responses", value: String(responseCount) },
            ]}
          />
          <Button onClick={() => onOpenChange(!open)}>{open ? "Close survey" : "Open survey"}</Button>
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
};

export function SurveyInvitationPage({ title, question, open, savedResponse, onSubmit }: SurveyInvitationPageProps) {
  const [response, setResponse] = useState(savedResponse);
  return (
    <PageFrame width="reading">
      <PageHeader title={title} />
      <Surface tone="panel" padding="standard">
        {open ? (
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
          <Notice>Feedback is not currently open.</Notice>
        )}
      </Surface>
    </PageFrame>
  );
}
