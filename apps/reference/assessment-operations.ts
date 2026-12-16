import {
  adoptAssessment,
  advanceAssessment,
  configureAssessment,
  finalizeAssessment,
  releaseAssessment,
  reviewAssessment,
  saveAssessmentResponse,
  scoreAssessment,
  startAssessment,
  submitAssessment,
  type AssessmentState,
} from "./assessment-state.ts";
import {
  precondition,
  type CommandContract,
  type ReferenceRole,
  type RegisteredContract,
  type SdkBinding,
} from "./interaction-contract.ts";

type AssessmentCommand<Input> = CommandContract<AssessmentState, Input, void>;

/** Keep the existing assessment reducers as the source of simulated lifecycle validation. */
function command<Input>(
  id: string,
  summary: string,
  sdk: SdkBinding,
  role: ReferenceRole,
  apply: (state: AssessmentState, input: Input) => AssessmentState,
  blocked: string,
): AssessmentCommand<Input> {
  return {
    id: "fixed-assessment." + id,
    kind: "command",
    summary,
    roles: [role],
    sdk,
    effects: ["learner", "academic-records", "facilitation", "intelligence"],
    validate: (state, input) => (apply(state, input) === state ? precondition(blocked) : null),
    apply,
  };
}

function binding(operationId: string, path: string): SdkBinding {
  return {
    status: "partial",
    operationId,
    method: "POST",
    path,
    gap: "The reference uses one local assessment snapshot; production identities and request mapping remain required.",
  };
}

export const assessmentOperations = {
  authorItem: command<{ prompt: string; key: string }>(
    "author-item",
    "Author assessment item",
    binding("authorAssessmentItem", "/api/v1/assessment-item-banks/{bankId}/items"),
    "facilitator",
    (state, input) => advanceAssessment(state, "none", input.prompt, input.key),
    "Assessment item prompt and scoring key are required.",
  ),
  publishItem: command<void>(
    "publish-item",
    "Publish assessment item version",
    binding("publishAssessmentItem", "/api/v1/assessment-item-versions/{versionId}/publish"),
    "facilitator",
    (state) => advanceAssessment(state, "item"),
    "Author an assessment item before publication.",
  ),
  authorForm: command<void>(
    "author-form",
    "Author assessment form",
    binding("authorAssessmentForm", "/api/v1/assessments"),
    "facilitator",
    (state) => advanceAssessment(state, "itemPublished"),
    "Publish the item before authoring the form.",
  ),
  publishForm: command<void>(
    "publish-form",
    "Publish assessment form",
    binding("publishAssessmentForm", "/api/v1/assessment-versions/{versionId}/publish"),
    "facilitator",
    (state) => advanceAssessment(state, "form"),
    "Author the form before publication.",
  ),
  createAdministration: command<void>(
    "create-administration",
    "Create assessment administration",
    binding("createAssessmentAdministration", "/api/v1/classes/{classId}/assessment-administrations"),
    "site-administrator",
    (state) => advanceAssessment(state, "formPublished"),
    "Publish the assessment form first.",
  ),
  openAdministration: command<void>(
    "open-administration",
    "Open assessment administration",
    binding("openAssessmentAdministration", "/api/v1/assessment-administrations/{administrationId}/open"),
    "site-administrator",
    (state) => advanceAssessment(state, "administration"),
    "Create the administration before opening it.",
  ),
  appointScorer: command<void>(
    "appoint-scorer",
    "Appoint an assessment scorer",
    binding("appointAssessmentScorer", "/api/v1/assessment-administrations/{administrationId}/scorers"),
    "site-administrator",
    (state) => configureAssessment(state, "scorer"),
    "Open the administration before appointing a scorer.",
  ),
  grantAccess: command<void>(
    "grant-access",
    "Grant learner assessment access",
    binding("grantAssessmentAccess", "/api/v1/assessment-administrations/{administrationId}/access-grants"),
    "site-administrator",
    (state) => configureAssessment(state, "access"),
    "Open the administration before granting access.",
  ),
  start: command<void>(
    "start",
    "Start fixed assessment",
    binding("startFixedAssessment", "/api/v1/assessment-administrations/{administrationId}/attempts"),
    "learner",
    startAssessment,
    "An open administration and access grant are required.",
  ),
  saveResponse: command<{ revision: number; response: string }>(
    "save-response",
    "Save a response at its current revision",
    binding("saveAssessmentResponse", "/api/v1/assessment-attempts/{attemptId}/items/{itemId}/responses"),
    "learner",
    (state, input) => saveAssessmentResponse(state, input.revision, input.response),
    "An active attempt, current revision and nonempty response are required.",
  ),
  submit: command<void>(
    "submit",
    "Submit the saved response",
    binding("submitFixedAssessment", "/api/v1/assessment-attempts/{attemptId}/submit"),
    "learner",
    submitAssessment,
    "Save a response before submitting.",
  ),
  score: command<{ revision: number; score: string }>(
    "score",
    "Record an assessment score at its current revision",
    binding("scoreAssessmentResponse", "/api/v1/assessment-responses/{responseId}/scores"),
    "facilitator",
    (state, input) => scoreAssessment(state, input.revision, input.score),
    "A submitted attempt, authorized scorer, current revision and valid score are required.",
  ),
  finalize: command<void>(
    "finalize",
    "Finalize the assessment result",
    binding("finalizeAssessmentResult", "/api/v1/assessment-attempts/{attemptId}/results"),
    "facilitator",
    finalizeAssessment,
    "Record a score before finalizing.",
  ),
  review: command<{ decision: Parameters<typeof reviewAssessment>[1]; reason: string }>(
    "review",
    "Review the finalized assessment result",
    binding("reviewAssessmentResult", "/api/v1/assessment-results/{resultId}/reviews"),
    "site-administrator",
    (state, input) => reviewAssessment(state, input.decision, input.reason),
    "Finalize the result and supply a reason when returning or rejecting it.",
  ),
  adopt: command<void>(
    "adopt",
    "Adopt the accepted result into the gradebook",
    binding("adoptAssessmentResultIntoGradebook", "/api/v1/assessment-results/{resultId}/adopt"),
    "registrar",
    adoptAssessment,
    "An accepted finalized result is required.",
  ),
  release: command<void>(
    "release",
    "Release the adopted assessment grade",
    binding("releaseGradeRevision", "/api/v1/grade-revisions/{revisionId}/release"),
    "registrar",
    releaseAssessment,
    "Adopt the reviewed result before releasing it.",
  ),
} as const;

export const assessmentContracts: readonly RegisteredContract[] = Object.values(assessmentOperations);
