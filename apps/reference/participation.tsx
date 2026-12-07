import { StudyGroupGuardianPage, SurveyAdministrationPage, SurveyInvitationPage } from "@becomuna/brentwood";
import type { PilotState } from "./state";
import { advanceSurvey, submitSurvey, type SurveyStage } from "./survey-state";

const surveyActions: Record<SurveyStage, { status: string; action?: string }> = {
  none: { status: "Not created", action: "Create survey draft" },
  draft: { status: "Draft version", action: "Add question" },
  question: { status: "Question added", action: "Publish survey version" },
  published: { status: "Published version", action: "Create campaign" },
  campaign: { status: "Draft campaign", action: "Open campaign" },
  open: { status: "Open campaign", action: "Invite Alex Morgan" },
  invited: { status: "Invitation issued" },
};

type Props = {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  kind: "guardianGroups" | "surveys" | "surveyResponse";
};

export function Participation({ state, update, go, kind }: Props) {
  if (kind === "guardianGroups") {
    return (
      <StudyGroupGuardianPage
        learner="Alex Morgan"
        group="Digital skills study circle"
        allowed={state.groupPermission}
        onDecision={(groupPermission) => update({ ...state, groupPermission })}
      />
    );
  }
  if (kind === "surveys") {
    return (
      <SurveyAdministrationPage
        title="AI & Digital Skills · Workshop survey"
        open={state.surveyOpen}
        responseCount={state.surveyResponse ? 1 : 0}
        onOpenChange={() => {}}
        workflow={{
          ...surveyActions[state.surveyStage],
          status: state.surveyResponse ? "Invitation redeemed" : surveyActions[state.surveyStage].status,
          question: state.surveyQuestion,
          editQuestion: state.surveyStage === "draft",
          invitationIssued: state.surveyStage === "invited",
          onAdvance: (question) => update(advanceSurvey(state, state.surveyStage, question)),
        }}
        onPreview={() => go("/surveys/pilot/respond")}
      />
    );
  }
  return (
    <SurveyInvitationPage
      title="Workshop feedback"
      question={state.surveyQuestion}
      open={state.surveyStage === "invited"}
      savedResponse={state.surveyResponse}
      singleSubmission
      onSubmit={(response) => update(submitSurvey(state, response))}
    />
  );
}
