import { CompletionPage, DiscoveryPage, PersonalActivityPage } from "@becomuna/brentwood";
import { pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { classPath, routes } from "./routes";
import { ecosystemOfferings, demoRegistrationPath } from "./ecosystem-state";
import { updateCompletion, type PilotState } from "./state";
import {
  applyCompletionCorrection,
  approveCompletionCorrection,
  confirmCompletion,
  issueCompletion,
  requestCompletionCorrection,
} from "../../src/reference/fixtures/completion-state";

type Props = {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  kind: "catalog" | "completion" | "activity" | "discovery";
};

export function LearningOperations({ state, update, go, kind }: Props) {
  const required = pilotLessons.map((lesson) => lesson.id);
  if (kind === "completion") {
    const current = state.completion;
    const confirm = confirmCompletion(current, required, state.completed);
    const issue = issueCompletion(current, required, state.completed);
    return (
      <CompletionPage
        learner="Alex Morgan"
        offering="AI & Digital Skills"
        registration="Digital skills pilot registration"
        evidence={pilotLessons.map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          complete: state.completed.includes(lesson.id),
        }))}
        decisions={current.decisions}
        awards={current.awards}
        correction={current.correction}
        canConfirm={confirm !== current}
        canIssue={issue !== current}
        onConfirm={() => update(updateCompletion(state, confirm))}
        onIssue={() => update(updateCompletion(state, issue))}
        onRequestCorrection={(reason) => update(updateCompletion(state, requestCompletionCorrection(current, reason)))}
        onApproveCorrection={() => update(updateCompletion(state, approveCompletionCorrection(current)))}
        onApplyCorrection={() => update(updateCompletion(state, applyCompletionCorrection(current, state.completed)))}
        onOpenWallet={() => go(routes.credentials.path)}
      />
    );
  }
  if (kind === "activity") {
    return (
      <PersonalActivityPage
        offering="AI & Digital Skills"
        items={pilotLessons.map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          complete: state.completed.includes(lesson.id),
        }))}
        completionConfirmed={state.completionAwarded}
        onReturn={() => go(routes.learning.path)}
      />
    );
  }
  return (
    <DiscoveryPage
      offering="AI & Digital Skills"
      description="Four-session noncredit workshop"
      registrationOpen={state.launch.enrollment}
      onOpen={() => go(kind === "catalog" ? routes.course.path : routes.program.path)}
      onRegister={() => go(routes.registration.path)}
      additionalOfferings={ecosystemOfferings(state.networkDistribution, state.curriculum.versions).map((offering) => {
        const registered = Object.hasOwn(state.ecosystem, offering.id);
        return {
          id: offering.id,
          offering: offering.title,
          description: offering.organization + " · " + offering.site + " · " + offering.description,
          registrationOpen: offering.admission === "direct" && !registered,
          registrationLabel: registered
            ? "Enrolled"
            : offering.admission === "guardian"
              ? "Guardian consent required"
              : offering.admission === "application"
                ? state.academicAdmissions[offering.id] === "submitted"
                  ? "Awaiting institutional review"
                  : "Admission review required"
                : "Open",
          onOpen: () => go(registered ? classPath(offering.id) : demoRegistrationPath(offering.id)),
          onRegister: () => go(demoRegistrationPath(offering.id)),
        };
      })}
    />
  );
}
