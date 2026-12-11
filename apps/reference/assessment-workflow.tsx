import { DraftFeedback, type DraftAccess } from "./work-draft-feedback";
import { useState } from "react";
import {
  ActionDialog,
  AssessmentScoringPage,
  Button,
  Field,
  Inline,
  Link,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  RecordFacts,
  Stack,
  Textarea,
  Typography,
  useFormValidation,
} from "@becomuna/brentwood";
import {
  adoptAssessment,
  advanceAssessment,
  assessmentTitle,
  configureAssessment,
  finalizeAssessment,
  releaseAssessment,
  reviewAssessment,
  saveAssessmentResponse,
  scoreAssessment,
  startAssessment,
  submitAssessment,
  type AssessmentState,
} from "./assessment-state";
import { validPoints } from "./assignment-state";
import { routes } from "./routes";

const stages = {
  none: "Author assessment item",
  item: "Publish item version",
  itemPublished: "Author assessment form",
  form: "Publish assessment form",
  formPublished: "Create administration",
  administration: "Open administration",
  open: "",
} as const;

export function AssessmentExperience({
  state,
  learner,
  update,
  drafts,
  returnHref,
}: {
  state: AssessmentState;
  learner: boolean;
  update: (state: AssessmentState, clearDraft?: string) => void;
  drafts: DraftAccess;
  returnHref?: string;
}) {
  const [prompt, setPrompt] = useState(state.prompt);
  const [key, setKey] = useState(state.scoringKey);
  const responseKey = "dashboard:assessment-response:pilot:" + state.responseRevision;
  const response = drafts.values[responseKey]?.response ?? state.response;
  const [points, setPoints] = useState(state.score);
  const [reason, setReason] = useState("");
  const [confirm, setConfirm] = useState(false);
  const responseCheck = useFormValidation(
    response.trim()
      ? []
      : [{ id: "assessment-response", label: "Assessment response", message: "Enter your response before saving." }],
  );
  const authoringCheck = useFormValidation([
    ...(prompt.trim() ? [] : [{ id: "assessment-prompt", label: "Item prompt", message: "Enter the item prompt." }]),
    ...(key.trim() ? [] : [{ id: "assessment-key", label: "Scoring key", message: "Enter the scoring key." }]),
  ]);
  const reasonCheck = useFormValidation(
    reason.trim()
      ? []
      : [
          {
            id: "assessment-review-reason",
            label: "Review reason",
            message: "Enter a reason to return or reject the result.",
          },
        ],
  );
  if (learner) {
    return (
      <PageFrame width="reading" id="main-content">
        <PageHeader
          title={assessmentTitle}
          subtitle="AI & Digital Skills · Fixed assessment"
          actions={returnHref ? <Link href={returnHref}>Back to Class assessments</Link> : undefined}
        />
        <Stack gap="relaxed">
          {state.attempt === "none" ? (
            <Panel title="Assessment access">
              <Stack>
                <Notice>
                  {state.access ? "Your access grant is active." : "Waiting for an authorized access grant."}
                </Notice>
                <Button disabled={!state.access} onClick={() => update(startAssessment(state))}>
                  Start assessment
                </Button>
              </Stack>
            </Panel>
          ) : state.attempt === "in_progress" ? (
            <Panel title="Question 1 of 1">
              <Stack>
                <Typography>{state.prompt}</Typography>
                <Field label="Assessment response" required error={responseCheck.error("assessment-response")}>
                  <Textarea
                    id="assessment-response"
                    maxLength={12000}
                    value={response}
                    onChange={(event) => drafts.write(responseKey, { response: event.target.value })}
                  />
                </Field>
                <DraftFeedback drafts={drafts} draftKey={responseKey} />
                <Button
                  disabled={(!!response.trim() && response.trim() === state.response) || drafts.storageFailed}
                  onClick={() => {
                    if (!responseCheck.check()) return;
                    const next = saveAssessmentResponse(state, state.responseRevision, response);
                    if (next !== state) update(next, responseKey);
                  }}
                >
                  Save response
                </Button>
                <Typography tone="muted">Saved response revision {state.responseRevision}</Typography>
                <Button
                  disabled={!state.response || response.trim() !== state.response || drafts.storageFailed}
                  onClick={() => setConfirm(true)}
                >
                  Review submission
                </Button>
              </Stack>
            </Panel>
          ) : (
            <Panel title="Submitted assessment">
              <Stack>
                <Notice tone="success">Your response is submitted and read-only.</Notice>
                <Typography>{state.response}</Typography>
                {state.released ? (
                  <RecordFacts items={[{ label: "Released result", value: state.score + " / 5" }]} />
                ) : (
                  <Notice>Your result has not been released.</Notice>
                )}
                <Link href={"#" + routes.grades.path}>View released grades</Link>
              </Stack>
            </Panel>
          )}
          <ActionDialog
            open={confirm}
            title="Submit assessment?"
            description="The saved response revision becomes read-only. Submission does not imply a score."
            confirmLabel="Submit assessment"
            onClose={() => setConfirm(false)}
            onConfirm={() => {
              if (!drafts.storageFailed) update(submitAssessment(state), responseKey);
              setConfirm(false);
            }}
          />
        </Stack>
      </PageFrame>
    );
  }
  if (state.attempt !== "submitted" || !state.scorer) {
    return (
      <PageFrame width="wide" id="main-content">
        <PageHeader title="Assessment scoring" subtitle={assessmentTitle + " · Administration"} />
        <Stack gap="relaxed">
          <Panel title="Assessment authoring and administration">
            <Stack>
              <RecordFacts
                items={[
                  { label: "Lifecycle", value: state.stage },
                  { label: "Purpose", value: "Assessed" },
                  { label: "Access grant", value: state.access ? "Granted to Alex Morgan" : "Required" },
                  { label: "Scorer", value: state.scorer ? "Jordan Williams" : "Not appointed" },
                  { label: "Result review", value: "Required" },
                ]}
              />
              {state.stage === "none" && (
                <>
                  <Field label="Item prompt" required error={authoringCheck.error("assessment-prompt")}>
                    <Textarea
                      id="assessment-prompt"
                      value={prompt}
                      onChange={(event) => setPrompt(event.target.value)}
                    />
                  </Field>
                  <Field label="Scoring key" required error={authoringCheck.error("assessment-key")}>
                    <Textarea id="assessment-key" value={key} onChange={(event) => setKey(event.target.value)} />
                  </Field>
                </>
              )}
              {state.stage !== "open" ? (
                <Button
                  onClick={() =>
                    (state.stage !== "none" || authoringCheck.check()) &&
                    update(advanceAssessment(state, state.stage, prompt, key))
                  }
                >
                  {stages[state.stage]}
                </Button>
              ) : (
                <Inline>
                  <Button disabled={state.scorer} onClick={() => update(configureAssessment(state, "scorer"))}>
                    Appoint scorer
                  </Button>
                  <Button disabled={state.access} onClick={() => update(configureAssessment(state, "access"))}>
                    Grant assessment access
                  </Button>
                </Inline>
              )}
              <Link href={"#" + routes.assessmentAttempt.path}>Open learner assessment</Link>
              <Notice>Scoring becomes available after the authorized learner submits a response.</Notice>
            </Stack>
          </Panel>
        </Stack>
      </PageFrame>
    );
  }
  return (
    <AssessmentScoringPage
      context={assessmentTitle + " · Alex Morgan · Authorized scorer"}
      selected="response-1"
      onSelect={() => {}}
      state={{
        kind: "ready",
        rows: [
          {
            id: "response-1",
            label: "Evaluate a claim",
            learner: "Alex Morgan",
            revision: "Response revision " + state.responseRevision,
            prompt: <Typography>{state.prompt}</Typography>,
            response: <Typography>{state.response}</Typography>,
            scoringKey: <Typography>{state.scoringKey}</Typography>,
            status: { label: state.scoreRevision ? "Score recorded" : "Awaiting score", tone: "info" },
            maxPoints: 5,
            points,
            error: points && !validPoints(points, 5) ? "Enter 0–5 points." : undefined,
            scoreAllowed: !state.finalized,
          },
        ],
      }}
      onPointsChange={(_, value) => setPoints(value)}
      onRecordScore={() => update(scoreAssessment(state, state.scoreRevision, points))}
      attempts={[
        {
          id: "attempt-1",
          label: "Alex Morgan · Attempt 1",
          status: { label: state.finalized ? "Finalized" : "Scoring in progress", tone: "info" },
          finalizeAllowed: !!state.scoreRevision && !state.finalized && points === state.score,
        },
      ]}
      onFinalize={() => update(finalizeAssessment(state))}
      notice={
        <Panel title="Result governance" description="Review, gradebook adoption and release are separate commands.">
          <Stack>
            <RecordFacts
              items={[
                { label: "Result", value: state.finalized ? state.score + " / 5" : "Not finalized" },
                { label: "Review", value: state.review ?? "Pending" },
                { label: "Gradebook", value: state.adopted ? "Adopted" : "Not adopted" },
                { label: "Release", value: state.released ? "Released" : "Not released" },
              ]}
            />
            {state.finalized && !state.adopted && state.review !== "accepted" && state.review !== "rejected" && (
              <>
                <Field
                  label="Review reason"
                  description="Required to return or reject the result."
                  error={reasonCheck.error("assessment-review-reason")}
                >
                  <Textarea
                    id="assessment-review-reason"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                  />
                </Field>
                <Inline>
                  <Button onClick={() => update(reviewAssessment(state, "accepted", reason))}>Accept result</Button>
                  <Button
                    variant="outline"
                    onClick={() => reasonCheck.check() && update(reviewAssessment(state, "returned", reason))}
                  >
                    Return for scoring
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => reasonCheck.check() && update(reviewAssessment(state, "rejected", reason))}
                  >
                    Reject result
                  </Button>
                </Inline>
              </>
            )}
            {state.review === "accepted" && !state.adopted && (
              <Button onClick={() => update(adoptAssessment(state))}>Adopt into gradebook</Button>
            )}
            {state.adopted && !state.released && (
              <Button onClick={() => update(releaseAssessment(state))}>Release assessment grade</Button>
            )}
            <Link href={"#" + routes.assessmentAttempt.path}>Open learner assessment</Link>
          </Stack>
        </Panel>
      }
    />
  );
}
