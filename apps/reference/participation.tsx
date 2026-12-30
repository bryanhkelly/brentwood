import { useState } from "react";
import {
  BackNavigation,
  StudyGroupGuardianPage,
  SurveyAdministrationPage,
  SurveyInvitationPage,
  type PageCommandState,
} from "@becomuna/brentwood";
import { routes } from "./routes";
import type { PilotState } from "./state";
import { advanceSurvey, submitSurvey, type SurveyStage } from "./survey-state";

const surveyActions: Record<SurveyStage, { status: string; action?: string }> = {
  none: { status: "Not created", action: "Create survey draft" },
  draft: { status: "Draft version", action: "Add question" },
  question: { status: "Question added", action: "Publish survey" },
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
  if (kind === "guardianGroups") return <GuardianGroups state={state} update={update} go={go} />;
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

/** The guardian's study group permissions for Alex Morgan's Class, decided one policy at a time. */
function GuardianGroups({ state, update, go }: Omit<Props, "kind">) {
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const decide = (groupPermission: boolean) => {
    update({ ...state, groupPermission });
    setCommand({ kind: "accepted", detail: groupPermission ? "Permission granted." : "Permission withdrawn." });
  };
  return (
    <StudyGroupGuardianPage
      frameId="main-content"
      subtitle="Review participation permission in your own authenticated guardian context."
      actions={<BackNavigation label="Back to Family" onBack={() => go(routes.family.path)} />}
      permissions={{
        state: { kind: "ready" },
        items: [
          {
            id: "digital",
            groupTitle: "Digital skills study circle",
            learnerName: "Alex Morgan",
            policyVersion: "2026-09",
            policyText:
              "A teacher starts each study group and can read its messages.\n\nGroups meet online during the published times. You can withdraw this permission at any time, and your child leaves the group at once.",
            decision: state.groupPermission ? "Allowed" : "Not granted",
            participationAllowed: state.groupPermission,
            granted: state.groupPermission,
            command,
          },
        ],
        onGrant: () => decide(true),
        onWithdraw: () => decide(false),
      }}
    />
  );
}
