import {
  Button,
  CompletionPage,
  Notice,
  PageFrame,
  PageHeader,
  RecordFacts,
  Stack,
  Surface,
} from "@becomuna/brentwood";
import { pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { routes } from "./routes";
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
  const title = { catalog: "Catalog", completion: "Completion review", activity: "My activity", discovery: "Discover" }[
    kind
  ];
  return (
    <PageFrame>
      <PageHeader title={title} subtitle="AI & Digital Skills · reference scenario" />
      <Stack gap="relaxed">
        <Surface tone="panel" padding="standard">
          <Stack>
            {kind === "catalog" || kind === "discovery" ? (
              <>
                <RecordFacts
                  label="Learning offering"
                  items={[
                    { label: "Program", value: "AI & Digital Skills" },
                    { label: "Format", value: "Four-session noncredit workshop" },
                    { label: "Registration", value: state.launch.enrollment ? "Open" : "Closed" },
                  ]}
                />
                <Button onClick={() => go(kind === "catalog" ? routes.course.path : routes.program.path)}>
                  View offering
                </Button>
                {kind === "discovery" && (
                  <Button disabled={!state.launch.enrollment} onClick={() => go(routes.registration.path)}>
                    Register
                  </Button>
                )}
              </>
            ) : (
              <>
                <RecordFacts
                  label="Recorded activity evidence"
                  items={pilotLessons.map((lesson) => ({
                    label: lesson.id,
                    value: state.completed.includes(lesson.id) ? "Completed" : "Not completed",
                  }))}
                />
                <Notice>
                  {state.completionAwarded
                    ? "Staff confirmed workshop completion."
                    : "No confirmed completion decision."}
                </Notice>
                <Button onClick={() => go(routes.learning.path)}>Return to my classes</Button>
              </>
            )}
          </Stack>
        </Surface>
      </Stack>
    </PageFrame>
  );
}
