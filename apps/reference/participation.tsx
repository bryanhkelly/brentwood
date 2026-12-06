import { useState } from "react";
import { Button, Field, Input, Notice, PageFrame, PageHeader, RecordFacts, Stack, Surface } from "@becomuna/brentwood";
import type { PilotState } from "./state";

type Props = {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  kind: "guardianGroups" | "surveys" | "surveyResponse";
};

export function Participation({ state, update, go, kind }: Props) {
  const [response, setResponse] = useState(state.surveyResponse);
  const title =
    kind === "guardianGroups"
      ? "Study group permissions"
      : kind === "surveys"
        ? "Survey administration"
        : "Workshop feedback";
  return (
    <PageFrame width="reading">
      <PageHeader title={title} subtitle="AI & Digital Skills · fictional reference scenario" />
      <Surface tone="panel" padding="standard">
        <Stack gap="relaxed">
          {kind === "guardianGroups" ? (
            <>
              <RecordFacts
                label="Participation permission"
                items={[
                  { label: "Learner", value: "Alex Morgan" },
                  { label: "Group", value: "Digital skills study circle" },
                  { label: "Guardian decision", value: state.groupPermission ? "Allowed" : "Not granted" },
                ]}
              />
              <Button onClick={() => update({ ...state, groupPermission: !state.groupPermission })}>
                {state.groupPermission ? "Withdraw permission" : "Grant permission"}
              </Button>
            </>
          ) : kind === "surveys" ? (
            <>
              <RecordFacts
                label="Workshop survey"
                items={[
                  { label: "Status", value: state.surveyOpen ? "Open" : "Closed" },
                  { label: "Responses", value: state.surveyResponse ? "1" : "0" },
                ]}
              />
              <Button onClick={() => update({ ...state, surveyOpen: !state.surveyOpen })}>
                {state.surveyOpen ? "Close survey" : "Open survey"}
              </Button>
              <Button variant="outline" onClick={() => go("/surveys/pilot/respond")}>
                Preview respondent experience
              </Button>
            </>
          ) : state.surveyOpen ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (response.trim()) update({ ...state, surveyResponse: response.trim().slice(0, 1000) });
              }}
            >
              <Stack>
                <Field label="What helped you learn?" required>
                  <Input
                    required
                    maxLength={1000}
                    value={response}
                    onChange={(event) => setResponse(event.target.value)}
                  />
                </Field>
                <Button type="submit">Submit feedback</Button>
                {state.surveyResponse && <Notice tone="success">Feedback recorded locally.</Notice>}
              </Stack>
            </form>
          ) : (
            <Notice>Feedback is not currently open.</Notice>
          )}
        </Stack>
      </Surface>
    </PageFrame>
  );
}
