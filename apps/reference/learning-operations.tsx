import { useState } from "react";
import { CredentialControls } from "./credential-controls";
import { CompletionPage, DiscoveryPage, NotFoundPage, PersonalActivityPage } from "@becomuna/brentwood";
import { pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { classPath, routes } from "./routes";
import { ecosystemOfferings, demoRegistrationPath } from "./ecosystem-state";
import {
  leadershipEvidence,
  leadershipRequirements,
  offeringCompletion,
  updateCompletion,
  type PilotState,
} from "./state";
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
  leadership?: boolean;
  offeringId?: string;
};

export function LearningOperations({ state, update, go, kind, leadership = false, offeringId }: Props) {
  const [versionId, selectVersion] = useState("completion-1");
  const [prior, selectPrior] = useState<number | undefined>();
  const [actor, setActor] = useState("reference-issuer");
  if (kind === "completion") {
    const scoped = offeringId ? offeringCompletion(state, offeringId) : undefined;
    if (scoped && !scoped.offering)
      return <NotFoundPage message="Completion offering unavailable." onReturn={() => go(routes.learning.path)} />;
    const required =
      scoped?.required ?? (leadership ? leadershipRequirements : pilotLessons.map((lesson) => lesson.id));
    const completed = scoped?.completed ?? (leadership ? leadershipEvidence(state) : state.completed);
    const current = scoped?.current ?? (leadership ? state.leadershipCompletion : state.completion);
    const save = (next: typeof current) =>
      update(
        offeringId
          ? { ...state, offeringCompletions: { ...state.offeringCompletions, [offeringId]: next } }
          : leadership
            ? { ...state, leadershipCompletion: next }
            : updateCompletion(state, next),
      );
    const confirm = confirmCompletion(current, required, completed);
    const issue =
      actor === "reference-issuer" ? issueCompletion(current, required, completed, versionId, prior) : current;
    return (
      <CompletionPage
        learner="Alex Morgan"
        offering={scoped?.offering?.title ?? (leadership ? "National Leadership Initiative" : "AI & Digital Skills")}
        registration={
          offeringId
            ? Object.hasOwn(state.ecosystem, offeringId)
              ? "Confirmed registration"
              : "Not enrolled"
            : leadership
              ? Object.hasOwn(state.ecosystem, "demo-leadership")
                ? "National leadership registration"
                : "Not enrolled"
              : "Digital skills pilot registration"
        }
        evidence={required.map((id) => ({
          id,
          title:
            id === "leadership-assessment"
              ? "Knowledge assessment passed"
              : scoped
                ? id
                : (pilotLessons.find((lesson) => lesson.id === id)?.title ?? id),
          complete: completed.includes(id),
        }))}
        decisions={current.decisions}
        awards={current.awards}
        correction={current.correction}
        canConfirm={confirm !== current}
        canIssue={issue !== current}
        onConfirm={() => save(confirm)}
        onIssue={() => {
          save(issue);
          selectPrior(undefined);
        }}
        credentialControls={
          <CredentialControls
            state={current}
            save={save}
            versionId={versionId}
            selectVersion={selectVersion}
            prior={prior}
            selectPrior={selectPrior}
            actor={actor}
            setActor={setActor}
          />
        }
        onRequestCorrection={(reason) => save(requestCompletionCorrection(current, reason))}
        onApproveCorrection={() => save(approveCompletionCorrection(current))}
        onApplyCorrection={() => save(applyCompletionCorrection(current, completed))}
        onOpenWallet={() => go(routes.credentials.path + "?workspace=dashboard")}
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
