import { executeObservedCommand } from "./observed-command";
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
  Questionnaire,
  QuestionnaireAuthoring,
  QuestionResponseSummary,
  RecordFacts,
  Stack,
  StatusBadge,
  Textarea,
  Typography,
  useFormValidation,
  type QuestionDefinition,
  type QuestionResponseValue,
  type QuestionnaireSection,
} from "@becomuna/brentwood";
import { assessmentTitle, type AssessmentState } from "./assessment-state";
import { assessmentOperations } from "./assessment-operations";
import { type CommandContract } from "./interaction-contract";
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

const responseKindLabels = {
  "short-text": "Short text",
  "long-text": "Long text",
  "rich-text": "Rich text",
  "single-choice": "Single choice",
  "multiple-choice": "Multiple choice",
  "true-false": "True or false",
  numeric: "Numeric",
  rating: "Rating scale",
  likert: "Likert scale",
  date: "Date",
  time: "Time",
  "date-time": "Date and time",
  file: "File upload",
  "media-response": "Media response",
  "image-choice": "Image-based choice",
  matrix: "Matrix",
  ranking: "Ranking",
  matching: "Matching",
  ordering: "Ordering",
  "fill-blank": "Fill in the blank",
  composite: "Composite",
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
  const [authoringQuestions, setAuthoringQuestions] = useState<readonly QuestionDefinition[]>([
    {
      id: "assessment-authoring-item",
      title: state.prompt,
      instructions: "Explain your reasoning and identify the evidence you would consult.",
      required: true,
      answerKey: state.scoringKey,
      evaluationCriteria: "Award up to five points using the application-owned scoring key.",
      provenance: { origin: "manual", reviewStatus: "Draft", approvalStatus: "Not yet published" },
      response: { kind: "long-text", maxLength: 12000, rows: 8 },
    },
  ]);
  const [authoringSections, setAuthoringSections] = useState<readonly QuestionnaireSection[]>([
    { id: "assessment-authoring-section", title: "Written response", questionIds: ["assessment-authoring-item"] },
  ]);
  const [selectedAuthoringQuestion, setSelectedAuthoringQuestion] = useState("assessment-authoring-item");
  const [nextAuthoringQuestion, setNextAuthoringQuestion] = useState(2);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewReview, setPreviewReview] = useState(false);
  const [previewSubmitted, setPreviewSubmitted] = useState(false);
  const [previewResponses, setPreviewResponses] = useState<Record<string, QuestionResponseValue>>({});
  const responseKey = "dashboard:assessment-response:pilot:" + state.responseRevision;
  const response = drafts.values[responseKey]?.response ?? state.response;
  const [points, setPoints] = useState(state.score);
  const [reason, setReason] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [review, setReview] = useState(false);
  function run<Input>(contract: CommandContract<AssessmentState, Input, void>, input: Input, clearDraft?: string) {
    const result = executeObservedCommand(contract, state, input, undefined);
    if (result.status === "applied") update(result.state, clearDraft);
  }
  function advance() {
    switch (state.stage) {
      case "none":
        return run(assessmentOperations.authorItem, { prompt, key });
      case "item":
        return run(assessmentOperations.publishItem, undefined);
      case "itemPublished":
        return run(assessmentOperations.authorForm, undefined);
      case "form":
        return run(assessmentOperations.publishForm, undefined);
      case "formPublished":
        return run(assessmentOperations.createAdministration, undefined);
      case "administration":
        return run(assessmentOperations.openAdministration, undefined);
    }
  }
  const participationQuestions = [
    {
      id: "assessment-response",
      title: state.prompt,
      required: true,
      readOnly: state.attempt === "submitted",
      points: 5,
      response: { kind: "long-text" as const, maxLength: 12000, rows: 8 },
    },
  ];
  function changeAuthoringQuestions(next: readonly QuestionDefinition[]) {
    setAuthoringQuestions(next);
    setPrompt(next[0]?.title ?? "");
    setKey(next[0]?.answerKey ?? "");
    setPreviewReview(false);
    setPreviewSubmitted(false);
  }
  const authoringCheck = useFormValidation([
    ...(authoringQuestions.length === 1 && authoringQuestions[0]?.response.kind === "long-text"
      ? []
      : [
          {
            id: "assessment-authoring-readiness",
            label: "Fixed assessment",
            message: "Keep exactly one long-text response item for this administration.",
          },
        ]),
    ...(prompt.trim()
      ? []
      : [{ id: "assessment-authoring-readiness", label: "Item prompt", message: "Enter the item prompt." }]),
    ...(key.trim()
      ? []
      : [{ id: "assessment-authoring-readiness", label: "Scoring key", message: "Enter the scoring key." }]),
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
                <Button disabled={!state.access} onClick={() => run(assessmentOperations.start, undefined)}>
                  Start assessment
                </Button>
              </Stack>
            </Panel>
          ) : (
            <Questionnaire
              title={state.attempt === "submitted" ? "Submitted assessment" : "Question 1 of 1"}
              experience="assessment"
              delivery="single-page"
              questions={participationQuestions}
              responses={{ "assessment-response": response }}
              onResponseChange={(_, value) =>
                drafts.write(responseKey, { response: typeof value === "string" ? value : "" })
              }
              errors={response.trim() ? {} : { "assessment-response": "Enter your response before saving." }}
              review={review}
              onReviewChange={setReview}
              submitted={state.attempt === "submitted"}
              dirty={response.trim() !== state.response}
              saveState={state.response && response === state.response ? { kind: "saved" } : { kind: "ready" }}
              savedLabel={"Saved response revision " + state.responseRevision}
              saveDraftLabel="Save response"
              onSaveDraft={
                state.attempt === "in_progress"
                  ? () => {
                      if (!response.trim() || drafts.storageFailed) return;
                      run(
                        assessmentOperations.saveResponse,
                        { revision: state.responseRevision, response },
                        responseKey,
                      );
                    }
                  : undefined
              }
              onSubmit={() => {
                if (state.response && response.trim() === state.response && !drafts.storageFailed) setConfirm(true);
              }}
              submitLabel="Submit assessment"
              assessment={{
                presentation: "summative",
                facts: [
                  { label: "Saved revision", value: String(state.responseRevision) },
                  { label: "Result release", value: state.released ? "Released" : "Not released" },
                ],
              }}
              completion={
                <Stack>
                  <Notice tone="success">Your response is submitted and read-only.</Notice>
                  <QuestionResponseSummary
                    questions={participationQuestions}
                    responses={{ "assessment-response": state.response }}
                    label="Submitted response"
                  />
                  {state.released ? (
                    <RecordFacts items={[{ label: "Released result", value: state.score + " / 5" }]} />
                  ) : (
                    <Notice>Your result has not been released.</Notice>
                  )}
                  <Link href={"#" + routes.grades.path}>View released grades</Link>
                </Stack>
              }
              actions={
                state.attempt === "in_progress" ? <DraftFeedback drafts={drafts} draftKey={responseKey} /> : undefined
              }
            />
          )}
          <ActionDialog
            open={confirm}
            title="Submit assessment?"
            description="The saved response revision becomes read-only. Submission does not imply a score."
            confirmLabel="Submit assessment"
            onClose={() => setConfirm(false)}
            onConfirm={() => {
              if (!drafts.storageFailed) run(assessmentOperations.submit, undefined, responseKey);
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
                <QuestionnaireAuthoring
                  title={assessmentTitle}
                  experience="assessment"
                  status={<StatusBadge tone="neutral">Draft item</StatusBadge>}
                  questions={authoringQuestions}
                  sections={authoringSections}
                  selectedQuestionId={selectedAuthoringQuestion}
                  onSelectedQuestionChange={setSelectedAuthoringQuestion}
                  onQuestionsChange={changeAuthoringQuestions}
                  onSectionsChange={setAuthoringSections}
                  onAddQuestion={() => {
                    const id = "assessment-authoring-item-" + nextAuthoringQuestion;
                    setNextAuthoringQuestion((value) => value + 1);
                    changeAuthoringQuestions([
                      ...authoringQuestions,
                      { id, title: "New written-response question", response: { kind: "long-text", rows: 6 } },
                    ]);
                    setAuthoringSections((current) =>
                      current.map((section, index) =>
                        index === 0 ? { ...section, questionIds: [...section.questionIds, id] } : section,
                      ),
                    );
                    setSelectedAuthoringQuestion(id);
                  }}
                  onPreview={() => setPreviewOpen((open) => !open)}
                  previewOpen={previewOpen}
                  preview={
                    <Questionnaire
                      title={assessmentTitle + " preview"}
                      experience="assessment"
                      delivery="single-page"
                      questions={authoringQuestions}
                      sections={authoringSections}
                      responses={previewResponses}
                      onResponseChange={(id, value) => setPreviewResponses((current) => ({ ...current, [id]: value }))}
                      review={previewReview}
                      onReviewChange={setPreviewReview}
                      submitted={previewSubmitted}
                      onSubmit={() => setPreviewSubmitted(true)}
                      completion={
                        <Notice tone="success">Preview submitted. No assessment response was recorded.</Notice>
                      }
                    />
                  }
                  responseKindLabels={responseKindLabels}
                  identityAndInstructions={
                    <Notice>This fixed administration publishes one instructor-scored written-response item.</Notice>
                  }
                  supportingMaterials={
                    <Notice>
                      Lesson readings and source-evaluation materials remain linked by the reference application.
                    </Notice>
                  }
                  assessmentConfiguration={
                    <RecordFacts
                      items={[
                        { label: "Maximum points", value: "5" },
                        { label: "Evaluation", value: "Authorized instructor scoring" },
                        { label: "Result release", value: "Separate reviewed command" },
                      ]}
                    />
                  }
                  publicationReadiness={
                    <div id="assessment-authoring-readiness" tabIndex={-1}>
                      {authoringCheck.attempted && authoringCheck.errors.length ? (
                        <Notice tone="attention">
                          <Stack gap="compact">
                            {authoringCheck.errors.map((error) => (
                              <Typography as="p" key={error.label}>
                                {error.message}
                              </Typography>
                            ))}
                          </Stack>
                        </Notice>
                      ) : (
                        <Notice>Publication remains a separate lifecycle command after authoring validation.</Notice>
                      )}
                    </div>
                  }
                />
              )}
              {state.stage !== "open" ? (
                <Button onClick={() => (state.stage !== "none" || authoringCheck.check()) && advance()}>
                  {stages[state.stage]}
                </Button>
              ) : (
                <Inline>
                  <Button disabled={state.scorer} onClick={() => run(assessmentOperations.appointScorer, undefined)}>
                    Appoint scorer
                  </Button>
                  <Button disabled={state.access} onClick={() => run(assessmentOperations.grantAccess, undefined)}>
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
      onRecordScore={() => run(assessmentOperations.score, { revision: state.scoreRevision, score: points })}
      attempts={[
        {
          id: "attempt-1",
          label: "Alex Morgan · Attempt 1",
          status: { label: state.finalized ? "Finalized" : "Scoring in progress", tone: "info" },
          finalizeAllowed: !!state.scoreRevision && !state.finalized && points === state.score,
        },
      ]}
      onFinalize={() => run(assessmentOperations.finalize, undefined)}
      finalizeCommand={
        state.finalized ? { kind: "accepted", detail: "Result finalized: " + state.score + " / 5." } : undefined
      }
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
                  <Button onClick={() => run(assessmentOperations.review, { decision: "accepted", reason })}>
                    Accept result
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      reasonCheck.check() && run(assessmentOperations.review, { decision: "returned", reason })
                    }
                  >
                    Return for scoring
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      reasonCheck.check() && run(assessmentOperations.review, { decision: "rejected", reason })
                    }
                  >
                    Reject result
                  </Button>
                </Inline>
              </>
            )}
            {state.review === "accepted" && !state.adopted && (
              <Button onClick={() => run(assessmentOperations.adopt, undefined)}>Adopt into gradebook</Button>
            )}
            {state.adopted && !state.released && (
              <Button onClick={() => run(assessmentOperations.release, undefined)}>Release assessment grade</Button>
            )}
            <Link href={"#" + routes.assessmentAttempt.path}>Open learner assessment</Link>
          </Stack>
        </Panel>
      }
    />
  );
}
