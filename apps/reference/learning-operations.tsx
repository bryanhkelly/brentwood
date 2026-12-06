import { Button, Notice, PageFrame, PageHeader, RecordFacts, Stack, Surface } from "@becomuna/brentwood";
import { pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { routes } from "./routes";
import type { PilotState } from "./state";

type Props = {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  kind: "catalog" | "completion" | "activity" | "discovery";
};

export function LearningOperations({ state, update, go, kind }: Props) {
  const ready = pilotLessons.every((lesson) => state.completed.includes(lesson.id));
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
                {kind === "completion" ? (
                  <>
                    <Notice>
                      {state.completionAwarded
                        ? "Completion recorded."
                        : ready
                          ? "Evidence ready for staff review."
                          : "Required activity evidence is incomplete."}
                    </Notice>
                    <Button
                      disabled={!ready || state.completionAwarded}
                      onClick={() => update({ ...state, completionAwarded: true })}
                    >
                      Confirm noncredit completion
                    </Button>
                  </>
                ) : (
                  <>
                    <Notice>
                      {state.completionAwarded
                        ? "Staff confirmed workshop completion."
                        : "No confirmed completion award."}
                    </Notice>
                    <Button onClick={() => go(routes.learning.path)}>Return to my classes</Button>
                  </>
                )}
              </>
            )}
          </Stack>
        </Surface>
      </Stack>
    </PageFrame>
  );
}
