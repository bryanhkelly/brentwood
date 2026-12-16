import { useState } from "react";
import { CredentialControls } from "./credential-controls";
import {
  Button,
  CompletionPage,
  Field,
  Grid,
  Input,
  NotFoundPage,
  PageFrame,
  PageHeader,
  PersonalActivityPage,
  Stack,
  StatusBadge,
  Typography,
} from "@becomuna/brentwood";
import { LearningOfferingCard } from "./community-cards";
import { LearningActions } from "./learning-discovery";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { classPath, personRecordPath, routes } from "./routes";
import { classRoster } from "./class-instruction-state";
import { demoRegistrationPath, toggleSavedLearning, type DemoOffering } from "./ecosystem-state";
import { referenceOfferings } from "./reference-offerings";
import {
  leadershipEvidence,
  leadershipRequirements,
  offeringCompletion,
  offeringCompletionKey,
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
  /** Reviewed offering completion for this learner; Alex Morgan when absent. */
  learnerId?: string;
};

export function LearningOperations({ state, update, go, kind, leadership = false, offeringId, learnerId }: Props) {
  const [versionId, selectVersion] = useState("completion-1");
  const [prior, selectPrior] = useState<number | undefined>();
  const [actor, setActor] = useState("reference-issuer");
  const [query, setQuery] = useState("");
  if (kind === "completion") {
    const scoped = offeringId ? offeringCompletion(state, offeringId, learnerId) : undefined;
    const learnerName = learnerId
      ? (classRoster(state, offeringId ?? "").find((row) => row.id === learnerId)?.name ?? "Learner")
      : "Alex Morgan";
    const placements = learnerId ? (state.personalLearning[learnerId] ?? {}) : state.ecosystem;
    if (scoped && !scoped.offering)
      return <NotFoundPage message="Completion offering unavailable." onReturn={() => go(routes.learning.path)} />;
    const required =
      scoped?.required ?? (leadership ? leadershipRequirements : pilotLessons.map((lesson) => lesson.id));
    const completed = scoped?.completed ?? (leadership ? leadershipEvidence(state) : state.completed);
    const current = scoped?.current ?? (leadership ? state.leadershipCompletion : state.completion);
    const save = (next: typeof current) =>
      update(
        offeringId
          ? {
              ...state,
              offeringCompletions: {
                ...state.offeringCompletions,
                [offeringCompletionKey(offeringId, learnerId)]: next,
              },
            }
          : leadership
            ? { ...state, leadershipCompletion: next }
            : updateCompletion(state, next),
      );
    const confirm = confirmCompletion(current, required, completed);
    const issue =
      actor === "reference-issuer" ? issueCompletion(current, required, completed, versionId, prior) : current;
    return (
      <CompletionPage
        learner={learnerName}
        offering={scoped?.offering?.title ?? (leadership ? "National Leadership Initiative" : "AI & Digital Skills")}
        registration={
          offeringId
            ? Object.hasOwn(placements, offeringId)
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
        onOpenWallet={() =>
          go(learnerId ? personRecordPath(learnerId) : routes.credentials.path + "?workspace=dashboard")
        }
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
  const pilot: DemoOffering = {
    id: pilotClass.id,
    title: pilotClass.title,
    description: pilotClass.description,
    organization: "Community Learning Network",
    site: "Community Learning Center",
    delivery: pilotClass.delivery,
    capacity: 0,
    admission: "direct",
    lessons: pilotLessons.map((lesson) => lesson.title),
  };
  const offerings = [pilot, ...referenceOfferings(state)];
  const visible = offerings.filter((offering) =>
    [offering.title, offering.description, offering.organization, offering.site, offering.delivery]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const saved = state.savedLearning?.dashboard ?? [];
  return (
    <PageFrame width="wide">
      <PageHeader title="Discover" subtitle="Explore available learning opportunities." />
      <Stack gap="relaxed">
        <Field label="Find a class">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Class, topic or institution"
          />
        </Field>
        {visible.length === 0 && <Typography tone="muted">No matching learning opportunities.</Typography>}
        <Grid columns={3}>
          {visible.map((offering) => {
            const isPilot = offering.id === pilot.id;
            const registered = !isPilot && Object.hasOwn(state.ecosystem, offering.id);
            const registrationOpen = isPilot
              ? state.launch.enrollment
              : offering.admission === "direct" && offering.registrationOpen !== false && !registered;
            const label = registered
              ? "Enrolled"
              : isPilot
                ? registrationOpen
                  ? "Open"
                  : "Closed"
                : offering.admission === "guardian"
                  ? "Guardian consent required"
                  : offering.admission === "application"
                    ? state.academicAdmissions[offering.id] === "submitted"
                      ? "Awaiting institutional review"
                      : "Admission review required"
                    : "Open";
            const destination = isPilot
              ? kind === "catalog"
                ? routes.course.path
                : routes.program.path
              : registered
                ? classPath(offering.id)
                : demoRegistrationPath(offering.id);
            return (
              <LearningOfferingCard
                key={offering.id}
                offering={offering}
                href={"#" + destination}
                status={<StatusBadge tone={registered ? "success" : "info"}>{label}</StatusBadge>}
                headerActions={
                  <LearningActions
                    id={offering.id}
                    offering={offering}
                    saved={saved.includes(offering.id)}
                    onToggle={(id) =>
                      update({
                        ...state,
                        savedLearning: toggleSavedLearning(state.savedLearning ?? {}, "dashboard", id, offerings),
                      })
                    }
                    iconOnly
                    showDetails={false}
                  />
                }
                actions={
                  <Button
                    disabled={!registered && !registrationOpen}
                    onClick={() =>
                      go(
                        registered
                          ? destination
                          : isPilot
                            ? routes.registration.path
                            : demoRegistrationPath(offering.id),
                      )
                    }
                  >
                    {registered ? "Open class" : "Register"}
                  </Button>
                }
              />
            );
          })}
        </Grid>
      </Stack>
    </PageFrame>
  );
}
