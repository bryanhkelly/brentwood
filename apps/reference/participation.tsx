import { StudyGroupGuardianPage, SurveyAdministrationPage, SurveyInvitationPage } from "@becomuna/brentwood";
import type { PilotState } from "./state";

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
        onOpenChange={(surveyOpen) => update({ ...state, surveyOpen })}
        onPreview={() => go("/surveys/pilot/respond")}
      />
    );
  }
  return (
    <SurveyInvitationPage
      title="Workshop feedback"
      question="What helped you learn?"
      open={state.surveyOpen}
      savedResponse={state.surveyResponse}
      onSubmit={(surveyResponse) => {
        if (state.surveyOpen) update({ ...state, surveyResponse });
      }}
    />
  );
}
