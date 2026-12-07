// Fictional identified survey lifecycle, aligned with the Becomuna survey commands.
export const surveyStages = ["none", "draft", "question", "published", "campaign", "open", "invited"] as const;
export type SurveyStage = (typeof surveyStages)[number];

export const defaultSurveyQuestion = "What helped you learn?";

export function restoreSurveyStage(value: unknown, legacyOpen: boolean): SurveyStage {
  if (legacyOpen && (value === undefined || value === "none")) return "invited";
  return surveyStages.find((stage) => stage === value) ?? "none";
}

export function nextSurveyStage(stage: SurveyStage): SurveyStage {
  return surveyStages[surveyStages.indexOf(stage) + 1] ?? stage;
}

export function surveyQuestionValue(value: unknown): string {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, 800) : defaultSurveyQuestion;
}

export function advanceSurvey<T extends { surveyStage: SurveyStage; surveyOpen: boolean; surveyQuestion: string }>(
  state: T,
  expected: SurveyStage,
  question?: string,
): T {
  if (state.surveyStage !== expected || expected === "invited") return state;
  if (expected === "draft" && !question?.trim()) return state;
  const surveyStage = nextSurveyStage(expected);
  return {
    ...state,
    surveyStage,
    surveyOpen: surveyStage === "open" || surveyStage === "invited",
    surveyQuestion: expected === "draft" ? surveyQuestionValue(question) : state.surveyQuestion,
  };
}

export function submitSurvey<T extends { surveyStage: SurveyStage; surveyResponse: string }>(
  state: T,
  response: string,
): T {
  if (state.surveyStage !== "invited" || state.surveyResponse || !response.trim()) return state;
  return { ...state, surveyResponse: response.trim().slice(0, 1000) };
}
