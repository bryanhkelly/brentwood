import { validPoints } from "./assignment-state.ts";

export const assessmentTitle = "Digital information skills assessment";
export const assessmentStages = [
  "none",
  "item",
  "itemPublished",
  "form",
  "formPublished",
  "administration",
  "open",
] as const;
type Stage = (typeof assessmentStages)[number];
type Review = "accepted" | "returned" | "rejected";
export type AssessmentState = {
  stage: Stage;
  prompt: string;
  scoringKey: string;
  scorer: boolean;
  access: boolean;
  attempt: "none" | "in_progress" | "submitted";
  response: string;
  responseRevision: number;
  score: string;
  scoreRevision: number;
  finalized: boolean;
  review?: Review;
  reviewReason?: string;
  adopted: boolean;
  released: boolean;
};

export function initialAssessment(): AssessmentState {
  return {
    stage: "none",
    prompt: "How would you verify a claim encountered online?",
    scoringKey: "Credit independent evidence, provenance and a clear explanation.",
    scorer: false,
    access: false,
    attempt: "none",
    response: "",
    responseRevision: 0,
    score: "",
    scoreRevision: 0,
    finalized: false,
    adopted: false,
    released: false,
  };
}

export function advanceAssessment(state: AssessmentState, stage: Stage, prompt = "", key = ""): AssessmentState {
  if (state.stage !== stage || stage === "open") return state;
  if (stage === "none" && (!prompt.trim() || !key.trim())) return state;
  return {
    ...state,
    stage: assessmentStages[assessmentStages.indexOf(stage) + 1]!,
    ...(stage === "none" ? { prompt: prompt.trim().slice(0, 2000), scoringKey: key.trim().slice(0, 2000) } : {}),
  };
}

export function configureAssessment(state: AssessmentState, action: "scorer" | "access"): AssessmentState {
  if (state.stage !== "open" || state[action]) return state;
  return { ...state, [action]: true };
}

export function startAssessment(state: AssessmentState): AssessmentState {
  if (state.stage !== "open" || !state.access || state.attempt !== "none") return state;
  return { ...state, attempt: "in_progress" };
}

export function saveAssessmentResponse(state: AssessmentState, revision: number, response: string): AssessmentState {
  if (state.attempt !== "in_progress" || state.responseRevision !== revision || !response.trim()) return state;
  return { ...state, response: response.trim().slice(0, 12000), responseRevision: revision + 1 };
}

export function submitAssessment(state: AssessmentState): AssessmentState {
  if (state.attempt !== "in_progress" || !state.response) return state;
  return { ...state, attempt: "submitted" };
}

export function scoreAssessment(state: AssessmentState, revision: number, score: string): AssessmentState {
  if (
    state.attempt !== "submitted" ||
    !state.scorer ||
    state.finalized ||
    state.scoreRevision !== revision ||
    !validPoints(score, 5)
  )
    return state;
  return { ...state, score, scoreRevision: revision + 1 };
}

export function finalizeAssessment(state: AssessmentState): AssessmentState {
  if (!state.scorer || !state.scoreRevision || state.finalized) return state;
  return { ...state, finalized: true };
}

export function reviewAssessment(state: AssessmentState, decision: Review, reason: string): AssessmentState {
  if (!state.finalized || state.adopted || (decision !== "accepted" && !reason.trim())) return state;
  if (state.review === "accepted" || state.review === "rejected") return state;
  if (decision === "returned") {
    const next = { ...state, finalized: false, review: decision, reviewReason: reason.trim().slice(0, 1000) };
    return next;
  }
  return { ...state, review: decision, reviewReason: reason.trim().slice(0, 1000) };
}

export function adoptAssessment(state: AssessmentState): AssessmentState {
  if (!state.finalized || state.review !== "accepted" || state.adopted) return state;
  return { ...state, adopted: true };
}

export function releaseAssessment(state: AssessmentState): AssessmentState {
  if (!state.adopted || state.released) return state;
  return { ...state, released: true };
}

export function restoreAssessment(raw: unknown): AssessmentState {
  const seed = initialAssessment();
  if (!raw || typeof raw !== "object") return seed;
  const value = raw as Partial<AssessmentState>;
  const stage = assessmentStages.find((item) => item === value.stage);
  if (!stage || stage === "none") return seed;
  const open = stage === "open";
  const access = open && value.access === true;
  const scorer = open && value.scorer === true;
  const response =
    access && typeof value.response === "string" && value.response.trim() ? value.response.trim().slice(0, 12000) : "";
  const responseRevision =
    response && Number.isSafeInteger(value.responseRevision) && value.responseRevision! > 0
      ? value.responseRevision!
      : 0;
  const attempt =
    access && value.attempt === "submitted" && responseRevision
      ? "submitted"
      : access && value.attempt === "in_progress"
        ? "in_progress"
        : "none";
  const score =
    attempt === "submitted" && scorer && typeof value.score === "string" && validPoints(value.score, 5)
      ? value.score
      : "";
  const scoreRevision =
    score && Number.isSafeInteger(value.scoreRevision) && value.scoreRevision! > 0 ? value.scoreRevision! : 0;
  const finalized = !!scoreRevision && value.finalized === true;
  const review =
    finalized && (value.review === "accepted" || value.review === "rejected")
      ? value.review
      : value.review === "returned" && !!scoreRevision
        ? "returned"
        : undefined;
  const adopted = finalized && review === "accepted" && value.adopted === true;
  return {
    stage,
    prompt: typeof value.prompt === "string" && value.prompt.trim() ? value.prompt.trim().slice(0, 2000) : seed.prompt,
    scoringKey:
      typeof value.scoringKey === "string" && value.scoringKey.trim()
        ? value.scoringKey.trim().slice(0, 2000)
        : seed.scoringKey,
    access,
    scorer,
    attempt,
    response: attempt !== "none" && responseRevision ? response : "",
    responseRevision: attempt !== "none" ? responseRevision : 0,
    score: scoreRevision ? score : "",
    scoreRevision,
    finalized,
    ...(review
      ? { review, reviewReason: typeof value.reviewReason === "string" ? value.reviewReason.slice(0, 1000) : "" }
      : {}),
    adopted,
    released: adopted && value.released === true,
  };
}
